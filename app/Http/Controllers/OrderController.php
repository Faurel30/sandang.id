<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Services\MidtransService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function __construct(private readonly MidtransService $midtrans) {}

    public function index(Request $request): Response
    {
        $rawOrders = Order::query()
            ->where('user_id', $request->user()->id)
            ->with(['payment'])
            ->withCount('items')
            ->latest()
            ->get();

        // Auto-cancel pesanan pending yang sudah lewat 30 menit
        $orders = $rawOrders->map(function (Order $order) {
            if ($order->status === Order::STATUS_PENDING) {
                $expiresAt = $order->created_at->copy()->addMinutes(MidtransService::PAYMENT_TIMEOUT_MINUTES);
                if (now()->greaterThanOrEqualTo($expiresAt)) {
                    $order = $this->midtrans->syncOrExpireOrder($order);
                }
            }

            return [
                'order_number' => $order->order_number,
                'created_at' => $order->created_at->toDateString(),
                'status' => $order->status,
                'tracking_number' => $order->tracking_number,
                'items_count' => $order->items_count ?? $order->items()->count(),
                'total' => $order->total,
            ];
        });

        return Inertia::render('Orders/Index', [
            'orders' => $orders,
        ]);
    }

    public function show(Request $request, string $orderNumber): Response
    {
        $order = Order::query()
            ->where('order_number', $orderNumber)
            ->with(['items', 'payment'])
            ->firstOrFail();

        if ($order->user_id !== $request->user()->id && ! $request->user()->isAdmin()) {
            abort(403);
        }

        if ($order->status === Order::STATUS_PENDING) {
            $order = $this->midtrans->syncOrExpireOrder($order);
            $order->loadMissing(['items', 'payment']);
        }

        $expiresAt = $order->created_at
            ->copy()
            ->addMinutes(MidtransService::PAYMENT_TIMEOUT_MINUTES)
            ->toIso8601String();

        return Inertia::render('Orders/Show', [
            'order' => [
                'order_number' => $order->order_number,
                'created_at' => $order->created_at->toDateString(),
                'expires_at' => $expiresAt,
                'status' => $order->status,
                'snap_token' => $order->snap_token,
                'tracking_number' => $order->tracking_number,
                'recipient' => $order->recipient,
                'phone' => $order->phone,
                'address' => $order->address,
                'city' => $order->city,
                'province' => $order->province,
                'postal_code' => $order->postal_code,
                'subtotal' => $order->subtotal,
                'shipping_cost' => $order->shipping_cost,
                'total' => $order->total,
                'items' => $order->items->map(fn ($item) => [
                    'id' => $item->id,
                    'product_name' => $item->product_name,
                    'size' => $item->size,
                    'price' => $item->price,
                    'qty' => $item->qty,
                ])->values()->all(),
            ],
        ]);
    }
}
