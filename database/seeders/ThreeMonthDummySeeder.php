<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ThreeMonthDummySeeder extends Seeder
{
    /**
     * Mengganti seluruh data transaksi, detail transaksi, pergerakan stok,
     * dan pengajuan pembatalan dengan data dummy realistis selama 3 bulan terakhir (90 hari).
     *
     * Menggunakan batch insert agar cepat dijalankan di MySQL lokal maupun Supabase PostgreSQL.
     * TIDAK menghapus users, roles, categories, atau products.
     */
    public function run(): void
    {
        $products = Product::where('is_active', true)->get();

        if ($products->isEmpty()) {
            $this->command?->warn('Tidak ada produk aktif ditemukan. Jalankan CatalogSeeder terlebih dahulu.');
            return;
        }

        $owner = User::whereHas('role', fn ($q) => $q->where('name', 'owner'))->first();
        $kasirs = User::whereHas('role', fn ($q) => $q->where('name', 'kasir'))->get();
        $gudangs = User::whereHas('role', fn ($q) => $q->where('name', 'gudang'))->get();

        $salesActors = $kasirs->isNotEmpty() ? $kasirs : collect([$owner ?? User::first()]);
        $warehouseActors = $gudangs->isNotEmpty() ? $gudangs : collect([$owner ?? User::first()]);
        $reviewer = $owner ?? User::first();

        if (! $reviewer) {
            $this->command?->warn('Tidak ada user ditemukan. Jalankan UserSeeder terlebih dahulu.');
            return;
        }

        $paymentMethods = ['cash', 'cash', 'cash', 'qris', 'qris', 'transfer'];
        $cancelReasons = [
            'Pelanggan salah pilih tipe barang',
            'Transaksi ganda akibat gangguan koneksi',
            'Pelanggan membatalkan pembelian sebelum barang diambil',
            'Pembayaran belum terkonfirmasi di mutasi',
            'Salah input jumlah barang oleh kasir',
        ];
        $rejectNotes = [
            'Barang sudah dipasang dan keluar dari bengkel.',
            'Bukti pembayaran sudah terverifikasi masuk rekening.',
            'Tidak sesuai prosedur pembatalan setelah 24 jam.',
        ];
        $incomingNotes = [
            'Restok rutin dari supplier utama',
            'Pengiriman barang masuk mingguan',
            'Penambahan stok fast-moving',
            'Pengadaan darurat stok menipis',
            'Restok berkala gudang pusat',
        ];
        $outgoingNotes = [
            'Pemakaian internal servis bengkel',
            'Retur barang cacat ke supplier',
            'Keperluan operasional & uji coba bengkel',
        ];
        $adjustmentNotes = [
            'Penyesuaian hasil stock opname bulanan',
            'Koreksi selisih fisik rak gudang',
            'Penyesuaian kemasan rusak saat penyimpanan',
        ];

        $now = Carbon::now();
        $popularProducts = $products->take(min(14, $products->count()));

        $totalTransactions = 0;
        $totalDetails = 0;
        $totalMovements = 0;
        $totalCancellations = 0;

        // Pre-fetch invoice map after insert so we can batch-insert all child rows cleanly
        $transactionRows = [];
        $pendingChildrenByInvoice = [];
        $standaloneMovements = [];
        $pendingCancelMetaByInvoice = [];

        for ($daysAgo = 89; $daysAgo >= 0; $daysAgo--) {
            $day = $now->copy()->subDays($daysAgo);
            $isWeekend = $day->isWeekend();
            $isToday = $daysAgo === 0;

            $trxCount = $isToday
                ? random_int(6, 9)
                : ($isWeekend ? random_int(7, 11) : random_int(3, 6));

            for ($i = 0; $i < $trxCount; $i++) {
                $hour = $isToday
                    ? random_int(8, max(8, (int) $now->format('H')))
                    : random_int(8, 20);
                $timestamp = $day->copy()->setTime($hour, random_int(0, 59), random_int(0, 59));
                if ($timestamp->gt($now)) {
                    $timestamp = $now->copy()->subMinutes(random_int(5, 180));
                }

                $actor = $salesActors->random();
                $paymentMethod = $paymentMethods[array_rand($paymentMethods)];
                $invoiceNumber = 'TRX-' . $timestamp->format('YmdHis') . '-' . Str::upper(Str::random(6));

                // Pilih 1–4 produk unik per transaksi (55% condong ke produk populer)
                $itemCount = random_int(1, min(4, $products->count()));
                $picked = collect();
                while ($picked->count() < $itemCount) {
                    $candidate = (random_int(1, 100) <= 55)
                        ? $popularProducts->random()
                        : $products->random();
                    if (! $picked->contains('id', $candidate->id)) {
                        $picked->push($candidate);
                    }
                }

                $total = 0;
                $itemsData = [];
                foreach ($picked as $product) {
                    $qty = random_int(1, 3);
                    $unitPrice = (float) $product->selling_price;
                    $costPrice = (float) ($product->cost_price ?? 0);
                    $subtotal = $unitPrice * $qty;
                    $total += $subtotal;

                    $stockAfter = max(0, (int) $product->stock);
                    $stockBefore = $stockAfter + $qty;

                    $itemsData[] = [
                        'product_id' => $product->id,
                        'product_name' => $product->name,
                        'sku' => $product->sku,
                        'quantity' => $qty,
                        'unit_price' => $unitPrice,
                        'cost_price' => $costPrice,
                        'subtotal' => $subtotal,
                        'stock_before' => $stockBefore,
                        'stock_after' => $stockAfter,
                    ];
                }

                if ($paymentMethod === 'cash') {
                    $paidAmount = max((int) (ceil($total / 50000) * 50000), (int) $total);
                    $changeAmount = $paidAmount - $total;
                } else {
                    $paidAmount = $total;
                    $changeAmount = 0;
                }

                // ~5% dibatalkan (approved), ~2% pengajuan ditolak (rejected), dan 4 transaksi terakhir pending
                $isCancelled = (! $isToday && $daysAgo >= 2 && random_int(1, 100) <= 5);
                $isRejected = (! $isCancelled && ! $isToday && $daysAgo >= 4 && random_int(1, 100) <= 2);
                $isPending = (! $isCancelled && ! $isRejected && $daysAgo <= 2 && $totalCancellations < 4 && $i === 0);

                $cancelReason = $cancelReasons[array_rand($cancelReasons)];
                $cancelledAt = $isCancelled ? $timestamp->copy()->addHours(random_int(1, 6)) : null;
                if ($cancelledAt && $cancelledAt->gt($now)) {
                    $cancelledAt = $now->copy()->subMinutes(random_int(10, 90));
                }

                $transactionRows[] = [
                    'invoice_number' => $invoiceNumber,
                    'user_id' => $actor->id,
                    'total' => $total,
                    'payment_method' => $paymentMethod,
                    'paid_amount' => $paidAmount,
                    'change_amount' => $changeAmount,
                    'status' => $isCancelled ? 'cancelled' : 'completed',
                    'cancelled_at' => $cancelledAt,
                    'cancelled_by' => $isCancelled ? $reviewer->id : null,
                    'cancellation_reason' => $isCancelled ? $cancelReason : null,
                    'created_at' => $timestamp,
                    'updated_at' => $cancelledAt ?? $timestamp,
                ];

                $pendingChildrenByInvoice[$invoiceNumber] = [
                    'actor_id' => $actor->id,
                    'timestamp' => $timestamp,
                    'items' => $itemsData,
                ];

                if ($isCancelled) {
                    $pendingCancelMetaByInvoice[$invoiceNumber] = [
                        'requested_by' => $actor->id,
                        'reason' => $cancelReason,
                        'status' => 'approved',
                        'reviewed_by' => $reviewer->id,
                        'reviewed_at' => $cancelledAt,
                        'review_notes' => 'Disetujui oleh owner.',
                        'created_at' => $timestamp->copy()->addMinutes(25),
                        'updated_at' => $cancelledAt,
                    ];
                    $totalCancellations++;
                } elseif ($isRejected) {
                    $reviewedAt = $timestamp->copy()->addHours(random_int(2, 8));
                    if ($reviewedAt->gt($now)) {
                        $reviewedAt = $now->copy()->subMinutes(random_int(10, 60));
                    }
                    $pendingCancelMetaByInvoice[$invoiceNumber] = [
                        'requested_by' => $actor->id,
                        'reason' => $cancelReason,
                        'status' => 'rejected',
                        'reviewed_by' => $reviewer->id,
                        'reviewed_at' => $reviewedAt,
                        'review_notes' => $rejectNotes[array_rand($rejectNotes)],
                        'created_at' => $timestamp->copy()->addMinutes(30),
                        'updated_at' => $reviewedAt,
                    ];
                    $totalCancellations++;
                } elseif ($isPending) {
                    $pendingCancelMetaByInvoice[$invoiceNumber] = [
                        'requested_by' => $actor->id,
                        'reason' => $cancelReason,
                        'status' => 'pending',
                        'reviewed_by' => null,
                        'reviewed_at' => null,
                        'review_notes' => null,
                        'created_at' => $timestamp->copy()->addMinutes(15),
                        'updated_at' => $timestamp->copy()->addMinutes(15),
                    ];
                    $totalCancellations++;
                }
            }

            // Barang masuk (incoming)
            $incomingCount = $isToday ? random_int(3, 5) : (($daysAgo % 3 === 0) ? random_int(2, 4) : random_int(0, 1));
            for ($j = 0; $j < $incomingCount; $j++) {
                $product = $products->random();
                $actor = $warehouseActors->random();
                $qty = random_int(5, 25);
                $stockAfter = max($qty, (int) $product->stock);
                $stockBefore = max(0, $stockAfter - $qty);
                $ts = $day->copy()->setTime(random_int(8, 16), random_int(0, 59), random_int(0, 59));
                if ($ts->gt($now)) {
                    $ts = $now->copy()->subMinutes(random_int(10, 120));
                }

                $standaloneMovements[] = [
                    'product_id' => $product->id,
                    'user_id' => $actor->id,
                    'transaction_id' => null,
                    'movement_type' => 'incoming',
                    'quantity' => $qty,
                    'stock_before' => $stockBefore,
                    'stock_after' => $stockAfter,
                    'notes' => $incomingNotes[array_rand($incomingNotes)],
                    'created_at' => $ts,
                    'updated_at' => $ts,
                ];
            }

            // Barang keluar non-penjualan (outgoing)
            $outgoingCount = $isToday ? random_int(1, 2) : (($daysAgo % 5 === 0) ? random_int(1, 2) : 0);
            for ($k = 0; $k < $outgoingCount; $k++) {
                $product = $products->random();
                $actor = $warehouseActors->random();
                $qty = random_int(1, 4);
                $stockAfter = max(0, (int) $product->stock);
                $stockBefore = $stockAfter + $qty;
                $ts = $day->copy()->setTime(random_int(9, 17), random_int(0, 59), random_int(0, 59));
                if ($ts->gt($now)) {
                    $ts = $now->copy()->subMinutes(random_int(10, 120));
                }

                $standaloneMovements[] = [
                    'product_id' => $product->id,
                    'user_id' => $actor->id,
                    'transaction_id' => null,
                    'movement_type' => 'outgoing',
                    'quantity' => -$qty,
                    'stock_before' => $stockBefore,
                    'stock_after' => $stockAfter,
                    'notes' => $outgoingNotes[array_rand($outgoingNotes)],
                    'created_at' => $ts,
                    'updated_at' => $ts,
                ];
            }

            // Penyesuaian stok (adjustment) — 2-3 kali per minggu
            if ($daysAgo % 12 === 0 || $daysAgo === 1) {
                $adjCount = random_int(1, 2);
                for ($a = 0; $a < $adjCount; $a++) {
                    $product = $products->random();
                    $actor = $warehouseActors->random();
                    $delta = (random_int(0, 1) === 1) ? random_int(1, 5) : -random_int(1, 3);
                    $stockBefore = max(abs($delta), (int) $product->stock);
                    $stockAfter = max(0, $stockBefore + $delta);
                    $ts = $day->copy()->setTime(random_int(10, 17), random_int(0, 59), random_int(0, 59));
                    if ($ts->gt($now)) {
                        $ts = $now->copy()->subMinutes(random_int(15, 180));
                    }

                    $standaloneMovements[] = [
                        'product_id' => $product->id,
                        'user_id' => $actor->id,
                        'transaction_id' => null,
                        'movement_type' => 'adjustment',
                        'quantity' => $delta,
                        'stock_before' => $stockBefore,
                        'stock_after' => $stockAfter,
                        'notes' => $adjustmentNotes[array_rand($adjustmentNotes)],
                        'created_at' => $ts,
                        'updated_at' => $ts,
                    ];
                }
            }
        }

        DB::transaction(function () use (
            $transactionRows,
            $pendingChildrenByInvoice,
            $standaloneMovements,
            $pendingCancelMetaByInvoice,
            &$totalTransactions,
            &$totalDetails,
            &$totalMovements
        ) {
            // Hapus data operasional lama (urutan aman foreign key)
            DB::table('cancellation_requests')->delete();
            DB::table('stock_movements')->delete();
            DB::table('transaction_details')->delete();
            DB::table('transactions')->delete();

            // Batch insert transactions
            foreach (array_chunk($transactionRows, 200) as $chunk) {
                DB::table('transactions')->insert($chunk);
            }
            $totalTransactions = count($transactionRows);

            // Ambil ID berdasarkan invoice_number
            $invoiceMap = DB::table('transactions')->pluck('id', 'invoice_number');

            $detailRows = [];
            $movementRows = $standaloneMovements;
            $cancelRows = [];

            foreach ($pendingChildrenByInvoice as $invoiceNumber => $meta) {
                $trxId = $invoiceMap[$invoiceNumber] ?? null;
                if (! $trxId) {
                    continue;
                }

                foreach ($meta['items'] as $item) {
                    $detailRows[] = [
                        'transaction_id' => $trxId,
                        'product_id' => $item['product_id'],
                        'product_name' => $item['product_name'],
                        'sku' => $item['sku'],
                        'quantity' => $item['quantity'],
                        'unit_price' => $item['unit_price'],
                        'cost_price' => $item['cost_price'],
                        'subtotal' => $item['subtotal'],
                        'created_at' => $meta['timestamp'],
                        'updated_at' => $meta['timestamp'],
                    ];

                    $movementRows[] = [
                        'product_id' => $item['product_id'],
                        'user_id' => $meta['actor_id'],
                        'transaction_id' => $trxId,
                        'movement_type' => 'sale',
                        'quantity' => -$item['quantity'],
                        'stock_before' => $item['stock_before'],
                        'stock_after' => $item['stock_after'],
                        'notes' => 'Penjualan POS - ' . $invoiceNumber,
                        'created_at' => $meta['timestamp'],
                        'updated_at' => $meta['timestamp'],
                    ];
                }

                if (isset($pendingCancelMetaByInvoice[$invoiceNumber])) {
                    $cancelRows[] = array_merge(
                        ['transaction_id' => $trxId],
                        $pendingCancelMetaByInvoice[$invoiceNumber]
                    );
                }
            }

            foreach (array_chunk($detailRows, 300) as $chunk) {
                DB::table('transaction_details')->insert($chunk);
            }
            $totalDetails = count($detailRows);

            foreach (array_chunk($movementRows, 300) as $chunk) {
                DB::table('stock_movements')->insert($chunk);
            }
            $totalMovements = count($movementRows);

            if (! empty($cancelRows)) {
                DB::table('cancellation_requests')->insert($cancelRows);
            }
        });

        $this->command?->info(
            "ThreeMonthDummySeeder selesai: {$totalTransactions} transaksi, {$totalDetails} detail transaksi, {$totalMovements} pergerakan stok, {$totalCancellations} pengajuan pembatalan (termasuk pending/approved/rejected)."
        );
    }
}
