const variants = {
    new: 'bg-soga-600 text-white',
    outOfStock: 'bg-red-100 text-red-800',
    pending: 'bg-amber-100 text-amber-800',
    paid: 'bg-green-100 text-green-800',
    shipped: 'bg-blue-100 text-blue-800',
    done: 'bg-cream-200 text-espresso-900',
    cancelled: 'bg-red-100 text-red-800',
};

export default function Badge({ variant = 'new', className = '', children }) {
    return (
        <span
            className={[
                'inline-flex items-center rounded-full px-3 py-1 text-xs font-medium',
                variants[variant] || variants.new,
                className,
            ].join(' ')}
        >
            {children}
        </span>
    );
}