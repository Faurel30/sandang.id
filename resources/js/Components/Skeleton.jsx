export function ProductCardSkeleton() {
    return (
        <div
            aria-hidden="true"
            className="rounded-2xl bg-white p-3 shadow-card"
        >
            <div className="aspect-[4/5] w-full animate-pulse rounded-xl bg-cream-200" />
            <div className="mt-3 space-y-2">
                <div className="h-3 w-1/3 animate-pulse rounded bg-cream-200" />
                <div className="h-4 w-4/5 animate-pulse rounded bg-cream-200" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-cream-200" />
                <div className="mt-3 h-10 w-full animate-pulse rounded-xl bg-cream-200" />
            </div>
        </div>
    );
}