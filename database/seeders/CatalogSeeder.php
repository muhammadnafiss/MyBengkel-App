<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CatalogSeeder extends Seeder
{
    /**
     * Memasukkan data kategori & produk dari snapshot database/seeders/data/catalog.json.
     * Aman dijalankan ulang (idempoten via updateOrCreate).
     */
    public function run(): void
    {
        $path = __DIR__ . '/data/catalog.json';

        if (! file_exists($path)) {
            $this->command?->error("File snapshot tidak ditemukan: {$path}");
            return;
        }

        $data = json_decode(file_get_contents($path), true);

        if (! is_array($data)) {
            $this->command?->error('Format catalog.json tidak valid.');
            return;
        }

        $catIds = [];
        $catCount = 0;
        $prodCount = 0;

        DB::transaction(function () use ($data, &$catIds, &$catCount, &$prodCount) {
            foreach ($data['categories'] ?? [] as $cat) {
                $model = Category::updateOrCreate(
                    ['name' => $cat['name']],
                    ['description' => $cat['description'] ?? null]
                );
                $catIds[$cat['name']] = $model->id;
                $catCount++;
            }

            foreach ($data['products'] ?? [] as $prod) {
                $categoryId = $catIds[$prod['category_name']] ?? null;
                if (! $categoryId) {
                    continue;
                }

                Product::updateOrCreate(
                    ['sku' => $prod['sku']],
                    [
                        'category_id' => $categoryId,
                        'name' => $prod['name'],
                        'unit' => $prod['unit'],
                        'cost_price' => $prod['cost_price'],
                        'selling_price' => $prod['selling_price'],
                        'stock' => $prod['stock'],
                        'minimum_stock' => $prod['minimum_stock'],
                        'is_active' => $prod['is_active'],
                    ]
                );
                $prodCount++;
            }
        });

        $this->command?->info("CatalogSeeder selesai: {$catCount} kategori dan {$prodCount} produk disinkronkan.");
    }
}
