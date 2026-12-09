import { useEffect, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import axios from 'axios';
import {
    ArrowLeftIcon,
    ClockIcon,
    CreditCardIcon,
    DocumentArrowDownIcon,
    TruckIcon,
} from '@heroicons/react/24/outline';
import ShopLayout from '@/Layouts/ShopLayout';
import OrderStatusBadge from '@/Components/OrderStatusBadge';
import Button from '@/Components/Button';
import Toast from '@/Components/Toast';
import { formatDate, formatRupiah } from '@/lib/format';

function loadSnapScript(snapUrl, clientKey) {
    return new Promise((resolve, reject) => {
        if (window.snap) {
            resolve(window.snap);
            return;
        }
        const existing = document.getElementById('midtrans-snap-script');
        if (existing) {
            existing.addEventListener('load', () => resolve(window.snap));
            return;
        }
        const script = document.createElement('script');
        script.id = 'midtrans-snap-script';
        script.src = snapUrl;
        script.setAttribute('data-client-key', clientKey || '');
        script.async = true;
        script.onload = () => resolve(window.snap);
        script.onerror = () =>
            reject(new Error('Gagal memuat skrip Midtrans Snap.'));
        document.body.appendChild(script);
    });
}

function formatCountdown(ms) {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const seconds = String(totalSeconds % 60).padStart(2, '0');
    return `${minutes}:${seconds}`;
}

export default function OrderShow({ order }) {
    const { props } = usePage();
    const flashMessage = props?.flash?.success || props?.flash?.error || '';
    const [toast, setToast] = useState('');
    const [paying, setPaying] = useState(false);
    const [remainingMs, setRemainingMs] = useState(() => {
        if (!order.expires_at) return 0;
        return Math.max(0, new Date(order.expires_at).getTime() - Date.now());
    });

    useEffect(() => {
        if (!flashMessage) return;
        setToast(flashMessage);
        const timer = window.setTimeout(() => setToast(''), 4000);
        return () => window.clearTimeout(timer);
    }, [flashMessage]);

    // Countdown 30 menit saat status pending; otomatis reload saat habis agar dibatalkan server
    useEffect(() => {
        if (order.status !== 'pending' || !order.expires_at) return;

        const targetTime = new Date(order.expires_at).getTime();
        const tick = () => {
            const diff = Math.max(0, targetTime - Date.now());
            setRemainingMs(diff);
            if (diff === 0) {
                router.reload({ only: ['order'] });
            }
        };

        tick();
        const interval = window.setInterval(tick, 1000);
        return () => window.clearInterval(interval);
    }, [order.status, order.expires_at]);

    const showNotice = (msg) => {
        setToast(msg);
        window.setTimeout(() => setToast(''), 4500);
    };

    const syncPaymentStatus = async (successMessage) => {
        try {
            const { data } = await axios.post(
                `/pesanan/${order.order_number}/cek-status`,
            );
            if (data.status === 'paid' && successMessage) {
                showNotice(successMessage);
            }
        } finally {
            router.reload({ only: ['order'] });
        }
    };

    const canDownloadInvoice = ['paid', 'shipped', 'done'].includes(order.status);

    const handlePay = async () => {
        setPaying(true);
        try {
            const { data } = await axios.post(
                `/pesanan/${order.order_number}/bayar`,
            );
            const snap = await loadSnapScript(data.snap_url, data.client_key);

            snap.pay(data.snap_token, {
                onSuccess: () => {
                    syncPaymentStatus(
                        'Pembayaran berhasil! Status pesanan diperbarui menjadi Dibayar.',
                    );
                },
                onPending: () => {
                    syncPaymentStatus();
                    showNotice(
                        'Menunggu penyelesaian pembayaran. Selesaikan sebelum batas waktu 30 menit berakhir.',
                    );
                },
                onError: () => {
                    showNotice('Pembayaran gagal diproses. Silakan coba lagi.');
                },
                onClose: () => {
                    setPaying(false);
                    syncPaymentStatus(
                        'Pembayaran terkonfirmasi! Status pesanan diperbarui menjadi Dibayar.',
                    );
                },
            });
        } catch (err) {
            const message =
                err?.response?.data?.message ||
                err?.message ||
                'Gagal memulai pembayaran.';
            showNotice(message);
            if (err?.response?.data?.status) {
                router.reload({ only: ['order'] });
            }
        } finally {
            setPaying(false);
        }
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
                            <Button
                                variant="primary"
                                loading={paying}
                                onClick={handlePay}
                            >
                                <CreditCardIcon
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                />
                                Bayar Sekarang
                            </Button>
                        )}
                        {canDownloadInvoice && (
                            <a
                                href={`/pesanan/${order.order_number}/invoice`}
                                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-soga-600 px-6 py-2.5 text-sm font-medium text-soga-600 transition duration-200 hover:bg-cream-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel-500 focus-visible:ring-offset-2"
                            >
                                <DocumentArrowDownIcon
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                />
                                Unduh Invoice PDF
                            </a>
                        )}
                    </div>
                </div>

                {/* Banner Batas Waktu Bayar 30 Menit */}
                {order.status === 'pending' && (
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-900">
                        <div className="flex items-center gap-2.5">
                            <ClockIcon
                                className="h-5 w-5 shrink-0 text-amber-700"
                                aria-hidden="true"
                            />
                            <span>
                                Selesaikan pembayaran dalam{' '}
                                <strong>{formatCountdown(remainingMs)}</strong>.
                                Pesanan otomatis dibatalkan jika melewati 30 menit.
                            </span>
                        </div>
                    </div>
                )}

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
