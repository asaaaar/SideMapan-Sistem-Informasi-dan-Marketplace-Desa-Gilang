<?php

namespace App\Http\Controllers\Api\Umkm;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    // MELIHAT DAFTAR PESANAN TOKO
    public function index(Request $request)
    {
        $umkm = $request->user()->umkm;

        if (!$umkm) {
            return response()->json([
                'message' => 'Data UMKM tidak ditemukan.',
            ], 404);
        }

        $orders = Order::whereHas('items.product.umkm', function ($query) use ($umkm) {
            $query->where('id', $umkm->id);
        })
            ->with([
                'user',
                'payment',
                'items' => function ($query) use ($umkm) {
                    $query->whereHas('product.umkm', function ($productQuery) use ($umkm) {
                        $productQuery->where('id', $umkm->id);
                    })->with('product');
                },
            ])
            ->when($request->status, function ($query, $status) {
                $query->whereHas('items', function ($itemQuery) use ($status) {
                    $itemQuery->where('status', $status);
                });
            })
            ->latest()
            ->paginate(10);

        return response()->json([
            'message' => 'Pesanan UMKM berhasil diambil.',
            'data' => $orders,
        ]);
    }

    // MELIHAT DETAIL PESANAN TOKO
    public function show(Request $request, $id)
    {
        $umkm = $request->user()->umkm;

        if (!$umkm) {
            return response()->json([
                'message' => 'Data UMKM tidak ditemukan.',
            ], 404);
        }

        $order = Order::whereHas('items.product.umkm', function ($query) use ($umkm) {
            $query->where('id', $umkm->id);
        })
            ->with([
                'user',
                'payment',
                'items' => function ($query) use ($umkm) {
                    $query->whereHas('product.umkm', function ($productQuery) use ($umkm) {
                        $productQuery->where('id', $umkm->id);
                    })->with('product');
                },
            ])
            ->findOrFail($id);

        return response()->json([
            'message' => 'Detail pesanan UMKM berhasil diambil.',
            'data' => $order,
        ]);
    }

    // MEMPERBARUI STATUS ITEM PESANAN
    public function updateItemStatus(Request $request, $orderItemId)
    {
        $validated = $request->validate([
            'status' => 'required|in:diproses,dikirim,selesai,ditolak',
        ]);

        $umkm = $request->user()->umkm;

        if (!$umkm) {
            return response()->json([
                'message' => 'Data UMKM tidak ditemukan.',
            ], 404);
        }

        $result = DB::transaction(function () use (
            $umkm,
            $validated,
            $orderItemId
        ) {
            $item = OrderItem::whereHas('product.umkm', function ($query) use ($umkm) {
                $query->where('id', $umkm->id);
            })
                ->lockForUpdate()
                ->findOrFail($orderItemId);

            if (
                in_array($validated['status'], ['diproses', 'dikirim', 'selesai']) &&
                $item->status_pembayaran_umkm !== 'disetujui'
            ) {
                throw ValidationException::withMessages([
                    'status' => 'Produk hanya dapat diproses setelah pembayaran disetujui oleh UMKM.',
                ]);
            }

            if (in_array($item->status, ['selesai', 'ditolak'])) {
                throw ValidationException::withMessages([
                    'status' => 'Item pesanan ini sudah selesai atau ditolak.',
                ]);
            }

            // Perbarui status item milik UMKM
            $item->status = $validated['status'];
            $item->save();

            // Ambil seluruh item dalam pesanan, termasuk milik UMKM lain
            $allItems = OrderItem::where('order_id', $item->order_id)
                ->pluck('status');

            // Hitung status utama pesanan
            if ($allItems->every(fn ($status) => $status === 'selesai')) {
                $orderStatus = 'selesai';
            } elseif ($allItems->contains('dikirim')) {
                $orderStatus = 'dikirim';
            } elseif ($allItems->contains('diproses')) {
                $orderStatus = 'diproses';
            } elseif ($allItems->every(fn ($status) => $status === 'ditolak')) {
                $orderStatus = 'ditolak';
            } else {
                $orderStatus = 'menunggu';
            }

            // Sinkronkan status pesanan utama
            Order::where('id', $item->order_id)->update([
                'status' => $orderStatus,
            ]);

            return [
                'item' => $item->fresh()->load('product', 'order'),
                'status_pesanan' => $orderStatus,
            ];
        });

        return response()->json([
            'message' => 'Status item pesanan berhasil diperbarui.',
            'data' => $result['item'],
            'status_pesanan' => $result['status_pesanan'],
        ]);
    }
}
