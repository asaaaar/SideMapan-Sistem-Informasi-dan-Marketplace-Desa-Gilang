<?php

namespace App\Http\Controllers\Api\Pembeli;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    // CHECKOUT DAN MEMBUAT PESANAN MULTI-UMKM
    public function checkout(Request $request)
    {
        $validated = $request->validate([
            'alamat_pengiriman' => 'required|string',
            'catatan' => 'nullable|string',
        ]);

        $user = $request->user();

        $orders = DB::transaction(function () use ($user, $validated) {

            $cart = Cart::where('user_id', $user->id)
                ->lockForUpdate()
                ->first();

            if (!$cart) {
                throw ValidationException::withMessages([
                    'cart' => 'Keranjang belanja kosong.',
                ]);
            }

            $cartItems = $cart->items()->with('product')->get();

            if ($cartItems->isEmpty()) {
                throw ValidationException::withMessages([
                    'cart' => 'Keranjang belanja kosong.',
                ]);
            }

            // Mengelompokkan produk berdasarkan UMKM
            $groupedItems = [];

            foreach ($cartItems as $item) {

                $product = Product::where('id', $item->product_id)
                    ->lockForUpdate()
                    ->first();

                if (!$product || $product->status !== 'aktif') {
                    throw ValidationException::withMessages([
                        'product' => 'Salah satu produk sudah tidak tersedia.',
                    ]);
                }

                $product->load('umkm');

                if (
                    !$product->umkm ||
                    $product->umkm->status_verifikasi !== 'disetujui'
                ) {
                    throw ValidationException::withMessages([
                        'product' => "UMKM pemilik produk {$product->nama_produk} belum terverifikasi.",
                    ]);
                }

                if ($item->quantity > $product->stok) {
                    throw ValidationException::withMessages([
                        'stock' => "Stok {$product->nama_produk} tidak mencukupi.",
                    ]);
                }

                $umkmId = $product->umkm_id;

                $groupedItems[$umkmId][] = [
                    'product' => $product,
                    'quantity' => $item->quantity,
                    'harga' => $product->harga,
                    'subtotal' => $product->harga * $item->quantity,
                ];
            }

            $createdOrders = [];

            // Membuat satu pesanan untuk setiap UMKM
            foreach ($groupedItems as $umkmId => $items) {

                $totalHarga = collect($items)->sum('subtotal');

                $order = Order::create([
                    'kode_pesanan' => 'SM-' .
                        now()->format('YmdHis') . '-' .
                        strtoupper(Str::random(5)),

                    'user_id' => $user->id,
                    'umkm_id' => $umkmId,
                    'total_harga' => $totalHarga,
                    'alamat_pengiriman' => $validated['alamat_pengiriman'],
                    'catatan' => $validated['catatan'] ?? null,
                    'status' => 'menunggu',
                ]);

                // Menyimpan detail produk pesanan
                foreach ($items as $item) {

                    OrderItem::create([
                        'order_id' => $order->id,
                        'product_id' => $item['product']->id,
                        'nama_produk' => $item['product']->nama_produk,
                        'harga' => $item['harga'],
                        'quantity' => $item['quantity'],
                        'subtotal' => $item['subtotal'],
                    ]);

                    // Mengurangi stok produk
                    $item['product']->decrement(
                        'stok',
                        $item['quantity']
                    );
                }

                $createdOrders[] = $order;
            }

            // Mengosongkan keranjang setelah semua pesanan berhasil dibuat
            $cart->items()->delete();

            return $createdOrders;
        });

        $orders = Order::with([
            'umkm',
            'items',
        ])
            ->whereIn('id', collect($orders)->pluck('id'))
            ->get();

        return response()->json([
            'message' => 'Checkout berhasil. Pesanan berhasil dibuat.',
            'total_pesanan' => $orders->count(),
            'total_pembayaran' => $orders->sum('total_harga'),
            'data' => $orders,
        ], 201);
    }

    // MELIHAT DAFTAR PESANAN PEMBELI
    public function index(Request $request)
    {
        $orders = Order::with([
            'umkm',
            'items',
            'payment',
        ])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->paginate(10);

        return response()->json([
            'message' => 'Data pesanan berhasil diambil.',
            'data' => $orders,
        ]);
    }

    // MELIHAT DETAIL PESANAN
    public function show(Request $request, $id)
    {
        $order = Order::with([
            'umkm',
            'items',
            'payment',
        ])
            ->where('user_id', $request->user()->id)
            ->findOrFail($id);

        return response()->json([
            'message' => 'Detail pesanan berhasil diambil.',
            'data' => $order,
        ]);
    }

    // MEMBATALKAN PESANAN
    public function cancel(Request $request, $id)
    {
        DB::transaction(function () use ($request, $id) {

            $order = Order::with('items.product')
                ->where('user_id', $request->user()->id)
                ->lockForUpdate()
                ->findOrFail($id);

            if ($order->status !== 'menunggu') {
                throw ValidationException::withMessages([
                    'order' => 'Pesanan tidak dapat dibatalkan karena sudah diproses.',
                ]);
            }

            // Kembalikan stok produk
            foreach ($order->items as $item) {
                if ($item->product) {
                    $item->product->increment('stok', $item->quantity);
                }
            }

            // Ubah status pesanan
            $order->update([
                'status' => 'dibatalkan',
            ]);
        });

        $order = Order::with([
            'umkm',
            'items',
            'payment',
        ])->findOrFail($id);

        return response()->json([
            'message' => 'Pesanan berhasil dibatalkan.',
            'data' => $order,
        ]);
    }
}
