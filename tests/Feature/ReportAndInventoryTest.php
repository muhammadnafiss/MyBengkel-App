<?php

namespace Tests\Feature;

use App\Models\CancellationRequest;
use App\Models\Product;
use App\Models\Role;
use App\Models\Transaction;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReportAndInventoryTest extends TestCase
{
    use RefreshDatabase;

    private User $owner;
    private User $kasir;
    private User $gudang;
    private Product $product;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);

        $this->owner = User::factory()->create([
            'role_id' => Role::where('name', 'owner')->firstOrFail()->id,
            'is_active' => true,
        ]);
        $this->kasir = User::factory()->create([
            'role_id' => Role::where('name', 'kasir')->firstOrFail()->id,
            'is_active' => true,
        ]);
        $this->gudang = User::factory()->create([
            'role_id' => Role::where('name', 'gudang')->firstOrFail()->id,
            'is_active' => true,
        ]);

        $this->product = Product::create([
            'sku' => 'BUSI-001',
            'name' => 'Busi NGK',
            'unit' => 'pcs',
            'cost_price' => 15000,
            'selling_price' => 25000,
            'stock' => 5,
            'minimum_stock' => 2,
            'is_active' => true,
        ]);
    }

    public function test_gudang_can_record_stock_movements_and_prevent_negative_stock(): void
    {
        $this->actingAs($this->gudang)->post('/stock-movements', [
            'product_id' => $this->product->id,
            'movement_type' => 'incoming',
            'quantity' => 10,
            'notes' => 'Restok supplier',
        ])->assertRedirect(route('stock-movements.index'));

        $this->assertEquals(15, $this->product->fresh()->stock);

        // Tidak boleh keluar melebihi stok
        $this->actingAs($this->gudang)->post('/stock-movements', [
            'product_id' => $this->product->id,
            'movement_type' => 'outgoing',
            'quantity' => 50,
            'notes' => 'Retur rusak',
        ])->assertSessionHasErrors('quantity');

        $this->assertEquals(15, $this->product->fresh()->stock);
    }

    public function test_owner_can_export_sales_report_csv(): void
    {
        $this->actingAs($this->kasir)->postJson('/pos/checkout', [
            'items' => [
                ['product_id' => $this->product->id, 'quantity' => 2],
            ],
            'payment_method' => 'cash',
            'paid_amount' => 50000,
        ])->assertCreated();

        $today = now()->toDateString();

        $response = $this->actingAs($this->owner)
            ->get("/reports/export?start_date={$today}&end_date={$today}");

        $response->assertOk();
        $this->assertStringContainsString('text/csv', (string) $response->headers->get('content-type'));

        $content = $response->streamedContent();
        $this->assertStringContainsString('Nomor Invoice', $content);
        $this->assertStringContainsString('50000', $content);
        $this->assertStringContainsString('20000', $content); // Estimasi laba: (25000 - 15000) * 2
    }

    public function test_owner_cannot_delete_employee_with_cancellation_request(): void
    {
        $trx = Transaction::create([
            'invoice_number' => 'TRX-TEST-001',
            'user_id' => $this->owner->id,
            'total' => 25000,
            'payment_method' => 'cash',
            'paid_amount' => 25000,
            'change_amount' => 0,
            'status' => 'completed',
        ]);

        CancellationRequest::create([
            'transaction_id' => $trx->id,
            'requested_by' => $this->kasir->id,
            'reason' => 'Pengajuan pembatalan uji',
            'status' => 'pending',
        ]);

        $response = $this->actingAs($this->owner)->delete("/employees/{$this->kasir->id}");

        $response->assertRedirect(route('employees.index'))
            ->assertSessionHas('error');

        $this->assertDatabaseHas('users', ['id' => $this->kasir->id]);
    }
}
