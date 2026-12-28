<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    private const ALLOWED_STATUSES = [
        Order::STATUS_PENDING,
        Order::STATUS_PAID,
        Order::STATUS_SHIPPED,
        Order::STATUS_DONE,
        Order::STATUS_CANCELLED,
        Order::STATUS_EXPIRED,
    ];

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('q', ''));
        $status = (string) $request->query('status', 'all');

        $query = Order::query()
            ->with(['user:id,name,email', 'items', 'payment']);

        if ($search !== '') {
            $term = '%'.mb_strtolower($search).'%';
            $query->where(function ($q) use ($term) {
                $q->whereRaw('LOWER(order_number) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(recipient) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(COALESCE(tracking_number, \'\')) LIKE ?', [$term])
                    ->orWhereHas('user', function ($uq) use ($term) {
                        $uq->whereRaw('LOWER(name) LIKE ?', [$term])
                            ->orWhereRaw('LOWER(email) LIKE ?', [$term]);
                    });
            });
        }

        if ($status !== '' && $status !== 'all' && in_array($status, self::ALLOWED_STATUSES, true)) {
            $query->where('status', $status);
        }

        $orders = $query
            ->latest()
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Order $order) => [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'customer' => $order->user?->name ?? $order->recipient,
                'customer_email' => $order->user?->email,
                'recipient' => $order->recipient,
                'phone' => $order->phone,
                'address' => $order->address,
                'city' => $order->city,
                'province' => $order->province,
                'postal_code' => $order->postal_code,
                'subtotal' => $order->subtotal,
                'shipping_cost' => $order->shipping_cost,
                'total' => $order->total,
                'status' => $order->status,
                'tracking_number' => $order->tracking_number ?? '',
                'payment_type' => $order->payment?->payment_type,
                'paid_at' => $order->payment?->paid_at?->toISOString(),
                'created_at' => $order->created_at?->toISOString(),
                'items' => $order->items->map(fn (OrderItem $item) => [
                    'id' => $item->id,
                    'product_name' => $item->product_name,
                    'size' => $item->size,
                    'price' => $item->price,
                    'qty' => $item->qty,
                ])->values(),
            ]);

        $countsRaw = Order::query()
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $statusCounts = [
            'all' => (int) $countsRaw->sum(),
            Order::STATUS_PENDING => (int) ($countsRaw[Order::STATUS_PENDING] ?? 0),
            Order::STATUS_PAID => (int) ($countsRaw[Order::STATUS_PAID] ?? 0),
            Order::STATUS_SHIPPED => (int) ($countsRaw[Order::STATUS_SHIPPED] ?? 0),
            Order::STATUS_DONE => (int) ($countsRaw[Order::STATUS_DONE] ?? 0),
            Order::STATUS_CANCELLED => (int) ($countsRaw[Order::STATUS_CANCELLED] ?? 0),
            Order::STATUS_EXPIRED => (int) ($countsRaw[Order::STATUS_EXPIRED] ?? 0),
        ];

        return Inertia::render('Admin/Orders', [
            'orders' => $orders,
            'statusCounts' => $statusCounts,
            'filters' => [
                'q' => $search,
                'status' => $status,
            ],
        ]);
    }

    public function update(Request $request, Order $order): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(self::ALLOWED_STATUSES)],
            'tracking_number' => ['nullable', 'string', 'max:100'],
        ]);

        $order->update([
            'status' => $validated['status'],
            'tracking_number' => trim((string) ($validated['tracking_number'] ?? '')) ?: null,
        ]);

        return back()->with('success', "Pesanan {$order->order_number} berhasil diperbarui.");
    }
}
