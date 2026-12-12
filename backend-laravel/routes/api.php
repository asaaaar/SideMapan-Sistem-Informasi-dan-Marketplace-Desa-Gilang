<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\Admin\UmkmController;
use App\Http\Controllers\Api\Umkm\PaymentController as UmkmPaymentController;
use App\Http\Controllers\Api\Admin\CategoryController;
use App\Http\Controllers\Api\Umkm\ProductController;
use App\Http\Controllers\Api\Pembeli\MarketplaceController;
use App\Http\Controllers\Api\Pembeli\CartController;
use App\Http\Controllers\Api\Pembeli\OrderController;
use App\Http\Controllers\Api\Pembeli\PaymentController;
use App\Http\Controllers\Api\Admin\PaymentController as AdminPaymentController;
use App\Http\Controllers\Api\Admin\OrderController as AdminOrderController;
use App\Http\Controllers\Api\Umkm\OrderController as UmkmOrderController;
use App\Http\Controllers\Api\Umkm\ReportController;
use App\Http\Controllers\Api\Admin\ReportController as AdminReportController;
use App\Http\Controllers\Api\Pembeli\AspirationController;
use App\Http\Controllers\Api\Admin\AspirationController as AdminAspirationController;
use App\Http\Controllers\Api\Admin\UserController as AdminUserController;
use App\Http\Controllers\Api\Umkm\ProfileController;
use App\Models\Umkm;

// DATA UMKM PUBLIK UNTUK LANDING PAGE
Route::get('/umkm', function () {
    $umkms = Umkm::where('status_verifikasi', 'disetujui')
        ->latest()
        ->get([
            'id',
            'nama_umkm',
            'alamat',
            'tentang_umkm',
            'foto_umkm',
        ]);

    return response()->json([
        'message' => 'Data UMKM berhasil diambil.',
        'data' => $umkms,
    ]);
});

// REGISTER
Route::post('/register', [AuthController::class, 'register']);

// LOGIN
Route::post('/login', [AuthController::class, 'login']);

