<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Invoice {{ $order->order_number }}</title>
    <style>
        body {
            font-family: DejaVu Sans, sans-serif;
            color: #2E1D14;
            font-size: 12px;
            line-height: 1.5;
            margin: 0;
            padding: 24px;
        }
        .header {
            border-bottom: 2px solid #8B5A3C;
            padding-bottom: 14px;
            margin-bottom: 20px;
        }
        .brand {
            font-size: 24px;
            font-weight: bold;
            color: #2E1D14;
        }
        .brand span {
            color: #8B5A3C;
        }
        .subtitle {
            font-size: 10px;
            letter-spacing: 2px;
            text-transform: uppercase;
            color: #6B5444;
        }
        .meta {
            width: 100%;
            margin-bottom: 20px;
        }
        .meta td {
            vertical-align: top;
            width: 50%;
        }
        .label {
            font-size: 10px;
            text-transform: uppercase;
            color: #8B5A3C;
            font-weight: bold;
            margin-bottom: 4px;
        }
        table.items {
            width: 100%;
            border-collapse: collapse;
            margin-top: 12px;
        }
        table.items th {
            background-color: #F5ECE1;
            color: #2E1D14;
            text-align: left;
            padding: 8px 10px;
            font-size: 11px;
            border-bottom: 1px solid #EADBC8;
        }
        table.items td {
            padding: 8px 10px;
            border-bottom: 1px solid #EADBC8;
        }
        .right {
            text-align: right;
        }
        .totals {
            width: 45%;
            margin-left: auto;
            margin-top: 16px;
            border-collapse: collapse;
        }
        .totals td {
            padding: 5px 8px;
        }
        .grand-total td {
            border-top: 2px solid #2E1D14;
            font-weight: bold;
            font-size: 14px;
            padding-top: 8px;
        }
        .footer {
            margin-top: 32px;
            border-top: 1px solid #EADBC8;
            padding-top: 10px;
            font-size: 10px;
            color: #6B5444;
            text-align: center;
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="brand">Sandang<span>.id</span></div>
        <div class="subtitle">Busana Lokal Indonesia · Invoice Resmi</div>
    </div>

    <table class="meta">
        <tr>
            <td>
                <div class="label">Ditagihkan Kepada</div>
                <strong>{{ $order->recipient }}</strong><br>
                {{ $order->phone }}<br>
                {{ $order->address }}<br>
                {{ $order->city }}, {{ $order->province }} {{ $order->postal_code }}
            </td>
            <td class="right">
                <div class="label">Detail Pesanan</div>
                <strong>{{ $order->order_number }}</strong><br>
                Tanggal: {{ $order->created_at->format('d M Y') }}<br>
                Status: {{ strtoupper($order->status) }}<br>
                @if($order->payment?->payment_type)
                    Metode: {{ strtoupper(str_replace('_', ' ', $order->payment->payment_type)) }}
                @endif
            </td>
        </tr>
    </table>

    <table class="items">
        <thead>
            <tr>
                <th>Produk</th>
                <th>Ukuran</th>
                <th class="right">Harga</th>
                <th class="right">Qty</th>
                <th class="right">Subtotal</th>
            </tr>
        </thead>
        <tbody>
            @foreach($order->items as $item)
                <tr>
                    <td>{{ $item->product_name }}</td>
                    <td>{{ $item->size }}</td>
                    <td class="right">Rp {{ number_format($item->price, 0, ',', '.') }}</td>
                    <td class="right">{{ $item->qty }}</td>
                    <td class="right">Rp {{ number_format($item->price * $item->qty, 0, ',', '.') }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <table class="totals">
        <tr>
            <td>Subtotal</td>
            <td class="right">Rp {{ number_format($order->subtotal, 0, ',', '.') }}</td>
        </tr>
        <tr>
            <td>Ongkir Flat</td>
            <td class="right">Rp {{ number_format($order->shipping_cost, 0, ',', '.') }}</td>
        </tr>
        <tr class="grand-total">
            <td>Total Dibayar</td>
            <td class="right">Rp {{ number_format($order->total, 0, ',', '.') }}</td>
        </tr>
    </table>

    <div class="footer">
        Terima kasih telah berbelanja di Sandang.id. Dokumen ini sah sebagai bukti pembayaran.
    </div>
</body>
</html>
