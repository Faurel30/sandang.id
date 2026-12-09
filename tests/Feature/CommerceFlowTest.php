<?php

use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

function createSampleVariant(int $stock = 5, int $price = 250000): ProductVariant
{
    $category = Category::create([
        'name' => 'Batik & Tenun',
        'slug' => 'batik-tenun',
    ]);

    $product = Product::create([
        'category_id' => $category->id,
        'name' => 'Kemeja Batik Soga',
        'slug' => 'kemeja-batik-soga',
        'description' => 'Batik katun halus.',
        'price' => $price,
        'is_active' => true,
    ]);

    return ProductVariant::create([
        'product_id' => $product->id,
        'size' => 'M',
        'stock' => $stock,
    ]);
}

test('customer can add to cart and complete checkout with stock decrement and snapshot', function () {
    $customer = User::factory()->create(['role' => 'customer']);
    $variant = createSampleVariant(stock: 5, price: 250000);

    $this->actingAs($customer)
        ->post('/keranjang', [
            'product_variant_id' => $variant->id,
            'qty' => 2,
        ])
        ->assertRedirect();

    $this->actingAs($customer)
        ->post('/checkout', [
            'recipient' => 'Nadia Putri',
            'phone' => '081234567890',
            'address' => 'Jl. Braga No. 10',
            'city' => 'Bandung',
            'province' => 'Jawa Barat',
            'postal_code' => '40111',
            'payment_method' => 'other_qris',
        ])
        ->assertRedirect();

    $order = Order::with('items', 'payment')->first();

    expect($order)->not->toBeNull()
        ->and($order->status)->toBe(Order::STATUS_PENDING)
        ->and($order->subtotal)->toBe(500000)
        ->and($order->shipping_cost)->toBe((int) config('shop.shipping_flat_rate', 15000))
        ->and($order->total)->toBe(500000 + (int) config('shop.shipping_flat_rate', 15000))
        ->and($order->items)->toHaveCount(1)
        ->and($order->items->first()->price)->toBe(250000)
        ->and($order->payment->payment_type)->toBe('other_qris')
        ->and($variant->fresh()->stock)->toBe(3);
});

test('midtrans webhook with valid signature marks order paid and rejects invalid signature', function () {
    config()->set('midtrans.server_key', 'test-server-key');

    $customer = User::factory()->create(['role' => 'customer']);
    $variant = createSampleVariant(stock: 5, price: 200000);

    $order = Order::create([
        'order_number' => 'SND-20261209-TEST1',
        'user_id' => $customer->id,
        'recipient' => 'Nadia',
        'phone' => '08123456789',
        'address' => 'Jl. Braga',
        'city' => 'Bandung',
        'province' => 'Jawa Barat',
        'postal_code' => '40111',
        'subtotal' => 200000,
        'shipping_cost' => 15000,
        'total' => 215000,
        'status' => Order::STATUS_PENDING,
    ]);

    // Invalid signature -> 403
    $this->postJson('/webhooks/midtrans', [
        'order_id' => $order->order_number,
        'status_code' => '200',
        'gross_amount' => '215000.00',
        'transaction_status' => 'settlement',
        'signature_key' => 'invalid-signature',
    ])->assertForbidden();

    expect($order->fresh()->status)->toBe(Order::STATUS_PENDING);

    // Valid signature -> 200 & paid
    $signature = hash('sha512', $order->order_number.'200'.'215000.00'.'test-server-key');

    $this->postJson('/webhooks/midtrans', [
        'order_id' => $order->order_number,
        'status_code' => '200',
        'gross_amount' => '215000.00',
        'transaction_status' => 'settlement',
        'payment_type' => 'qris',
        'signature_key' => $signature,
    ])->assertOk();

    expect($order->fresh()->status)->toBe(Order::STATUS_PAID);
});

test('midtrans webhook expire cancels order and restores variant stock', function () {
    config()->set('midtrans.server_key', 'test-server-key');

    $customer = User::factory()->create(['role' => 'customer']);
    $variant = createSampleVariant(stock: 3, price: 200000);

    $order = Order::create([
        'order_number' => 'SND-20261209-EXP01',
        'user_id' => $customer->id,
        'recipient' => 'Nadia',
        'phone' => '08123456789',
        'address' => 'Jl. Braga',
        'city' => 'Bandung',
        'province' => 'Jawa Barat',
        'postal_code' => '40111',
        'subtotal' => 400000,
        'shipping_cost' => 15000,
        'total' => 415000,
        'status' => Order::STATUS_PENDING,
    ]);

    $order->items()->create([
        'product_variant_id' => $variant->id,
        'product_name' => 'Kemeja Batik Soga',
        'size' => 'M',
        'price' => 200000,
        'qty' => 2,
    ]);

    $signature = hash('sha512', $order->order_number.'202'.'415000.00'.'test-server-key');

    $this->postJson('/webhooks/midtrans', [
        'order_id' => $order->order_number,
        'status_code' => '202',
        'gross_amount' => '415000.00',
        'transaction_status' => 'expire',
        'signature_key' => $signature,
    ])->assertOk();

    expect($order->fresh()->status)->toBe(Order::STATUS_CANCELLED)
        ->and($variant->fresh()->stock)->toBe(5);
});

test('invoice pdf is forbidden for pending orders and downloadable for paid orders', function () {
    $customer = User::factory()->create(['role' => 'customer']);

    $order = Order::create([
        'order_number' => 'SND-20261209-INV01',
        'user_id' => $customer->id,
        'recipient' => 'Nadia',
        'phone' => '08123456789',
        'address' => 'Jl. Braga',
        'city' => 'Bandung',
        'province' => 'Jawa Barat',
        'postal_code' => '40111',
        'subtotal' => 250000,
        'shipping_cost' => 15000,
        'total' => 265000,
        'status' => Order::STATUS_PENDING,
    ]);

    $this->actingAs($customer)
        ->get("/pesanan/{$order->order_number}/invoice")
        ->assertForbidden();

    $order->update(['status' => Order::STATUS_PAID]);

    $this->actingAs($customer)
        ->get("/pesanan/{$order->order_number}/invoice")
        ->assertOk()
        ->assertHeader('content-type', 'application/pdf');
});
