<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class InvoiceController extends Controller
{
    public function download(Request $request, string $orderNumber): Response
    {
        $order = Order::query()
            ->where('order_number', $orderNumber)
            ->with(['items', 'user', 'payment'])
            ->firstOrFail();

        if ($order->user_id !== $request->user()->id && ! $request->user()->isAdmin()) {
            abort(403);
        }

        if (! in_array($order->status, [Order::STATUS_PAID, Order::STATUS_SHIPPED, Order::STATUS_DONE], true)) {
            abort(403, 'Invoice hanya tersedia untuk pesanan yang sudah dibayar.');
        }

        $pdf = Pdf::loadView('invoices.order', [
            'order' => $order,
        ])->setPaper('a4', 'portrait');

        if (isset($_ENV['VERCEL']) || env('VERCEL')) {
            $pdf->setOption([
                'tempDir' => '/tmp/dompdf',
                'fontDir' => '/tmp/dompdf',
                'fontCache' => '/tmp/dompdf',
            ]);
        }

        return $pdf->download("invoice-{$order->order_number}.pdf");
    }
}
