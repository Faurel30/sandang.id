import { useEffect, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    EyeIcon,
    MagnifyingGlassIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import AdminLayout from '@/Layouts/AdminLayout';
import Button from '@/Components/Button';
import EmptyState from '@/Components/EmptyState';
import Modal from '@/Components/Modal';
import OrderStatusBadge from '@/Components/OrderStatusBadge';
import { formatDate, formatRupiah } from '@/lib/format';

const STATUS_TABS = [
    { key: 'all', label: 'Semua' },
    { key: 'pending', label: 'Menunggu' },
    { key: 'paid', label: 'Dibayar' },
    { key: 'shipped', label: 'Dikirim' },
    { key: 'done', label: 'Selesai' },
    { key: 'cancelled', label: 'Dibatalkan' },
    { key: 'expired', label: 'Kedaluwarsa' },
];

export default function AdminOrders({
    orders,
    statusCounts = {},
    filters = { q: '', status: 'all' },
}) {
    const items = orders?.data || [];
    const [search, setSearch] = useState(filters.q || '');
    const [drafts, setDrafts] = useState({});
    const [savingId, setSavingId] = useState(null);
    const [selectedOrder, setSelectedOrder] = useState(null);

    useEffect(() => {
        const next = {};
        items.forEach((order) => {
            next[order.id] = {
                status: order.status,
                tracking_number: order.tracking_number || '',
            };
        });
        setDrafts(next);
    }, [orders]);

    const applyFilter = (nextStatus, nextSearch = search) => {
        router.get(
            route('admin.orders.index'),
            { status: nextStatus, q: nextSearch },
            { preserveState: true, replace: true },
        );
    };

    const updateDraft = (orderId, field, value) => {
        setDrafts((prev) => ({
            ...prev,
            [orderId]: {
                ...(prev[orderId] || {}),
                [field]: value,
            },
        }));
    };

    const isDirty = (order) => {
        const d = drafts[order.id];
        if (!d) return false;
        return (
            d.status !== order.status ||
            (d.tracking_number || '') !== (order.tracking_number || '')
        );
    };

    const handleSaveOrder = (order) => {
        const d = drafts[order.id];
        if (!d) return;

        setSavingId(order.id);
        router.patch(
            route('admin.orders.update', order.id),
            {
                status: d.status,
                tracking_number: d.tracking_number,
            },
            {
                preserveScroll: true,
                onFinish: () => setSavingId(null),
            },
        );
    };

    return (
        <AdminLayout title="Kelola Pesanan">
            <Head title="Admin Pesanan" />

            {/* Filter Tabs & Search */}
            <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap gap-1.5">
                    {STATUS_TABS.map((tab) => {
                        const active = (filters.status || 'all') === tab.key;
                        const count = statusCounts[tab.key] ?? 0;
                        return (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => applyFilter(tab.key)}
                                className={[
                                    'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition',
                                    active
                                        ? 'bg-espresso-900 text-white'
                                        : 'border border-cream-200 bg-white text-ink-secondary hover:bg-cream-100',
                                ].join(' ')}
                            >
                                <span>{tab.label}</span>
                                <span
                                    className={[
                                        'rounded-full px-1.5 py-0.5 text-[10px]',
                                        active
                                            ? 'bg-soga-600 text-white'
                                            : 'bg-cream-100 text-ink-muted',
                                    ].join(' ')}
                                >
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        applyFilter(filters.status || 'all', search);
                    }}
                    className="flex items-center gap-2"
                >
                    <div className="relative flex-1 sm:w-64">
                        <MagnifyingGlassIcon
                            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                            aria-hidden="true"
                        />
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari no. pesanan, nama, resi..."
                            className="min-h-[40px] w-full rounded-xl border border-cream-200 bg-white pl-9 pr-3 text-sm text-espresso-900 placeholder:text-ink-muted focus:border-soga-600 focus:outline-none"
                        />
                    </div>
                    <Button type="submit" variant="secondary" className="min-h-[40px] py-2">
                        Cari
                    </Button>
                </form>
            </div>

            {items.length === 0 ? (
                <EmptyState
                    title="Tidak ada pesanan"
                    description="Belum ada pesanan yang sesuai dengan filter saat ini."
                />
            ) : (
                <div className="overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-card">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-cream-100 text-xs uppercase text-ink-secondary">
                                <tr>
                                    <th className="px-5 py-3 font-semibold">Pesanan</th>
                                    <th className="px-5 py-3 font-semibold">Status</th>
                                    <th className="px-5 py-3 font-semibold">No. Resi</th>
                                    <th className="px-5 py-3 font-semibold">Ubah Status</th>
                                    <th className="px-5 py-3 text-right font-semibold">Total</th>
                                    <th className="px-5 py-3 text-right font-semibold">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-cream-200">
                                {items.map((order) => {
                                    const draft = drafts[order.id] || {
                                        status: order.status,
                                        tracking_number: order.tracking_number || '',
                                    };
                                    const dirty = isDirty(order);
                                    const saving = savingId === order.id;

                                    return (
                                        <tr
                                            key={order.id}
                                            className="transition hover:bg-cream-50/70"
                                        >
                                            <td className="px-5 py-3.5">
                                                <p className="font-medium text-espresso-900">
                                                    {order.order_number}
                                                </p>
                                                <p className="text-xs text-ink-muted">
                                                    {order.customer} · {formatDate(order.created_at)}
                                                </p>
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <OrderStatusBadge status={order.status} />
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <input
                                                    type="text"
                                                    aria-label={`Nomor resi ${order.order_number}`}
                                                    value={draft.tracking_number}
                                                    onChange={(e) =>
                                                        updateDraft(
                                                            order.id,
                                                            'tracking_number',
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Opsional"
                                                    className="min-h-[38px] w-40 rounded-xl border border-cream-200 bg-white px-3 text-xs text-espresso-900 placeholder:text-ink-muted focus:border-soga-600 focus:outline-none"
                                                />
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <select
                                                    aria-label={`Ubah status ${order.order_number}`}
                                                    value={draft.status}
                                                    onChange={(e) =>
                                                        updateDraft(
                                                            order.id,
                                                            'status',
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="min-h-[38px] rounded-xl border border-cream-200 bg-white px-3 text-xs text-espresso-900 focus:border-soga-600 focus:outline-none"
                                                >
                                                    <option value="pending">pending</option>
                                                    <option value="paid">paid</option>
                                                    <option value="shipped">shipped</option>
                                                    <option value="done">done</option>
                                                    <option value="cancelled">cancelled</option>
                                                    <option value="expired">expired</option>
                                                </select>
                                            </td>
                                            <td className="px-5 py-3.5 text-right font-semibold text-espresso-900">
                                                {formatRupiah(order.total)}
                                            </td>
                                            <td className="px-5 py-3.5 text-right">
                                                <div className="inline-flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleSaveOrder(order)}
                                                        disabled={!dirty || saving}
                                                        className={[
                                                            'rounded-xl px-3 py-1.5 text-xs font-medium transition',
                                                            dirty
                                                                ? 'bg-soga-600 text-white hover:bg-soga-800'
                                                                : 'bg-cream-100 text-ink-muted/60 cursor-not-allowed',
                                                        ].join(' ')}
                                                    >
                                                        {saving ? '...' : 'Simpan'}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedOrder(order)}
                                                        aria-label={`Detail pesanan ${order.order_number}`}
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-ink-muted hover:bg-cream-100 hover:text-espresso-900"
                                                    >
                                                        <EyeIcon
                                                            className="h-4 w-4"
                                                            aria-hidden="true"
                                                        />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {orders?.links && orders.links.length > 3 && (
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cream-200 px-5 py-3.5">
                            <p className="text-xs text-ink-muted">
                                Menampilkan {orders.from}–{orders.to} dari {orders.total} pesanan
                            </p>
                            <div className="flex flex-wrap gap-1">
                                {orders.links.map((link, idx) => (
                                    <Link
                                        key={idx}
                                        href={link.url || '#'}
                                        preserveScroll
                                        className={[
                                            'inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg px-2.5 text-xs font-medium transition',
                                            link.active
                                                ? 'bg-soga-600 text-white'
                                                : link.url
                                                  ? 'text-ink-secondary hover:bg-cream-100'
                                                  : 'pointer-events-none text-ink-muted/50',
                                        ].join(' ')}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Modal Detail Pesanan */}
            <Modal
                show={Boolean(selectedOrder)}
                maxWidth="xl"
                onClose={() => setSelectedOrder(null)}
            >
                {selectedOrder && (
                    <div className="p-6">
                        <div className="flex items-start justify-between border-b border-cream-200 pb-4">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-widest text-soga-600">
                                    Detail Pesanan
                                </p>
                                <h2 className="mt-0.5 font-display text-2xl font-semibold text-espresso-900">
                                    {selectedOrder.order_number}
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedOrder(null)}
                                aria-label="Tutup detail pesanan"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink-muted hover:bg-cream-100"
                            >
                                <XMarkIcon className="h-5 w-5" aria-hidden="true" />
                            </button>
                        </div>

                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <div className="rounded-xl bg-cream-50 p-4">
                                <p className="text-xs font-semibold uppercase tracking-wider text-soga-600">
                                    Alamat Pengiriman
                                </p>
                                <p className="mt-1.5 text-sm font-semibold text-espresso-900">
                                    {selectedOrder.recipient}
                                </p>
                                <p className="text-xs text-ink-secondary">
                                    {selectedOrder.phone}
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                                    {selectedOrder.address}, {selectedOrder.city},{' '}
                                    {selectedOrder.province} {selectedOrder.postal_code}
                                </p>
                            </div>

                            <div className="rounded-xl bg-cream-50 p-4 space-y-1.5">
                                <p className="text-xs font-semibold uppercase tracking-wider text-soga-600">
                                    Ringkasan Status
                                </p>
                                <div className="pt-0.5">
                                    <OrderStatusBadge status={selectedOrder.status} />
                                </div>
                                <p className="text-xs text-ink-secondary">
                                    Metode: {selectedOrder.payment_type || '-'}
                                </p>
                                <p className="text-xs text-ink-secondary">
                                    No. Resi: {selectedOrder.tracking_number || 'Belum diisi'}
                                </p>
                                <p className="text-xs text-ink-muted">
                                    Dibuat: {formatDate(selectedOrder.created_at)}
                                </p>
                            </div>
                        </div>

                        <div className="mt-5">
                            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-soga-600">
                                Item Pesanan
                            </p>
                            <div className="divide-y divide-cream-200 rounded-xl border border-cream-200">
                                {selectedOrder.items.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center justify-between px-4 py-2.5 text-sm"
                                    >
                                        <div>
                                            <p className="font-medium text-espresso-900">
                                                {item.product_name}
                                            </p>
                                            <p className="text-xs text-ink-muted">
                                                Ukuran {item.size} × {item.qty}
                                            </p>
                                        </div>
                                        <p className="font-semibold text-espresso-900">
                                            {formatRupiah(item.price * item.qty)}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-4 space-y-1 text-sm">
                                <div className="flex justify-between text-ink-secondary">
                                    <span>Subtotal</span>
                                    <span>{formatRupiah(selectedOrder.subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-ink-secondary">
                                    <span>Ongkos Kirim</span>
                                    <span>{formatRupiah(selectedOrder.shipping_cost)}</span>
                                </div>
                                <div className="flex justify-between border-t border-cream-200 pt-2 text-base font-semibold text-espresso-900">
                                    <span>Total</span>
                                    <span>{formatRupiah(selectedOrder.total)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>
        </AdminLayout>
    );
}
