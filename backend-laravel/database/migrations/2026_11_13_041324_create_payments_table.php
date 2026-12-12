<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();

            $table->foreignId('order_id')
                ->unique()
                ->constrained('orders')
                ->cascadeOnDelete();

            $table->string('metode_pembayaran');
            $table->decimal('jumlah_bayar', 15, 2);

            $table->string('bukti_pembayaran')->nullable();

            $table->string('status')->default('menunggu');

            $table->foreignId('dikonfirmasi_oleh')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamp('tanggal_bayar')->nullable();
            $table->timestamp('tanggal_konfirmasi')->nullable();

            $table->text('catatan_admin')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};