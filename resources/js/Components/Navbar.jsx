import { useEffect, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    Bars3Icon,
    MagnifyingGlassIcon,
    ShoppingBagIcon,
    UserIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import BrandLogo from '@/Components/BrandLogo';

const DEFAULT_CATEGORIES = [
    { name: 'Kemeja & Atasan', slug: 'kemeja-atasan' },
    { name: 'Batik & Tenun', slug: 'batik-tenun' },
    { name: 'Outerwear', slug: 'outerwear' },
    { name: 'Celana & Rok', slug: 'celana-rok' },
    { name: 'Dress & Tunik', slug: 'dress-tunik' },
];

export default function Navbar() {
    const { url, props } = usePage();
    const user = props?.auth?.user || null;
    const cartCount = props?.cartCount || 0;
    const categories =
        props?.navCategories?.length > 0
            ? props.navCategories
            : DEFAULT_CATEGORIES;

    const [search, setSearch] = useState('');
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        if (!mobileOpen) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') setMobileOpen(false);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [mobileOpen]);

    const handleSearch = (e) => {
        e.preventDefault();
        const query = search.trim();
        setMobileOpen(false);
        router.get('/katalog', query ? { q: query } : {}, {
            preserveState: true,
        });
    };

    const isCatalogAll = url === '/katalog';

    return (
        <header className="sticky top-0 z-40 border-b border-cream-200 bg-cream-50/95 backdrop-blur-sm">
            {/* Baris utama: Logo, Search, Aksi */}
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setMobileOpen(true)}
                        aria-label="Buka menu navigasi"
                        aria-expanded={mobileOpen}
                        aria-controls="mobile-nav-drawer"
                        className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-espresso-900 hover:bg-cream-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel-500 md:hidden"
                    >
                        <Bars3Icon className="h-6 w-6" aria-hidden="true" />
                    </button>

                    <Link
                        href="/"
                        prefetch
                        className="rounded-lg py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel-500"
                    >
                        <BrandLogo tone="light" />
                    </Link>
                </div>

                {/* Search bar desktop */}
                <form
                    onSubmit={handleSearch}
                    role="search"
                    className="hidden max-w-md flex-1 items-center md:flex"
                >
                    <label htmlFor="desktop-search" className="sr-only">
                        Cari produk fashion
                    </label>
                    <div className="relative flex w-full items-center">
                        <input
                            id="desktop-search"
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari kemeja linen, batik soga, outer..."
                            className="h-11 w-full rounded-full border border-cream-200 bg-white pl-5 pr-12 text-sm text-espresso-900 placeholder:text-ink-muted focus:border-soga-600 focus:outline-none focus:ring-2 focus:ring-soga-600/20"
                        />
                        <button
                            type="submit"
                            aria-label="Cari produk"
                            className="absolute right-1.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-soga-600 text-white transition duration-200 hover:bg-soga-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel-500"
                        >
                            <MagnifyingGlassIcon className="h-4 w-4" aria-hidden="true" />
                        </button>
                    </div>
                </form>

                {/* Aksi kanan: Akun & Keranjang */}
                <div className="flex items-center gap-1 sm:gap-2">
                    {user ? (
                        <div className="hidden items-center gap-1 md:flex">
                            {user.role === 'admin' && (
                                <Link
                                    href="/admin"
                                    prefetch
                                    className="inline-flex min-h-[44px] items-center rounded-full px-3 text-sm font-medium text-soga-600 hover:bg-cream-100"
                                >
                                    Admin
                                </Link>
                            )}
                            <Link
                                href="/pesanan"
                                prefetch
                                className="inline-flex min-h-[44px] items-center rounded-full px-3 text-sm font-medium text-espresso-900 hover:bg-cream-100"
                            >
                                Pesanan
                            </Link>
                            <Link
                                href="/profile"
                                prefetch
                                aria-label="Profil akun"
                                className="inline-flex h-11 w-11 items-center justify-center rounded-full text-espresso-900 hover:bg-cream-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel-500"
                            >
                                <UserIcon className="h-5 w-5" aria-hidden="true" />
                            </Link>
                        </div>
                    ) : (
                        <Link
                            href="/login"
                            prefetch
                            className="hidden min-h-[44px] items-center gap-1.5 rounded-full px-4 text-sm font-medium text-espresso-900 transition duration-200 hover:bg-cream-100 md:inline-flex"
                        >
                            <UserIcon className="h-5 w-5" aria-hidden="true" />
                            <span>Masuk</span>
                        </Link>
                    )}

                    <Link
                        href="/keranjang"
                        prefetch
                        aria-label={`Keranjang belanja, ${cartCount} item`}
                        className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-espresso-900 transition duration-200 hover:bg-cream-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel-500"
                    >
                        <ShoppingBagIcon className="h-5 w-5" aria-hidden="true" />
                        {cartCount > 0 && (
                            <span className="absolute right-1 top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-soga-600 px-1 text-[11px] font-semibold text-white">
                                {cartCount > 99 ? '99+' : cartCount}
                            </span>
                        )}
                    </Link>
                </div>
            </div>

            {/* Baris kedua: Navigasi kategori desktop */}
            <nav
                aria-label="Kategori produk"
                className="hidden border-t border-cream-200/70 bg-cream-50 md:block"
            >
                <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
                    <Link
                        href="/katalog"
                        prefetch
                        className={[
                            'border-b-2 py-2.5 text-sm font-medium transition duration-200',
                            isCatalogAll
                                ? 'border-soga-600 text-soga-600'
                                : 'border-transparent text-ink-secondary hover:text-espresso-900',
                        ].join(' ')}
                    >
                        Semua Koleksi
                    </Link>
                    {categories.map((cat) => {
                        const target = `/katalog?kategori=${cat.slug}`;
                        const active = url.includes(`kategori=${cat.slug}`);
                        return (
                            <Link
                                key={cat.slug}
                                href={target}
                                prefetch
                                className={[
                                    'border-b-2 py-2.5 text-sm font-medium transition duration-200',
                                    active
                                        ? 'border-soga-600 text-soga-600'
                                        : 'border-transparent text-ink-secondary hover:text-espresso-900',
                                ].join(' ')}
                            >
                                {cat.name}
                            </Link>
                        );
                    })}
                </div>
            </nav>

            {/* Drawer navigasi mobile */}
            {mobileOpen && (
                <div
                    id="mobile-nav-drawer"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Menu navigasi"
                    className="fixed inset-0 z-50 flex md:hidden"
                >
                    <button
                        type="button"
                        aria-label="Tutup latar menu"
                        onClick={() => setMobileOpen(false)}
                        className="fixed inset-0 bg-espresso-900/50"
                    />
                    <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-cream-50 p-5 shadow-lift">
                        <div className="flex items-center justify-between border-b border-cream-200 pb-4">
                            <BrandLogo tone="light" />
                            <button
                                type="button"
                                onClick={() => setMobileOpen(false)}
                                aria-label="Tutup menu"
                                className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-espresso-900 hover:bg-cream-100"
                            >
                                <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                            </button>
                        </div>

                        <form onSubmit={handleSearch} role="search" className="mt-4">
                            <label htmlFor="mobile-search" className="sr-only">
                                Cari produk fashion
                            </label>
                            <div className="relative flex items-center">
                                <input
                                    id="mobile-search"
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari produk..."
                                    className="h-11 w-full rounded-xl border border-cream-200 bg-white pl-4 pr-11 text-sm text-espresso-900 placeholder:text-ink-muted focus:border-soga-600 focus:outline-none"
                                />
                                <button
                                    type="submit"
                                    aria-label="Cari"
                                    className="absolute right-1.5 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-soga-600 text-white"
                                >
                                    <MagnifyingGlassIcon className="h-4 w-4" aria-hidden="true" />
                                </button>
                            </div>
                        </form>

                        <nav aria-label="Menu mobile" className="mt-5 flex-1 space-y-1 overflow-y-auto">
                            <Link
                                href="/"
                                onClick={() => setMobileOpen(false)}
                                className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-espresso-900 hover:bg-cream-100"
                            >
                                Beranda
                            </Link>
                            <Link
                                href="/katalog"
                                onClick={() => setMobileOpen(false)}
                                className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-espresso-900 hover:bg-cream-100"
                            >
                                Semua Koleksi
                            </Link>
                            <p className="px-3 pt-3 text-xs font-medium uppercase tracking-widest text-soga-600">
                                Kategori
                            </p>
                            {categories.map((cat) => (
                                <Link
                                    key={cat.slug}
                                    href={`/katalog?kategori=${cat.slug}`}
                                    onClick={() => setMobileOpen(false)}
                                    className="flex min-h-[44px] items-center rounded-xl px-3 text-sm text-ink-secondary hover:bg-cream-100 hover:text-espresso-900"
                                >
                                    {cat.name}
                                </Link>
                            ))}
                        </nav>

                        <div className="border-t border-cream-200 pt-4">
                            {user ? (
                                <div className="space-y-1">
                                    {user.role === 'admin' && (
                                        <Link
                                            href="/admin"
                                            onClick={() => setMobileOpen(false)}
                                            className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-soga-600 hover:bg-cream-100"
                                        >
                                            Dashboard Admin
                                        </Link>
                                    )}
                                    <Link
                                        href="/pesanan"
                                        onClick={() => setMobileOpen(false)}
                                        className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-espresso-900 hover:bg-cream-100"
                                    >
                                        Riwayat Pesanan
                                    </Link>
                                    <Link
                                        href="/profile"
                                        onClick={() => setMobileOpen(false)}
                                        className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-espresso-900 hover:bg-cream-100"
                                    >
                                        Profil Saya
                                    </Link>
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 gap-2">
                                    <Link
                                        href="/login"
                                        onClick={() => setMobileOpen(false)}
                                        className="flex min-h-[44px] items-center justify-center rounded-full border border-soga-600 text-sm font-medium text-soga-600"
                                    >
                                        Masuk
                                    </Link>
                                    <Link
                                        href="/register"
                                        onClick={() => setMobileOpen(false)}
                                        className="flex min-h-[44px] items-center justify-center rounded-full bg-soga-600 text-sm font-medium text-white"
                                    >
                                        Daftar
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}