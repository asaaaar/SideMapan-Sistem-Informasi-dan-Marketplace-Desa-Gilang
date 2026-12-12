<?php

namespace App\Http\Controllers\Api\Pembeli;

use App\Http\Controllers\Controller;
use App\Models\Aspiration;
use Illuminate\Http\Request;

class AspirationController extends Controller
{
    // Menampilkan daftar aspirasi milik pembeli yang sedang login
    public function index(Request $request)
    {
        $aspirations = Aspiration::where('user_id', $request->user()->id)
            ->latest()
            ->paginate(10);

        return response()->json([
            'message' => 'Daftar aspirasi berhasil diambil.',
            'data' => $aspirations,
        ]);
    }

    // Menyimpan aspirasi atau pengaduan baru
    public function store(Request $request)
    {
        $validated = $request->validate([
            'judul' => 'required|string|max:255',
            'jenis' => 'required|in:aspirasi,pengaduan',
            'isi' => 'required|string',
        ]);

        $aspiration = Aspiration::create([
            'user_id' => $request->user()->id,
            'judul' => $validated['judul'],
            'jenis' => $validated['jenis'],
            'isi' => $validated['isi'],
            'status' => 'menunggu',
        ]);

        return response()->json([
            'message' => 'Aspirasi berhasil dikirim.',
            'data' => $aspiration,
        ], 201);
    }

    // Menampilkan detail aspirasi milik pembeli
    public function show(Request $request, $id)
    {
        $aspiration = Aspiration::where('user_id', $request->user()->id)
            ->findOrFail($id);

        return response()->json([
            'message' => 'Detail aspirasi berhasil diambil.',
            'data' => $aspiration,
        ]);
    }
}
