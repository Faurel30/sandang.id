<?php

use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

function makeAdmin(): User
{
    return User::factory()->create([
        'role' => 'admin',
        'email' => 'admin@sandang.id',
    ]);
}

function makeCustomer(): User
{
    return User::factory()->create([
        'role' => 'customer',
        'email' => 'buyer@sandang.id',
    ]);
}

test('guest is redirected to login when visiting admin dashboard', function () {
    $this->get('/admin')->assertRedirect('/login');
});

test('non-admin customer cannot log into admin panel and gets 403 on admin routes', function () {
    $customer = makeCustomer();

    $this->post('/login', [
        'email' => $customer->email,
        'password' => 'password',
    ])->assertSessionHasErrors('email');

    $this->assertGuest();

    $this->actingAs($customer)
        ->get('/admin')
        ->assertForbidden();

    // Visiting /login with an existing customer session must not redirect-loop
    $this->actingAs($customer)
        ->get('/login')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('Auth/Login'));

    $this->assertGuest();
});

test('admin can log in and view dashboard metrics', function () {
    $admin = makeAdmin();
    $customer = makeCustomer();

    Order::create([
        'order_number' => 'SND-TEST-001',
        'user_id' => $customer->id,
        'recipient' => 'Budi',
        'phone' => '08123456789',
        'address' => 'Jl. Batik No. 1',
        'city' => 'Yogyakarta',
        'province' => 'DI Yogyakarta',
        'postal_code' => '55111',
        'subtotal' => 250000,
        'shipping_cost' => 15000,
        'total' => 265000,
        'status' => Order::STATUS_PAID,
    ]);

    Order::create([
        'order_number' => 'SND-TEST-002',
        'user_id' => $customer->id,
        'recipient' => 'Siti',
        'phone' => '08123456780',
        'address' => 'Jl. Malioboro No. 2',
        'city' => 'Yogyakarta',
        'province' => 'DI Yogyakarta',
        'postal_code' => '55112',
        'subtotal' => 100000,
        'shipping_cost' => 15000,
        'total' => 115000,
        'status' => Order::STATUS_PENDING,
    ]);

    $this->post('/login', [
        'email' => $admin->email,
        'password' => 'password',
    ])->assertRedirect('/admin');

    $this->actingAs($admin)
        ->get('/admin')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Admin/Dashboard')
            ->where('stats.revenue', 265000)
            ->where('stats.totalOrders', 2)
            ->where('stats.needsShipping', 1)
        );
});

test('admin can CRUD categories and cannot delete category with products', function () {
    $admin = makeAdmin();

    $this->actingAs($admin)
        ->post('/admin/kategori', [
            'name' => 'Outerwear & Jaket',
        ])
        ->assertRedirect();

    $category = Category::where('slug', 'outerwear-jaket')->firstOrFail();

    $this->actingAs($admin)
        ->put("/admin/kategori/{$category->id}", [
            'name' => 'Jaket Tenun',
        ])
        ->assertRedirect();

    expect($category->fresh()->name)->toBe('Jaket Tenun');

    // Attach a product to test deletion guard
    Product::create([
        'category_id' => $category->id,
        'name' => 'Jaket Soga',
        'slug' => 'jaket-soga',
        'price' => 350000,
        'is_active' => true,
    ]);

    $this->actingAs($admin)
        ->delete("/admin/kategori/{$category->id}")
        ->assertSessionHas('error');

    expect(Category::find($category->id))->not->toBeNull();

    // Remove product then delete category
    Product::where('category_id', $category->id)->delete();

    $this->actingAs($admin)
        ->delete("/admin/kategori/{$category->id}")
        ->assertSessionHas('success');

    expect(Category::find($category->id))->toBeNull();
});

test('admin can CRUD products with variants and images and toggle active status', function () {
    $admin = makeAdmin();
    $category = Category::create([
        'name' => 'Kemeja',
        'slug' => 'kemeja',
    ]);

    $this->actingAs($admin)
        ->post('/admin/produk', [
            'category_id' => $category->id,
            'name' => 'Kemeja Linen Soga',
            'price' => 289000,
            'description' => 'Kemeja linen adem warna coklat soga.',
            'is_active' => true,
            'variants' => [
                ['size' => 'M', 'stock' => 10],
                ['size' => 'L', 'stock' => 5],
            ],
            'image_urls' => [
                'https://example.com/kemeja-1.jpg',
            ],
        ])
        ->assertSessionHas('success');

    $product = Product::where('slug', 'kemeja-linen-soga')->with(['variants', 'images'])->firstOrFail();
    expect($product->variants)->toHaveCount(2);
    expect($product->images)->toHaveCount(1);
    expect($product->images->first()->is_primary)->toBeTrue();

    // Update product & variants
    $this->actingAs($admin)
        ->put("/admin/produk/{$product->id}", [
            'category_id' => $category->id,
            'name' => 'Kemeja Linen Soga Premium',
            'price' => 319000,
            'description' => 'Versi terbaru.',
            'is_active' => true,
            'variants' => [
                ['size' => 'M', 'stock' => 15],
                ['size' => 'XL', 'stock' => 4],
            ],
        ])
        ->assertSessionHas('success');

    $product->refresh()->load('variants');
    expect($product->price)->toBe(319000);
    expect($product->variants->pluck('size')->sort()->values()->all())->toBe(['M', 'XL']);

    // Toggle active
    $this->actingAs($admin)
        ->patch("/admin/produk/{$product->id}/toggle")
        ->assertSessionHas('success');
    expect($product->fresh()->is_active)->toBeFalse();

    // Delete product
    $this->actingAs($admin)
        ->delete("/admin/produk/{$product->id}")
        ->assertSessionHas('success');
    expect(Product::find($product->id))->toBeNull();
});

test('admin can update order status and tracking number', function () {
    $admin = makeAdmin();
    $customer = makeCustomer();

    $order = Order::create([
        'order_number' => 'SND-TEST-100',
        'user_id' => $customer->id,
        'recipient' => 'Andi',
        'phone' => '08123456789',
        'address' => 'Jl. Merdeka No. 10',
        'city' => 'Bandung',
        'province' => 'Jawa Barat',
        'postal_code' => '40111',
        'subtotal' => 400000,
        'shipping_cost' => 15000,
        'total' => 415000,
        'status' => Order::STATUS_PAID,
    ]);

    $this->actingAs($admin)
        ->patch("/admin/pesanan/{$order->id}", [
            'status' => Order::STATUS_SHIPPED,
            'tracking_number' => 'JNE99887766',
        ])
        ->assertSessionHas('success');

    $order->refresh();
    expect($order->status)->toBe(Order::STATUS_SHIPPED);
    expect($order->tracking_number)->toBe('JNE99887766');
});
