export default function SizeSelector({ variants = [], selectedId, onSelect }) {
    return (
        <div>
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-espresso-900">
                    Pilih Ukuran
                </span>
                {selectedId && (
                    <span className="text-xs text-ink-secondary">
                        Stok tersedia:{' '}
                        <strong className="text-espresso-900">
                            {variants.find((v) => v.id === selectedId)?.stock ?? 0}
                        </strong>
                    </span>
                )}
            </div>

            <div
                role="radiogroup"
                aria-label="Pilihan ukuran produk"
                className="mt-2.5 flex flex-wrap gap-2"
            >
                {variants.map((variant) => {
                    const outOfStock = Number(variant.stock) <= 0;
                    const active = selectedId === variant.id;

                    return (
                        <button
                            key={variant.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            disabled={outOfStock}
                            onClick={() => onSelect(variant.id)}
                            className={[
                                'min-h-[44px] min-w-[52px] rounded-xl border px-4 text-sm font-medium transition duration-200',
                                'focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel-500 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50',
                                active
                                    ? 'border-espresso-900 bg-espresso-900 text-white'
                                    : 'border-cream-200 bg-white text-espresso-900 hover:border-soga-600',
                                outOfStock &&
                                    'border-cream-200 bg-cream-100 text-ink-muted line-through opacity-50',
                            ]
                                .filter(Boolean)
                                .join(' ')}
                        >
                            {variant.size}
                            {outOfStock && <span className="sr-only"> (Stok habis)</span>}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}