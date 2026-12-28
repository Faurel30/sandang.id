<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductVariant;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $revenue = (int) Order::query()
            ->whereIn('status', [
                Order::STATUS_PAID,
                Order::STATUS_SHIPPED,
                Order::STATUS_DONE,
            ])
            ->sum('total');

        $totalOrders = Order::query()->count();
        $needsShipping = Order::query()
            ->where('status', Order::STATUS_PAID)
            ->count();
        $totalProducts = Product::query()->count();
        $activeProducts = Product::query()->where('is_active', true)->count();
        $totalCategories = Category::query()->count();

        $recentOrders = Order::query()
            ->with('user:id,name,email')
            ->withCount('items')
            ->latest()
            ->take(8)
            ->get()
            ->map(fn (Order $order) => [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'customer' => $order->user?->name ?? $order->recipient,
                'email' => $order->user?->email,
                'items_count' => $order->items_count,
                'created_at' => $order->created_at?->toISOString(),
                'status' => $order->status,
                'total' => $order->total,
                'tracking_number' => $order->tracking_number,
            ]);

        $lowStockVariants = ProductVariant::query()
            ->with('product:id,name,slug')
            ->where('stock', '<=', 5)
            ->orderBy('stock')
            ->take(6)
            ->get()
            ->map(fn (ProductVariant $variant) => [
                'id' => $variant->id,
                'product_id' => $variant->product_id,
                'product_name' => $variant->product?->name ?? 'Produk',
                'size' => $variant->size,
                'stock' => $variant->stock,
            ]);

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'revenue' => $revenue,
                'totalOrders' => $totalOrders,
                'needsShipping' => $needsShipping,
                'totalProducts' => $totalProducts,
                'activeProducts' => $activeProducts,
                'totalCategories' => $totalCategories,
            ],
            'recentOrders' => $recentOrders,
            'lowStockVariants' => $lowStockVariants,
        ]);
    }
}
