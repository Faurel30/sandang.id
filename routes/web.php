<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Illuminate\Http\Request;

Route::get('/', function () {
    return Inertia::render('Home');
})->name('home');

Route::get('/katalog', function (Request $request) {
    return Inertia::render('Catalog', [
        'filters' => [
            'q' => $request->query('q', ''),
            'kategori' => $request->query('kategori', ''),
        ],
    ]);
})->name('catalog');

Route::get('/produk/{slug}', function (string $slug) {
    return Inertia::render('ProductDetail', [
        'slug' => $slug,
    ]);
})->name('products.show');

Route::get('/keranjang', function () {
    return Inertia::render('Cart');
})->name('cart');

Route::get('/checkout', function () {
    return Inertia::render('Checkout');
})->name('checkout');

Route::get('/pesanan', function () {
    return Inertia::render('Orders/Index');
})->name('orders.index');

Route::get('/pesanan/{orderNumber}', function (string $orderNumber) {
    return Inertia::render('Orders/Show', [
        'orderNumber' => $orderNumber,
    ]);
})->name('orders.show');

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::prefix('admin')->group(function () {
    Route::get('/', fn () => Inertia::render('Admin/Dashboard'))->name('admin.dashboard');
    Route::get('/kategori', fn () => Inertia::render('Admin/Categories'))->name('admin.categories');
    Route::get('/produk', fn () => Inertia::render('Admin/Products'))->name('admin.products');
    Route::get('/pesanan', fn () => Inertia::render('Admin/Orders'))->name('admin.orders');
});

require __DIR__.'/auth.php';
