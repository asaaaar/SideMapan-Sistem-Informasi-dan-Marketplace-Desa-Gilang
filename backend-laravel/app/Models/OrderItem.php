<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderItem extends Model
{
    protected $fillable = [
        'order_id',
        'product_id',
        'nama_produk',
        'harga',
        'quantity',
        'subtotal',
        'status_pembayaran_umkm',
        'pembayaran_dikonfirmasi_oleh',
        'tanggal_konfirmasi_pembayaran',
        'catatan_pembayaran',
    ];

    protected $casts = [
        'tanggal_konfirmasi_pembayaran' => 'datetime',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function pembayaranDikonfirmasiOleh(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'pembayaran_dikonfirmasi_oleh'
        );
    }
}
