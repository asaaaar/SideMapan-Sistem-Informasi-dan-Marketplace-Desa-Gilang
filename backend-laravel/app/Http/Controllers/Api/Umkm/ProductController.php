<?php

namespace App\Http\Controllers\Api\Umkm;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    // MENAMPILKAN PRODUK MILIK UMKM
    public function index(Request $request)
    {
        $umkm = $request->user()->umkm;

        if (!$umkm) {
            return response()->json([
                'message' => 'Data UMKM tidak ditemukan.',
            ], 404);
        }

        $products = Product::with('category')
            ->where('umkm_id', $umkm->id)
            ->latest()
            ->paginate(10);

        return response()->json([
            'message' => 'Data produk berhasil diambil.',
            'data' => $products,
        ]);
    }

    // MENAMBAHKAN PRODUK
    public function store(Request $request)
    {
        $umkm = $request->user()->umkm;

        if (!$umkm) {
            return response()->json([
                'message' => 'Data UMKM tidak ditemukan.',
            ], 404);
        }

        if ($umkm->status_verifikasi !== 'disetujui') {
            return response()->json([
                'message' => 'UMKM belum disetujui. Kamu belum dapat menambahkan produk.',
            ], 403);
        }

        $validated = $request->validate([
            'category_id' => 'nullable|exists:categories,id',
            'nama_produk' => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'harga' => 'required|numeric|min:0',
            'stok' => 'required|integer|min:0',
            'gambar' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        $gambar = null;

        if ($request->hasFile('gambar')) {
            $gambar = $request->file('gambar')
                ->store('products', 'public');
        }

        $product = Product::create([
            'umkm_id' => $umkm->id,
            'category_id' => $validated['category_id'] ?? null,
            'nama_produk' => $validated['nama_produk'],
            'deskripsi' => $validated['deskripsi'] ?? null,
            'harga' => $validated['harga'],
            'stok' => $validated['stok'],
            'gambar' => $gambar,
            'status' => 'aktif',
        ]);

        return response()->json([
            'message' => 'Produk berhasil ditambahkan.',
            'data' => $product->load('category'),
        ], 201);
    }

    // MELIHAT DETAIL PRODUK
    public function show(Request $request, $id)
    {
        $umkm = $request->user()->umkm;

        if (!$umkm) {
            return response()->json([
                'message' => 'Data UMKM tidak ditemukan.',
            ], 404);
        }

        $product = Product::with('category')
            ->where('umkm_id', $umkm->id)
            ->findOrFail($id);

        return response()->json([
            'message' => 'Detail produk berhasil diambil.',
            'data' => $product,
        ]);
    }

    // MEMPERBARUI PRODUK
    public function update(Request $request, $id)
    {
        $umkm = $request->user()->umkm;

        if (!$umkm) {
            return response()->json([
                'message' => 'Data UMKM tidak ditemukan.',
            ], 404);
        }

        $product = Product::where('umkm_id', $umkm->id)
            ->findOrFail($id);

        $validated = $request->validate([
            'category_id' => 'nullable|exists:categories,id',
            'nama_produk' => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'harga' => 'required|numeric|min:0',
            'stok' => 'required|integer|min:0',
            'gambar' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        if ($request->hasFile('gambar')) {
            if ($product->gambar) {
                Storage::disk('public')->delete($product->gambar);
            }

            $validated['gambar'] = $request->file('gambar')
                ->store('products', 'public');
        }

        $product->update($validated);

        return response()->json([
            'message' => 'Produk berhasil diperbarui.',
            'data' => $product->fresh()->load('category'),
        ]);
    }

    // MENGUBAH STATUS PRODUK
    public function toggleStatus(Request $request, $id)
    {
        $umkm = $request->user()->umkm;

        if (!$umkm) {
            return response()->json([
                'message' => 'Data UMKM tidak ditemukan.',
            ], 404);
        }

        $product = Product::where('umkm_id', $umkm->id)
            ->findOrFail($id);

        $product->update([
            'status' => $product->status === 'aktif'
                ? 'nonaktif'
                : 'aktif',
        ]);

        return response()->json([
            'message' => 'Status produk berhasil diperbarui.',
            'data' => $product,
        ]);
    }

    // MENGHAPUS PRODUK
    public function destroy(Request $request, $id)
    {
        $umkm = $request->user()->umkm;

        if (!$umkm) {
            return response()->json([
                'message' => 'Data UMKM tidak ditemukan.',
            ], 404);
        }

        $product = Product::where('umkm_id', $umkm->id)
            ->findOrFail($id);

        if ($product->gambar) {
            Storage::disk('public')->delete($product->gambar);
        }

        $product->delete();

        return response()->json([
            'message' => 'Produk berhasil dihapus.',
        ]);
    }
}
