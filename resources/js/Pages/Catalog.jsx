import { useEffect, useMemo, useState } from 'react';
import { Head } from '@inertiajs/react';
import { FunnelIcon, XMarkIcon } from '@heroicons/react/24/outline';
import ShopLayout from '@/Layouts/ShopLayout';
import ProductCard from '@/Components/ProductCard';
import EmptyState from '@/Components/EmptyState';
import Button from '@/Components/Button';
import { MOCK_CATEGORIES, MOCK_PRODUCTS } from '@/lib/mockData';

export default function Catalog({
    categories = MOCK_CATEGORIES,
    products = MOCK_PRODUCTS,
    filters = {},
}) {
    const [search, setSearch] = useState(filters.q || '');
    const [selectedCategory, setSelectedCategory] = useState(
        filters.kategori || '',
    );
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [sortBy, setSortBy] = useState('terbaru');
    const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

    // Sinkronkan filter saat user klik link kategori/search baru dari Navbar
    useEffect(() => {
        setSearch(filters.q || '');
        setSelectedCategory(filters.kategori || '');
    }, [filters.q, filters.kategori]);

    useEffect(() => {
        if (!mobileFilterOpen) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') setMobileFilterOpen(false);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [mobileFilterOpen]);

    const filteredProducts = useMemo(() => {
        const keyword = search.trim().toLowerCase();
        const min = minPrice !== '' ? Number(minPrice) : null;
        const max = maxPrice !== '' ? Number(maxPrice) : null;

        let list = products.filter((product) => {
            if (selectedCategory && product.category_slug !== selectedCategory) {
                return false;
            }
            if (
                keyword &&
                !product.name.toLowerCase().includes(keyword) &&
                !product.category.toLowerCase().includes(keyword)
            ) {
                return false;
            }
            if (min !== null && product.price < min) return false;
            if (max !== null && product.price > max) return false;
            return true;
        });

        if (sortBy === 'harga-asc') {
            list = [...list].sort((a, b) => a.price - b.price);
        } else if (sortBy === 'harga-desc') {
            list = [...list].sort((a, b) => b.price - a.price);
        } else if (sortBy === 'nama-asc') {
            list = [...list].sort((a, b) => a.name.localeCompare(b.name));
        }

        return list;
    }, [products, search, selectedCategory, minPrice, maxPrice, sortBy]);

    const resetFilters = () => {
        setSearch('');
        setSelectedCategory('');
        setMinPrice('');
        setMaxPrice('');
        setSortBy('terbaru');
    };

    const FilterPanel = (
        <div className="space-y-6">
            <div>
                <label
                    htmlFor="catalog-search"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-soga-600"
                >
                    Pencarian
                </label>
                <input
                    id="catalog-search"
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Nama produk..."
                    className="min-h-[44px] w-full rounded-xl border border-cream-200 bg-white px-3.5 text-sm text-espresso-900 placeholder:text-ink-muted focus:border-soga-600 focus:outline-none focus:ring-2 focus:ring-soga-600/20"
                />
            </div>

            <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-soga-600">
                    Kategori
                </p>
                <div className="space-y-1">
                    <button
                        type="button"
                        onClick={() => setSelectedCategory('')}
                        className={[
                            'flex min-h-[40px] w-full items-center justify-between rounded-xl px-3 text-left text-sm transition',
                            selectedCategory === ''
                                ? 'bg-espresso-900 font-medium text-white'
                                : 'text-ink-secondary hover:bg-cream-100 hover:text-espresso-900',
                        ].join(' ')}
                    >
                        <span>Semua Koleksi</span>
                    </button>
                    {categories.map((cat) => {
                        const active = selectedCategory === cat.slug;
                        return (
                            <button
                                key={cat.slug}
                                type="button"
                                onClick={() => setSelectedCategory(cat.slug)}
                                className={[
                                    'flex min-h-[40px] w-full items-center justify-between rounded-xl px-3 text-left text-sm transition',
                                    active
                                        ? 'bg-espresso-900 font-medium text-white'
                                        : 'text-ink-secondary hover:bg-cream-100 hover:text-espresso-900',
                                ].join(' ')}
                            >
                                <span>{cat.name}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-soga-600">
                    Rentang Harga (Rp)
                </p>
                <div className="grid grid-cols-2 gap-2">
                    <div>
                        <label htmlFor="min-price" className="sr-only">
                            Harga minimum
                        </label>
                        <input
                            id="min-price"
                            type="number"
                            min="0"
                            step="10000"
                            value={minPrice}
                            onChange={(e) => setMinPrice(e.target.value)}
                            placeholder="Min"
                            className="min-h-[44px] w-full rounded-xl border border-cream-200 bg-white px-3 text-sm text-espresso-900 placeholder:text-ink-muted focus:border-soga-600 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label htmlFor="max-price" className="sr-only">
                            Harga maksimum
                        </label>
                        <input
                            id="max-price"
                            type="number"
                            min="0"
                            step="10000"
                            value={maxPrice}
                            onChange={(e) => setMaxPrice(e.target.value)}
                            placeholder="Maks"
                            className="min-h-[44px] w-full rounded-xl border border-cream-200 bg-white px-3 text-sm text-espresso-900 placeholder:text-ink-muted focus:border-soga-600 focus:outline-none"
                        />
                    </div>
                </div>
            </div>

            <Button
                variant="secondary"
                shape="rounded"
                size="sm"
                onClick={resetFilters}
                className="w-full"
            >
                Reset Filter
            </Button>
        </div>
    );

    return (
        <ShopLayout>
            <Head title="Katalog Produk" />

            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                {/* Header Katalog */}
                <div className="flex flex-col justify-between gap-4 border-b border-cream-200 pb-6 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-xs font-medium uppercase tracking-widest text-soga-600">
                            Katalog
                        </p>
                        <h1 className="mt-1 font-display text-4xl font-semibold text-espresso-900">
                            Semua{' '}
                            <span className="italic text-soga-600">Koleksi</span>
                        </h1>
                        <p className="mt-1 text-sm text-ink-secondary">
                            Menampilkan {filteredProducts.length} produk
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileFilterOpen(true)}
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-cream-200 bg-white px-4 text-sm font-medium text-espresso-900 hover:bg-cream-100 lg:hidden"
                        >
                            <FunnelIcon className="h-4 w-4" aria-hidden="true" />
                            Filter
                        </button>

                        <div className="flex items-center gap-2">
                            <label
                                htmlFor="catalog-sort"
                                className="text-xs font-medium text-ink-secondary"
                            >
                                Urutkan:
                            </label>
                            <select
                                id="catalog-sort"
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="min-h-[44px] rounded-xl border border-cream-200 bg-white px-3.5 pr-8 text-sm text-espresso-900 focus:border-soga-600 focus:outline-none focus:ring-2 focus:ring-soga-600/20"
                            >
                                <option value="terbaru">Terbaru</option>
                                <option value="harga-asc">Harga Terendah</option>
                                <option value="harga-desc">Harga Tertinggi</option>
                                <option value="nama-asc">Nama A-Z</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Layout Desktop: Sidebar + Grid */}
                <div className="mt-8 grid gap-8 lg:grid-cols-12">
                    <aside
                        aria-label="Filter katalog"
                        className="hidden lg:col-span-3 lg:block"
                    >
                        <div className="sticky top-32 rounded-2xl border border-cream-200 bg-white p-5 shadow-card">
                            {FilterPanel}
                        </div>
                    </aside>

                    <div className="lg:col-span-9">
                        {filteredProducts.length > 0 ? (
                            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
                                {filteredProducts.map((product) => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>
                        ) : (
                            <EmptyState
                                title="Produk tidak ditemukan"
                                description="Tidak ada produk yang cocok dengan filter pencarianmu saat ini. Coba ubah kata kunci atau reset filter."
                                actionLabel="Reset Filter"
                                onAction={resetFilters}
                            />
                        )}
                    </div>
                </div>
            </div>

            {/* Mobile Filter Drawer */}
            {mobileFilterOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Filter produk"
                    className="fixed inset-0 z-50 flex lg:hidden"
                >
                    <button
                        type="button"
                        aria-label="Tutup filter"
                        onClick={() => setMobileFilterOpen(false)}
                        className="fixed inset-0 bg-espresso-900/50"
                    />
                    <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-cream-50 p-5 shadow-lift">
                        <div className="flex items-center justify-between border-b border-cream-200 pb-4">
                            <h2 className="font-display text-2xl font-semibold text-espresso-900">
                                Filter Produk
                            </h2>
                            <button
                                type="button"
                                onClick={() => setMobileFilterOpen(false)}
                                aria-label="Tutup panel filter"
                                className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-espresso-900 hover:bg-cream-100"
                            >
                                <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                            </button>
                        </div>
                        <div className="mt-5 flex-1 overflow-y-auto">{FilterPanel}</div>
                        <div className="border-t border-cream-200 pt-4">
                            <Button
                                variant="primary"
                                onClick={() => setMobileFilterOpen(false)}
                                className="w-full"
                            >
                                Terapkan ({filteredProducts.length} produk)
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </ShopLayout>
    );
}