<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use RuntimeException;

class AdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $email = config('services.admin.email');
        $password = config('services.admin.password');

        if (!is_string($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new RuntimeException('Set a valid ADMIN_EMAIL in the backend environment before seeding the administrator.');
        }

        if (!is_string($password) || strlen($password) < 12) {
            throw new RuntimeException('Set an ADMIN_PASSWORD of at least 12 characters in the backend environment before seeding the administrator.');
        }

        User::firstOrCreate(
            ['email' => strtolower($email)],
            [
                'name' => 'Administrator',
                'password' => Hash::make($password),
                'role' => 'admin',
                'status' => 'active',
            ],
        );
    }
}
