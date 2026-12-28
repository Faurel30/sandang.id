import { Link } from '@inertiajs/react';

const variants = {
    primary: 'bg-soga-600 text-white hover:bg-soga-800',
    secondary: 'border border-soga-600 text-soga-600 hover:bg-cream-100',
    dark: 'bg-espresso-900 text-white hover:bg-soga-800',
    danger: 'bg-red-700 text-white hover:bg-red-800',
};

const sizes = {
    sm: 'min-h-[40px] px-4 py-2 text-xs',
    md: 'min-h-[44px] px-6 py-2.5 text-sm',
    lg: 'min-h-[48px] px-7 py-3 text-sm',
};

const shapes = {
    pill: 'rounded-full',
    rounded: 'rounded-xl',
};

export default function Button({
    variant = 'primary',
    size = 'md',
    shape = 'pill',
    href,
    prefetch = true,
    loading = false,
    disabled = false,
    type = 'button',
    className = '',
    children,
    ...props
}) {
    const classes = [
        'inline-flex items-center justify-center gap-2 font-medium transition duration-200 ease-smooth',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel-500 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50',
        'disabled:opacity-50 active:scale-[0.98]',
        variants[variant] || variants.primary,
        sizes[size] || sizes.md,
        shapes[shape] || shapes.pill,
        className,
    ].join(' ');

    if (href) {
        return (
            <Link href={href} prefetch={prefetch} className={classes} {...props}>
                {children}
            </Link>
        );
    }

    return (
        <button
            type={type}
            disabled={disabled || loading}
            aria-busy={loading}
            className={classes}
            {...props}
        >
            {loading && (
                <span
                    className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                    aria-hidden="true"
                />
            )}
            {children}
        </button>
    );
}