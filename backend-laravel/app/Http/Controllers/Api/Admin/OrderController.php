<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class OrderController extends Controller
{
    // MELIHAT SEMUA PESANAN
    public function index(Request $request)
    {
        $orders = Order::with([
            'user',
            'items.product.umkm',
            'payment',
        ])
            ->when($request->status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('kode_pesanan', 'ilike', "%{$search}%")
                        ->orWhereHas('user', function ($userQuery) use ($search) {
                            $userQuery->where('name', 'ilike', "%{$search}%");
                        });
                });
            })
            ->latest()
            ->paginate(10);

        return response()->json([
            'message' => 'Data pesanan berhasil diambil.',
            'data' => $orders,
        ]);
    }

    // MELIHAT DETAIL PESANAN
    public function show($id)
    {
        $order = Order::with([
            'user',
            'items.product.umkm',
            'payment',
        ])->findOrFail($id);

        return response()->json([
            'message' => 'Detail pesanan berhasil diambil.',
            'data' => $order,
        ]);
    }

    // MEMPERBARUI STATUS PESANAN
    public function updateStatus(Request $request, $id)
    {
        $validated = $request->validate([
            'status' => [
                'required',
                Rule::in([
                    'menunggu',
                    'menunggu_pembayaran',
                    'diproses',
                    'dikirim',
                    'selesai',
                    'dibatalkan',
                ]),
            ],
        ]);

        $order = Order::findOrFail($id);

        // Pesanan tidak boleh diproses jika pembayaran belum disetujui.
        if (
            in_array($validated['status'], ['diproses', 'dikirim', 'selesai']) &&
            (!$order->payment || $order->payment->status !== 'disetujui')
        ) {
            return response()->json([
                'message' => 'Pesanan belum memiliki pembayaran yang disetujui.',
            ], 422);
        }

        $order->update([
            'status' => $validated['status'],
        ]);

        return response()->json([
            'message' => 'Status pesanan berhasil diperbarui.',
            'data' => $order->fresh()->load('user', 'items', 'payment'),
        ]);
    }
}

