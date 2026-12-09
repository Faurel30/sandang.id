import { Link } from '@inertiajs/react';
import { ArrowRightIcon } from '@heroicons/react/24/outline';

export default function CategoryCard({ category }) {
    return (
        <Link
            href={`/katalog?kategori=${category.slug}`}
            prefetch
            className="group relative block overflow-hidden rounded-2xl bg-cream-100 shadow-card focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel-500 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50"
        >
            <img
                src={category.image}
                alt={category.name}
                width={480}
                height={360}
                loading="lazy"
                decoding="async"
                style={{ objectPosition: category.imagePosition || '50% 50%' }}
                className="aspect-[4/3] w-full object-cover transition duration-500 ease-smooth group-hover:scale-105"
            />
            <div
                className="absolute inset-0 bg-gradient-to-t from-espresso-900/80 via-espresso-900/20 to-transparent"
                aria-hidden="true"
            />
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-4 text-cream-50">
                <div>
                    <h3 className="font-display text-xl font-semibold leading-tight">
                        {category.name}
                    </h3>
                    {category.count !== undefined && (
                        <p className="mt-0.5 text-xs text-cream-200">
                            {category.count} produk
                        </p>
                    )}
                </div>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-cream-50/20 text-cream-50 transition duration-200 group-hover:translate-x-1 group-hover:bg-soga-600">
                    <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
                </span>
            </div>
        </Link>
    );
}