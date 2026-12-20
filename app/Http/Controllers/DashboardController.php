<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\StockMovement;
use App\Models\Transaction;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $now = now();
        $todayStart = $now->copy()->startOfDay();
        $todayEnd = $now->copy()->endOfDay();
        $role = auth()->user()->role?->name;

        /*
        |--------------------------------------------------------------------------
        | DASHBOARD KASIR
        |--------------------------------------------------------------------------
        */

        if ($role === 'kasir') {
            $cashierId = auth()->id();

            $todayStats = Transaction::where('user_id', $cashierId)
                ->whereBetween('created_at', [$todayStart, $todayEnd])
                ->where('status', 'completed')
                ->selectRaw('COALESCE(SUM(total), 0) as total_sales, COUNT(*) as total_transactions')
                ->first();

            $totalSalesToday = (float) ($todayStats->total_sales ?? 0);
            $totalTransactionsToday = (int) ($todayStats->total_transactions ?? 0);

            $totalProductsSoldToday = DB::table('transaction_details')
                ->join('transactions', 'transaction_details.transaction_id', '=', 'transactions.id')
                ->where('transactions.user_id', $cashierId)
                ->whereBetween('transactions.created_at', [$todayStart, $todayEnd])
                ->where('transactions.status', 'completed')
                ->sum('transaction_details.quantity');

            $averageTransaction = $totalTransactionsToday > 0
                ? $totalSalesToday / $totalTransactionsToday
                : 0;

            $startDate = $now->copy()->subDays(6)->startOfDay();

            $salesRows = Transaction::query()
                ->selectRaw('DATE(created_at) as sale_date, SUM(total) as daily_total')
                ->where('user_id', $cashierId)
                ->where('status', 'completed')
                ->whereBetween('created_at', [$startDate, $now])
                ->groupBy('sale_date')
                ->orderBy('sale_date')
                ->get()
                ->keyBy('sale_date');

            $salesLabels = [];
            $salesData = [];

            for ($i = 6; $i >= 0; $i--) {
                $day = $now->copy()->subDays($i);
                $salesLabels[] = $day->format('d M');
                $salesData[] = (float) ($salesRows[$day->toDateString()]->daily_total ?? 0);
            }

            $topProducts = DB::table('transaction_details')
                ->join('transactions', 'transaction_details.transaction_id', '=', 'transactions.id')
                ->where('transactions.user_id', $cashierId)
                ->whereBetween('transactions.created_at', [$todayStart, $todayEnd])
                ->where('transactions.status', 'completed')
                ->select(
                    'transaction_details.product_name',
                    DB::raw('SUM(transaction_details.quantity) as total_sold')
                )
                ->groupBy('transaction_details.product_name')
                ->orderByDesc('total_sold')
                ->limit(5)
                ->get();

            $recentTransactions = Transaction::with('user')
                ->where('user_id', $cashierId)
                ->latest()
                ->limit(5)
                ->get();

            return Inertia::render('Dashboard/Kasir', [
                'totalSalesToday' => $totalSalesToday,
                'totalTransactionsToday' => $totalTransactionsToday,
                'totalProductsSoldToday' => (int) $totalProductsSoldToday,
                'averageTransaction' => (float) $averageTransaction,
                'salesLabels' => $salesLabels,
                'salesData' => $salesData,
                'topProducts' => $topProducts,
                'recentTransactions' => $recentTransactions,
            ]);
        }

        /*
        |--------------------------------------------------------------------------
        | DASHBOARD GUDANG
        |--------------------------------------------------------------------------
        */

        if ($role === 'gudang') {
            $productStats = Product::where('is_active', true)
                ->selectRaw('
                    COUNT(*) as total_products,
                    COALESCE(SUM(CASE WHEN stock > 0 AND stock <= minimum_stock THEN 1 ELSE 0 END), 0) as low_stock_count,
                    COALESCE(SUM(CASE WHEN stock <= 0 THEN 1 ELSE 0 END), 0) as out_of_stock_count
                ')
                ->first();

            $movementStats = StockMovement::whereBetween('created_at', [$todayStart, $todayEnd])
                ->selectRaw("
                    COALESCE(SUM(CASE WHEN movement_type = 'incoming' THEN ABS(quantity) ELSE 0 END), 0) as incoming_today,
                    COALESCE(SUM(CASE WHEN movement_type IN ('outgoing', 'sale') THEN ABS(quantity) ELSE 0 END), 0) as outgoing_today
                ")
                ->first();

            $lowStockProducts = Product::where('is_active', true)
                ->where('stock', '>', 0)
                ->whereColumn('stock', '<=', 'minimum_stock')
                ->orderBy('stock')
                ->limit(5)
                ->get();

            $outOfStockProducts = Product::where('is_active', true)
                ->where('stock', '<=', 0)
                ->orderBy('name')
                ->limit(5)
                ->get();

            $recentStockMovements = StockMovement::with(['product', 'user'])
                ->latest()
                ->limit(10)
                ->get();

            return Inertia::render('Dashboard/Gudang', [
                'totalProducts' => (int) ($productStats->total_products ?? 0),
                'lowStockCount' => (int) ($productStats->low_stock_count ?? 0),
                'outOfStockCount' => (int) ($productStats->out_of_stock_count ?? 0),
                'incomingToday' => (int) ($movementStats->incoming_today ?? 0),
                'outgoingToday' => (int) ($movementStats->outgoing_today ?? 0),
                'lowStockProducts' => $lowStockProducts,
                'outOfStockProducts' => $outOfStockProducts,
                'recentStockMovements' => $recentStockMovements,
            ]);
        }

        /*
        |--------------------------------------------------------------------------
        | DASHBOARD ADMIN / OWNER
        |--------------------------------------------------------------------------
        */

        if ($role === 'owner') {
            $todayStats = Transaction::whereBetween('created_at', [$todayStart, $todayEnd])
                ->where('status', 'completed')
                ->selectRaw('COALESCE(SUM(total), 0) as total_sales, COUNT(*) as total_transactions')
                ->first();

            $totalSalesToday = (float) ($todayStats->total_sales ?? 0);
            $totalTransactionsToday = (int) ($todayStats->total_transactions ?? 0);

            $totalProductsSoldToday = DB::table('transaction_details')
                ->join('transactions', 'transaction_details.transaction_id', '=', 'transactions.id')
                ->whereBetween('transactions.created_at', [$todayStart, $todayEnd])
                ->where('transactions.status', 'completed')
                ->sum('transaction_details.quantity');

            $averageTransaction = $totalTransactionsToday > 0
                ? $totalSalesToday / $totalTransactionsToday
                : 0;

            $productStats = Product::where('is_active', true)
                ->selectRaw('
                    COUNT(*) as total_products,
                    COALESCE(SUM(CASE WHEN stock > 0 AND stock <= minimum_stock THEN 1 ELSE 0 END), 0) as low_stock_count,
                    COALESCE(SUM(CASE WHEN stock <= 0 THEN 1 ELSE 0 END), 0) as out_of_stock_count
                ')
                ->first();

            $movementStats = StockMovement::whereBetween('created_at', [$todayStart, $todayEnd])
                ->selectRaw("
                    COALESCE(SUM(CASE WHEN movement_type = 'incoming' THEN ABS(quantity) ELSE 0 END), 0) as incoming_today,
                    COALESCE(SUM(CASE WHEN movement_type IN ('outgoing', 'sale') THEN ABS(quantity) ELSE 0 END), 0) as outgoing_today
                ")
                ->first();

            $startDate = $now->copy()->subDays(6)->startOfDay();

            $salesRows = Transaction::query()
                ->selectRaw('DATE(created_at) as sale_date, SUM(total) as daily_total')
                ->where('status', 'completed')
                ->whereBetween('created_at', [$startDate, $now])
                ->groupBy('sale_date')
                ->orderBy('sale_date')
                ->get()
                ->keyBy('sale_date');

            $salesLabels = [];
            $salesData = [];

            for ($i = 6; $i >= 0; $i--) {
                $day = $now->copy()->subDays($i);
                $salesLabels[] = $day->format('d M');
                $salesData[] = (float) ($salesRows[$day->toDateString()]->daily_total ?? 0);
            }

            $topProducts = DB::table('transaction_details')
                ->join('transactions', 'transaction_details.transaction_id', '=', 'transactions.id')
                ->where('transactions.status', 'completed')
                ->whereBetween('transactions.created_at', [$startDate, $now])
                ->select(
                    'transaction_details.product_name',
                    DB::raw('SUM(transaction_details.quantity) as total_sold')
                )
                ->groupBy('transaction_details.product_name')
                ->orderByDesc('total_sold')
                ->limit(5)
                ->get();

            $lowStockProducts = Product::where('is_active', true)
                ->where('stock', '>', 0)
                ->whereColumn('stock', '<=', 'minimum_stock')
                ->orderBy('stock')
                ->limit(5)
                ->get();

            $outOfStockProducts = Product::where('is_active', true)
                ->where('stock', '<=', 0)
                ->orderBy('name')
                ->limit(5)
                ->get();

            $recentTransactions = Transaction::with('user')
                ->latest()
                ->limit(5)
                ->get();

            $recentStockMovements = StockMovement::with(['product', 'user'])
                ->latest()
                ->limit(10)
                ->get();

            return Inertia::render('Dashboard/Owner', [
                'totalSalesToday' => $totalSalesToday,
                'totalTransactionsToday' => $totalTransactionsToday,
                'totalProductsSoldToday' => (int) $totalProductsSoldToday,
                'averageTransaction' => (float) $averageTransaction,
                'totalProducts' => (int) ($productStats->total_products ?? 0),
                'lowStockCount' => (int) ($productStats->low_stock_count ?? 0),
                'outOfStockCount' => (int) ($productStats->out_of_stock_count ?? 0),
                'incomingToday' => (int) ($movementStats->incoming_today ?? 0),
                'outgoingToday' => (int) ($movementStats->outgoing_today ?? 0),
                'salesLabels' => $salesLabels,
                'salesData' => $salesData,
                'topProducts' => $topProducts,
                'lowStockProducts' => $lowStockProducts,
                'outOfStockProducts' => $outOfStockProducts,
                'recentTransactions' => $recentTransactions,
                'recentStockMovements' => $recentStockMovements,
            ]);
        }

        abort(403, 'Role akun tidak memiliki akses ke dashboard.');
    }
}
