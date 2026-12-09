export default function BrandLogo({
    tone = 'light',
    showSubtext = true,
    className = '',
}) {
    const isDarkBg = tone === 'dark';

    return (
        <span
            className={[
                'inline-flex flex-col items-center leading-none select-none',
                className,
            ].join(' ')}
        >
            {/* Ikon hanger minimalis mengikuti logo Sandang.id */}
            <svg
                viewBox="0 0 120 42"
                fill="none"
                aria-hidden="true"
                className={[
                    'mb-0.5 h-5 w-14',
                    isDarkBg ? 'text-cream-50' : 'text-espresso-900',
                ].join(' ')}
            >
                <path
                    d="M52 14C52 9.5 55.6 6 60 6C64.4 6 68 9.5 68 13.8C68 17.4 65.2 19.6 62.2 21C60.8 21.7 60 22.8 60 24.4V26.5M60 26.5L14 39.5M60 26.5L106 39.5"
                    stroke="currentColor"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>

            {/* Wordmark Sandang.id */}
            <span className="inline-flex items-baseline tracking-tight">
                <span
                    className={[
                        'font-display text-2xl font-semibold leading-none md:text-[26px]',
                        isDarkBg ? 'text-cream-50' : 'text-espresso-900',
                    ].join(' ')}
                >
                    Sandang
                </span>
                <span
                    className={[
                        'font-display text-2xl font-semibold leading-none md:text-[26px]',
                        isDarkBg ? 'text-sand-400' : 'text-soga-600',
                    ].join(' ')}
                >
                    .id
                </span>
            </span>

            {/* Subteks BUSANA LOKAL dengan garis tipis kiri-kanan */}
            {showSubtext && (
                <span className="mt-1 flex w-full items-center gap-1.5">
                    <span
                        className={[
                            'h-px flex-1',
                            isDarkBg ? 'bg-sand-400/70' : 'bg-soga-600/60',
                        ].join(' ')}
                        aria-hidden="true"
                    />
                    <span
                        className={[
                            'font-sans text-[8px] font-medium uppercase tracking-[0.22em]',
                            isDarkBg ? 'text-cream-200' : 'text-espresso-900',
                        ].join(' ')}
                    >
                        Busana Lokal
                    </span>
                    <span
                        className={[
                            'h-px flex-1',
                            isDarkBg ? 'bg-sand-400/70' : 'bg-soga-600/60',
                        ].join(' ')}
                        aria-hidden="true"
                    />
                </span>
            )}
        </span>
    );
}