// ROUTE YANG MEMERLUKAN LOGIN
Route::middleware('auth:sanctum')->group(function () {

    // LOGOUT
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::put('/profile', [AuthController::class, 'updateProfile']);

    // DATA USER YANG SEDANG LOGIN
    Route::get('/user', function (Request $request) {
        return response()->json([
            'user' => $request->user()->load('role', 'umkm'),
        ]);
    });

    // DASHBOARD ADMIN
Route::middleware('role:admin')->get('/admin/dashboard', [DashboardController::class, 'admin']);

// DASHBOARD PELAKU UMKM
Route::middleware('role:umkm')->get('/umkm/dashboard', [DashboardController::class, 'umkm']);

// DASHBOARD PEMBELI
Route::middleware('role:pembeli')->get('/pembeli/dashboard', [DashboardController::class, 'pembeli']);

// MANAJEMEN DATA UMKM ADMIN
Route::middleware('role:admin')->prefix('admin')->group(function () {

    // Menampilkan seluruh UMKM
    Route::get('/umkm', [UmkmController::class, 'index']);

    // Melihat detail UMKM
    Route::get('/umkm/{id}', [UmkmController::class, 'show']);

    // Verifikasi UMKM
    Route::put('/umkm/{id}/verifikasi', [UmkmController::class, 'updateVerification']);

});

// MANAJEMEN KATEGORI ADMIN
Route::middleware('role:admin')->prefix('admin')->group(function () {

    // Menampilkan semua kategori
    Route::get('/categories', [CategoryController::class, 'index']);

    // Menambahkan kategori
    Route::post('/categories', [CategoryController::class, 'store']);

    // Melihat detail kategori
    Route::get('/categories/{id}', [CategoryController::class, 'show']);

    // Mengubah kategori
    Route::put('/categories/{id}', [CategoryController::class, 'update']);

    // Mengaktifkan / menonaktifkan kategori
    Route::patch('/categories/{id}/status', [CategoryController::class, 'toggleStatus']);

    // Menghapus kategori
    Route::delete('/categories/{id}', [CategoryController::class, 'destroy']);

    // PEMBAYARAN
Route::get('/payments', [AdminPaymentController::class, 'index']);
Route::get('/payments/{id}', [AdminPaymentController::class, 'show']);
Route::put('/payments/{id}/konfirmasi', [AdminPaymentController::class, 'updateStatus']);

// MANAJEMEN PESANAN
Route::get('/orders', [AdminOrderController::class, 'index']);
Route::get('/orders/{id}', [AdminOrderController::class, 'show']);
Route::put('/orders/{id}/status', [AdminOrderController::class, 'updateStatus']);

Route::get('/reports/sales', [AdminReportController::class, 'index']);

// ASPIRASI DAN PENGADUAN
Route::get('/aspirations', [AdminAspirationController::class, 'index']);
Route::get('/aspirations/{id}', [AdminAspirationController::class, 'show']);
Route::put('/aspirations/{id}', [AdminAspirationController::class, 'update']);

// MANAJEMEN PENGGUNA
Route::get('/users', [AdminUserController::class, 'index']);
Route::get('/users/{id}', [AdminUserController::class, 'show']);
Route::patch('/users/{id}/status', [AdminUserController::class, 'updateStatus']);
});

// MANAJEMEN PRODUK PELAKU UMKM
Route::middleware('role:umkm')->prefix('umkm')->group(function () {

    // Menampilkan produk milik UMKM
    Route::get('/products', [ProductController::class, 'index']);

    // Menambahkan produk
    Route::post('/products', [ProductController::class, 'store']);

    // Melihat detail produk
    Route::get('/products/{id}', [ProductController::class, 'show']);

    // Mengubah produk
    Route::put('/products/{id}', [ProductController::class, 'update']);

    // Mengubah status produk
    Route::patch('/products/{id}/status', [ProductController::class, 'toggleStatus']);

    // Menghapus produk
    Route::delete('/products/{id}', [ProductController::class, 'destroy']);

    // MANAJEMEN PESANAN UMKM
Route::get('/orders', [UmkmOrderController::class, 'index']);
Route::get('/orders/{id}', [UmkmOrderController::class, 'show']);

Route::put('/orders/items/{orderItemId}/status', [UmkmOrderController::class, 'updateItemStatus']);

// KONFIRMASI PEMBAYARAN UMKM
Route::put(
    '/orders/items/{orderItemId}/payment',
    [UmkmPaymentController::class, 'updateItemPaymentStatus']
);
// LAPORAN PENJUALAN
Route::get('/reports/sales', [ReportController::class, 'index']);

// PROFIL UMKM
Route::get('/profile', [ProfileController::class, 'show']);
Route::put('/profile', [ProfileController::class, 'update']);

// Mengambil daftar kategori untuk form produk UMKM
Route::get('/categories', [CategoryController::class, 'index']);

});
// MARKETPLACE PEMBELI
Route::middleware('role:pembeli')->prefix('pembeli')->group(function () {

    // Menampilkan produk marketplace
    Route::get('/marketplace', [MarketplaceController::class, 'index']);

    // Melihat detail produk
    Route::get('/marketplace/{id}', [MarketplaceController::class, 'show']);

    // Mengambil daftar kategori untuk marketplace pembeli
Route::get('/categories', [CategoryController::class, 'index']);

});

// KERANJANG BELANJA PEMBELI
Route::middleware('role:pembeli')->prefix('pembeli')->group(function () {

    // Melihat isi keranjang
    Route::get('/cart', [CartController::class, 'index']);

    // Menambahkan produk ke keranjang
    Route::post('/cart', [CartController::class, 'store']);

    // Mengubah jumlah produk
    Route::put('/cart/{id}', [CartController::class, 'update']);

    // Menghapus satu produk
    Route::delete('/cart/{id}', [CartController::class, 'destroy']);

    // Mengosongkan keranjang
    Route::delete('/cart', [CartController::class, 'clear']);

    // CHECKOUT DAN PESANAN
Route::post('/checkout', [OrderController::class, 'checkout']);
Route::get('/orders', [OrderController::class, 'index']);
Route::get('/orders/{id}', [OrderController::class, 'show']);

Route::put('/orders/{id}/cancel', [OrderController::class, 'cancel']);

// PEMBAYARAN
Route::post('/orders/{orderId}/payment', [PaymentController::class, 'store']);
Route::get('/orders/{orderId}/payment', [PaymentController::class, 'show']);

// ASPIRASI DAN PENGADUAN
Route::get('/aspirations', [AspirationController::class, 'index']);
Route::post('/aspirations', [AspirationController::class, 'store']);
Route::get('/aspirations/{id}', [AspirationController::class, 'show']);

});
});
