<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('order_items', function (Blueprint $table) {
            $table->string('status_pembayaran_umkm')
                ->default('menunggu')
                ->after('subtotal');

            $table->foreignId('pembayaran_dikonfirmasi_oleh')
                ->nullable()
                ->after('status_pembayaran_umkm')
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamp('tanggal_konfirmasi_pembayaran')
                ->nullable()
                ->after('pembayaran_dikonfirmasi_oleh');

            $table->text('catatan_pembayaran')
                ->nullable()
                ->after('tanggal_konfirmasi_pembayaran');
        });
    }

    public function down(): void
    {
        Schema::table('order_items', function (Blueprint $table) {
            $table->dropForeign(['pembayaran_dikonfirmasi_oleh']);

            $table->dropColumn([
                'status_pembayaran_umkm',
                'pembayaran_dikonfirmasi_oleh',
                'tanggal_konfirmasi_pembayaran',
                'catatan_pembayaran',
            ]);
        });
    }
};
