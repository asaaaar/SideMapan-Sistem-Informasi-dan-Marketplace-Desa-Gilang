<?php

namespace App\Http\Controllers\Api\Pembeli;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\Request;

class CartController extends Controller
{
    // MENGAMBIL KERANJANG PEMBELI
    public function index(Request $request)
    {
        $cart = Cart::firstOrCreate([
            'user_id' => $request->user()->id,
        ]);

        $cart->load('items.product.category', 'items.product.umkm');

        $total = $cart->items->sum(function ($item) {
            return $item->quantity * $item->product->harga;
        });

        return response()->json([
            'message' => 'Keranjang berhasil diambil.',
            'data' => [
                'items' => $cart->items,
                'total_item' => $cart->items->sum('quantity'),
                'total_harga' => $total,
            ],
        ]);
    }

    // MENAMBAHKAN PRODUK KE KERANJANG
    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
            'quantity' => 'required|integer|min:1',
        ]);

        $product = Product::where('id', $validated['product_id'])
            ->where('status', 'aktif')
            ->whereHas('umkm', function ($query) {
                $query->where('status_verifikasi', 'disetujui');
            })
            ->first();

        if (!$product) {
            return response()->json([
                'message' => 'Produk tidak tersedia.',
            ], 404);
        }

        $cart = Cart::firstOrCreate([
            'user_id' => $request->user()->id,
        ]);

        $cartItem = CartItem::where('cart_id', $cart->id)
            ->where('product_id', $product->id)
            ->first();

        $currentQuantity = $cartItem ? $cartItem->quantity : 0;
        $newQuantity = $currentQuantity + $validated['quantity'];

        if ($newQuantity > $product->stok) {
            return response()->json([
                'message' => 'Jumlah produk melebihi stok yang tersedia.',
                'stok_tersedia' => $product->stok,
            ], 422);
        }

        if ($cartItem) {
            $cartItem->update([
                'quantity' => $newQuantity,
            ]);
        } else {
            $cartItem = CartItem::create([
                'cart_id' => $cart->id,
                'product_id' => $product->id,
                'quantity' => $validated['quantity'],
            ]);
        }

        return response()->json([
            'message' => 'Produk berhasil ditambahkan ke keranjang.',
            'data' => $cartItem->load('product'),
        ], 201);
    }

    // MENGUBAH JUMLAH PRODUK
    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'quantity' => 'required|integer|min:1',
        ]);

        $cart = Cart::where('user_id', $request->user()->id)
            ->first();

        if (!$cart) {
            return response()->json([
                'message' => 'Keranjang tidak ditemukan.',
            ], 404);
        }

        $cartItem = CartItem::where('cart_id', $cart->id)
            ->findOrFail($id);

        $product = Product::find($cartItem->product_id);

        if (!$product || $validated['quantity'] > $product->stok) {
            return response()->json([
                'message' => 'Jumlah produk melebihi stok yang tersedia.',
                'stok_tersedia' => $product?->stok ?? 0,
            ], 422);
        }

        $cartItem->update([
            'quantity' => $validated['quantity'],
        ]);

        return response()->json([
            'message' => 'Jumlah produk berhasil diperbarui.',
            'data' => $cartItem->load('product'),
        ]);
    }

    // MENGHAPUS SATU PRODUK DARI KERANJANG
    public function destroy(Request $request, $id)
    {
        $cart = Cart::where('user_id', $request->user()->id)
            ->first();

        if (!$cart) {
            return response()->json([
                'message' => 'Keranjang tidak ditemukan.',
            ], 404);
        }

        $cartItem = CartItem::where('cart_id', $cart->id)
            ->findOrFail($id);

        $cartItem->delete();

        return response()->json([
            'message' => 'Produk berhasil dihapus dari keranjang.',
        ]);
    }

    // MENGOSONGKAN KERANJANG
    public function clear(Request $request)
    {
        $cart = Cart::where('user_id', $request->user()->id)
            ->first();

        if ($cart) {
            $cart->items()->delete();
        }

        return response()->json([
            'message' => 'Keranjang berhasil dikosongkan.',
        ]);
    }
}
