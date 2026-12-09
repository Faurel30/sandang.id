import { useEffect, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ChevronDownIcon,
    ShoppingBagIcon,
    TruckIcon,
} from '@heroicons/react/24/outline';
import ShopLayout from '@/Layouts/ShopLayout';
import Badge from '@/Components/Badge';
import Button from '@/Components/Button';
import SizeSelector from '@/Components/SizeSelector';
import QuantityInput from '@/Components/QuantityInput';
import ProductCard from '@/Components/ProductCard';
import Toast from '@/Components/Toast';
import { formatRupiah } from '@/lib/format';

export default function ProductDetail({ product, relatedProducts = [] }) {
    const { props } = usePage();
    const flashMessage = props?.flash?.success || props?.flash?.error || '';

    const gallery =
        product.images?.length > 0 ? product.images : [product.image];

    const firstAvailable = product.variants.find((v) => v.stock > 0);
    const [activeImage, setActiveImage] = useState(gallery[0]);
    const [selectedVariantId, setSelectedVariantId] = useState(
        firstAvailable?.id || null,
    );
    const [qty, setQty] = useState(1);
    const [adding, setAdding] = useState(false);
    const [openAccordion, setOpenAccordion] = useState('deskripsi');
    const [toastMessage, setToastMessage] = useState('');

    useEffect(() => {
        if (!flashMessage) return;
        setToastMessage(flashMessage);
        const timer = window.setTimeout(() => setToastMessage(''), 3500);
        return () => window.clearTimeout(timer);
    }, [flashMessage]);

    const selectedVariant = product.variants.find(
        (v) => v.id === selectedVariantId,
    );
    const maxStock = selectedVariant?.stock || 0;
    const isOutOfStock = product.variants.every((v) => v.stock <= 0);

    const handleSelectSize = (variantId) => {
        setSelectedVariantId(variantId);
        setQty(1);
    };

    const handleAddToCart = () => {
        if (!selectedVariant) return;
        setAdding(true);
        router.post(
            '/keranjang',
            {
                product_variant_id: selectedVariant.id,
                qty,
            },
            {
                preserveScroll: true,
                onFinish: () => setAdding(false),
            },
        );
    };

    return (
        <ShopLayout>
            <Head title={product.name} />

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                {/* Breadcrumb */}
                <nav aria-label="Breadcrumb" className="mb-6 text-xs text-ink-muted">
                    <ol className="flex flex-wrap items-center gap-2">
                        <li>
                            <Link href="/" prefetch className="hover:text-soga-600">
                                Beranda
                            </Link>
                        </li>
                        <li aria-hidden="true">/</li>
                        <li>
                            <Link
                                href="/katalog"
                                prefetch
                                className="hover:text-soga-600"
                            >
                                Katalog
                            </Link>
                        </li>
                        <li aria-hidden="true">/</li>
                        <li className="font-medium text-espresso-900">
                            {product.name}
                        </li>
                    </ol>
                </nav>

                {/* Konten Utama 2 Kolom */}
                <div className="grid gap-10 lg:grid-cols-12">
                    {/* Kiri: Galeri Foto */}
                    <div className="lg:col-span-6">
                        <div className="overflow-hidden rounded-2xl bg-cream-100 shadow-card">
                            <img
                                src={activeImage}
                                alt={product.name}
                                width={640}
                                height={800}
                                fetchpriority="high"
                                className="aspect-[4/5] w-full object-cover"
                            />
                        </div>

                        {gallery.length > 1 && (
                            <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
                                {gallery.map((imgUrl, idx) => (
                                    <button
                                        key={imgUrl + idx}
                                        type="button"
                                        onClick={() => setActiveImage(imgUrl)}
                                        aria-label={`Lihat foto ${idx + 1}`}
                                        className={[
                                            'overflow-hidden rounded-xl border-2 transition',
                                            activeImage === imgUrl
                                                ? 'border-soga-600'
                                                : 'border-transparent opacity-75 hover:opacity-100',
                                        ].join(' ')}
                                    >
                                        <img
                                            src={imgUrl}
                                            alt=""
                                            width={80}
                                            height={100}
                                            className="h-20 w-16 object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Kanan: Detail & Aksi */}
                    <div className="flex flex-col lg:col-span-6">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-medium uppercase tracking-widest text-soga-600">
                                {product.category}
                            </span>
                            {isOutOfStock ? (
                                <Badge variant="outOfStock">Stok Habis</Badge>
                            ) : (
                                product.is_new && <Badge variant="new">Baru</Badge>
                            )}
                        </div>

                        <h1 className="mt-2 font-display text-3xl font-semibold leading-tight text-espresso-900 md:text-4xl">
                            {product.name}
                        </h1>

                        <p className="mt-3 text-2xl font-semibold text-espresso-900">
                            {formatRupiah(product.price)}
                        </p>

                        <div className="mt-6 border-t border-cream-200 pt-6">
                            <SizeSelector
                                variants={product.variants}
                                selectedId={selectedVariantId}
                                onSelect={handleSelectSize}
                            />
                        </div>

                        <div className="mt-6 flex flex-wrap items-center gap-4">
                            <div>
                                <p className="mb-1.5 text-sm font-medium text-espresso-900">
                                    Jumlah
                                </p>
                                <QuantityInput
                                    value={qty}
                                    onChange={setQty}
                                    min={1}
                                    max={Math.max(1, maxStock)}
                                    disabled={isOutOfStock || !selectedVariant}
                                />
                            </div>
                        </div>

                        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                            <Button
                                variant="primary"
                                size="lg"
                                loading={adding}
                                disabled={isOutOfStock || !selectedVariant}
                                onClick={handleAddToCart}
                                className="flex-1"
                            >
                                <ShoppingBagIcon
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                />
                                {isOutOfStock
                                    ? 'Stok Habis'
                                    : 'Tambah ke Keranjang'}
                            </Button>
                            <Button
                                href="/keranjang"
                                variant="secondary"
                                size="lg"
                            >
                                Lihat Keranjang
                            </Button>
                        </div>

                        <div className="mt-6 flex items-center gap-3 rounded-xl bg-cream-100 px-4 py-3 text-xs text-ink-secondary">
                            <TruckIcon
                                className="h-5 w-5 shrink-0 text-soga-600"
                                aria-hidden="true"
                            />
                            <span>
                                Ongkir flat <strong>Rp15.000</strong> ke seluruh
                                Indonesia. Pembayaran otomatis via Midtrans.
                            </span>
                        </div>

                        {/* Accordion Deskripsi & Perawatan */}
                        <div className="mt-8 divide-y divide-cream-200 border-y border-cream-200">
                            <div>
                                <button
                                    type="button"
                                    aria-expanded={openAccordion === 'deskripsi'}
                                    onClick={() =>
                                        setOpenAccordion(
                                            openAccordion === 'deskripsi'
                                                ? ''
                                                : 'deskripsi',
                                        )
                                    }
                                    className="flex min-h-[48px] w-full items-center justify-between py-3 text-left text-sm font-semibold text-espresso-900"
                                >
                                    <span>Deskripsi Produk</span>
                                    <ChevronDownIcon
                                        className={[
                                            'h-4 w-4 text-soga-600 transition duration-200',
                                            openAccordion === 'deskripsi' &&
                                                'rotate-180',
                                        ]
                                            .filter(Boolean)
                                            .join(' ')}
                                        aria-hidden="true"
                                    />
                                </button>
                                {openAccordion === 'deskripsi' && (
                                    <p className="pb-4 text-sm leading-relaxed text-ink-secondary">
                                        {product.description}
                                    </p>
                                )}
                            </div>

                            <div>
                                <button
                                    type="button"
                                    aria-expanded={openAccordion === 'perawatan'}
                                    onClick={() =>
                                        setOpenAccordion(
                                            openAccordion === 'perawatan'
                                                ? ''
                                                : 'perawatan',
                                        )
                                    }
                                    className="flex min-h-[48px] w-full items-center justify-between py-3 text-left text-sm font-semibold text-espresso-900"
                                >
                                    <span>Panduan Perawatan</span>
                                    <ChevronDownIcon
                                        className={[
                                            'h-4 w-4 text-soga-600 transition duration-200',
                                            openAccordion === 'perawatan' &&
                                                'rotate-180',
                                        ]
                                            .filter(Boolean)
                                            .join(' ')}
                                        aria-hidden="true"
                                    />
                                </button>
                                {openAccordion === 'perawatan' && (
                                    <ul className="list-disc space-y-1 pb-4 pl-5 text-sm text-ink-secondary">
                                        <li>Cuci dengan air dingin dan deterjen lembut.</li>
                                        <li>Hindari pemutih agar warna soga tetap awet.</li>
                                        <li>Jemur di tempat teduh dan setrika suhu sedang.</li>
                                    </ul>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Produk Lainnya */}
                {relatedProducts.length > 0 && (
                    <section className="mt-16 border-t border-cream-200 pt-12">
                        <h2 className="font-display text-3xl font-semibold text-espresso-900">
                            Koleksi{' '}
                            <span className="italic text-soga-600">lainnya</span>
                        </h2>
                        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
                            {relatedProducts.map((item) => (
                                <ProductCard key={item.id} product={item} />
                            ))}
                        </div>
                    </section>
                )}
            </div>

            <Toast message={toastMessage} onClose={() => setToastMessage('')} />
        </ShopLayout>
    );
}
