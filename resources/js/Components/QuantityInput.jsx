import { MinusIcon, PlusIcon } from '@heroicons/react/24/outline';

export default function QuantityInput({
    value,
    onChange,
    min = 1,
    max = 99,
    disabled = false,
}) {
    const decrement = () => {
        if (value > min) onChange(value - 1);
    };

    const increment = () => {
        if (value < max) onChange(value + 1);
    };

    return (
        <div className="inline-flex items-center rounded-xl border border-cream-200 bg-white">
            <button
                type="button"
                onClick={decrement}
                disabled={disabled || value <= min}
                aria-label="Kurangi jumlah"
                className="inline-flex h-11 w-11 items-center justify-center rounded-l-xl text-espresso-900 transition hover:bg-cream-100 disabled:opacity-40"
            >
                <MinusIcon className="h-4 w-4" aria-hidden="true" />
            </button>
            <span
                aria-live="polite"
                className="min-w-[44px] text-center text-sm font-semibold text-espresso-900"
            >
                {value}
            </span>
            <button
                type="button"
                onClick={increment}
                disabled={disabled || value >= max}
                aria-label="Tambah jumlah"
                className="inline-flex h-11 w-11 items-center justify-center rounded-r-xl text-espresso-900 transition hover:bg-cream-100 disabled:opacity-40"
            >
                <PlusIcon className="h-4 w-4" aria-hidden="true" />
            </button>
        </div>
    );
}