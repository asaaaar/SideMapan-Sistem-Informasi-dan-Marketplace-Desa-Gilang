<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Umkm;
use App\Models\Product;
use App\Models\Order;
use App\Models\Aspiration;
use App\Models\Category;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    // DASHBOARD ADMIN
    public function admin()
    {
        // Produk per kategori
        $produkPerKategori = Category::query()
            ->leftJoin('products', 'categories.id', '=', 'products.category_id')
            ->select(
                'categories.id',
                'categories.nama_kategori'
            )
            ->selectRaw('COUNT(products.id) as total_produk')
            ->groupBy(
                'categories.id',
                'categories.nama_kategori'
            )
            ->orderBy('categories.nama_kategori')
            ->get();

        // Grafik pendapatan 6 bulan terakhir
        $awalPeriode = now()->subMonths(5)->startOfMonth();

        $pendapatanBulanan = DB::table('order_items as oi')
            ->join('orders as o', 'o.id', '=', 'oi.order_id')
            ->where('oi.status', 'selesai')
            ->where('oi.status_pembayaran_umkm', 'disetujui')
            ->where('o.created_at', '>=', $awalPeriode)
            ->selectRaw("
                TO_CHAR(o.created_at, 'YYYY-MM') as periode,
                COALESCE(SUM(oi.subtotal), 0) as total_pendapatan
            ")
            ->groupByRaw("TO_CHAR(o.created_at, 'YYYY-MM')")
            ->orderBy('periode')
            ->get()
            ->keyBy('periode');

        // Lengkapi bulan yang belum memiliki transaksi dengan nilai 0
        $grafikPendapatan = collect();

        for ($i = 5; $i >= 0; $i--) {
            $bulan = now()->subMonths($i)->format('Y-m');

            $grafikPendapatan->push([
                'periode' => $bulan,
                'label' => now()->subMonths($i)->translatedFormat('M Y'),
                'total_pendapatan' => (float) (
                    $pendapatanBulanan[$bulan]->total_pendapatan ?? 0
                ),
            ]);
        }

        // UMKM teratas berdasarkan penjualan bulan ini
        $umkmTeratas = DB::table('order_items as oi')
            ->join('products as p', 'p.id', '=', 'oi.product_id')
            ->join('umkms as u', 'u.id', '=', 'p.umkm_id')
            ->join('orders as o', 'o.id', '=', 'oi.order_id')
            ->where('oi.status', 'selesai')
            ->where('oi.status_pembayaran_umkm', 'disetujui')
            ->whereMonth('o.created_at', now()->month)
            ->whereYear('o.created_at', now()->year)
            ->select(
                'u.id',
                'u.nama_umkm'
            )
            ->selectRaw('
                COALESCE(SUM(oi.subtotal), 0) as total_penjualan,
                COALESCE(SUM(oi.quantity), 0) as total_produk_terjual,
                COUNT(DISTINCT oi.order_id) as total_transaksi
            ')
            ->groupBy('u.id', 'u.nama_umkm')
            ->orderByDesc('total_penjualan')
            ->limit(5)
            ->get();

        // Ringkasan dashboard
        return response()->json([
            'message' => 'Data dashboard admin berhasil diambil.',
            'data' => [
                'total_umkm' => Umkm::count(),

                'umkm_menunggu' => Umkm::where(
                    'status_verifikasi',
                    'menunggu'
                )->count(),

                'umkm_disetujui' => Umkm::where(
                    'status_verifikasi',
                    'disetujui'
                )->count(),

                'total_produk' => Product::count(),

                // Menghitung jumlah pesanan, bukan jumlah item produk
                'total_pesanan' => Order::count(),

                'total_aspirasi' => Aspiration::count(),

                'produk_per_kategori' => $produkPerKategori,

                'grafik_pendapatan' => $grafikPendapatan,

                'umkm_teratas' => $umkmTeratas,
            ],
        ]);
    }

    // DASHBOARD PELAKU UMKM
    public function umkm(Request $request)
    {
        $user = $request->user();
        $umkm = $user->umkm;

        if (!$umkm) {
            return response()->json([
                'message' => 'Data UMKM tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'message' => 'Data dashboard UMKM berhasil diambil.',
            'data' => [
                'nama_umkm' => $umkm->nama_umkm,
                'status_verifikasi' => $umkm->status_verifikasi,
                'total_produk' => Product::where(
                    'umkm_id',
                    $umkm->id
                )->count(),

                'total_pesanan' => Order::whereHas(
                    'items.product',
                    function ($query) use ($umkm) {
                        $query->where('umkm_id', $umkm->id);
                    }
                )->count(),
            ],
        ]);
    }

    // DASHBOARD PEMBELI
    public function pembeli(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'message' => 'Data dashboard pembeli berhasil diambil.',
            'data' => [
                'nama_pembeli' => $user->name,
                'total_pesanan' => Order::where(
                    'user_id',
                    $user->id
                )->count(),

                'total_aspirasi' => Aspiration::where(
                    'user_id',
                    $user->id
                )->count(),
            ],
        ]);
    }
}
