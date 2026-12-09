<?php

namespace App\Http\Controllers;

use App\Models\Address;
use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\ProductVariant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function create(Request $request): Response|RedirectResponse
    {
        $cart = Cart::query()
            ->where('user_id', $request->user()->id)
            ->with(['items.variant.product'])
            ->first();

        if (! $cart || $cart->items->isEmpty()) {
            return redirect()->route('cart')->with('error', 'Keranjang belanjamu masih kosong.');
        }

        $items = $cart->items->map(fn ($item) => [
            'id' => $item->id,
            'qty' => $item->qty,
            'size' => $item->variant->size,
            'product' => [
                'id' => $item->variant->product->id,
                'name' => $item->variant->product->name,
                'price' => $item->variant->product->price,
            ],
        ])->values()->all();

        $savedAddress = Address::query()
            ->where('user_id', $request->user()->id)
            ->latest('is_default')
            ->latest()
            ->first();

        return Inertia::render('Checkout', [
            'items' => $items,
            'shippingCost' => config('shop.shipping_flat_rate', 15000),
            'savedAddress' => $savedAddress ? [
                'recipient' => $savedAddress->recipient,
                'phone' => $savedAddress->phone,
                'address' => $savedAddress->address,
                'city' => $savedAddress->city,
                'province' => $savedAddress->province,
                'postal_code' => $savedAddress->postal_code,
            ] : null,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'recipient' => ['required', 'string', 'max:120'],
            'phone' => ['required', 'string', 'max:30'],
            'address' => ['required', 'string', 'max:500'],
            'city' => ['required', 'string', 'max:100'],
            'province' => ['required', 'string', 'max:100'],
            'postal_code' => ['required', 'string', 'max:15'],
            'payment_method' => ['required', 'in:bca_va,bni_va,bri_va,other_qris,gopay,shopeepay'],
        ]);

        $user = $request->user();
        $shippingCost = (int) config('shop.shipping_flat_rate', 15000);

        $order = DB::transaction(function () use ($user, $validated, $shippingCost) {
            $cart = Cart::query()
                ->where('user_id', $user->id)
                ->with(['items.variant.product'])
                ->first();

            if (! $cart || $cart->items->isEmpty()) {
                throw ValidationException::withMessages([
                    'cart' => 'Keranjang belanja kosong.',
                ]);
            }

            $subtotal = 0;
            $preparedItems = [];

            foreach ($cart->items as $cartItem) {
                $variant = ProductVariant::query()
                    ->whereKey($cartItem->product_variant_id)
                    ->lockForUpdate()
                    ->first();

                if (! $variant || ! $variant->product || ! $variant->product->is_active) {
                    throw ValidationException::withMessages([
                        'cart' => 'Salah satu produk di keranjang sudah tidak tersedia.',
                    ]);
                }

                if ($variant->stock < $cartItem->qty) {
                    throw ValidationException::withMessages([
                        'cart' => "Stok {$variant->product->name} ukuran {$variant->size} tidak mencukupi (tersisa {$variant->stock}).",
                    ]);
                }

                $variant->decrement('stock', $cartItem->qty);

                $linePrice = $variant->product->price;
                $subtotal += $linePrice * $cartItem->qty;

                $preparedItems[] = [
                    'product_variant_id' => $variant->id,
                    'product_name' => $variant->product->name,
                    'size' => $variant->size,
                    'price' => $linePrice,
                    'qty' => $cartItem->qty,
                ];
            }

            $orderNumber = 'SND-'.now()->format('Ymd').'-'.strtoupper(Str::random(5));

            $order = Order::create([
                'order_number' => $orderNumber,
                'user_id' => $user->id,
                'recipient' => $validated['recipient'],
                'phone' => $validated['phone'],
                'address' => $validated['address'],
                'city' => $validated['city'],
                'province' => $validated['province'],
                'postal_code' => $validated['postal_code'],
                'subtotal' => $subtotal,
                'shipping_cost' => $shippingCost,
                'total' => $subtotal + $shippingCost,
                'status' => Order::STATUS_PENDING,
            ]);

            foreach ($preparedItems as $itemData) {
                OrderItem::create([
                    'order_id' => $order->id,
                    ...$itemData,
                ]);
            }

            Payment::create([
                'order_id' => $order->id,
                'midtrans_order_id' => $order->order_number,
                'payment_type' => $validated['payment_method'],
                'status' => 'pending',
            ]);

            Address::updateOrCreate(
                ['user_id' => $user->id, 'is_default' => true],
                collect($validated)->except('payment_method')->all()
            );

            $cart->items()->delete();

            return $order;
        });

        return redirect()
            ->route('orders.show', $order->order_number)
            ->with('success', "Pesanan {$order->order_number} berhasil dibuat. Silakan selesaikan pembayaran.");
    }
}
