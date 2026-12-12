<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    public function index(Request $request)
    {
        $validated = $request->validate([
            'tanggal_mulai' => 'nullable|date',
            'tanggal_akhir' => 'nullable|date|after_or_equal:tanggal_mulai',
        ]);

        // Query dasar penjualan seluruh UMKM
        $query = DB::table('order_items as oi')
            ->join('orders as o', 'o.id', '=', 'oi.order_id')
            ->join('products as p', 'p.id', '=', 'oi.product_id')
            ->join('umkms as u', 'u.id', '=', 'p.umkm_id')
            ->where('oi.status', 'selesai')
            ->where('oi.status_pembayaran_umkm', 'disetujui');

        // Filter tanggal
        if (!empty($validated['tanggal_mulai'])) {
            $query->whereDate(
                'o.created_at',
                '>=',
                $validated['tanggal_mulai']
            );
        }

        if (!empty($validated['tanggal_akhir'])) {
            $query->whereDate(
                'o.created_at',
                '<=',
                $validated['tanggal_akhir']
            );
        }

        // Ringkasan penjualan
        $ringkasan = (clone $query)
            ->selectRaw('
                COALESCE(SUM(oi.subtotal), 0) as total_penjualan,
                COALESCE(SUM(oi.quantity), 0) as total_produk_terjual,
                COUNT(DISTINCT oi.order_id) as total_transaksi
            ')
            ->first();

        // Rekap penjualan per UMKM
        $penjualanUmkm = (clone $query)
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
            ->get();

        // Produk terlaris
        $produkTerlaris = (clone $query)
            ->select(
                'p.id',
                'p.nama_produk',
                'u.nama_umkm'
            )
            ->selectRaw('
                COALESCE(SUM(oi.quantity), 0) as total_terjual,
                COALESCE(SUM(oi.subtotal), 0) as total_penjualan
            ')
            ->groupBy(
                'p.id',
                'p.nama_produk',
                'u.nama_umkm'
            )
            ->orderByDesc('total_terjual')
            ->limit(10)
            ->get();

        // Riwayat penjualan
        $riwayatPenjualan = OrderItem::with([
                'order.user',
                'product.umkm',
            ])
            ->where('status', 'selesai')
            ->where('status_pembayaran_umkm', 'disetujui')
            ->whereHas('product.umkm')
            ->when(
                !empty($validated['tanggal_mulai']),
                function ($q) use ($validated) {
                    $q->whereHas('order', function ($order) use ($validated) {
                        $order->whereDate(
                            'created_at',
                            '>=',
                            $validated['tanggal_mulai']
                        );
                    });
                }
            )
            ->when(
                !empty($validated['tanggal_akhir']),
                function ($q) use ($validated) {
                    $q->whereHas('order', function ($order) use ($validated) {
                        $order->whereDate(
                            'created_at',
                            '<=',
                            $validated['tanggal_akhir']
                        );
                    });
                }
            )
            ->latest()
            ->paginate(10);

        return response()->json([
            'message' => 'Laporan penjualan admin berhasil diambil.',

            'periode' => [
                'tanggal_mulai' => $validated['tanggal_mulai'] ?? null,
                'tanggal_akhir' => $validated['tanggal_akhir'] ?? null,
            ],

            'ringkasan' => $ringkasan,

            'penjualan_per_umkm' => $penjualanUmkm,

            'produk_terlaris' => $produkTerlaris,

            'riwayat_penjualan' => $riwayatPenjualan,
        ]);
    }
}
