import { useEffect, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    ArrowTopRightOnSquareIcon,
    Bars3Icon,
    ChartBarSquareIcon,
    ClipboardDocumentListIcon,
    ShoppingBagIcon,
    TagIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import BrandLogo from '@/Components/BrandLogo';

const NAV_GROUPS = [
    {
        label: 'Ringkasan',
        items: [
            { name: 'Dashboard', href: '/admin', icon: ChartBarSquareIcon, exact: true },
        ],
    },
    {
        label: 'Katalog',
        items: [
            { name: 'Produk', href: '/admin/produk', icon: ShoppingBagIcon },
            { name: 'Kategori', href: '/admin/kategori', icon: TagIcon },
        ],
    },
    {
        label: 'Transaksi',
        items: [
            { name: 'Pesanan', href: '/admin/pesanan', icon: ClipboardDocumentListIcon },
        ],
    },
];

export default function AdminLayout({ title, children }) {
    const { url } = usePage();
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        if (!mobileOpen) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') setMobileOpen(false);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [mobileOpen]);

    const isActive = (item) =>
        item.exact ? url === item.href : url.startsWith(item.href);

    const SidebarContent = (
        <div className="flex h-full flex-col bg-espresso-900 text-cream-100">
            <div className="flex items-center justify-between border-b border-soga-800/70 px-5 py-4">
                <Link href="/admin" prefetch>
                    <BrandLogo tone="dark" />
                </Link>
                <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Tutup sidebar admin"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-cream-200 hover:bg-soga-800 lg:hidden"
                >
                    <XMarkIcon className="h-5 w-5" aria-hidden="true" />
                </button>
            </div>

            <nav aria-label="Navigasi admin" className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
                {NAV_GROUPS.map((group) => (
                    <div key={group.label}>
                        <p className="px-3 text-[11px] font-semibold uppercase tracking-widest text-sand-400">
                            {group.label}
                        </p>
                        <ul className="mt-2 space-y-1">
                            {group.items.map((item) => {
                                const Icon = item.icon;
                                const active = isActive(item);
                                return (
                                    <li key={item.href}>
                                        <Link
                                            href={item.href}
                                            prefetch
                                            onClick={() => setMobileOpen(false)}
                                            aria-current={active ? 'page' : undefined}
                                            className={[
                                                'flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm transition duration-200',
                                                active
                                                    ? 'bg-soga-600 font-semibold text-white'
                                                    : 'text-cream-200 hover:bg-soga-800/70 hover:text-white',
                                            ].join(' ')}
                                        >
                                            <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                                            <span>{item.name}</span>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </nav>

            <div className="border-t border-soga-800/70 p-3">
                <Link
                    href="/"
                    prefetch
                    className="flex min-h-[44px] items-center justify-between rounded-xl px-3 text-sm text-cream-200 transition hover:bg-soga-800/70 hover:text-white"
                >
                    <span>Lihat Toko</span>
                    <ArrowTopRightOnSquareIcon className="h-4 w-4" aria-hidden="true" />
                </Link>
            </div>
        </div>
    );

    return (
        <div className="flex min-h-screen bg-cream-50 text-espresso-900">
            {/* Sidebar Desktop */}
            <aside className="hidden w-64 shrink-0 lg:block">
                <div className="sticky top-0 h-screen">{SidebarContent}</div>
            </aside>

            {/* Drawer Mobile */}
            {mobileOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Menu admin"
                    className="fixed inset-0 z-50 flex lg:hidden"
                >
                    <button
                        type="button"
                        aria-label="Tutup menu"
                        onClick={() => setMobileOpen(false)}
                        className="fixed inset-0 bg-espresso-900/50"
                    />
                    <div className="relative z-10 h-full w-64 shadow-lift">
                        {SidebarContent}
                    </div>
                </div>
            )}

            {/* Area Konten Utama */}
            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-30 flex items-center justify-between border-b border-cream-200 bg-cream-50/95 px-4 py-3 backdrop-blur-sm sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            aria-label="Buka menu admin"
                            aria-expanded={mobileOpen}
                            className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-espresso-900 hover:bg-cream-100 lg:hidden"
                        >
                            <Bars3Icon className="h-6 w-6" aria-hidden="true" />
                        </button>
                        <h1 className="font-display text-2xl font-semibold text-espresso-900">
                            {title}
                        </h1>
                    </div>
                    <span className="rounded-full bg-cream-100 px-3 py-1 text-xs font-medium text-ink-secondary">
                        Mode Admin
                    </span>
                </header>

                <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
            </div>
        </div>
    );
}