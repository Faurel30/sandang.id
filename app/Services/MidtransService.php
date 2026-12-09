<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Payment;
use App\Models\ProductVariant;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class MidtransService
{
    public const PAYMENT_TIMEOUT_MINUTES = 30;

    public function snapBaseUrl(): string
    {
        return config('midtrans.is_production')
            ? 'https://app.midtrans.com'
            : 'https://app.sandbox.midtrans.com';
    }

    public function apiBaseUrl(): string
    {
        return config('midtrans.is_production')
            ? 'https://api.midtrans.com'
            : 'https://api.sandbox.midtrans.com';
    }

    public function snapScriptUrl(): string
    {
        return $this->snapBaseUrl().'/snap/snap.js';
    }

    public function createSnapToken(Order $order): string
    {
        $serverKey = (string) config('midtrans.server_key');
        if ($serverKey === '') {
            throw new RuntimeException('MIDTRANS_SERVER_KEY belum dikonfigurasi di file .env.');
        }

        if ($order->snap_token) {
            return $order->snap_token;
        }

        $order->loadMissing(['items', 'user', 'payment']);

        $allowedMethods = ['bca_va', 'bni_va', 'bri_va', 'other_qris', 'gopay', 'shopeepay'];
        $preferredMethod = $order->payment?->payment_type;
        $enabledPayments = in_array($preferredMethod, $allowedMethods, true)
            ? [$preferredMethod]
            : $allowedMethods;

        $itemDetails = $order->items->map(fn ($item) => [
            'id' => (string) ($item->product_variant_id ?? $item->id),
            'price' => (int) $item->price,
            'quantity' => (int) $item->qty,
            'name' => mb_substr("{$item->product_name} ({$item->size})", 0, 50),
        ])->values()->all();

        $itemDetails[] = [
            'id' => 'SHIPPING',
            'price' => (int) $order->shipping_cost,
            'quantity' => 1,
            'name' => 'Ongkir Flat Sandang.id',
        ];

        $remainingMinutes = max(
            1,
            (int) ceil(now()->diffInSeconds($order->created_at->copy()->addMinutes(self::PAYMENT_TIMEOUT_MINUTES), false) / 60)
        );

        $payload = [
            'transaction_details' => [
                'order_id' => $order->order_number,
                'gross_amount' => (int) $order->total,
            ],
            'enabled_payments' => $enabledPayments,
            'expiry' => [
                'unit' => 'minutes',
                'duration' => min(self::PAYMENT_TIMEOUT_MINUTES, $remainingMinutes),
            ],
            'item_details' => $itemDetails,
            'customer_details' => [
                'first_name' => $order->recipient,
                'email' => $order->user?->email ?? '',
                'phone' => $order->phone,
                'shipping_address' => [
                    'first_name' => $order->recipient,
                    'phone' => $order->phone,
                    'address' => $order->address,
                    'city' => $order->city,
                    'postal_code' => $order->postal_code,
                    'country_code' => 'IDN',
                ],
            ],
        ];

        $response = Http::withBasicAuth($serverKey, '')
            ->acceptJson()
            ->post($this->snapBaseUrl().'/snap/v1/transactions', $payload);

        if (! $response->successful() || ! $response->json('token')) {
            throw new RuntimeException(
                'Gagal membuat transaksi Midtrans: '.($response->json('error_messages.0') ?? $response->body())
            );
        }

        $token = (string) $response->json('token');

        $order->update(['snap_token' => $token]);

        Payment::updateOrCreate(
            ['midtrans_order_id' => $order->order_number],
            [
                'order_id' => $order->id,
                'status' => 'pending',
            ]
        );

        return $token;
    }

    /**
     * Sinkronkan status transaksi langsung ke Midtrans Core API
     * (menjadi fallback otomatis saat webhook belum masuk / lokal tanpa ngrok)
     * serta batalkan pesanan otomatis jika melewati batas 30 menit.
     */
    public function syncOrExpireOrder(Order $order): Order
    {
        if ($order->status !== Order::STATUS_PENDING) {
            return $order;
        }

        $serverKey = (string) config('midtrans.server_key');

        // 1. Jika sudah ada snap_token dan server key tersedia, cek status terbaru ke Midtrans
        if ($order->snap_token && $serverKey !== '') {
            try {
                $response = Http::withBasicAuth($serverKey, '')
                    ->acceptJson()
                    ->timeout(5)
                    ->get("{$this->apiBaseUrl()}/v2/{$order->order_number}/status");

                if ($response->successful() && $response->json('transaction_status')) {
                    $payload = $response->json();
                    $transactionStatus = (string) $payload['transaction_status'];
                    $fraudStatus = $payload['fraud_status'] ?? null;
                    $paymentType = $payload['payment_type'] ?? null;

                    $mappedStatus = $this->mapOrderStatus($transactionStatus, $fraudStatus);

                    if ($mappedStatus !== Order::STATUS_PENDING) {
                        return $this->applyStatusTransition(
                            $order->order_number,
                            $mappedStatus,
                            $transactionStatus,
                            $paymentType,
                            $payload
                        ) ?? $order->fresh();
                    }
                }
            } catch (\Throwable) {
                // Abaikan error jaringan sementara agar halaman tetap terbuka
            }
        }

        // 2. Jika masih pending dan sudah melewati 30 menit, batalkan otomatis & kembalikan stok
        $expiresAt = $order->created_at->copy()->addMinutes(self::PAYMENT_TIMEOUT_MINUTES);
        if (now()->greaterThanOrEqualTo($expiresAt)) {
            return $this->applyStatusTransition(
                $order->order_number,
                Order::STATUS_CANCELLED,
                'auto_cancelled_timeout',
                $order->payment?->payment_type,
                ['reason' => 'Melebihi batas waktu pembayaran 30 menit']
            ) ?? $order->fresh();
        }

        return $order;
    }

    public function applyStatusTransition(
        string $orderNumber,
        string $nextOrderStatus,
        string $transactionStatus,
        ?string $paymentType = null,
        array $rawPayload = []
    ): ?Order {
        return DB::transaction(function () use (
            $orderNumber,
            $nextOrderStatus,
            $transactionStatus,
            $paymentType,
            $rawPayload
        ) {
            $order = Order::query()
                ->where('order_number', $orderNumber)
                ->with('items')
                ->lockForUpdate()
                ->first();

            if (! $order) {
                return null;
            }

            $previousStatus = $order->status;

            // Kembalikan stok jika batal/kedaluwarsa dari status pending (idempoten)
            if (
                $previousStatus === Order::STATUS_PENDING &&
                in_array($nextOrderStatus, [Order::STATUS_CANCELLED, Order::STATUS_EXPIRED], true)
            ) {
                foreach ($order->items as $item) {
                    if ($item->product_variant_id) {
                        ProductVariant::query()
                            ->whereKey($item->product_variant_id)
                            ->increment('stock', $item->qty);
                    }
                }
            }

            if (! in_array($previousStatus, [Order::STATUS_SHIPPED, Order::STATUS_DONE], true)) {
                $order->update(['status' => $nextOrderStatus]);
            }

            Payment::updateOrCreate(
                ['midtrans_order_id' => $orderNumber],
                [
                    'order_id' => $order->id,
                    'payment_type' => $paymentType ?? $order->payment?->payment_type,
                    'status' => $transactionStatus,
                    'raw_response' => $rawPayload,
                    'paid_at' => $nextOrderStatus === Order::STATUS_PAID ? now() : $order->payment?->paid_at,
                ]
            );

            return $order->fresh(['items', 'payment']);
        });
    }

    public function verifySignature(array $payload): bool
    {
        $keys = array_values(array_filter([
            (string) config('midtrans.server_key'),
            (string) config('midtrans.signature_key'),
        ]));

        if (empty($keys)) {
            return false;
        }

        $orderId = (string) ($payload['order_id'] ?? '');
        $statusCode = (string) ($payload['status_code'] ?? '');
        $grossAmount = (string) ($payload['gross_amount'] ?? '');
        $signatureKey = (string) ($payload['signature_key'] ?? '');

        if ($orderId === '' || $statusCode === '' || $grossAmount === '' || $signatureKey === '') {
            return false;
        }

        foreach ($keys as $key) {
            $expected = hash('sha512', $orderId.$statusCode.$grossAmount.$key);
            if (hash_equals($expected, $signatureKey)) {
                return true;
            }
        }

        return false;
    }

    public function mapOrderStatus(string $transactionStatus, ?string $fraudStatus = null): string
    {
        return match ($transactionStatus) {
            'capture' => $fraudStatus === 'challenge' ? Order::STATUS_PENDING : Order::STATUS_PAID,
            'settlement' => Order::STATUS_PAID,
            'pending' => Order::STATUS_PENDING,
            'expire' => Order::STATUS_CANCELLED,
            'cancel', 'deny' => Order::STATUS_CANCELLED,
            default => Order::STATUS_PENDING,
        };
    }
}
