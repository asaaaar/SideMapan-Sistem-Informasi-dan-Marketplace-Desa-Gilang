<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Aspiration extends Model
{
    protected $fillable = [
        'user_id',
        'judul',
        'jenis',
        'isi',
        'status',
        'balasan_admin',
        'dijawab_oleh',
        'tanggal_dijawab',
    ];

    protected $casts = [
        'tanggal_dijawab' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function admin(): BelongsTo
    {
        return $this->belongsTo(User::class, 'dijawab_oleh');
    }
}