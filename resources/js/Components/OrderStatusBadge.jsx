import Badge from '@/Components/Badge';

const STATUS_MAP = {
    pending: { label: 'Menunggu Bayar', variant: 'pending' },
    paid: { label: 'Dibayar', variant: 'paid' },
    shipped: { label: 'Dikirim', variant: 'shipped' },
    done: { label: 'Selesai', variant: 'done' },
    cancelled: { label: 'Dibatalkan', variant: 'cancelled' },
    expired: { label: 'Kedaluwarsa', variant: 'cancelled' },
};

export default function OrderStatusBadge({ status }) {
    const config = STATUS_MAP[status] || {
        label: status || 'Tidak diketahui',
        variant: 'done',
    };

    return <Badge variant={config.variant}>{config.label}</Badge>;
}