<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $ownerRole = Role::where('name', 'owner')->first();
        $kasirRole = Role::where('name', 'kasir')->first();
        $gudangRole = Role::where('name', 'gudang')->first();

        $accounts = [
            [
                'username' => 'owner',
                'name' => 'Owner Bengkel',
                'email' => 'owner@bengkel.test',
                'password' => 'password',
                'role_id' => $ownerRole?->id,
                'is_active' => true,
            ],
            [
                'username' => 'kasir',
                'name' => 'Kasir Bengkel',
                'email' => 'kasir@bengkel.test',
                'password' => 'password',
                'role_id' => $kasirRole?->id,
                'is_active' => true,
            ],
            [
                'username' => 'gudang',
                'name' => 'Admin Gudang',
                'email' => 'gudang@bengkel.test',
                'password' => 'password',
                'role_id' => $gudangRole?->id,
                'is_active' => true,
            ],
        ];

        foreach ($accounts as $account) {
            if (!$account['role_id']) {
                continue;
            }

            User::firstOrCreate(
                ['email' => $account['email']],
                $account
            );
        }
    }
}
