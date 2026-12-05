<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('transaction_details', function (Blueprint $table) {
            if (!Schema::hasColumn('transaction_details', 'cost_price')) {
                $table->decimal('cost_price', 15, 2)->default(0)->after('unit_price');
            }
        });

        Schema::table('transactions', function (Blueprint $table) {
            $table->index(['status', 'created_at'], 'idx_transactions_status_created_at');
            $table->index(['user_id', 'status', 'created_at'], 'idx_transactions_user_status_created_at');
        });

        Schema::table('stock_movements', function (Blueprint $table) {
            $table->index(['movement_type', 'created_at'], 'idx_stock_movements_type_created_at');
        });

        Schema::table('products', function (Blueprint $table) {
            $table->index(['is_active', 'stock'], 'idx_products_active_stock');
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropIndex('idx_products_active_stock');
        });

        Schema::table('stock_movements', function (Blueprint $table) {
            $table->dropIndex('idx_stock_movements_type_created_at');
        });

        Schema::table('transactions', function (Blueprint $table) {
            $table->dropIndex('idx_transactions_status_created_at');
            $table->dropIndex('idx_transactions_user_status_created_at');
        });

        Schema::table('transaction_details', function (Blueprint $table) {
            if (Schema::hasColumn('transaction_details', 'cost_price')) {
                $table->dropColumn('cost_price');
            }
        });
    }
};
