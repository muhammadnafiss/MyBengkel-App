<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthAndRbacTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
    }

    private function createUserWithRole(string $roleName, bool $isActive = true): User
    {
        $role = Role::where('name', $roleName)->firstOrFail();

        return User::factory()->create([
            'username' => $roleName . '_' . fake()->unique()->numberBetween(1, 9999),
            'role_id' => $role->id,
            'is_active' => $isActive,
            'password' => 'password123',
        ]);
    }

    public function test_user_can_login_with_username_and_logout(): void
    {
        $user = $this->createUserWithRole('kasir');

        $response = $this->post('/login', [
            'login' => $user->username,
            'password' => 'password123',
        ]);

        $response->assertRedirect(route('dashboard'));
        $this->assertAuthenticatedAs($user);

        $this->post('/logout')->assertRedirect(route('login'));
        $this->assertGuest();
    }

    public function test_inactive_user_cannot_login(): void
    {
        $user = $this->createUserWithRole('kasir', false);

        $response = $this->post('/login', [
            'login' => $user->email,
            'password' => 'password123',
        ]);

        $response->assertSessionHasErrors('login');
        $this->assertGuest();
    }

    public function test_rbac_enforces_role_boundaries(): void
    {
        $owner = $this->createUserWithRole('owner');
        $kasir = $this->createUserWithRole('kasir');
        $gudang = $this->createUserWithRole('gudang');

        // Owner memiliki akses penuh
        $this->actingAs($owner)->get('/dashboard')->assertOk();
        $this->actingAs($owner)->get('/products')->assertOk();
        $this->actingAs($owner)->get('/pos')->assertOk();
        $this->actingAs($owner)->get('/stock-movements')->assertOk();
        $this->actingAs($owner)->get('/reports')->assertOk();

        // Kasir hanya akses dashboard, POS, dan transaksi
        $this->actingAs($kasir)->get('/dashboard')->assertOk();
        $this->actingAs($kasir)->get('/pos')->assertOk();
        $this->actingAs($kasir)->get('/transactions')->assertOk();
        $this->actingAs($kasir)->get('/products')->assertForbidden();
        $this->actingAs($kasir)->get('/reports')->assertForbidden();
        $this->actingAs($kasir)->get('/stock-movements')->assertForbidden();

        // Gudang hanya akses dashboard dan pergerakan stok
        $this->actingAs($gudang)->get('/dashboard')->assertOk();
        $this->actingAs($gudang)->get('/stock-movements')->assertOk();
        $this->actingAs($gudang)->get('/pos')->assertForbidden();
        $this->actingAs($gudang)->get('/products')->assertForbidden();
    }
}
