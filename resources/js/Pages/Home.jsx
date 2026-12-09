import { useMemo, useState } from 'react';
import { Head } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
    CheckBadgeIcon,
    ClipboardDocumentCheckIcon,
    ShieldCheckIcon,
    TruckIcon,
} from '@heroicons/react/24/outline';
import { StarIcon } from '@heroicons/react/24/solid';
import ShopLayout from '@/Layouts/ShopLayout';
import Button from '@/Components/Button';
import SectionHeading from '@/Components/SectionHeading';
import CategoryCard from '@/Components/CategoryCard';
import ProductCard from '@/Components/ProductCard';
import EmptyState from '@/Components/EmptyState';
import { revealUp } from '@/lib/motion';
import {
    MOCK_CATEGORIES,
    MOCK_PRODUCTS,
    MOCK_TESTIMONIALS,
} from '@/lib/mockData';

const FEATURES = [
    {
        title: 'Ongkir Flat Rp15.000',
        description: 'Tarif kirim tetap ke seluruh Indonesia tanpa biaya tersembunyi.',
        icon: TruckIcon,
    },
    {
        title: 'Pembayaran Midtrans',
        description: 'Transaksi terverifikasi otomatis via transfer bank, QRIS, dan kartu.',
        icon: ShieldCheckIcon,
    },
    {
        title: 'Material Terpilih',
        description: 'Katun, linen, dan batik soga yang nyaman untuk iklim tropis.',
        icon: CheckBadgeIcon,
    },
    {
        title: 'Lacak Status & Resi',
        description: 'Pantau pesanan dari pembayaran sampai pengiriman di satu halaman.',
        icon: ClipboardDocumentCheckIcon,
    },
];

