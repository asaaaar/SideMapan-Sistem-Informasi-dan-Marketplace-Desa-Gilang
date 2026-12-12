<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    // Menampilkan seluruh pengguna
    public function index(Request $request)
    {
        $users = User::with('role:id,name,slug')
            ->when($request->filled('role'), function ($query) use ($request) {
                $query->whereHas('role', function ($role) use ($request) {
                    $role->where('slug', $request->role);
                });
            })
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->search;

                $query->where(function ($q) use ($search) {
                    $q->where('name', 'ilike', "%{$search}%")
                      ->orWhere('email', 'ilike', "%{$search}%")
                      ->orWhere('phone', 'ilike', "%{$search}%");
                });
            })
            ->latest()
            ->paginate(10);

        return response()->json([
            'message' => 'Daftar pengguna berhasil diambil.',
            'data' => $users,
        ]);
    }

    // Menampilkan detail pengguna
    public function show($id)
    {
        $user = User::with([
            'role',
            'umkm',
        ])->findOrFail($id);

        return response()->json([
            'message' => 'Detail pengguna berhasil diambil.',
            'data' => $user,
        ]);
    }

    // Mengaktifkan atau menonaktifkan akun
    public function updateStatus(Request $request, $id)
    {
        $validated = $request->validate([
            'is_active' => 'required|boolean',
        ]);

        $user = User::findOrFail($id);

        // Admin tidak boleh menonaktifkan akunnya sendiri
        if ($user->id === $request->user()->id) {
            return response()->json([
                'message' => 'Admin tidak dapat mengubah status akunnya sendiri.',
            ], 422);
        }

        $user->update([
            'is_active' => $validated['is_active'],
        ]);

        return response()->json([
            'message' => $validated['is_active']
                ? 'Akun berhasil diaktifkan.'
                : 'Akun berhasil dinonaktifkan.',
            'data' => $user,
        ]);
    }
}
