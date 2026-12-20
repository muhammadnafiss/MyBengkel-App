<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function index(Request $request): Response
    {
        [$startDate, $endDate, $rangeStart, $rangeEnd] = $this->resolveDateRange($request);

        $completedTransactions = Transaction::query()
            ->where('status', 'completed')
            ->whereBetween('created_at', [$rangeStart, $rangeEnd]);

        $totalSales = (float) (clone $completedTransactions)->sum('total');
        $totalTransactions = (int) (clone $completedTransactions)->count();

        $detailTotals = DB::table('transaction_details')
            ->join('transactions', 'transaction_details.transaction_id', '=', 'transactions.id')
            ->where('transactions.status', 'completed')
            ->whereBetween('transactions.created_at', [$rangeStart, $rangeEnd])
            ->selectRaw('COALESCE(SUM(transaction_details.quantity), 0) as total_qty')
            ->selectRaw('COALESCE(SUM(transaction_details.cost_price * transaction_details.quantity), 0) as total_cost')
            ->first();

        $totalProductsSold = (int) ($detailTotals->total_qty ?? 0);
        $totalCost = (float) ($detailTotals->total_cost ?? 0);
        $estimatedProfit = $totalSales - $totalCost;

        $registeredProducts = Product::where('is_active', true)->count();

        $topProducts = DB::table('transaction_details')
            ->join('transactions', 'transaction_details.transaction_id', '=', 'transactions.id')
            ->where('transactions.status', 'completed')
            ->whereBetween('transactions.created_at', [$rangeStart, $rangeEnd])
            ->select(
                'transaction_details.product_name',
                DB::raw('SUM(transaction_details.quantity) as total_sold')
            )
            ->groupBy('transaction_details.product_name')
            ->orderByDesc('total_sold')
            ->limit(5)
            ->get();

        $transactions = (clone $completedTransactions)
            ->with('user')
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Reports/Index', [
            'filters' => [
                'start_date' => $startDate,
                'end_date' => $endDate,
            ],
            'summary' => [
                'totalSales' => $totalSales,
                'totalCost' => $totalCost,
                'estimatedProfit' => $estimatedProfit,
                'totalTransactions' => $totalTransactions,
                'totalProductsSold' => $totalProductsSold,
                'registeredProducts' => (int) $registeredProducts,
            ],
            'topProducts' => $topProducts,
            'transactions' => $transactions,
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        [$startDate, $endDate, $rangeStart, $rangeEnd] = $this->resolveDateRange($request);

        $rows = Transaction::with(['user', 'details'])
            ->where('status', 'completed')
            ->whereBetween('created_at', [$rangeStart, $rangeEnd])
            ->latest()
            ->get();

        $filename = "laporan-penjualan-{$startDate}-sd-{$endDate}.csv";

        return response()->streamDownload(function () use ($rows) {
            $handle = fopen('php://output', 'w');
            // UTF-8 BOM agar Excel membaca karakter dengan benar.
            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'Nomor Invoice',
                'Tanggal',
                'Kasir',
                'Metode Pembayaran',
                'Total Penjualan',
                'Total Modal',
                'Estimasi Laba',
            ]);

            foreach ($rows as $trx) {
                $modal = $trx->details->sum(fn ($d) => (float) $d->cost_price * (int) $d->quantity);
                $total = (float) $trx->total;
                $laba = $total - $modal;

                fputcsv($handle, [
                    $trx->invoice_number,
                    $trx->created_at?->format('Y-m-d H:i:s'),
                    $trx->user?->name ?? '-',
                    strtoupper($trx->payment_method),
                    $total,
                    $modal,
                    $laba,
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    public function print(Request $request)
    {
        [$startDate, $endDate, $rangeStart, $rangeEnd] = $this->resolveDateRange($request);

        $rows = Transaction::with(['user', 'details'])
            ->where('status', 'completed')
            ->whereBetween('created_at', [$rangeStart, $rangeEnd])
            ->latest()
            ->get();

        $totalSales = 0.0;
        $totalCost = 0.0;
        $totalQty = 0;

        $transactions = $rows->map(function ($trx) use (&$totalSales, &$totalCost, &$totalQty) {
            $modal = (float) $trx->details->sum(fn ($d) => (float) $d->cost_price * (int) $d->quantity);
            $qty = (int) $trx->details->sum('quantity');
            $total = (float) $trx->total;

            $totalSales += $total;
            $totalCost += $modal;
            $totalQty += $qty;

            return [
                'invoice_number' => $trx->invoice_number,
                'created_at' => $trx->created_at,
                'cashier' => $trx->user?->name ?? '-',
                'payment_method' => strtoupper($trx->payment_method),
                'qty' => $qty,
                'total' => $total,
                'cost' => $modal,
                'profit' => $total - $modal,
            ];
        });

        $topProducts = DB::table('transaction_details')
            ->join('transactions', 'transaction_details.transaction_id', '=', 'transactions.id')
            ->where('transactions.status', 'completed')
            ->whereBetween('transactions.created_at', [$rangeStart, $rangeEnd])
            ->select(
                'transaction_details.product_name',
                DB::raw('SUM(transaction_details.quantity) as total_sold')
            )
            ->groupBy('transaction_details.product_name')
            ->orderByDesc('total_sold')
            ->limit(5)
            ->get();

        return view('reports.pdf', [
            'startDate' => $startDate,
            'endDate' => $endDate,
            'printedAt' => now(),
            'printedBy' => $request->user()?->name ?? '-',
            'summary' => [
                'totalSales' => $totalSales,
                'totalCost' => $totalCost,
                'estimatedProfit' => $totalSales - $totalCost,
                'totalTransactions' => $transactions->count(),
                'totalProductsSold' => $totalQty,
            ],
            'topProducts' => $topProducts,
            'transactions' => $transactions,
        ]);
    }

    /**
     * @return array{0: string, 1: string, 2: Carbon, 3: Carbon}
     */
    private function resolveDateRange(Request $request): array
    {
        $validated = $request->validate([
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
        ]);

        $startDate = $validated['start_date']
            ?? now()->startOfMonth()->toDateString();

        $endDate = $validated['end_date']
            ?? now()->toDateString();

        return [
            $startDate,
            $endDate,
            Carbon::parse($startDate)->startOfDay(),
            Carbon::parse($endDate)->endOfDay(),
        ];
    }
}
