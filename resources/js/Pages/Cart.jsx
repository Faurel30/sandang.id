import { useEffect, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { TrashIcon } from '@heroicons/react/24/outline';
import ShopLayout from '@/Layouts/ShopLayout';
import Button from '@/Components/Button';
import QuantityInput from '@/Components/QuantityInput';
import EmptyState from '@/Components/EmptyState';
import Toast from '@/Components/Toast';
import { formatRupiah } from '@/lib/format';

export default function Cart({ initialItems = [], shippingCost = 15000 }) {
    const { props } = usePage();
    const flashMessage = props?.flash?.success || props?.flash?.error || '';
    const [items, setItems] = useState(initialItems);
    const [toast, setToast] = useState('');

    useEffect(() => {
        setItems(initialItems);
    }, [initialItems]);

    useEffect(() => {
        if (!flashMessage) return;
        setToast(flashMessage);
        const timer = window.setTimeout(() => setToast(''), 3500);
        return () => window.clearTimeout(timer);
    }, [flashMessage]);

    const updateQty = (id, nextQty) => {
        // Optimistic update agar interaksi terasa instan
        setItems((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, qty: nextQty } : item,
            ),
        );

        router.patch(
            `/keranjang/${id}`,
            { qty: nextQty },
            { preserveScroll: true },
        );
    };

    const removeItem = (id) => {
        setItems((prev) => prev.filter((item) => item.id !== id));
        router.delete(`/keranjang/${id}`, { preserveScroll: true });
    };

    const subtotal = items.reduce(
        (sum, item) => sum + item.product.price * item.qty,
        0,
    );
    const shipping = items.length > 0 ? shippingCost : 0;
    const total = subtotal + shipping;

    return (
        <ShopLayout>
            <Head title="Keranjang Belanja" />

            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="border-b border-cream-200 pb-6">
                    <p className="text-xs font-medium uppercase tracking-widest text-soga-600">
                        Belanja
                    </p>
                    <h1 className="mt-1 font-display text-4xl font-semibold text-espresso-900">
                        Keranjang{' '}
                        <span className="italic text-soga-600">Belanja</span>
                    </h1>
                </div>

                {items.length === 0 ? (
                    <div className="mt-10">
                        <EmptyState
                            title="Keranjang belanjamu masih kosong"
                            description="Tambahkan pakaian favoritmu dari katalog untuk mulai checkout."
                            actionLabel="Lihat Katalog"
                            actionHref="/katalog"
                        />
                    </div>
                ) : (
                    <div className="mt-8 grid gap-8 lg:grid-cols-12">
                        {/* Daftar Item */}
                        <div className="space-y-4 lg:col-span-8">
                            {items.map((item) => (
                                <article
                                    key={item.id}
                                    className="flex flex-col gap-4 rounded-2xl border border-cream-200 bg-white p-4 shadow-card sm:flex-row sm:items-center"
                                >
                                    <Link
                                        href={`/produk/${item.product.slug}`}
                                        prefetch
                                        className="w-24 shrink-0 overflow-hidden rounded-xl bg-cream-100"
                                    >
                                        <img
                                            src={item.product.image}
                                            alt={item.product.name}
                                            width={96}
                                            height={120}
                                            loading="lazy"
                                            className="aspect-[4/5] w-full object-cover"
                                        />
                                    </Link>

                                    <div className="flex flex-1 flex-col justify-between gap-3">
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <p className="text-xs text-ink-muted">
                                                    {item.product.category}
                                                </p>
                                                <h2 className="mt-0.5 text-sm font-semibold text-espresso-900 sm:text-base">
                                                    <Link
                                                        href={`/produk/${item.product.slug}`}
                                                        prefetch
                                                        className="hover:text-soga-600"
                                                    >
                                                        {item.product.name}
                                                    </Link>
                                                </h2>
                                                <p className="mt-1 text-xs text-ink-secondary">
                                                    Ukuran:{' '}
                                                    <strong className="text-espresso-900">
                                                        {item.size}
                                                    </strong>{' '}
                                                    · Stok: {item.stock}
                                                </p>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => removeItem(item.id)}
                                                aria-label={`Hapus ${item.product.name}`}
                                                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-ink-muted transition hover:bg-red-50 hover:text-red-700"
                                            >
                                                <TrashIcon
                                                    className="h-5 w-5"
                                                    aria-hidden="true"
                                                />
                                            </button>
                                        </div>

                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <QuantityInput
                                                value={item.qty}
                                                onChange={(next) =>
                                                    updateQty(item.id, next)
                                                }
                                                min={1}
                                                max={Math.max(1, item.stock)}
                                            />
                                            <p className="text-base font-semibold text-espresso-900">
                                                {formatRupiah(
                                                    item.product.price * item.qty,
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>

                        {/* Ringkasan Sticky */}
                        <aside className="lg:col-span-4">
                            <div className="sticky top-28 rounded-2xl border border-cream-200 bg-white p-6 shadow-card">
                                <h2 className="font-display text-2xl font-semibold text-espresso-900">
                                    Ringkasan Belanja
                                </h2>

                                <dl className="mt-5 space-y-3 border-b border-cream-200 pb-4 text-sm">
                                    <div className="flex justify-between text-ink-secondary">
                                        <dt>
                                            Subtotal (
                                            {items.reduce((s, i) => s + i.qty, 0)}{' '}
                                            item)
                                        </dt>
                                        <dd className="font-medium text-espresso-900">
                                            {formatRupiah(subtotal)}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between text-ink-secondary">
                                        <dt>Ongkir flat</dt>
                                        <dd className="font-medium text-espresso-900">
                                            {formatRupiah(shipping)}
                                        </dd>
                                    </div>
                                </dl>

                                <div className="mt-4 flex items-center justify-between">
                                    <span className="text-sm font-semibold text-espresso-900">
                                        Total
                                    </span>
                                    <span className="text-lg font-bold text-espresso-900">
                                        {formatRupiah(total)}
                                    </span>
                                </div>

                                <div className="mt-6 space-y-2.5">
                                    <Button
                                        href="/checkout"
                                        variant="primary"
                                        size="lg"
                                        className="w-full"
                                    >
                                        Lanjut ke Checkout
                                    </Button>
                                    <Button
                                        href="/katalog"
                                        variant="secondary"
                                        size="md"
                                        className="w-full"
                                    >
                                        Tambah Produk Lain
                                    </Button>
                                </div>
                            </div>
                        </aside>
                    </div>
                )}
            </div>

            <Toast message={toast} onClose={() => setToast('')} />
        </ShopLayout>
    );
}
