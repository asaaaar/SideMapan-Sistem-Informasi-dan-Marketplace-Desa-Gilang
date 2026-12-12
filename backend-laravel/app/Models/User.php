<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Laravel\Sanctum\HasApiTokens;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use App\Models\Role;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\HasMany;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
     use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role_id',
        'phone',
        'is_active',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function role(): BelongsTo
{
    return $this->belongsTo(Role::class);
}

public function umkm(): HasOne
{
    return $this->hasOne(Umkm::class);
}

public function cart(): HasOne
{
    return $this->hasOne(Cart::class);
}

public function aspirations(): HasMany
{
    return $this->hasMany(Aspiration::class);
}

public function answeredAspirations(): HasMany
{
    return $this->hasMany(Aspiration::class, 'dijawab_oleh');
}

public function orders(): HasMany
{
    return $this->hasMany(Order::class);
}

public function confirmedPayments(): HasMany
{
    return $this->hasMany(Payment::class, 'dikonfirmasi_oleh');
}
}
