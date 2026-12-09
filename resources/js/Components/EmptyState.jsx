import Button from '@/Components/Button';

export default function EmptyState({
    title,
    description,
    actionLabel,
    actionHref,
    onAction,
}) {
    return (
        <div className="rounded-2xl border border-cream-200 bg-white px-6 py-12 text-center">
            <h3 className="font-display text-2xl font-semibold text-espresso-900">
                {title}
            </h3>
            {description && (
                <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
                    {description}
                </p>
            )}
            {actionLabel && (
                <div className="mt-6">
                    {actionHref ? (
                        <Button href={actionHref} variant="primary">
                            {actionLabel}
                        </Button>
                    ) : (
                        <Button onClick={onAction} variant="primary">
                            {actionLabel}
                        </Button>
                    )}
                </div>
            )}
        </div>
    );
}