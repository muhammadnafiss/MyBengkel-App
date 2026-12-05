<?php

namespace Tests\Feature;

use App\Models\CancellationRequest;
use App\Models\Category;
use App\Models\Product;
use App\Models\Role;
use App\Models\Transaction;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PosAndCancellationTest extends TestCase
{
    use RefreshDatabase;

    private User $owner;
    private User $kasir;
    private Product $product;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);

        $ownerRole = Role::where('name', 'owner')->firstOrFail();
        $kasirRole = Role::where('name', 'kasir')->firstOrFail();

        $this->owner = User::factory()->create(['role_id' => $ownerRole->id, 'is_active' => true]);
        $this->kasir = User::factory()->create(['role_id' => $kasirRole->id, 'is_active' => true]);

        $category = Category::create([
            'name' => 'Oli Mesin',
            'description' => 'Pelumas kendaraan',
            'is_active' => true,
        ]);

        $this->product = Product::create([
            'category_id' => $category->id,
            'sku' => 'OLI-001',
            'name' => 'Oli Yamalube 1L',
            'unit' => 'botol',
            'cost_price' => 40000,
            'selling_price' => 55000,
            'stock' => 10,
            'minimum_stock' => 2,
            'is_active' => true,
        ]);
    }

    public function test_kasir_can_checkout_with_cash_and_snapshot_cost_price(): void
    {
        $response = $this->actingAs($this->kasir)->postJson('/pos/checkout', [
            'items' => [
                ['product_id' => $this->product->id, 'quantity' => 2],
            ],
            'payment_method' => 'cash',
            'paid_amount' => 150000,
        ]);

        $response->assertCreated()
            ->assertJson([
                'payment_method' => 'cash',
                'total' => 110000,
                'paid_amount' => 150000,
                'change_amount' => 40000,
            ]);

        $this->assertEquals(8, $this->product->fresh()->stock);

        $this->assertDatabaseHas('transaction_details', [
            'product_id' => $this->product->id,
            'quantity' => 2,
            'unit_price' => 55000,
            'cost_price' => 40000,
            'subtotal' => 110000,
        ]);

        $this->assertDatabaseHas('stock_movements', [
            'product_id' => $this->product->id,
            'movement_type' => 'sale',
            'quantity' => -2,
            'stock_before' => 10,
            'stock_after' => 8,
        ]);
    }

    public function test_kasir_can_checkout_with_qris(): void
    {
        $response = $this->actingAs($this->kasir)->postJson('/pos/checkout', [
            'items' => [
                ['product_id' => $this->product->id, 'quantity' => 1],
            ],
            'payment_method' => 'qris',
            'paid_amount' => 55000,
        ]);

        $response->assertCreated()
            ->assertJson([
                'payment_method' => 'qris',
                'total' => 55000,
                'paid_amount' => 55000,
                'change_amount' => 0,
            ]);
    }

    public function test_checkout_fails_when_stock_is_insufficient(): void
    {
        $response = $this->actingAs($this->kasir)->postJson('/pos/checkout', [
            'items' => [
                ['product_id' => $this->product->id, 'quantity' => 99],
            ],
            'payment_method' => 'cash',
            'paid_amount' => 9999999,
        ]);

        $response->assertUnprocessable();
        $this->assertEquals(10, $this->product->fresh()->stock);
    }

    public function test_direct_cancel_by_owner_restores_stock_and_resolves_pending_request(): void
    {
        $checkout = $this->actingAs($this->kasir)->postJson('/pos/checkout', [
            'items' => [
                ['product_id' => $this->product->id, 'quantity' => 3],
            ],
            'payment_method' => 'cash',
            'paid_amount' => 200000,
        ])->assertCreated();

        $transactionId = $checkout->json('transaction_id');
        $transaction = Transaction::findOrFail($transactionId);

        // Kasir mengajukan pembatalan
        $this->actingAs($this->kasir)->post("/transactions/{$transaction->id}/request-cancellation", [
            'reason' => 'Pelanggan salah memilih ukuran oli.',
        ])->assertRedirect();

        $request = CancellationRequest::where('transaction_id', $transaction->id)->firstOrFail();
        $this->assertEquals('pending', $request->status);

        // Owner membatalkan langsung
        $this->actingAs($this->owner)->post("/transactions/{$transaction->id}/cancel", [
            'cancellation_reason' => 'Dibatalkan langsung oleh Owner.',
        ])->assertRedirect();

        $this->assertEquals('cancelled', $transaction->fresh()->status);
        $this->assertEquals(10, $this->product->fresh()->stock);
        $this->assertEquals('approved', $request->fresh()->status);
    }

    public function test_owner_can_approve_cancellation_request_and_restore_stock(): void
    {
        $checkout = $this->actingAs($this->kasir)->postJson('/pos/checkout', [
            'items' => [
                ['product_id' => $this->product->id, 'quantity' => 2],
            ],
            'payment_method' => 'transfer',
            'paid_amount' => 110000,
        ])->assertCreated();

        $transaction = Transaction::findOrFail($checkout->json('transaction_id'));

        $this->actingAs($this->kasir)->post("/transactions/{$transaction->id}/request-cancellation", [
            'reason' => 'Transaksi dobel di kasir.',
        ])->assertRedirect();

        $cancellationRequest = CancellationRequest::where('transaction_id', $transaction->id)->firstOrFail();

        $this->actingAs($this->owner)->post("/cancellation-requests/{$cancellationRequest->id}/approve", [
            'review_notes' => 'Disetujui, barang sudah dicek.',
        ])->assertRedirect();

        $this->assertEquals('cancelled', $transaction->fresh()->status);
        $this->assertEquals('approved', $cancellationRequest->fresh()->status);
        $this->assertEquals(10, $this->product->fresh()->stock);
    }
}
