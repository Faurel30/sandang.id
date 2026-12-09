import { Link } from '@inertiajs/react';
import BrandLogo from '@/Components/BrandLogo';

export default function GuestLayout({ children }) {
    return (
        <div className="relative flex min-h-screen flex-col bg-gradient-to-br from-cream-50 via-cream-100 to-cream-200/70">
            {/* Baris atas: Brand di kiri, tagline singkat di kanan */}
            <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
                <Link
                    href="/"
                    prefetch
                    className="rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel-500"
                >
                    <BrandLogo tone="light" />
                </Link>
                <Link
                    href="/katalog"
                    prefetch
                    className="text-xs font-medium tracking-wide text-ink-secondary transition hover:text-soga-600"
                >
                    Kembali ke Katalog
                </Link>
            </header>

            {/* Kartu Auth di tengah */}
            <main className="flex flex-1 items-center justify-center px-4 pb-12 pt-4">
                <div className="w-full max-w-md rounded-2xl border border-cream-200 bg-white/95 p-6 shadow-lift backdrop-blur-sm sm:p-9">
                    {children}
                </div>
            </main>
        </div>
    );
}
