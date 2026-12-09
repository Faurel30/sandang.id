import { Head, useForm } from '@inertiajs/react';
import { ShieldCheckIcon } from '@heroicons/react/24/outline';
import ShopLayout from '@/Layouts/ShopLayout';
import Input from '@/Components/Input';
import Button from '@/Components/Button';
import { formatRupiah } from '@/lib/format';

const PAYMENT_METHODS = [
    {
        id: 'bca_va',
        name: 'BCA Virtual Account',
        group: 'Transfer Bank',
    },
    {
        id: 'bni_va',
        name: 'BNI Virtual Account',
        group: 'Transfer Bank',
    },
    {
        id: 'bri_va',
        name: 'BRI Virtual Account',
        group: 'Transfer Bank',
    },
    {
        id: 'other_qris',
        name: 'QRIS',
        group: 'Scan QR',
    },
    {
        id: 'gopay',
        name: 'GoPay',
        group: 'E-Wallet',
    },
    {
        id: 'shopeepay',
        name: 'ShopeePay',
        group: 'E-Wallet',
    },
];

export default function Checkout({
    items = [],
    shippingCost = 15000,
    savedAddress = null,
}) {
    const { data, setData, post, processing, errors } = useForm({
        recipient: savedAddress?.recipient || '',
        phone: savedAddress?.phone || '',
        address: savedAddress?.address || '',
        city: savedAddress?.city || '',
        province: savedAddress?.province || '',
        postal_code: savedAddress?.postal_code || '',
        payment_method: 'bca_va',
    });

    const subtotal = items.reduce(
        (sum, item) => sum + item.product.price * item.qty,
        0,
    );
    const total = subtotal + shippingCost;

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/checkout');
    };

    return (
        <ShopLayout>
            <Head title="Checkout" />

            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="border-b border-cream-200 pb-6">
                    <p className="text-xs font-medium uppercase tracking-widest text-soga-600">
                        Pembayaran
                    </p>
                    <h1 className="mt-1 font-display text-4xl font-semibold text-espresso-900">
                        Alamat &amp;{' '}
                        <span className="italic text-soga-600">Checkout</span>
                    </h1>
                </div>

                {errors.cart && (
                    <div
                        role="alert"
                        className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                    >
                        {errors.cart}
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="mt-8 grid gap-8 lg:grid-cols-12"
                >
                    <div className="space-y-6 lg:col-span-7">
                        {/* Form Alamat Pengiriman */}
                        <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-card">
                            <h2 className="font-display text-2xl font-semibold text-espresso-900">
                                Alamat Pengiriman
                            </h2>
                            <p className="mt-1 text-xs text-ink-secondary">
                                Alamat ini akan disimpan sebagai snapshot pada pesananmu.
                            </p>

                            <div className="mt-6 grid gap-4 sm:grid-cols-2">
                                <Input
                                    id="recipient"
                                    label="Nama Penerima"
                                    value={data.recipient}
                                    onChange={(e) =>
                                        setData('recipient', e.target.value)
                                    }
                                    error={errors.recipient}
                                    placeholder="Nama lengkap penerima"
                                    autoComplete="name"
                                    required
                                />
                                <Input
                                    id="phone"
                                    label="Nomor Telepon / WhatsApp"
                                    type="tel"
                                    value={data.phone}
                                    onChange={(e) =>
                                        setData('phone', e.target.value)
                                    }
                                    error={errors.phone}
                                    placeholder="08xxxxxxxxxx"
                                    autoComplete="tel"
                                    required
                                />
                            </div>

                            <div className="mt-4">
                                <label
                                    htmlFor="address"
                                    className="mb-1.5 block text-sm font-medium text-espresso-900"
                                >
                                    Alamat Lengkap
                                </label>
                                <textarea
                                    id="address"
                                    rows={3}
                                    value={data.address}
                                    onChange={(e) =>
                                        setData('address', e.target.value)
                                    }
                                    aria-invalid={Boolean(errors.address)}
                                    placeholder="Nama jalan, nomor rumah, RT/RW, patokan..."
                                    required
                                    className={[
                                        'w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-espresso-900 placeholder:text-ink-muted transition focus:outline-none focus:ring-2 focus:ring-soga-600/20',
                                        errors.address
                                            ? 'border-red-700 focus:border-red-700'
                                            : 'border-cream-200 focus:border-soga-600',
                                    ].join(' ')}
                                />
                                {errors.address && (
                                    <p
                                        role="alert"
                                        className="mt-1.5 text-xs text-red-700"
                                    >
                                        {errors.address}
                                    </p>
                                )}
                            </div>

                            <div className="mt-4 grid gap-4 sm:grid-cols-3">
                                <Input
                                    id="city"
                                    label="Kota / Kabupaten"
                                    value={data.city}
                                    onChange={(e) => setData('city', e.target.value)}
                                    error={errors.city}
                                    placeholder="Contoh: Bandung"
                                    required
                                />
                                <Input
                                    id="province"
                                    label="Provinsi"
                                    value={data.province}
                                    onChange={(e) =>
                                        setData('province', e.target.value)
                                    }
                                    error={errors.province}
                                    placeholder="Contoh: Jawa Barat"
                                    required
                                />
                                <Input
                                    id="postal_code"
                                    label="Kode Pos"
                                    value={data.postal_code}
                                    onChange={(e) =>
                                        setData('postal_code', e.target.value)
                                    }
                                    error={errors.postal_code}
                                    placeholder="5 digit"
                                    autoComplete="postal-code"
                                    required
                                />
                            </div>
                        </div>

                        {/* Pilihan Metode Pembayaran */}
                        <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-card">
                            <h2 className="font-display text-2xl font-semibold text-espresso-900">
                                Metode Pembayaran
                            </h2>
                            <p className="mt-1 text-xs text-ink-secondary">
                                Pilih metode yang ingin dipakai saat popup Midtrans Snap terbuka.
                            </p>

                            <fieldset className="mt-5">
                                <legend className="sr-only">
                                    Pilih metode pembayaran
                                </legend>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    {PAYMENT_METHODS.map((method) => {
                                        const selected =
                                            data.payment_method === method.id;
                                        return (
                                            <label
                                                key={method.id}
                                                className={[
                                                    'flex min-h-[56px] items-center justify-between gap-3 rounded-xl border px-4 py-3 transition duration-200',
                                                    selected
                                                        ? 'border-soga-600 bg-cream-50 ring-1 ring-soga-600'
                                                        : 'border-cream-200 bg-white hover:border-sand-400',
                                                ].join(' ')}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <input
                                                        type="radio"
                                                        name="payment_method"
                                                        value={method.id}
                                                        checked={selected}
                                                        onChange={(e) =>
                                                            setData(
                                                                'payment_method',
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="h-4 w-4 border-cream-200 text-soga-600 focus:ring-soga-600"
                                                    />
                                                    <div>
                                                        <p className="text-sm font-semibold text-espresso-900">
                                                            {method.name}
                                                        </p>
                                                        <p className="text-xs text-ink-muted">
                                                            {method.group}
                                                        </p>
                                                    </div>
                                                </div>
                                            </label>
                                        );
                                    })}
                                </div>
                            </fieldset>

                            {errors.payment_method && (
                                <p
                                    role="alert"
                                    className="mt-2 text-xs text-red-700"
                                >
                                    {errors.payment_method}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Ringkasan Pesanan Sticky */}
                    <aside className="lg:col-span-5">
                        <div className="sticky top-28 rounded-2xl border border-cream-200 bg-white p-6 shadow-card">
                            <h2 className="font-display text-2xl font-semibold text-espresso-900">
                                Ringkasan Pesanan
                            </h2>

                            <ul className="mt-5 divide-y divide-cream-200">
                                {items.map((item) => (
                                    <li
                                        key={item.id}
                                        className="flex items-center justify-between gap-3 py-3 text-sm"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate font-medium text-espresso-900">
                                                {item.product.name}
                                            </p>
                                            <p className="text-xs text-ink-muted">
                                                Ukuran {item.size} · {item.qty}x
                                            </p>
                                        </div>
                                        <span className="shrink-0 font-medium text-espresso-900">
                                            {formatRupiah(
                                                item.product.price * item.qty,
                                            )}
                                        </span>
                                    </li>
                                ))}
                            </ul>

                            <dl className="mt-4 space-y-2.5 border-t border-cream-200 pt-4 text-sm">
                                <div className="flex justify-between text-ink-secondary">
                                    <dt>Subtotal</dt>
                                    <dd className="font-medium text-espresso-900">
                                        {formatRupiah(subtotal)}
                                    </dd>
                                </div>
                                <div className="flex justify-between text-ink-secondary">
                                    <dt>Ongkir flat</dt>
                                    <dd className="font-medium text-espresso-900">
                                        {formatRupiah(shippingCost)}
                                    </dd>
                                </div>
                                <div className="flex justify-between border-t border-cream-200 pt-3 text-base font-bold text-espresso-900">
                                    <dt>Total Bayar</dt>
                                    <dd>{formatRupiah(total)}</dd>
                                </div>
                            </dl>

                            <Button
                                type="submit"
                                variant="primary"
                                size="lg"
                                loading={processing}
                                className="mt-6 w-full"
                            >
                                Buat Pesanan &amp; Bayar
                            </Button>

                            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-ink-muted">
                                <ShieldCheckIcon
                                    className="h-4 w-4 text-soga-600"
                                    aria-hidden="true"
                                />
                                Pembayaran diproses aman melalui Midtrans Snap
                            </p>
                        </div>
                    </aside>
                </form>
            </div>
        </ShopLayout>
    );
}
