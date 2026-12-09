import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { ShieldCheckIcon } from '@heroicons/react/24/outline';
import ShopLayout from '@/Layouts/ShopLayout';
import Input from '@/Components/Input';
import Button from '@/Components/Button';
import { formatRupiah } from '@/lib/format';
import { MOCK_PRODUCTS } from '@/lib/mockData';

const SHIPPING_FLAT_RATE = 15000;

const CHECKOUT_ITEMS = [
    { id: 1, product: MOCK_PRODUCTS[0], size: 'M', qty: 1 },
    { id: 2, product: MOCK_PRODUCTS[2], size: 'L', qty: 2 },
];

export default function Checkout({ items = CHECKOUT_ITEMS }) {
    const [form, setForm] = useState({
        recipient: '',
        phone: '',
        address: '',
        city: '',
        province: '',
        postal_code: '',
    });
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    const subtotal = items.reduce(
        (sum, item) => sum + item.product.price * item.qty,
        0,
    );
    const total = subtotal + SHIPPING_FLAT_RATE;

    const handleChange = (field) => (e) => {
        setForm((prev) => ({ ...prev, [field]: e.target.value }));
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: '' }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const nextErrors = {};

        if (!form.recipient.trim()) nextErrors.recipient = 'Nama penerima wajib diisi.';
        if (!form.phone.trim()) nextErrors.phone = 'Nomor telepon wajib diisi.';
        if (!form.address.trim()) nextErrors.address = 'Alamat lengkap wajib diisi.';
        if (!form.city.trim()) nextErrors.city = 'Kota/Kabupaten wajib diisi.';
        if (!form.province.trim()) nextErrors.province = 'Provinsi wajib diisi.';
        if (!form.postal_code.trim()) nextErrors.postal_code = 'Kode pos wajib diisi.';

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        setSubmitting(true);
        // Sementara di fase frontend, arahkan ke contoh halaman detail pesanan
        router.visit('/pesanan/SND-20261209-001', {
            onFinish: () => setSubmitting(false),
        });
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

                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="mt-8 grid gap-8 lg:grid-cols-12"
                >
                    {/* Form Alamat Pengiriman */}
                    <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-card lg:col-span-7">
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
                                value={form.recipient}
                                onChange={handleChange('recipient')}
                                error={errors.recipient}
                                placeholder="Nama lengkap penerima"
                                autoComplete="name"
                                required
                            />
                            <Input
                                id="phone"
                                label="Nomor Telepon / WhatsApp"
                                type="tel"
                                value={form.phone}
                                onChange={handleChange('phone')}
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
                                value={form.address}
                                onChange={handleChange('address')}
                                aria-invalid={Boolean(errors.address)}
                                placeholder="Nama jalan, nomor rumah, RT/RW, patokan..."
                                className={[
                                    'w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-espresso-900 placeholder:text-ink-muted transition focus:outline-none focus:ring-2 focus:ring-soga-600/20',
                                    errors.address
                                        ? 'border-red-700 focus:border-red-700'
                                        : 'border-cream-200 focus:border-soga-600',
                                ].join(' ')}
                            />
                            {errors.address && (
                                <p role="alert" className="mt-1.5 text-xs text-red-700">
                                    {errors.address}
                                </p>
                            )}
                        </div>

                        <div className="mt-4 grid gap-4 sm:grid-cols-3">
                            <Input
                                id="city"
                                label="Kota / Kabupaten"
                                value={form.city}
                                onChange={handleChange('city')}
                                error={errors.city}
                                placeholder="Contoh: Bandung"
                                required
                            />
                            <Input
                                id="province"
                                label="Provinsi"
                                value={form.province}
                                onChange={handleChange('province')}
                                error={errors.province}
                                placeholder="Contoh: Jawa Barat"
                                required
                            />
                            <Input
                                id="postal_code"
                                label="Kode Pos"
                                value={form.postal_code}
                                onChange={handleChange('postal_code')}
                                error={errors.postal_code}
                                placeholder="5 digit"
                                autoComplete="postal-code"
                                required
                            />
                        </div>
                    </div>

                    {/* Ringkasan Pesanan Sticky */}
                    <aside className="lg:col-span-5">
                        <div className="sticky top-32 rounded-2xl border border-cream-200 bg-white p-6 shadow-card">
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
                                        {formatRupiah(SHIPPING_FLAT_RATE)}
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
                                loading={submitting}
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