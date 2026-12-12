<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Aspiration;
use Illuminate\Http\Request;

class AspirationController extends Controller
{
    // Menampilkan seluruh aspirasi dan pengaduan
    public function index(Request $request)
    {
        $aspirations = Aspiration::with(['user:id,name,email'])
            ->when($request->filled('status'), function ($query) use ($request) {
                $query->where('status', $request->status);
            })
            ->when($request->filled('jenis'), function ($query) use ($request) {
                $query->where('jenis', $request->jenis);
            })
            ->latest()
            ->paginate(10);

        return response()->json([
            'message' => 'Daftar aspirasi berhasil diambil.',
            'data' => $aspirations,
        ]);
    }

    // Menampilkan detail aspirasi
    public function show($id)
    {
        $aspiration = Aspiration::with([
            'user:id,name,email,phone',
            'admin:id,name',
        ])->findOrFail($id);

        return response()->json([
            'message' => 'Detail aspirasi berhasil diambil.',
            'data' => $aspiration,
        ]);
    }

    // Mengubah status dan memberikan balasan
    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'status' => 'required|in:menunggu,diproses,selesai',
            'balasan_admin' => 'nullable|string',
        ]);

        $aspiration = Aspiration::findOrFail($id);

        $aspiration->update([
            'status' => $validated['status'],
            'balasan_admin' => $validated['balasan_admin'] ?? $aspiration->balasan_admin,
            'dijawab_oleh' => $request->user()->id,
            'tanggal_dijawab' => now(),
        ]);

        return response()->json([
            'message' => 'Aspirasi berhasil diperbarui.',
            'data' => $aspiration->load(['user:id,name,email', 'admin:id,name']),
        ]);
    }
}
