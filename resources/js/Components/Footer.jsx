import { Link, usePage } from '@inertiajs/react';
import BrandLogo from '@/Components/BrandLogo';

export default function Footer() {
    const { props } = usePage();
    const user = props?.auth?.user || null;

    return (
        <footer className="bg-espresso-900 text-cream-100">
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <div className="grid gap-10 md:grid-cols-12">
                    {/* Identitas brand */}
                    <div className="md:col-span-6">
                        <Link href="/" prefetch className="inline-block">
                            <BrandLogo tone="dark" />
                        </Link>
                        <p className="mt-4 max-w-md text-sm leading-relaxed text-cream-200">
                            Busana harian bernuansa coklat soga dan material alami untuk keseharian yang hangat, rapi, dan nyaman dipakai di iklim tropis.
                        </p>
                    </div>

                    {/* Navigasi belanja */}
                    <div className="md:col-span-3">
                        <h2 className="text-xs font-semibold uppercase tracking-widest text-sand-400">
                            Belanja
                        </h2>
                        <ul className="mt-4 space-y-2.5 text-sm">
                            <li>
                                <Link
                                    href="/"
                                    prefetch
                                    className="text-cream-100 transition duration-200 hover:text-sand-400"
                                >
                                    Beranda
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/katalog"
                                    prefetch
                                    className="text-cream-100 transition duration-200 hover:text-sand-400"
                                >
                                    Semua Koleksi
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/keranjang"
                                    prefetch
                                    className="text-cream-100 transition duration-200 hover:text-sand-400"
                                >
                                    Keranjang Belanja
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Navigasi akun */}
                    <div className="md:col-span-3">
                        <h2 className="text-xs font-semibold uppercase tracking-widest text-sand-400">
                            Akun
                        </h2>
                        <ul className="mt-4 space-y-2.5 text-sm">
                            {user ? (
                                <>
                                    <li>
                                        <Link
                                            href="/pesanan"
                                            prefetch
                                            className="text-cream-100 transition duration-200 hover:text-sand-400"
                                        >
                                            Riwayat Pesanan
                                        </Link>
                                    </li>
                                    <li>
                                        <Link
                                            href="/profile"
                                            prefetch
                                            className="text-cream-100 transition duration-200 hover:text-sand-400"
                                        >
                                            Pengaturan Profil
                                        </Link>
                                    </li>
                                </>
                            ) : (
                                <>
                                    <li>
                                        <Link
                                            href="/login"
                                            prefetch
                                            className="text-cream-100 transition duration-200 hover:text-sand-400"
                                        >
                                            Masuk
                                        </Link>
                                    </li>
                                    <li>
                                        <Link
                                            href="/register"
                                            prefetch
                                            className="text-cream-100 transition duration-200 hover:text-sand-400"
                                        >
                                            Buat Akun
                                        </Link>
                                    </li>
                                </>
                            )}
                        </ul>
                    </div>
                </div>

                <div className="mt-12 border-t border-soga-800/70 pt-6 text-xs text-cream-200">
                    © {new Date().getFullYear()} Sandang.id. Hak cipta dilindungi.
                </div>
            </div>
        </footer>
    );
}