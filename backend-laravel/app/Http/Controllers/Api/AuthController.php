<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Models\User;
use App\Models\Umkm;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    // REGISTER
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email',
            'phone' => 'nullable|string|max:20',
            'password' => 'required|string|min:8|confirmed',
            'role' => 'required|in:pembeli,umkm',

            'nama_umkm' => 'required_if:role,umkm|nullable|string|max:255',
            'no_telepon' => 'nullable|string|max:20',
            'alamat' => 'required_if:role,umkm|nullable|string',
            'tentang_umkm' => 'nullable|string',
        ]);

        $role = Role::where('slug', $validated['role'])->first();

        if (!$role) {
            return response()->json([
                'message' => 'Role tidak ditemukan.',
            ], 404);
        }

        $user = DB::transaction(function () use ($validated, $role) {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? null,
                'password' => Hash::make($validated['password']),
                'role_id' => $role->id,
                'is_active' => true,
            ]);

            if ($validated['role'] === 'umkm') {
                Umkm::create([
                    'user_id' => $user->id,
                    'nama_umkm' => $validated['nama_umkm'],
                    'no_telepon' => $validated['no_telepon'] ?? null,
                    'alamat' => $validated['alamat'],
                    'tentang_umkm' => $validated['tentang_umkm'] ?? null,
                    'status_verifikasi' => 'menunggu',
                ]);
            }

            return $user;
        });

        $token = $user->createToken('sidemapan-token')->plainTextToken;

        return response()->json([
            'message' => 'Registrasi berhasil.',
            'user' => $user->load('role', 'umkm'),
            'token' => $token,
        ], 201);
    }

    // LOGIN
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::with('role')
            ->where('email', $credentials['email'])
            ->first();

        if (!$user || !Hash::check($credentials['password'], $user->password)) {
            return response()->json([
                'message' => 'Email atau password salah.',
            ], 401);
        }

        if (!$user->is_active) {
            return response()->json([
                'message' => 'Akun kamu sedang dinonaktifkan.',
            ], 403);
        }

        $token = $user->createToken('sidemapan-token')->plainTextToken;

        return response()->json([
            'message' => 'Login berhasil.',
            'user' => $user,
            'token' => $token,
        ]);
    }

    // UPDATE PROFILE
public function updateProfile(Request $request)
{
    $validated = $request->validate([
        'name' => 'required|string|max:255',
        'phone' => 'nullable|string|max:20',
    ]);

    $user = $request->user();

    $user->update([
        'name' => $validated['name'],
        'phone' => $validated['phone'] ?? null,
    ]);

    return response()->json([
        'message' => 'Profil berhasil diperbarui.',
        'user' => $user->load('role', 'umkm'),
    ]);
}
    // LOGOUT
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logout berhasil.',
        ]);
    }
}
