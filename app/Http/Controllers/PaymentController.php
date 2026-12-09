<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Services\MidtransService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use RuntimeException;

class PaymentController extends Controller
{
    public function __construct(private readonly MidtransService $midtrans) {}

    public function pay(Request $request, string $orderNumber): JsonResponse
    {
        $order = Order::query()
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        if ($order->user_id !== $request->user()->id && ! $request->user()->isAdmin()) {
            abort(403);
        }

        // Cek apakah sudah dibayar atau melewati batas 30 menit
        $order = $this->midtrans->syncOrExpireOrder($order);

        if ($order->status !== Order::STATUS_PENDING) {
            return response()->json([
                'message' => $order->status === Order::STATUS_PAID
                    ? 'Pesanan ini sudah dibayar.'
                    : 'Batas waktu pembayaran 30 menit telah habis. Pesanan dibatalkan otomatis.',
                'status' => $order->status,
            ], 422);
        }

        try {
            $snapToken = $this->midtrans->createSnapToken($order);
        } catch (RuntimeException $e) {
            return response()->json([
                'message' => $e->getMessage(),
            ], 422);
        }

        return response()->json([
            'snap_token' => $snapToken,
            'client_key' => config('midtrans.client_key'),
            'snap_url' => $this->midtrans->snapScriptUrl(),
        ]);
    }

    public function syncStatus(Request $request, string $orderNumber): JsonResponse
    {
        $order = Order::query()
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        if ($order->user_id !== $request->user()->id && ! $request->user()->isAdmin()) {
            abort(403);
        }

        $order = $this->midtrans->syncOrExpireOrder($order);

        return response()->json([
            'status' => $order->status,
        ]);
    }

    public function webhook(Request $request): JsonResponse
    {
        $payload = $request->all();

        if (! $this->midtrans->verifySignature($payload)) {
            return response()->json(['message' => 'Invalid signature'], 403);
        }

        $orderNumber = (string) ($payload['order_id'] ?? '');
        $transactionStatus = (string) ($payload['transaction_status'] ?? '');
        $fraudStatus = $payload['fraud_status'] ?? null;
        $paymentType = $payload['payment_type'] ?? null;

        $nextOrderStatus = $this->midtrans->mapOrderStatus($transactionStatus, $fraudStatus);

        $order = $this->midtrans->applyStatusTransition(
            $orderNumber,
            $nextOrderStatus,
            $transactionStatus,
            $paymentType,
            $payload
        );

        if (! $order) {
            return response()->json(['message' => 'Order not found'], 404);
        }

        return response()->json(['message' => 'OK']);
    }
}
