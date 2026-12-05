<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class OwnerController extends Controller
{
    public function index(): Response
    {
        $totalEmployees = User::whereHas('role', function ($query) {
            $query->whereIn('name', ['kasir', 'gudang']);
        })->count();

        $totalProducts = Product::count();

        $totalCategories = Category::count();

        $lowStockProducts = Product::whereColumn(
            'stock',
            '<=',
            'minimum_stock'
        )->count();

        $totalStockMovements = StockMovement::count();

        return Inertia::render('Owner/Index', [
            'totalEmployees' => (int) $totalEmployees,
            'totalProducts' => (int) $totalProducts,
            'totalCategories' => (int) $totalCategories,
            'lowStockProducts' => (int) $lowStockProducts,
            'totalStockMovements' => (int) $totalStockMovements,
        ]);
    }
}