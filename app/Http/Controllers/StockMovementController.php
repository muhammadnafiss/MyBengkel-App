<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\StockMovement;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class StockMovementController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->input('search', ''));

        $movements = $this->buildFilteredQuery($search)
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('StockMovements/Index', [
            'movements' => $movements,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        $search = trim($request->input('search', ''));

        $rows = $this->buildFilteredQuery($search)
            ->latest()
            ->get();

        $typeLabels = [
            'incoming' => 'Stok Masuk',
            'outgoing' => 'Stok Keluar',
            'sale' => 'Penjualan',
            'adjustment' => 'Penyesuaian',
        ];

        $filename = 'riwayat-pergerakan-stok-' . now()->format('Y-m-d') . '.csv';

        return response()->streamDownload(function () use ($rows, $typeLabels) {
            $handle = fopen('php://output', 'w');
            // UTF-8 BOM agar Excel membaca karakter dengan benar.
            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'Waktu',
                'SKU',
                'Produk',
                'Jenis',
                'Jumlah',
                'Stok Sebelum',
                'Stok Sesudah',
                'Petugas',
                'Catatan',
            ]);

            foreach ($rows as $m) {
                fputcsv($handle, [
                    $m->created_at?->format('Y-m-d H:i:s'),
                    $m->product?->sku ?? '-',
                    $m->product?->name ?? '-',
                    $typeLabels[$m->movement_type] ?? $m->movement_type,
                    $m->quantity,
                    $m->stock_before,
                    $m->stock_after,
                    $m->user?->name ?? '-',
                    $m->notes ?? '',
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    private function buildFilteredQuery(string $search)
    {
        return StockMovement::with(['product', 'user'])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->whereHas('product', function ($productQuery) use ($search) {
                        $productQuery->where('name', 'like', "%{$search}%")
                            ->orWhere('sku', 'like', "%{$search}%");
                    })
                        ->orWhereHas('user', function ($userQuery) use ($search) {
                            $userQuery->where('name', 'like', "%{$search}%");
                        })
                        ->orWhere('notes', 'like', "%{$search}%")
                        ->orWhere('movement_type', 'like', "%{$search}%");

                    $typeKeywords = [
                        'stok masuk' => 'incoming',
                        'masuk' => 'incoming',
                        'stok keluar' => 'outgoing',
                        'keluar' => 'outgoing',
                        'penyesuaian' => 'adjustment',
                        'penjualan' => 'sale',
                    ];

                    foreach ($typeKeywords as $keyword => $type) {
                        if (
                            stripos($search, $keyword) !== false ||
                            stripos($keyword, $search) !== false
                        ) {
                            $query->orWhere('movement_type', $type);
                        }
                    }
                });
            });
    }

    public function create(): Response
    {
        $products = Product::where('is_active', true)
            ->orderBy('name')
            ->get();

        return Inertia::render('StockMovements/Create', [
            'products' => $products,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'product_id' => ['required', 'exists:products,id'],
            'movement_type' => [
                'required',
                Rule::in(['incoming', 'outgoing', 'adjustment']),
            ],
            'quantity' => ['required', 'integer', 'not_in:0'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        if (
            in_array($validated['movement_type'], ['incoming', 'outgoing'])
            && $validated['quantity'] < 1
        ) {
            return back()
                ->withInput()
                ->withErrors([
                    'quantity' => 'Jumlah stok masuk dan keluar harus lebih dari 0.'
                ]);
        }

        if (
            in_array($validated['movement_type'], ['outgoing', 'adjustment'])
            && empty(trim($validated['notes'] ?? ''))
        ) {
            return back()
                ->withInput()
                ->withErrors([
                    'notes' => 'Alasan wajib diisi untuk stok keluar dan penyesuaian stok.'
                ]);
        }

        try {
            DB::transaction(function () use ($validated) {
                $product = Product::whereKey($validated['product_id'])
                    ->lockForUpdate()
                    ->firstOrFail();

                $stockBefore = $product->stock;

                $quantity = match ($validated['movement_type']) {
                    'incoming' => abs($validated['quantity']),
                    'outgoing' => -abs($validated['quantity']),
                    'adjustment' => $validated['quantity'],
                };

                $stockAfter = $stockBefore + $quantity;

                if ($stockAfter < 0) {
                    throw new \RuntimeException(
                        'Stok tidak mencukupi. Stok saat ini: ' . $stockBefore
                    );
                }

                $product->update([
                    'stock' => $stockAfter,
                ]);

                StockMovement::create([
                    'product_id' => $product->id,
                    'user_id' => auth()->id(),
                    'transaction_id' => null,
                    'movement_type' => $validated['movement_type'],
                    'quantity' => $quantity,
                    'stock_before' => $stockBefore,
                    'stock_after' => $stockAfter,
                    'notes' => $validated['notes'] ?? null,
                ]);
            });
        } catch (\RuntimeException $exception) {
            return back()
                ->withInput()
                ->withErrors([
                    'quantity' => $exception->getMessage()
                ]);
        }

        return redirect()->route('stock-movements.index')
            ->with('success', 'Pergerakan stok berhasil disimpan.');
    }
}
