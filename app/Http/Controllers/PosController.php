<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\StockMovement;
use App\Models\Transaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PosController extends Controller
{
    public function index(): Response
    {
        $products = Product::with('category')
            ->where('is_active', true)
            ->where('stock', '>', 0)
            ->orderBy('name')
            ->get();

        return Inertia::render('Pos/Index', [
            'products' => $products,
        ]);
    }

    public function checkout(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => [
                'required',
                'integer',
                'distinct',
                'exists:products,id',
            ],
            'items.*.quantity' => [
                'required',
                'integer',
                'min:1',
            ],
            'payment_method' => [
                'nullable',
                'string',
                Rule::in(['cash', 'qris', 'transfer']),
            ],
            'paid_amount' => [
                'required',
                'integer',
                'min:1',
            ],
        ]);

        $paymentMethod = $validated['payment_method'] ?? 'cash';

        $transaction = DB::transaction(function () use ($validated, $paymentMethod) {
            $items = collect($validated['items']);

            $products = Product::whereIn(
                'id',
                $items->pluck('product_id')
            )
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $total = 0;
            $transactionItems = [];

            foreach ($items as $item) {
                $product = $products->get($item['product_id']);

                if (!$product || !$product->is_active) {
                    throw ValidationException::withMessages([
                        'items' => 'Ada produk yang sudah tidak aktif atau tidak tersedia.',
                    ]);
                }

                $quantity = (int) $item['quantity'];

                if ($product->stock < $quantity) {
                    throw ValidationException::withMessages([
                        'items' => "Stok {$product->name} tidak mencukupi. Stok tersedia: {$product->stock}.",
                    ]);
                }

                $unitPrice = (int) round((float) $product->selling_price);
                $costPrice = (float) $product->cost_price;
                $subtotal = $unitPrice * $quantity;

                $total += $subtotal;

                $transactionItems[] = [
                    'product' => $product,
                    'quantity' => $quantity,
                    'unit_price' => $unitPrice,
                    'cost_price' => $costPrice,
                    'subtotal' => $subtotal,
                ];
            }

            $paidAmount = $paymentMethod === 'cash'
                ? (int) $validated['paid_amount']
                : $total;

            if ($paidAmount < $total) {
                throw ValidationException::withMessages([
                    'paid_amount' => 'Uang pembayaran tidak mencukupi.',
                ]);
            }

            $changeAmount = $paidAmount - $total;

            $invoiceNumber = 'TRX-' . now()->format('YmdHis')
                . '-' . Str::upper(Str::random(6));

            $transaction = Transaction::create([
                'invoice_number' => $invoiceNumber,
                'user_id' => auth()->id(),
                'total' => $total,
                'payment_method' => $paymentMethod,
                'paid_amount' => $paidAmount,
                'change_amount' => $changeAmount,
                'status' => 'completed',
            ]);

            foreach ($transactionItems as $item) {
                $product = $item['product'];
                $quantity = $item['quantity'];
                $stockBefore = $product->stock;
                $stockAfter = $stockBefore - $quantity;

                $transaction->details()->create([
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'sku' => $product->sku,
                    'quantity' => $quantity,
                    'unit_price' => $item['unit_price'],
                    'cost_price' => $item['cost_price'],
                    'subtotal' => $item['subtotal'],
                ]);

                $product->update([
                    'stock' => $stockAfter,
                ]);

                StockMovement::create([
                    'product_id' => $product->id,
                    'user_id' => auth()->id(),
                    'transaction_id' => $transaction->id,
                    'movement_type' => 'sale',
                    'quantity' => -$quantity,
                    'stock_before' => $stockBefore,
                    'stock_after' => $stockAfter,
                    'notes' => 'Penjualan POS - ' . $invoiceNumber,
                ]);
            }

            return $transaction;
        }, 3);

        return response()->json([
            'message' => 'Transaksi berhasil disimpan.',
            'transaction_id' => $transaction->id,
            'invoice_number' => $transaction->invoice_number,
            'payment_method' => $transaction->payment_method,
            'total' => (float) $transaction->total,
            'paid_amount' => (float) $transaction->paid_amount,
            'change_amount' => (float) $transaction->change_amount,
        ], 201);
    }
}
