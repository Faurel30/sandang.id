import { Link } from '@inertiajs/react';
import Badge from '@/Components/Badge';
import Button from '@/Components/Button';
import { formatRupiah } from '@/lib/format';

export default function ProductCard({ product }) {
    const totalStock = product.variants
        ? product.variants.reduce((sum, v) => sum + Number(v.stock || 0), 0)
        : Number(product.stock ?? 1);
    const isOutOfStock = totalStock <= 0;

    return (
        <article className="group flex flex-col rounded-2xl bg-white p-3 shadow-card transition duration-300 ease-smooth hover:-translate-y-1 hover:shadow-lift">
            <Link
                href={`/produk/${product.slug}`}
                prefetch
                className="relative block overflow-hidden rounded-xl bg-cream-100"
            >
                <img
                    src={product.image}
                    alt={product.name}
                    width={400}
                    height={500}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/5] w-full object-cover transition duration-500 ease-smooth group-hover:scale-105"
                />
                <div className="absolute left-2.5 top-2.5 flex flex-col gap-1.5">
                    {isOutOfStock ? (
                        <Badge variant="outOfStock">Stok Habis</Badge>
                    ) : (
                        product.is_new && <Badge variant="new">Baru</Badge>
                    )}
                </div>
            </Link>

            <div className="mt-3 flex flex-1 flex-col">
                <p className="text-xs text-ink-muted">{product.category}</p>
                <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-espresso-900">
                    <Link
                        href={`/produk/${product.slug}`}
                        prefetch
                        className="hover:text-soga-600 focus:outline-none focus-visible:underline"
                    >
                        {product.name}
                    </Link>
                </h3>
                <p className="mt-1.5 text-sm font-semibold text-espresso-900">
                    {formatRupiah(product.price)}
                </p>

                <div className="mt-auto pt-3">
                    {isOutOfStock ? (
                        <Button
                            variant="secondary"
                            shape="rounded"
                            size="sm"
                            disabled
                            className="w-full"
                        >
                            Stok Habis
                        </Button>
                    ) : (
                        <Button
                            href={`/produk/${product.slug}`}
                            variant="primary"
                            shape="rounded"
                            size="sm"
                            className="w-full"
                        >
                            Pilih Ukuran
                        </Button>
                    )}
                </div>
            </div>
        </article>
    );
}