export default function Home({
    categories = MOCK_CATEGORIES,
    products = MOCK_PRODUCTS,
}) {
    const [activeCategory, setActiveCategory] = useState('semua');

    const filteredProducts = useMemo(() => {
        if (activeCategory === 'semua') return products;
        return products.filter((p) => p.category_slug === activeCategory);
    }, [activeCategory, products]);

    return (
        <ShopLayout>
            <Head title="Beranda" />

            {/* 1. Hero Editorial */}
            <section className="bg-gradient-to-br from-cream-50 via-cream-100 to-cream-200/60">
                <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 md:grid-cols-12 md:py-20 lg:px-8">
                    <div className="md:col-span-7">
                        <p className="text-xs font-medium uppercase tracking-widest text-soga-600">
                            Koleksi Nusantara
                        </p>
                        <h1 className="mt-3 font-display text-5xl font-semibold leading-[1.05] text-espresso-900 md:text-7xl">
                            Gaya lokal,{' '}
                            <span className="italic text-soga-600">
                                hangat bermakna.
                            </span>
                        </h1>
                        <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-secondary">
                            Busana harian bernuansa coklat soga, katun linen, dan motif tenun pilihan. Dirancang nyaman untuk dipakai bekerja maupun bersantai.
                        </p>
                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            <Button href="/katalog" variant="primary" size="lg">
                                Belanja Sekarang
                            </Button>
                            <Button
                                href="/katalog?kategori=batik-tenun"
                                variant="secondary"
                                size="lg"
                            >
                                Lihat Batik &amp; Tenun
                            </Button>
                        </div>
                    </div>

                    <div className="md:col-span-5">
                        <div className="overflow-hidden rounded-2xl bg-cream-200 shadow-lift">
                            <img
                                src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=85"
                                alt="Koleksi busana hangat bernuansa coklat soga dari Sandang.id"
                                width={640}
                                height={800}
                                fetchpriority="high"
                                className="aspect-[4/5] w-full object-cover"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. Strip Keunggulan */}
            <section className="border-y border-cream-200 bg-cream-100">
                <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
                    {FEATURES.map((item) => {
                        const Icon = item.icon;
                        return (
                            <div key={item.title} className="flex items-start gap-3.5">
                                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream-50 text-soga-600">
                                    <Icon className="h-5 w-5" aria-hidden="true" />
                                </span>
                                <div>
                                    <h2 className="text-sm font-semibold text-espresso-900">
                                        {item.title}
                                    </h2>
                                    <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                                        {item.description}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* 3. Kategori Pilihan */}
            <motion.section
                {...revealUp}
                className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-20 lg:px-8"
            >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <SectionHeading
                        eyebrow="Kategori"
                        title="Pilih sesuai"
                        accent="kebutuhan harian"
                    />
                    <Button href="/katalog" variant="secondary" size="sm">
                        Semua Katalog
                    </Button>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {categories.map((category) => (
                        <CategoryCard key={category.slug} category={category} />
                    ))}
                </div>
            </motion.section>

            {/* 4. Banner Promo Editorial (kontras penuh soga-600) */}
            <motion.section
                {...revealUp}
                className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
            >
                <div className="grid overflow-hidden rounded-2xl bg-soga-600 text-cream-50 md:grid-cols-12">
                    <div className="flex flex-col justify-center p-8 md:col-span-7 md:p-12">
                        <p className="text-xs font-medium uppercase tracking-widest text-cream-200">
                            Seri Soga Klasik
                        </p>
                        <h2 className="mt-2 font-display text-3xl font-semibold leading-tight md:text-5xl">
                            Batik dan tenun untuk{' '}
                            <span className="italic text-cream-200">
                                gaya modern.
                            </span>
                        </h2>
                        <p className="mt-4 max-w-lg text-sm leading-relaxed text-cream-100 md:text-base">
                            Potongan kontemporer yang tetap menghormati motif tradisi. Mudah dipadukan untuk acara resmi maupun harian.
                        </p>
                        <div className="mt-7">
                            <Button
                                href="/katalog?kategori=batik-tenun"
                                className="bg-cream-50 text-espresso-900 hover:bg-cream-100"
                            >
                                Lihat Seri Batik &amp; Tenun
                            </Button>
                        </div>
                    </div>
                    <div className="md:col-span-5">
                        <img
                            src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80"
                            alt="Rak busana bernuansa coklat hangat"
                            width={640}
                            height={480}
                            loading="lazy"
                            decoding="async"
                            className="h-64 w-full object-cover md:h-full"
                        />
                    </div>
                </div>
            </motion.section>

            {/* 5. Koleksi Pilihan + Tab Filter Kategori */}
            <motion.section
                {...revealUp}
                className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-20 lg:px-8"
            >
                <SectionHeading
                    eyebrow="Pilihan Kami"
                    title="Koleksi"
                    accent="terbaru"
                    subtitle="Saring berdasarkan kategori untuk melihat potongan yang tersedia."
                />

                <div
                    role="tablist"
                    aria-label="Filter kategori produk"
                    className="mt-6 flex flex-wrap gap-2"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeCategory === 'semua'}
                        onClick={() => setActiveCategory('semua')}
                        className={[
                            'min-h-[40px] rounded-full px-4 py-2 text-sm font-medium transition duration-200',
                            activeCategory === 'semua'
                                ? 'bg-espresso-900 text-white'
                                : 'border border-cream-200 bg-white text-espresso-900 hover:bg-cream-100',
                        ].join(' ')}
                    >
                        Semua
                    </button>
                    {categories.map((cat) => {
                        const active = activeCategory === cat.slug;
                        return (
                            <button
                                key={cat.slug}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => setActiveCategory(cat.slug)}
                                className={[
                                    'min-h-[40px] rounded-full px-4 py-2 text-sm font-medium transition duration-200',
                                    active
                                        ? 'bg-espresso-900 text-white'
                                        : 'border border-cream-200 bg-white text-espresso-900 hover:bg-cream-100',
                                ].join(' ')}
                            >
                                {cat.name}
                            </button>
                        );
                    })}
                </div>

                <div className="mt-8">
                    {filteredProducts.length > 0 ? (
                        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
                            {filteredProducts.map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    ) : (
                        <EmptyState
                            title="Belum ada produk di kategori ini"
                            description="Coba pilih kategori lain atau lihat seluruh koleksi yang tersedia."
                            actionLabel="Tampilkan Semua"
                            onAction={() => setActiveCategory('semua')}
                        />
                    )}
                </div>
            </motion.section>

            {/* 6. Testimoni Pelanggan (R-37 override) */}
            <motion.section
                {...revealUp}
                className="border-t border-cream-200 bg-cream-100 py-12 md:py-20"
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <SectionHeading
                        eyebrow="Ulasan"
                        title="Kesan dari"
                        accent="pelanggan kami"
                        align="center"
                    />

                    <div className="mt-10 grid gap-6 md:grid-cols-3">
                        {MOCK_TESTIMONIALS.map((item) => (
                            <blockquote
                                key={item.id}
                                className="flex flex-col justify-between rounded-2xl bg-white p-6 shadow-card"
                            >
                                <div>
                                    <div
                                        className="flex items-center gap-1 text-gold-500"
                                        aria-label={`Rating ${item.rating} dari 5 bintang`}
                                    >
                                        {Array.from({ length: item.rating }).map((_, idx) => (
                                            <StarIcon
                                                key={idx}
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                        ))}
                                    </div>
                                    <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                                        &ldquo;{item.quote}&rdquo;
                                    </p>
                                </div>
                                <footer className="mt-5 border-t border-cream-200 pt-4">
                                    <p className="text-sm font-semibold text-espresso-900">
                                        {item.name}
                                    </p>
                                    <p className="text-xs text-ink-muted">{item.city}</p>
                                </footer>
                            </blockquote>
                        ))}
                    </div>
                </div>
            </motion.section>
        </ShopLayout>
    );
}