<?php

namespace App\Services;

use App\Models\CancellationRequest;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\Transaction;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TransactionCancellationService
{
    /**
     * Membatalkan transaksi secara atomik, mengembalikan stok, dan menyelesaikan
     * pengajuan pembatalan yang masih menunggu (jika ada).
     */
    public function cancelDirectly(
        Transaction $transaction,
        string $reason,
        int $actorId
    ): Transaction {
        return DB::transaction(function () use ($transaction, $reason, $actorId) {
            $lockedTransaction = Transaction::whereKey($transaction->id)
                ->lockForUpdate()
                ->firstOrFail();

            $this->restoreStockAndCancel($lockedTransaction, $reason, $actorId);

            // Selesaikan semua pengajuan pending pada transaksi ini agar tidak tersangkut.
            CancellationRequest::where('transaction_id', $lockedTransaction->id)
                ->where('status', 'pending')
                ->update([
                    'status' => 'approved',
                    'reviewed_by' => $actorId,
                    'reviewed_at' => now(),
                    'review_notes' => 'Diselesaikan otomatis melalui pembatalan langsung oleh Owner.',
                ]);

            return $lockedTransaction;
        }, 3);
    }

    /**
     * Menyetujui pengajuan pembatalan dari Kasir, mengembalikan stok, dan memperbarui status.
     */
    public function approveRequest(
        CancellationRequest $cancellationRequest,
        ?string $reviewNotes,
        int $reviewerId
    ): CancellationRequest {
        return DB::transaction(function () use ($cancellationRequest, $reviewNotes, $reviewerId) {
            $lockedRequest = CancellationRequest::whereKey($cancellationRequest->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedRequest->status !== 'pending') {
                throw ValidationException::withMessages([
                    'request' => 'Pengajuan ini sudah pernah diproses.',
                ]);
            }

            $lockedTransaction = Transaction::whereKey($lockedRequest->transaction_id)
                ->lockForUpdate()
                ->firstOrFail();

            $this->restoreStockAndCancel(
                $lockedTransaction,
                $lockedRequest->reason,
                $reviewerId,
                'request'
            );

            $lockedRequest->update([
                'status' => 'approved',
                'reviewed_by' => $reviewerId,
                'reviewed_at' => now(),
                'review_notes' => $reviewNotes,
            ]);

            return $lockedRequest;
        }, 3);
    }

    private function restoreStockAndCancel(
        Transaction $transaction,
        string $reason,
        int $actorId,
        string $errorKey = 'transaction'
    ): void {
        if ($transaction->status !== 'completed') {
            throw ValidationException::withMessages([
                $errorKey => 'Transaksi ini sudah dibatalkan atau tidak dapat dibatalkan.',
            ]);
        }

        $transaction->load('details');
        $details = $transaction->details;

        $products = Product::whereIn(
            'id',
            $details->pluck('product_id')->unique()
        )
            ->orderBy('id')
            ->lockForUpdate()
            ->get()
            ->keyBy('id');

        foreach ($details as $detail) {
            $product = $products->get($detail->product_id);

            if (!$product) {
                throw ValidationException::withMessages([
                    $errorKey => "Produk {$detail->product_name} tidak ditemukan.",
                ]);
            }

            $quantity = (int) $detail->quantity;
            $stockBefore = (int) $product->stock;
            $stockAfter = $stockBefore + $quantity;

            $product->update([
                'stock' => $stockAfter,
            ]);

            StockMovement::create([
                'product_id' => $product->id,
                'user_id' => $actorId,
                'transaction_id' => $transaction->id,
                'movement_type' => 'incoming',
                'quantity' => $quantity,
                'stock_before' => $stockBefore,
                'stock_after' => $stockAfter,
                'notes' => 'Pengembalian stok akibat pembatalan transaksi '
                    . $transaction->invoice_number
                    . '. Alasan: '
                    . $reason,
            ]);
        }

        $transaction->update([
            'status' => 'cancelled',
            'cancelled_at' => now(),
            'cancelled_by' => $actorId,
            'cancellation_reason' => $reason,
        ]);
    }
}
