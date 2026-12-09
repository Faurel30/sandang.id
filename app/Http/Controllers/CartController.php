<?php

namespace App\Http\Controllers;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\ProductVariant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CartController extends Controller
{
    public function index(Request $request): Response
    {
        $cart = Cart::query()
            ->where('user_id', $request->user()->id)
            ->with(['items.variant.product.category', 'items.variant.product.primaryImage', 'items.variant.product.images'])
            ->first();

        $items = $cart
            ? $cart->items->map(function (CartItem $item) {
                $variant = $item->variant;
                $product = $variant->product;
                $image = $product->primaryImage?->path
                    ?? $product->images->first()?->path
                    ?? '/images/categories/batik-tenun.jpg';

                return [
                    'id' => $item->id,
                    'qty' => $item->qty,
                    'size' => $variant->size,
                    'stock' => $variant->stock,
                    'product' => [
                        'id' => $product->id,
                        'name' => $product->name,
                        'slug' => $product->slug,
                        'category' => $product->category?->name ?? 'Koleksi',
                        'price' => $product->price,
                        'image' => $image,
                    ],
                ];
            })->values()->all()
            : [];

        return Inertia::render('Cart', [
            'initialItems' => $items,
            'shippingCost' => config('shop.shipping_flat_rate', 15000),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'product_variant_id' => ['required', 'integer', 'exists:product_variants,id'],
            'qty' => ['required', 'integer', 'min:1'],
        ]);

        $variant = ProductVariant::query()
            ->with('product')
            ->findOrFail($validated['product_variant_id']);

        if (! $variant->product || ! $variant->product->is_active) {
            return back()->with('error', 'Produk ini sedang tidak tersedia.');
        }

        $cart = Cart::firstOrCreate(['user_id' => $request->user()->id]);

        $existingItem = CartItem::query()
            ->where('cart_id', $cart->id)
            ->where('product_variant_id', $variant->id)
            ->first();

        $nextQty = ($existingItem?->qty ?? 0) + (int) $validated['qty'];

        if ($nextQty > $variant->stock) {
            return back()->with(
                'error',
                "Stok ukuran {$variant->size} hanya tersisa {$variant->stock} pcs."
            );
        }

        if ($existingItem) {
            $existingItem->update(['qty' => $nextQty]);
        } else {
            CartItem::create([
                'cart_id' => $cart->id,
                'product_variant_id' => $variant->id,
                'qty' => $nextQty,
            ]);
        }

        return back()->with(
            'success',
            "{$variant->product->name} (Ukuran {$variant->size}) ditambahkan ke keranjang."
        );
    }

    public function update(Request $request, CartItem $cartItem): RedirectResponse
    {
        if ($cartItem->cart->user_id !== $request->user()->id) {
            abort(403);
        }

        $validated = $request->validate([
            'qty' => ['required', 'integer', 'min:1'],
        ]);

        $stock = $cartItem->variant->stock;
        if ($validated['qty'] > $stock) {
            return back()->with('error', "Stok tersedia hanya {$stock} pcs.");
        }

        $cartItem->update(['qty' => $validated['qty']]);

        return back();
    }

    public function destroy(Request $request, CartItem $cartItem): RedirectResponse
    {
        if ($cartItem->cart->user_id !== $request->user()->id) {
            abort(403);
        }

        $cartItem->delete();

        return back()->with('success', 'Item dihapus dari keranjang.');
    }
}
