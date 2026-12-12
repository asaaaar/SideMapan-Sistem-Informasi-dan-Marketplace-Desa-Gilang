<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Umkm extends Model
{
    protected $table = 'umkms';

    protected $fillable = [
        'user_id',
        'nama_umkm',
        'no_telepon',
        'alamat',
        'tentang_umkm',
        'foto_umkm',
        'status_verifikasi',
        'alasan_penolakan',
        'nama_bank',
        'nomor_rekening',
        'atas_nama_rekening',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }
}
