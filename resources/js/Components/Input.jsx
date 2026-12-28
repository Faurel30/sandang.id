export default function Input({
    id,
    label,
    error,
    className = '',
    type = 'text',
    ...props
}) {
    const errorId = error ? `${id}-error` : undefined;

    return (
        <div className="w-full">
            {label && (
                <label
                    htmlFor={id}
                    className="mb-1.5 block text-sm font-medium text-espresso-900"
                >
                    {label}
                </label>
            )}
            <input
                id={id}
                type={type}
                aria-invalid={Boolean(error)}
                aria-describedby={errorId}
                className={[
                    'min-h-[44px] w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-espresso-900 placeholder:text-ink-muted transition duration-200',
                    'focus:outline-none focus:ring-2 focus:ring-soga-600/20',
                    error
                        ? 'border-red-700 focus:border-red-700'
                        : 'border-cream-200 focus:border-soga-600',
                    className,
                ].join(' ')}
                {...props}
            />
            {error && (
                <p id={errorId} role="alert" className="mt-1.5 text-xs text-red-700">
                    {error}
                </p>
            )}
        </div>
    );
}