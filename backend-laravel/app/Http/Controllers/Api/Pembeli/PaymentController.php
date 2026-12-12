<?php

namespace App\Http\Controllers\Api\Pembeli;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PaymentController extends Controller
{
    // MEMBUAT PEMBAYARAN
    public function store(Request $request, $orderId)
    {
        $validated = $request->validate([
            'metode_pembayaran' => 'required|in:transfer,tunai',
            'bukti_pembayaran' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        if (
            $validated['metode_pembayaran'] === 'transfer' &&
            !$request->hasFile('bukti_pembayaran')
        ) {
            return response()->json([
                'message' => 'Bukti transfer wajib diunggah.',
            ], 422);
        }

        $result = DB::transaction(function () use (
            $request,
            $validated,
            $orderId
        ) {
            $order = Order::with('umkm')
                ->where('user_id', $request->user()->id)
                ->lockForUpdate()
                ->findOrFail($orderId);

            if ($order->status !== 'menunggu') {
                return [
                    'error' => 'Pesanan ini tidak dapat dibayar.',
                    'code' => 422,
                ];
            }

            if (Payment::where('order_id', $order->id)->exists()) {
                return [
                    'error' => 'Pembayaran untuk pesanan ini sudah dibuat.',
                    'code' => 422,
                ];
            }

            $umkm = $order->umkm;

            if (!$umkm) {
                return [
                    'error' => 'Data UMKM pemilik pesanan tidak ditemukan.',
                    'code' => 422,
                ];
            }

            if ($validated['metode_pembayaran'] === 'transfer') {
                if (
                    !$umkm->nama_bank ||
                    !$umkm->nomor_rekening ||
                    !$umkm->atas_nama_rekening
                ) {
                    return [
                        'error' => 'UMKM belum melengkapi informasi rekening.',
                        'code' => 422,
                    ];
                }
            }

            $bukti = null;

            if ($request->hasFile('bukti_pembayaran')) {
                $bukti = $request->file('bukti_pembayaran')
                    ->store('payments', 'public');
            }

            $payment = Payment::create([
                'order_id' => $order->id,
                'metode_pembayaran' => $validated['metode_pembayaran'],
                'jumlah_bayar' => $order->total_harga,
                'bukti_pembayaran' => $bukti,
                'status' => 'menunggu',
                'tanggal_bayar' => now(),

                // Snapshot rekening UMKM
                'nama_bank' => $validated['metode_pembayaran'] === 'transfer'
                    ? $umkm->nama_bank
                    : null,

                'nomor_rekening' => $validated['metode_pembayaran'] === 'transfer'
                    ? $umkm->nomor_rekening
                    : null,

                'atas_nama_rekening' => $validated['metode_pembayaran'] === 'transfer'
                    ? $umkm->atas_nama_rekening
                    : null,
            ]);

            return [
                'payment' => $payment->load('order.umkm'),
            ];
        });

        if (isset($result['error'])) {
            return response()->json([
                'message' => $result['error'],
            ], $result['code']);
        }

        return response()->json([
            'message' => 'Pembayaran berhasil dikirim dan menunggu konfirmasi.',
            'data' => $result['payment'],
        ], 201);
    }

    // MELIHAT DETAIL PEMBAYARAN
    public function show(Request $request, $orderId)
    {
        $order = Order::where('user_id', $request->user()->id)
            ->with('payment')
            ->findOrFail($orderId);

        if (!$order->payment) {
            return response()->json([
                'message' => 'Pembayaran belum dibuat.',
            ], 404);
        }

        return response()->json([
            'message' => 'Detail pembayaran berhasil diambil.',
            'data' => $order->payment,
        ]);
    }
}
