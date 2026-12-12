<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Role;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        $role = Role::where('slug', 'admin')->first();

        if (!$role) {
            $role = Role::create([
                'name' => 'Admin',
                'slug' => 'admin',
            ]);
        }

        User::updateOrCreate(
            ['email' => 'admin@sidemapan.com'],
            [
                'name' => 'Administrator SideMapan',
                'phone' => '081234567890',
                'password' => Hash::make('admin12345'),
                'role_id' => $role->id,
                'is_active' => true,
            ]
        );
    }
}
