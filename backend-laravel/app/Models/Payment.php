<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payment extends Model
{
    protected $fillable = [
        'order_id',
        'metode_pembayaran',
        'jumlah_bayar',
        'bukti_pembayaran',
        'status',
        'dikonfirmasi_oleh',
        'tanggal_bayar',
        'tanggal_konfirmasi',
        'catatan_admin',
        'nama_bank',
        'nomor_rekening',
        'atas_nama_rekening',
    ];

    protected $casts = [
        'tanggal_bayar' => 'datetime',
        'tanggal_konfirmasi' => 'datetime',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function admin(): BelongsTo
    {
        return $this->belongsTo(User::class, 'dikonfirmasi_oleh');
    }
}
