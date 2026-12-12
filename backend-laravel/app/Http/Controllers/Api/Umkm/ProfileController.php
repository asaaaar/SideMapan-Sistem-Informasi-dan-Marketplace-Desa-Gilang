<?php

namespace App\Http\Controllers\Api\Umkm;

use App\Http\Controllers\Controller;
use App\Models\Umkm;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProfileController extends Controller
{
    // Menampilkan profil UMKM milik pengguna yang login
    public function show(Request $request)
    {
        $umkm = Umkm::where('user_id', $request->user()->id)
            ->with('user:id,name,email,phone')
            ->first();

        if (!$umkm) {
            return response()->json([
                'message' => 'Profil UMKM tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'message' => 'Profil UMKM berhasil diambil.',
            'data' => $umkm,
        ]);
    }

    // Memperbarui profil UMKM
    public function update(Request $request)
    {
        $umkm = Umkm::where('user_id', $request->user()->id)->first();

        if (!$umkm) {
            return response()->json([
                'message' => 'Profil UMKM tidak ditemukan.',
            ], 404);
        }

        $validated = $request->validate([
            // Informasi toko
            'nama_umkm' => 'sometimes|required|string|max:255',
            'no_telepon' => 'sometimes|nullable|string|max:20',
            'alamat' => 'sometimes|required|string',
            'tentang_umkm' => 'sometimes|nullable|string',

            // Foto toko
            'foto_umkm' => 'sometimes|nullable|image|mimes:jpg,jpeg,png,webp|max:2048',

            // Rekening pembayaran
            'nama_bank' => 'sometimes|nullable|string|max:100',
            'nomor_rekening' => 'sometimes|nullable|string|max:50',
            'atas_nama_rekening' => 'sometimes|nullable|string|max:255',
        ]);

        // Upload foto baru jika tersedia
        if ($request->hasFile('foto_umkm')) {

            // Hapus foto lama jika tersedia
            if ($umkm->foto_umkm) {
                Storage::disk('public')->delete($umkm->foto_umkm);
            }

            // Simpan foto baru
            $validated['foto_umkm'] = $request->file('foto_umkm')
                ->store('umkm', 'public');
        }

        // Simpan perubahan profil dan rekening
        $umkm->update($validated);

        return response()->json([
            'message' => 'Profil UMKM berhasil diperbarui.',
            'data' => $umkm->fresh()->load('user:id,name,email,phone'),
        ]);
    }
}
