<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Umkm;
use Illuminate\Http\Request;

class UmkmController extends Controller
{
    // MENAMPILKAN SELURUH DATA UMKM
    public function index(Request $request)
    {
        $query = Umkm::with('user');

        // FILTER BERDASARKAN STATUS VERIFIKASI
        if ($request->filled('status_verifikasi')) {
            $query->where(
                'status_verifikasi',
                $request->status_verifikasi
            );
        }

        // PENCARIAN NAMA UMKM
        if ($request->filled('search')) {
            $search = $request->search;

            $query->where('nama_umkm', 'ilike', "%{$search}%");
        }

        $umkms = $query->latest()->paginate(10);

        return response()->json([
            'message' => 'Data UMKM berhasil diambil.',
            'data' => $umkms,
        ]);
    }

    // MELIHAT DETAIL UMKM
    public function show($id)
    {
        $umkm = Umkm::with([
            'user',
            'products.category',
        ])->findOrFail($id);

        return response()->json([
            'message' => 'Detail UMKM berhasil diambil.',
            'data' => $umkm,
        ]);
    }

    // MEMPERBARUI STATUS VERIFIKASI UMKM
    public function updateVerification(Request $request, $id)
    {
        $validated = $request->validate([
            'status_verifikasi' => 'required|in:disetujui,ditolak',
            'alasan_penolakan' => 'required_if:status_verifikasi,ditolak|nullable|string',
        ]);

        $umkm = Umkm::findOrFail($id);

        $umkm->update([
            'status_verifikasi' => $validated['status_verifikasi'],
            'alasan_penolakan' => $validated['status_verifikasi'] === 'ditolak'
                ? $validated['alasan_penolakan']
                : null,
        ]);

        return response()->json([
            'message' => 'Status verifikasi UMKM berhasil diperbarui.',
            'data' => $umkm->load('user'),
        ]);
    }
}
