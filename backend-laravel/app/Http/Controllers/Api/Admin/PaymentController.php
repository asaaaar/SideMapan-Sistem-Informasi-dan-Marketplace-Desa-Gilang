<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PaymentController extends Controller
{
    // MELIHAT DAFTAR PEMBAYARAN
    public function index(Request $request)
    {
        $payments = Payment::with([
            'order.user',
            'order.items',
            'admin',
        ])
            ->when($request->status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->latest()
            ->paginate(10);

        return response()->json([
            'message' => 'Data pembayaran berhasil diambil.',
            'data' => $payments,
        ]);
    }

    // MELIHAT DETAIL PEMBAYARAN
    public function show($id)
    {
        $payment = Payment::with([
            'order.user',
            'order.items',
            'admin',
        ])->findOrFail($id);

        return response()->json([
            'message' => 'Detail pembayaran berhasil diambil.',
            'data' => $payment,
        ]);
    }

    // KONFIRMASI PEMBAYARAN
    public function updateStatus(Request $request, $id)
    {
        $validated = $request->validate([
            'status' => 'required|in:disetujui,ditolak',
            'catatan_admin' => 'nullable|string',
        ]);

        if (
            $validated['status'] === 'ditolak' &&
            empty($validated['catatan_admin'])
        ) {
            return response()->json([
                'message' => 'Catatan penolakan wajib diisi.',
            ], 422);
        }

        $payment = DB::transaction(function () use ($request, $validated, $id) {

            $payment = Payment::with('order')
                ->lockForUpdate()
                ->findOrFail($id);

            if ($payment->status !== 'menunggu') {
                abort(422, 'Pembayaran ini sudah diproses sebelumnya.');
            }

            $payment->update([
                'status' => $validated['status'],
                'dikonfirmasi_oleh' => $request->user()->id,
                'tanggal_konfirmasi' => now(),
                'catatan_admin' => $validated['catatan_admin'] ?? null,
            ]);

            if ($validated['status'] === 'disetujui') {
                $payment->order->update([
                    'status' => 'diproses',
                ]);
            } else {
                $payment->order->update([
                    'status' => 'menunggu_pembayaran',
                ]);
            }

            return $payment->load('order');
        });

        return response()->json([
            'message' => $validated['status'] === 'disetujui'
                ? 'Pembayaran berhasil dikonfirmasi.'
                : 'Pembayaran berhasil ditolak.',
            'data' => $payment,
        ]);
    }
}

