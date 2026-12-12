<?php

namespace App\Http\Controllers\Api\Umkm;

use App\Http\Controllers\Controller;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PaymentController extends Controller
{
    // KONFIRMASI PEMBAYARAN PER ITEM OLEH UMKM
    public function updateItemPaymentStatus(Request $request, $orderItemId)
    {
        $validated = $request->validate([
            'status' => 'required|in:disetujui,ditolak',
            'catatan_pembayaran' => 'nullable|string|max:1000',
        ]);

        if (
            $validated['status'] === 'ditolak' &&
            empty($validated['catatan_pembayaran'])
        ) {
            throw ValidationException::withMessages([
                'catatan_pembayaran' => 'Catatan penolakan pembayaran wajib diisi.',
            ]);
        }

        $umkm = $request->user()->umkm;

        if (!$umkm) {
            return response()->json([
                'message' => 'Data UMKM tidak ditemukan.',
            ], 404);
        }

        $item = DB::transaction(function () use (
            $umkm,
            $validated,
            $orderItemId,
            $request
        ) {
            $item = OrderItem::whereHas('product.umkm', function ($query) use ($umkm) {
                $query->where('id', $umkm->id);
            })
                ->with('order.payment')
                ->lockForUpdate()
                ->findOrFail($orderItemId);

            // Pastikan pesanan sudah memiliki data pembayaran
            if (!$item->order || !$item->order->payment) {
                throw ValidationException::withMessages([
                    'payment' => 'Pembayaran untuk pesanan ini belum dibuat.',
                ]);
            }

            // Pembayaran per item hanya boleh dikonfirmasi sekali
            if ($item->status_pembayaran_umkm !== 'menunggu') {
                throw ValidationException::withMessages([
                    'status' => 'Pembayaran produk ini sudah dikonfirmasi sebelumnya.',
                ]);
            }

            $item->update([
                'status_pembayaran_umkm' => $validated['status'],
                'pembayaran_dikonfirmasi_oleh' => $request->user()->id,
                'tanggal_konfirmasi_pembayaran' => now(),
                'catatan_pembayaran' => $validated['catatan_pembayaran'] ?? null,
            ]);

            return $item->fresh()->load('product', 'order.payment');
        });

        return response()->json([
            'message' => $validated['status'] === 'disetujui'
                ? 'Pembayaran produk berhasil disetujui.'
                : 'Pembayaran produk berhasil ditolak.',
            'data' => $item,
        ]);
    }
}
