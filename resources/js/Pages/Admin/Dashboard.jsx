import { Head, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import OrderStatusBadge from '@/Components/OrderStatusBadge';
import { formatDate, formatRupiah } from '@/lib/format';

const SAMPLE_ORDERS = [
    {
        order_number: 'SND-20261209-001',
        customer: 'Pembeli Contoh 1',
        created_at: '2026-12-09',
        status: 'paid',
        total: 992000,
    },
    {
        order_number: 'SND-20261208-012',
        customer: 'Pembeli Contoh 2',
        created_at: '2026-12-08',
        status: 'pending',
        total: 364000,
    },
    {
        order_number: 'SND-20261207-005',
        customer: 'Pembeli Contoh 3',
        created_at: '2026-12-07',
        status: 'shipped',
        total: 539000,
    },
];

export default function AdminDashboard({
    stats = { revenue: 1531000, totalOrders: 3, needsShipping: 1 },
    recentOrders = SAMPLE_ORDERS,
}) {
    return (
        <AdminLayout title="Dashboard">
            <Head title="Admin Dashboard" />

            <p className="mb-4 text-xs text-ink-muted">
                Catatan: angka di bawah adalah data contoh fase frontend sebelum terhubung ke database.
            </p>

            {/* 3 Kartu Statistik */}
            <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-card">
                    <p className="text-xs font-medium uppercase tracking-widest text-soga-600">
                        Total Omzet (Paid)
                    </p>
                    <p className="mt-2 font-display text-3xl font-semibold text-espresso-900">
                        {formatRupiah(stats.revenue)}
                    </p>
                </div>

                <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-card">
                    <p className="text-xs font-medium uppercase tracking-widest text-soga-600">
                        Total Pesanan
                    </p>
                    <p className="mt-2 font-display text-3xl font-semibold text-espresso-900">
                        {stats.totalOrders}
                    </p>
                </div>

                <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-card">
                    <p className="text-xs font-medium uppercase tracking-widest text-soga-600">
                        Perlu Dikirim
                    </p>
                    <p className="mt-2 font-display text-3xl font-semibold text-espresso-900">
                        {stats.needsShipping}
                    </p>
                </div>
            </div>

            {/* Tabel Pesanan Terbaru */}
            <section className="mt-8 overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-card">
                <div className="flex items-center justify-between border-b border-cream-200 px-5 py-4">
                    <h2 className="font-display text-2xl font-semibold text-espresso-900">
                        Pesanan Terbaru
                    </h2>
                    <Link
                        href="/admin/pesanan"
                        prefetch
                        className="text-sm font-medium text-soga-600 hover:text-soga-800"
                    >
                        Kelola Semua
                    </Link>
                </div>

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
                                <tr key={order.order_number} className="hover:bg-cream-50/70">
                                    <td className="px-5 py-3.5 font-medium text-espresso-900">
                                        {order.order_number}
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
            </section>
        </AdminLayout>
    );
}