import { useState } from 'react';
import { Head } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import OrderStatusBadge from '@/Components/OrderStatusBadge';
import Toast from '@/Components/Toast';
import { formatDate, formatRupiah } from '@/lib/format';

const INITIAL_ORDERS = [
    {
        order_number: 'SND-20261209-001',
        customer: 'Pembeli Contoh 1',
        created_at: '2026-12-09',
        status: 'paid',
        tracking_number: '',
        total: 992000,
    },
    {
        order_number: 'SND-20261208-012',
        customer: 'Pembeli Contoh 2',
        created_at: '2026-12-08',
        status: 'pending',
        tracking_number: '',
        total: 364000,
    },
    {
        order_number: 'SND-20261207-005',
        customer: 'Pembeli Contoh 3',
        created_at: '2026-12-07',
        status: 'shipped',
        tracking_number: 'JNE8821940212',
        total: 539000,
    },
];

export default function AdminOrders({ initialOrders = INITIAL_ORDERS }) {
    const [orders, setOrders] = useState(initialOrders);
    const [toast, setToast] = useState('');

    const updateStatus = (orderNumber, nextStatus) => {
        setOrders((prev) =>
            prev.map((order) =>
                order.order_number === orderNumber
                    ? { ...order, status: nextStatus }
                    : order,
            ),
        );
        setToast(`Status ${orderNumber} diubah menjadi ${nextStatus}.`);
        window.setTimeout(() => setToast(''), 3000);
    };

    const updateTracking = (orderNumber, trackingNumber) => {
        setOrders((prev) =>
            prev.map((order) =>
                order.order_number === orderNumber
                    ? { ...order, tracking_number: trackingNumber }
                    : order,
            ),
        );
    };

    return (
        <AdminLayout title="Kelola Pesanan">
            <Head title="Admin Pesanan" />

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
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-cream-200">
                            {orders.map((order) => (
                                <tr key={order.order_number}>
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
                                            value={order.tracking_number}
                                            onChange={(e) =>
                                                updateTracking(
                                                    order.order_number,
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
                                            value={order.status}
                                            onChange={(e) =>
                                                updateStatus(
                                                    order.order_number,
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
                                        </select>
                                    </td>
                                    <td className="px-5 py-3.5 text-right font-semibold text-espresso-900">
                                        {formatRupiah(order.total)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <Toast message={toast} onClose={() => setToast('')} />
        </AdminLayout>
    );
}