<?php

namespace App\Http\Controllers\Api\Pembeli;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class MarketplaceController extends Controller
{
    // MENAMPILKAN PRODUK MARKETPLACE
    public function index(Request $request)
    {
        $query = Product::with([
            'category',
            'umkm',
        ])
        ->where('status', 'aktif')
        ->whereHas('umkm', function ($q) {
            $q->where('status_verifikasi', 'disetujui');
        });

        // PENCARIAN PRODUK
        if ($request->filled('search')) {
            $search = $request->search;

            $query->where('nama_produk', 'ilike', "%{$search}%");
        }

        // FILTER KATEGORI
        if ($request->filled('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        // FILTER HARGA MINIMUM
        if ($request->filled('min_price')) {
            $query->where('harga', '>=', $request->min_price);
        }

        // FILTER HARGA MAKSIMUM
        if ($request->filled('max_price')) {
            $query->where('harga', '<=', $request->max_price);
        }

        // PENGURUTAN PRODUK
        switch ($request->get('sort', 'terbaru')) {
            case 'termurah':
                $query->orderBy('harga', 'asc');
                break;

            case 'termahal':
                $query->orderBy('harga', 'desc');
                break;

            case 'terbaru':
            default:
                $query->latest();
                break;
        }

        $products = $query->paginate(12);

        return response()->json([
            'message' => 'Produk marketplace berhasil diambil.',
            'data' => $products,
        ]);
    }

    // MELIHAT DETAIL PRODUK
    public function show($id)
    {
        $product = Product::with([
            'category',
            'umkm',
        ])
        ->where('status', 'aktif')
        ->whereHas('umkm', function ($q) {
            $q->where('status_verifikasi', 'disetujui');
        })
        ->findOrFail($id);

        return response()->json([
            'message' => 'Detail produk berhasil diambil.',
            'data' => $product,
        ]);
    }
}
