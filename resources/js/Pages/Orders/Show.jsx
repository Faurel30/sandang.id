import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeftIcon,
    CreditCardIcon,
    DocumentArrowDownIcon,
    TruckIcon,
} from '@heroicons/react/24/outline';
import ShopLayout from '@/Layouts/ShopLayout';
import OrderStatusBadge from '@/Components/OrderStatusBadge';
import Button from '@/Components/Button';
import Toast from '@/Components/Toast';
import { formatDate, formatRupiah } from '@/lib/format';

export default function OrderShow({ orderNumber, order: propOrder }) {
    const [toast, setToast] = useState('');

    const order = propOrder || {
        order_number: orderNumber || 'SND-20261209-001',
        created_at: '2026-12-09',
        status: orderNumber?.includes('014') ? 'paid' : 'pending',
        tracking_number: orderNumber?.includes('009') ? 'JNE8821940212' : null,
        recipient: 'Penerima Contoh',
        phone: '081234567890',
        address: 'Jl. Braga No. 12',
        city: 'Bandung',
        province: 'Jawa Barat',
        postal_code: '40111',
        subtotal: 977000,
        shipping_cost: 15000,
        total: 992000,
        items: [
            {
                id: 1,
                product_name: 'Kemeja Linen Soga Lengan Panjang',
                size: 'M',
                price: 279000,
                qty: 1,
            },
            {
                id: 2,
                product_name: 'Kemeja Batik Kawung Soga Klasik',
                size: 'L',
                price: 349000,
                qty: 2,
            },
        ],
    };

    const canDownloadInvoice = ['paid', 'shipped', 'done'].includes(order.status);

    const handlePay = () => {
        setToast(
            'Popup Midtrans Snap akan terbuka di sini setelah integrasi backend aktif.',
        );
        window.setTimeout(() => setToast(''), 3500);
    };

    const handleInvoice = () => {
        setToast(
            'Unduh Invoice PDF (DomPDF) akan aktif setelah integrasi backend selesai.',
        );
        window.setTimeout(() => setToast(''), 3500);
    };

    return (
        <ShopLayout>
            <Head title={`Pesanan ${order.order_number}`} />

            <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
                <Link
                    href="/pesanan"
                    prefetch
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-soga-600 hover:text-soga-800"
                >
                    <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
                    Kembali ke Riwayat Pesanan
                </Link>

                <div className="mt-4 flex flex-col justify-between gap-4 border-b border-cream-200 pb-6 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex flex-wrap items-center gap-3">
                            <h1 className="font-display text-3xl font-semibold text-espresso-900">
                                {order.order_number}
                            </h1>
                            <OrderStatusBadge status={order.status} />
                        </div>
                        <p className="mt-1 text-sm text-ink-secondary">
                            Dipesan pada {formatDate(order.created_at)}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {order.status === 'pending' && (
                            <Button variant="primary" onClick={handlePay}>
                                <CreditCardIcon
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                />
                                Bayar via Midtrans
                            </Button>
                        )}
                        {canDownloadInvoice && (
                            <Button variant="secondary" onClick={handleInvoice}>
                                <DocumentArrowDownIcon
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                />
                                Unduh Invoice PDF
                            </Button>
                        )}
                    </div>
                </div>

                {/* Info Resi jika sudah dikirim */}
                {order.tracking_number && (
                    <div className="mt-6 flex items-center gap-3 rounded-2xl border border-cream-200 bg-cream-100 p-4 text-sm text-espresso-900">
                        <TruckIcon
                            className="h-5 w-5 shrink-0 text-soga-600"
                            aria-hidden="true"
                        />
                        <span>
                            Pesanan dalam pengiriman. Nomor resi:{' '}
                            <strong>{order.tracking_number}</strong>
                        </span>
                    </div>
                )}

                <div className="mt-6 grid gap-6 md:grid-cols-12">
                    {/* Daftar Item */}
                    <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-card md:col-span-7">
                        <h2 className="font-display text-2xl font-semibold text-espresso-900">
                            Item Pesanan
                        </h2>
                        <ul className="mt-4 divide-y divide-cream-200">
                            {order.items.map((item) => (
                                <li
                                    key={item.id}
                                    className="flex items-center justify-between gap-4 py-3.5 text-sm"
                                >
                                    <div>
                                        <p className="font-medium text-espresso-900">
                                            {item.product_name}
                                        </p>
                                        <p className="mt-0.5 text-xs text-ink-muted">
                                            Ukuran {item.size} · {item.qty} x{' '}
                                            {formatRupiah(item.price)}
                                        </p>
                                    </div>
                                    <p className="shrink-0 font-semibold text-espresso-900">
                                        {formatRupiah(item.price * item.qty)}
                                    </p>
                                </li>
                            ))}
                        </ul>

                        <dl className="mt-4 space-y-2 border-t border-cream-200 pt-4 text-sm">
                            <div className="flex justify-between text-ink-secondary">
                                <dt>Subtotal</dt>
                                <dd>{formatRupiah(order.subtotal)}</dd>
                            </div>
                            <div className="flex justify-between text-ink-secondary">
                                <dt>Ongkir flat</dt>
                                <dd>{formatRupiah(order.shipping_cost)}</dd>
                            </div>
                            <div className="flex justify-between border-t border-cream-200 pt-3 text-base font-bold text-espresso-900">
                                <dt>Total</dt>
                                <dd>{formatRupiah(order.total)}</dd>
                            </div>
                        </dl>
                    </div>

                    {/* Alamat Pengiriman */}
                    <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-card md:col-span-5">
                        <h2 className="font-display text-2xl font-semibold text-espresso-900">
                            Alamat Pengiriman
                        </h2>
                        <div className="mt-4 space-y-1 text-sm text-ink-secondary">
                            <p className="font-semibold text-espresso-900">
                                {order.recipient}
                            </p>
                            <p>{order.phone}</p>
                            <p className="pt-1">{order.address}</p>
                            <p>
                                {order.city}, {order.province} {order.postal_code}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <Toast message={toast} onClose={() => setToast('')} />
        </ShopLayout>
    );
}