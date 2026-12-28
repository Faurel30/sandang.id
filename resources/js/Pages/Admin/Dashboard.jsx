import { Head, Link } from '@inertiajs/react';
import {
    BanknotesIcon,
    ClipboardDocumentListIcon,
    ExclamationTriangleIcon,
    ShoppingBagIcon,
    TruckIcon,
} from '@heroicons/react/24/outline';
import AdminLayout from '@/Layouts/AdminLayout';
import Badge from '@/Components/Badge';
import EmptyState from '@/Components/EmptyState';
import OrderStatusBadge from '@/Components/OrderStatusBadge';
import { formatDate, formatRupiah } from '@/lib/format';

export default function AdminDashboard({
    stats = {
        revenue: 0,
        totalOrders: 0,
        needsShipping: 0,
        totalProducts: 0,
        activeProducts: 0,
        totalCategories: 0,
    },
    recentOrders = [],
    lowStockVariants = [],
}) {
    const cards = [
        {
            label: 'Total Omzet (Paid+)',
            value: formatRupiah(stats.revenue),
            sub: 'Pesanan dibayar, dikirim & selesai',
            icon: BanknotesIcon,
        },
        {
            label: 'Total Pesanan',
            value: stats.totalOrders,
            sub: 'Seluruh transaksi tercatat',
            icon: ClipboardDocumentListIcon,
        },
        {
            label: 'Perlu Dikirim',
            value: stats.needsShipping,
            sub: 'Pesanan berstatus dibayar',
            icon: TruckIcon,
            highlight: stats.needsShipping > 0,
        },
        {
            label: 'Katalog Aktif',
            value: `${stats.activeProducts} / ${stats.totalProducts}`,
            sub: `${stats.totalCategories} kategori tersedia`,
            icon: ShoppingBagIcon,
        },
    ];

    return (
        <AdminLayout title="Dashboard">
            <Head title="Admin Dashboard" />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {cards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <div
                            key={card.label}
                            className="rounded-2xl border border-cream-200 bg-white p-5 shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-lift"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <p className="text-xs font-semibold uppercase tracking-widest text-soga-600">
                                    {card.label}
                                </p>
                                <span
                                    className={[
                                        'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                                        card.highlight
                                            ? 'bg-amber-100 text-amber-800'
                                            : 'bg-cream-100 text-soga-800',
                                    ].join(' ')}
                                >
                                    <Icon className="h-5 w-5" aria-hidden="true" />
                                </span>
                            </div>
                            <p className="mt-3 font-display text-3xl font-semibold text-espresso-900">
                                {card.value}
                            </p>
                            <p className="mt-1 text-xs text-ink-muted">{card.sub}</p>
                        </div>
                    );
                })}
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-12">
                <section className="overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-card lg:col-span-8">
                    <div className="flex items-center justify-between border-b border-cream-200 px-5 py-4">
                        <h2 className="font-display text-2xl font-semibold text-espresso-900">
                            Pesanan Terbaru
                        </h2>
                        <Link
                            href="/admin/pesanan"
                            prefetch
                            className="text-sm font-medium text-soga-600 transition hover:text-soga-800"
                        >
                            Kelola Semua
                        </Link>
                    </div>

                    {recentOrders.length === 0 ? (
                        <div className="p-6">
                            <EmptyState
                                title="Belum ada pesanan"
                                description="Pesanan yang masuk dari toko pembeli akan muncul di sini."
                            />
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-cream-100 text-xs uppercase text-ink-secondary">
                                    <tr>
                                        <th className="px-5 py-3 font-semibold">No. Pesanan</th>
                                        <th className="px-5 py-3 font-semibold">Pembeli</th>
                                        <th className="px-5 py-3 font-semibold">Tanggal</th>
                                        <th className="px-5 py-3 font-semibold">Status</th>
                                        <th className="px-5 py-3 text-right font-semibold">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-cream-200">
                                    {recentOrders.map((order) => (
                                        <tr
                                            key={order.id}
                                            className="transition hover:bg-cream-50/70"
                                        >
                                            <td className="px-5 py-3.5">
                                                <p className="font-medium text-espresso-900">
                                                    {order.order_number}
                                                </p>
                                                <p className="text-xs text-ink-muted">
                                                    {order.items_count} item
                                                </p>
                                            </td>
                                            <td className="px-5 py-3.5 text-ink-secondary">
                                                {order.customer}
                                            </td>
                                            <td className="px-5 py-3.5 text-ink-secondary">
                                                {formatDate(order.created_at)}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <OrderStatusBadge status={order.status} />
                                            </td>
                                            <td className="px-5 py-3.5 text-right font-semibold text-espresso-900">
                                                {formatRupiah(order.total)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                <section className="h-fit overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-card lg:col-span-4">
                    <div className="flex items-center justify-between border-b border-cream-200 px-5 py-4">
                        <div className="flex items-center gap-2">
                            <ExclamationTriangleIcon
                                className="h-5 w-5 text-amber-700"
                                aria-hidden="true"
                            />
                            <h2 className="font-display text-2xl font-semibold text-espresso-900">
                                Stok Menipis
                            </h2>
                        </div>
                        <Link
                            href="/admin/produk"
                            prefetch
                            className="text-xs font-medium text-soga-600 hover:text-soga-800"
                        >
                            Produk
                        </Link>
                    </div>

                    {lowStockVariants.length === 0 ? (
                        <p className="px-5 py-8 text-center text-sm text-ink-muted">
                            Semua varian produk memiliki stok aman (&gt; 5 pcs).
                        </p>
                    ) : (
                        <ul className="divide-y divide-cream-200">
                            {lowStockVariants.map((variant) => (
                                <li
                                    key={variant.id}
                                    className="flex items-center justify-between gap-3 px-5 py-3.5"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-espresso-900">
                                            {variant.product_name}
                                        </p>
                                        <p className="text-xs text-ink-muted">
                                            Ukuran {variant.size}
                                        </p>
                                    </div>
                                    <Badge
                                        variant={variant.stock === 0 ? 'outOfStock' : 'pending'}
                                    >
                                        {variant.stock === 0 ? 'Habis' : `Sisa ${variant.stock}`}
                                    </Badge>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </AdminLayout>
    );
}
