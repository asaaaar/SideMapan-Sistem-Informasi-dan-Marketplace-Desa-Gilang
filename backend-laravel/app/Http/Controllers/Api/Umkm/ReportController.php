<?php

namespace App\Http\Controllers\Api\Umkm;

use App\Http\Controllers\Controller;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    // LAPORAN PENJUALAN UMKM
    public function index(Request $request)
    {
        $umkm = $request->user()->umkm;

        if (!$umkm) {
            return response()->json([
                'message' => 'Data UMKM tidak ditemukan.',
            ], 404);
        }

        $validated = $request->validate([
            'tanggal_mulai' => 'nullable|date',
            'tanggal_akhir' => 'nullable|date|after_or_equal:tanggal_mulai',
        ]);

        // Ambil penjualan produk milik UMKM yang sudah selesai
        // dan pembayarannya sudah disetujui oleh UMKM tersebut.
        $query = OrderItem::whereHas('product', function ($productQuery) use ($umkm) {
            $productQuery->where('umkm_id', $umkm->id);
        })
            ->where('status', 'selesai')
            ->where('status_pembayaran_umkm', 'disetujui');

        // Filter tanggal mulai berdasarkan tanggal pesanan
        if (!empty($validated['tanggal_mulai'])) {
            $query->whereHas('order', function ($orderQuery) use ($validated) {
                $orderQuery->whereDate(
                    'created_at',
                    '>=',
                    $validated['tanggal_mulai']
                );
            });
        }

        // Filter tanggal akhir berdasarkan tanggal pesanan
        if (!empty($validated['tanggal_akhir'])) {
            $query->whereHas('order', function ($orderQuery) use ($validated) {
                $orderQuery->whereDate(
                    'created_at',
                    '<=',
                    $validated['tanggal_akhir']
                );
            });
        }

        // Total pendapatan UMKM
        $totalPenjualan = (clone $query)->sum('subtotal');

        // Total jumlah produk terjual
        $totalProdukTerjual = (clone $query)->sum('quantity');

        // Total transaksi unik
        $totalTransaksi = (clone $query)
            ->distinct()
            ->count('order_id');

        // Rincian penjualan per produk
        $rincianProduk = (clone $query)
            ->select(
                'product_id',
                'nama_produk',
                DB::raw('SUM(quantity) as total_terjual'),
                DB::raw('SUM(subtotal) as total_penjualan')
            )
            ->groupBy('product_id', 'nama_produk')
            ->orderByDesc('total_penjualan')
            ->get();

        // Riwayat penjualan
        $riwayatPenjualan = (clone $query)
            ->with([
                'order.user',
                'product',
            ])
            ->latest()
            ->paginate(10);

        return response()->json([
            'message' => 'Laporan penjualan berhasil diambil.',
            'data' => [
                'nama_umkm' => $umkm->nama_umkm,
                'periode' => [
                    'tanggal_mulai' => $validated['tanggal_mulai'] ?? null,
                    'tanggal_akhir' => $validated['tanggal_akhir'] ?? null,
                ],
                'ringkasan' => [
                    'total_penjualan' => $totalPenjualan,
                    'total_produk_terjual' => $totalProdukTerjual,
                    'total_transaksi' => $totalTransaksi,
                ],
                'rincian_produk' => $rincianProduk,
                'riwayat_penjualan' => $riwayatPenjualan,
            ],
        ]);
    }
}
