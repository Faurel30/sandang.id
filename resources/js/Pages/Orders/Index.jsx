import { useMemo, useState } from 'react';
import { Head } from '@inertiajs/react';
import ShopLayout from '@/Layouts/ShopLayout';
import OrderStatusBadge from '@/Components/OrderStatusBadge';
import Button from '@/Components/Button';
import EmptyState from '@/Components/EmptyState';
import { formatDate, formatRupiah } from '@/lib/format';

const MOCK_ORDERS = [
    {
        order_number: 'SND-20261209-001',
        created_at: '2026-12-09',
        status: 'pending',
        items_count: 3,
        total: 992000,
    },
    {
        order_number: 'SND-20261205-014',
        created_at: '2026-12-05',
        status: 'paid',
        items_count: 1,
        total: 404000,
    },
    {
        order_number: 'SND-20261128-009',
        created_at: '2026-11-28',
        status: 'shipped',
        tracking_number: 'JNE8821940212',
        items_count: 2,
        total: 539000,
    },
];

const STATUS_TABS = [
    { key: 'all', label: 'Semua' },
    { key: 'pending', label: 'Menunggu Bayar' },
    { key: 'paid', label: 'Dibayar' },
    { key: 'shipped', label: 'Dikirim' },
    { key: 'done', label: 'Selesai' },
];

export default function OrdersIndex({ orders = MOCK_ORDERS }) {
    const [activeStatus, setActiveStatus] = useState('all');

    const filteredOrders = useMemo(() => {
        if (activeStatus === 'all') return orders;
        return orders.filter((order) => order.status === activeStatus);
    }, [orders, activeStatus]);

    return (
        <ShopLayout>
            <Head title="Riwayat Pesanan" />

            <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="border-b border-cream-200 pb-6">
                    <p className="text-xs font-medium uppercase tracking-widest text-soga-600">
                        Akun Saya
                    </p>
                    <h1 className="mt-1 font-display text-4xl font-semibold text-espresso-900">
                        Riwayat{' '}
                        <span className="italic text-soga-600">Pesanan</span>
                    </h1>
                </div>

                {/* Filter Status */}
                <div
                    role="tablist"
                    aria-label="Filter status pesanan"
                    className="mt-6 flex flex-wrap gap-2"
                >
                    {STATUS_TABS.map((tab) => {
                        const active = activeStatus === tab.key;
                        return (
                            <button
                                key={tab.key}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => setActiveStatus(tab.key)}
                                className={[
                                    'min-h-[40px] rounded-full px-4 py-2 text-sm font-medium transition',
                                    active
                                        ? 'bg-espresso-900 text-white'
                                        : 'border border-cream-200 bg-white text-espresso-900 hover:bg-cream-100',
                                ].join(' ')}
                            >
                                {tab.label}
                            </button>
                        );
                    })}
                </div>

                {/* Daftar Pesanan */}
                <div className="mt-6 space-y-4">
                    {filteredOrders.length === 0 ? (
                        <EmptyState
                            title="Belum ada pesanan pada status ini"
                            description="Coba pilih tab status lain atau mulai belanja dari katalog."
                            actionLabel="Lihat Katalog"
                            actionHref="/katalog"
                        />
                    ) : (
                        filteredOrders.map((order) => (
                            <article
                                key={order.order_number}
                                className="flex flex-col justify-between gap-4 rounded-2xl border border-cream-200 bg-white p-5 shadow-card sm:flex-row sm:items-center"
                            >
                                <div>
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <h2 className="text-sm font-semibold text-espresso-900">
                                            {order.order_number}
                                        </h2>
                                        <OrderStatusBadge status={order.status} />
                                    </div>
                                    <p className="mt-1.5 text-xs text-ink-secondary">
                                        Tanggal: {formatDate(order.created_at)} ·{' '}
                                        {order.items_count} item
                                    </p>
                                    {order.tracking_number && (
                                        <p className="mt-1 text-xs text-soga-600">
                                            No. Resi:{' '}
                                            <strong>{order.tracking_number}</strong>
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center justify-between gap-4 sm:justify-end">
                                    <div className="text-left sm:text-right">
                                        <p className="text-xs text-ink-muted">
                                            Total Belanja
                                        </p>
                                        <p className="text-base font-bold text-espresso-900">
                                            {formatRupiah(order.total)}
                                        </p>
                                    </div>
                                    <Button
                                        href={`/pesanan/${order.order_number}`}
                                        variant="secondary"
                                        size="sm"
                                    >
                                        Detail
                                    </Button>
                                </div>
                            </article>
                        ))
                    )}
                </div>
            </div>
        </ShopLayout>
    );
}