<?php

namespace Database\Seeders;

use App\Models\CancellationRequest;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\Transaction;
use App\Models\TransactionDetail;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OneMonthDummySeeder extends Seeder
{
    /**
     * Mengganti data transaksi & pergerakan stok sebelumnya dengan
     * data dummy realistis selama 30 hari terakhir (sampai hari ini).
     *
     * Aman dijalankan: TIDAK menghapus users, roles, categories, atau products.
     */
    public function run(): void
    {
        $products = Product::where('is_active', true)->get();

        if ($products->isEmpty()) {
            $this->command?->warn('Tidak ada produk aktif ditemukan. Seeder dibatalkan.');
            return;
        }

        $owner = User::whereHas('role', fn ($q) => $q->where('name', 'owner'))->first();
        $kasirs = User::whereHas('role', fn ($q) => $q->where('name', 'kasir'))->get();
        $gudangs = User::whereHas('role', fn ($q) => $q->where('name', 'gudang'))->get();

        $salesActors = $kasirs->isNotEmpty() ? $kasirs : collect([$owner ?? User::first()]);
        $warehouseActors = $gudangs->isNotEmpty() ? $gudangs : collect([$owner ?? User::first()]);
        $reviewer = $owner ?? User::first();

        if (! $reviewer) {
            $this->command?->warn('Tidak ada user ditemukan. Seeder dibatalkan.');
            return;
        }

        $paymentMethods = ['cash', 'cash', 'cash', 'qris', 'qris', 'transfer'];
        $cancelReasons = [
            'Pelanggan salah pilih tipe barang',
            'Transaksi ganda akibat koneksi',
            'Pelanggan membatalkan pembelian sebelum barang diambil',
            'Pembayaran belum terkonfirmasi di mutasi',
        ];

        $incomingNotes = [
            'Restok rutin dari supplier utama',
            'Pengiriman barang masuk mingguan',
            'Penambahan stok fast-moving',
            'Pengadaan darurat stok menipis',
        ];

        $outgoingNotes = [
            'Pemakaian internal servis bengkel',
            'Retur barang rusak ke supplier',
            'Sampel / keperluan operasional bengkel',
        ];

        $now = Carbon::now();
        $popularProducts = $products->take(min(12, $products->count()));

        $createdTransactions = 0;
        $createdDetails = 0;
        $createdMovements = 0;
        $createdCancellations = 0;

        DB::transaction(function () use (
            $products,
            $popularProducts,
            $salesActors,
            $warehouseActors,
            $reviewer,
            $paymentMethods,
            $cancelReasons,
            $incomingNotes,
            $outgoingNotes,
            $now,
            &$createdTransactions,
            &$createdDetails,
            &$createdMovements,
            &$createdCancellations
        ) {
            // 1. Bersihkan data transaksi & pergerakan stok lama (urutan aman foreign key)
            DB::table('cancellation_requests')->delete();
            DB::table('stock_movements')->delete();
            DB::table('transaction_details')->delete();
            DB::table('transactions')->delete();

            // 2. Buat data transaksi & pergerakan stok selama 30 hari terakhir (hari ke-29 s.d. hari ini)
            for ($daysAgo = 29; $daysAgo >= 0; $daysAgo--) {
                $day = $now->copy()->subDays($daysAgo);
                $isWeekend = $day->isWeekend();
                $isToday = $daysAgo === 0;

                // Jumlah transaksi harian realistis
                $trxCount = $isToday
                    ? random_int(5, 8)
                    : ($isWeekend ? random_int(7, 11) : random_int(3, 7));

                $transactionRows = [];
                $detailRows = [];
                $movementRows = [];

                for ($i = 0; $i < $trxCount; $i++) {
                    $hour = $isToday
                        ? random_int(8, max(8, (int) $now->format('H')))
                        : random_int(8, 20);
                    $minute = random_int(0, 59);
                    $second = random_int(0, 59);
                    $timestamp = $day->copy()->setTime($hour, $minute, $second);
                    if ($timestamp->gt($now)) {
                        $timestamp = $now->copy()->subMinutes(random_int(5, 180));
                    }

                    $actor = $salesActors->random();
                    $paymentMethod = $paymentMethods[array_rand($paymentMethods)];
                    $invoiceNumber = 'TRX-' . $timestamp->format('YmdHis') . '-' . Str::upper(Str::random(6));

                    // Pilih 1–4 produk unik per transaksi (dominan produk populer agar grafik top-5 jelas)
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

                        $itemsData[] = [
                            'product' => $product,
                            'quantity' => $qty,
                            'unit_price' => $unitPrice,
                            'cost_price' => $costPrice,
                            'subtotal' => $subtotal,
                        ];
                    }

                    // Hitung nominal bayar & kembalian yang wajar
                    if ($paymentMethod === 'cash') {
                        $rounded = (int) (ceil($total / 50000) * 50000);
                        $paidAmount = max($rounded, (int) $total);
                        $changeAmount = $paidAmount - $total;
                    } else {
                        $paidAmount = $total;
                        $changeAmount = 0;
                    }

                    // Sebagian kecil transaksi lama (~4%) dibatalkan agar fitur Pembatalan terisi
                    $isCancelled = (! $isToday && $daysAgo >= 2 && random_int(1, 100) <= 4);

                    $transactionId = DB::table('transactions')->insertGetId([
                        'invoice_number' => $invoiceNumber,
                        'user_id' => $actor->id,
                        'total' => $total,
                        'payment_method' => $paymentMethod,
                        'paid_amount' => $paidAmount,
                        'change_amount' => $changeAmount,
                        'status' => $isCancelled ? 'cancelled' : 'completed',
                        'cancelled_at' => $isCancelled ? $timestamp->copy()->addHours(random_int(1, 5)) : null,
                        'cancelled_by' => $isCancelled ? $reviewer->id : null,
                        'cancellation_reason' => $isCancelled ? $cancelReasons[array_rand($cancelReasons)] : null,
                        'created_at' => $timestamp,
                        'updated_at' => $timestamp,
                    ]);
                    $createdTransactions++;

                    foreach ($itemsData as $item) {
                        $product = $item['product'];
                        $stockAfter = max(0, (int) $product->stock);
                        $stockBefore = $stockAfter + $item['quantity'];

                        $detailRows[] = [
                            'transaction_id' => $transactionId,
                            'product_id' => $product->id,
                            'product_name' => $product->name,
                            'sku' => $product->sku,
                            'quantity' => $item['quantity'],
                            'unit_price' => $item['unit_price'],
                            'cost_price' => $item['cost_price'],
                            'subtotal' => $item['subtotal'],
                            'created_at' => $timestamp,
                            'updated_at' => $timestamp,
                        ];

                        $movementRows[] = [
                            'product_id' => $product->id,
                            'user_id' => $actor->id,
                            'transaction_id' => $transactionId,
                            'movement_type' => 'sale',
                            'quantity' => -$item['quantity'],
                            'stock_before' => $stockBefore,
                            'stock_after' => $stockAfter,
                            'notes' => 'Penjualan POS - ' . $invoiceNumber,
                            'created_at' => $timestamp,
                            'updated_at' => $timestamp,
                        ];
                    }

                    if ($isCancelled) {
                        CancellationRequest::create([
                            'transaction_id' => $transactionId,
                            'requested_by' => $actor->id,
                            'reason' => $cancelReasons[array_rand($cancelReasons)],
                            'status' => 'approved',
                            'reviewed_by' => $reviewer->id,
                            'reviewed_at' => $timestamp->copy()->addHours(random_int(1, 5)),
                            'review_notes' => 'Disetujui oleh owner.',
                            'created_at' => $timestamp->copy()->addMinutes(30),
                            'updated_at' => $timestamp->copy()->addHours(random_int(1, 5)),
                        ]);
                        $createdCancellations++;
                    }
                }

                // Tambahkan barang masuk (incoming) & barang keluar non-penjualan (outgoing)
                $incomingCount = $isToday ? random_int(2, 4) : (($daysAgo % 3 === 0) ? random_int(2, 4) : random_int(0, 2));
                for ($j = 0; $j < $incomingCount; $j++) {
                    $product = $products->random();
                    $actor = $warehouseActors->random();
                    $qty = random_int(5, 25);
                    $stockAfter = max($qty, (int) $product->stock);
                    $stockBefore = max(0, $stockAfter - $qty);
                    $timestamp = $day->copy()->setTime(random_int(8, 16), random_int(0, 59), random_int(0, 59));
                    if ($timestamp->gt($now)) {
                        $timestamp = $now->copy()->subMinutes(random_int(10, 120));
                    }

                    $movementRows[] = [
                        'product_id' => $product->id,
                        'user_id' => $actor->id,
                        'transaction_id' => null,
                        'movement_type' => 'incoming',
                        'quantity' => $qty,
                        'stock_before' => $stockBefore,
                        'stock_after' => $stockAfter,
                        'notes' => $incomingNotes[array_rand($incomingNotes)],
                        'created_at' => $timestamp,
                        'updated_at' => $timestamp,
                    ];
                }

                $outgoingCount = $isToday ? random_int(1, 2) : (($daysAgo % 5 === 0) ? random_int(1, 2) : 0);
                for ($k = 0; $k < $outgoingCount; $k++) {
                    $product = $products->random();
                    $actor = $warehouseActors->random();
                    $qty = random_int(1, 4);
                    $stockAfter = max(0, (int) $product->stock);
                    $stockBefore = $stockAfter + $qty;
                    $timestamp = $day->copy()->setTime(random_int(9, 17), random_int(0, 59), random_int(0, 59));
                    if ($timestamp->gt($now)) {
                        $timestamp = $now->copy()->subMinutes(random_int(10, 120));
                    }

                    $movementRows[] = [
                        'product_id' => $product->id,
                        'user_id' => $actor->id,
                        'transaction_id' => null,
                        'movement_type' => 'outgoing',
                        'quantity' => -$qty,
                        'stock_before' => $stockBefore,
                        'stock_after' => $stockAfter,
                        'notes' => $outgoingNotes[array_rand($outgoingNotes)],
                        'created_at' => $timestamp,
                        'updated_at' => $timestamp,
                    ];
                }

                if (! empty($detailRows)) {
                    DB::table('transaction_details')->insert($detailRows);
                    $createdDetails += count($detailRows);
                }

                if (! empty($movementRows)) {
                    DB::table('stock_movements')->insert($movementRows);
                    $createdMovements += count($movementRows);
                }
            }
        });

        $this->command?->info(
            "Berhasil membuat data dummy 30 hari terakhir: {$createdTransactions} transaksi, {$createdDetails} detail transaksi, {$createdMovements} pergerakan stok, {$createdCancellations} pembatalan."
        );
    }
}
