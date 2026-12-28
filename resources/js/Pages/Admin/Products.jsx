import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    MagnifyingGlassIcon,
    PencilSquareIcon,
    PhotoIcon,
    PlusIcon,
    StarIcon,
    TrashIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import { StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';
import AdminLayout from '@/Layouts/AdminLayout';
import Badge from '@/Components/Badge';
import Button from '@/Components/Button';
import EmptyState from '@/Components/EmptyState';
import Input from '@/Components/Input';
import Modal from '@/Components/Modal';
import { formatRupiah } from '@/lib/format';

const DEFAULT_VARIANTS = [
    { size: 'S', stock: 10 },
    { size: 'M', stock: 12 },
    { size: 'L', stock: 10 },
    { size: 'XL', stock: 6 },
];

function createEmptyForm(defaultCategoryId) {
    return {
        category_id: defaultCategoryId ? String(defaultCategoryId) : '',
        name: '',
        price: '',
        description: '',
        is_active: true,
        variants: DEFAULT_VARIANTS.map((v) => ({ ...v })),
        image_urls: [''],
        uploaded_images: [],
        existing_images: [],
        removed_image_ids: [],
        primary_image_id: null,
    };
}

export default function AdminProducts({
    products,
    categories = [],
    filters = { q: '', category_id: '', status: 'all' },
}) {
    const [search, setSearch] = useState(filters.q || '');
    const [categoryFilter, setCategoryFilter] = useState(filters.category_id || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || 'all');

    const [modalOpen, setModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [form, setForm] = useState(() => createEmptyForm(categories[0]?.id));
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState({});

    const applyFilters = (next = {}) => {
        const params = {
            q: next.q !== undefined ? next.q : search,
            category_id: next.category_id !== undefined ? next.category_id : categoryFilter,
            status: next.status !== undefined ? next.status : statusFilter,
        };
        router.get(route('admin.products.index'), params, {
            preserveState: true,
            replace: true,
        });
    };

    const openCreateModal = () => {
        setEditingProduct(null);
        setErrors({});
        setForm(createEmptyForm(categories[0]?.id));
        setModalOpen(true);
    };

    const openEditModal = (product) => {
        setEditingProduct(product);
        setErrors({});
        setForm({
            category_id: String(product.category_id),
            name: product.name,
            price: String(product.price),
            description: product.description || '',
            is_active: Boolean(product.is_active),
            variants:
                product.variants.length > 0
                    ? product.variants.map((v) => ({ size: v.size, stock: v.stock }))
                    : [{ size: 'M', stock: 0 }],
            image_urls: [''],
            uploaded_images: [],
            existing_images: product.images || [],
            removed_image_ids: [],
            primary_image_id:
                product.images?.find((img) => img.is_primary)?.id ||
                product.images?.[0]?.id ||
                null,
        });
        setModalOpen(true);
    };

    const closeModal = () => {
        if (submitting) return;
        setModalOpen(false);
    };

    const updateVariant = (index, field, value) => {
        setForm((prev) => ({
            ...prev,
            variants: prev.variants.map((v, i) =>
                i === index
                    ? { ...v, [field]: field === 'stock' ? Number(value) : value }
                    : v,
            ),
        }));
    };

    const addVariantRow = () => {
        setForm((prev) => ({
            ...prev,
            variants: [...prev.variants, { size: '', stock: 0 }],
        }));
    };

    const removeVariantRow = (index) => {
        setForm((prev) => ({
            ...prev,
            variants: prev.variants.filter((_, i) => i !== index),
        }));
    };

    const updateImageUrl = (index, value) => {
        setForm((prev) => ({
            ...prev,
            image_urls: prev.image_urls.map((u, i) => (i === index ? value : u)),
        }));
    };

    const addImageUrlRow = () => {
        setForm((prev) => ({
            ...prev,
            image_urls: [...prev.image_urls, ''],
        }));
    };

    const markExistingImageRemoved = (imageId) => {
        setForm((prev) => ({
            ...prev,
            removed_image_ids: [...prev.removed_image_ids, imageId],
            existing_images: prev.existing_images.filter((img) => img.id !== imageId),
            primary_image_id:
                prev.primary_image_id === imageId ? null : prev.primary_image_id,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setSubmitting(true);
        setErrors({});

        const payload = {
            category_id: form.category_id,
            name: form.name,
            price: form.price,
            description: form.description,
            is_active: form.is_active ? 1 : 0,
            variants: form.variants.filter((v) => String(v.size).trim() !== ''),
            image_urls: form.image_urls.filter((u) => u.trim() !== ''),
            uploaded_images: form.uploaded_images,
        };

        if (editingProduct) {
            payload._method = 'PUT';
            payload.removed_image_ids = form.removed_image_ids;
            if (form.primary_image_id) {
                payload.primary_image_id = form.primary_image_id;
            }
        }

        const url = editingProduct
            ? route('admin.products.update', editingProduct.id)
            : route('admin.products.store');

        router.post(url, payload, {
            forceFormData: true,
            preserveScroll: true,
            onError: (err) => {
                setErrors(err);
                setSubmitting(false);
            },
            onSuccess: () => {
                setSubmitting(false);
                setModalOpen(false);
            },
        });
    };

    const handleToggle = (product) => {
        router.patch(route('admin.products.toggle', product.id), {}, { preserveScroll: true });
    };

    const handleDelete = (product) => {
        if (!window.confirm(`Hapus produk "${product.name}"?`)) return;
        router.delete(route('admin.products.destroy', product.id), {
            preserveScroll: true,
        });
    };

    const items = products?.data || [];

    return (
        <AdminLayout title="Kelola Produk">
            <Head title="Admin Produk" />

            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        applyFilters();
                    }}
                    className="flex flex-1 flex-wrap items-center gap-2.5"
                >
                    <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                        <MagnifyingGlassIcon
                            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                            aria-hidden="true"
                        />
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama produk..."
                            className="min-h-[42px] w-full rounded-xl border border-cream-200 bg-white pl-9 pr-3 text-sm text-espresso-900 placeholder:text-ink-muted focus:border-soga-600 focus:outline-none focus:ring-1 focus:ring-soga-600"
                        />
                    </div>

                    <select
                        aria-label="Filter kategori"
                        value={categoryFilter}
                        onChange={(e) => {
                            setCategoryFilter(e.target.value);
                            applyFilters({ category_id: e.target.value });
                        }}
                        className="min-h-[42px] rounded-xl border border-cream-200 bg-white px-3 text-sm text-espresso-900 focus:border-soga-600 focus:outline-none"
                    >
                        <option value="">Semua Kategori</option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                {cat.name}
                            </option>
                        ))}
                    </select>

                    <select
                        aria-label="Filter status"
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            applyFilters({ status: e.target.value });
                        }}
                        className="min-h-[42px] rounded-xl border border-cream-200 bg-white px-3 text-sm text-espresso-900 focus:border-soga-600 focus:outline-none"
                    >
                        <option value="all">Semua Status</option>
                        <option value="active">Aktif</option>
                        <option value="inactive">Nonaktif</option>
                    </select>

                    <Button type="submit" variant="secondary" className="min-h-[42px] py-2">
                        Cari
                    </Button>
                </form>

                <Button
                    type="button"
                    variant="primary"
                    onClick={openCreateModal}
                    disabled={categories.length === 0}
                >
                    <PlusIcon className="h-4 w-4" aria-hidden="true" />
                    Tambah Produk
                </Button>
            </div>

            {items.length === 0 ? (
                <EmptyState
                    title="Belum ada produk ditemukan"
                    description="Tambahkan produk baru atau ubah kata kunci pencarian."
                />
            ) : (
                <div className="overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-card">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-cream-100 text-xs uppercase text-ink-secondary">
                                <tr>
                                    <th className="px-5 py-3 font-semibold">Produk</th>
                                    <th className="px-5 py-3 font-semibold">Kategori</th>
                                    <th className="px-5 py-3 font-semibold">Harga</th>
                                    <th className="px-5 py-3 font-semibold">Varian &amp; Stok</th>
                                    <th className="px-5 py-3 font-semibold">Status</th>
                                    <th className="px-5 py-3 text-right font-semibold">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-cream-200">
                                {items.map((product) => (
                                    <tr
                                        key={product.id}
                                        className="transition hover:bg-cream-50/70"
                                    >
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center gap-3">
                                                {product.primary_image ? (
                                                    <img
                                                        src={product.primary_image}
                                                        alt={product.name}
                                                        loading="lazy"
                                                        className="h-12 w-10 shrink-0 rounded-xl border border-cream-200 object-cover"
                                                    />
                                                ) : (
                                                    <span className="inline-flex h-12 w-10 shrink-0 items-center justify-center rounded-xl bg-cream-100 text-ink-muted">
                                                        <PhotoIcon
                                                            className="h-5 w-5"
                                                            aria-hidden="true"
                                                        />
                                                    </span>
                                                )}
                                                <div className="min-w-0">
                                                    <p className="font-medium text-espresso-900">
                                                        {product.name}
                                                    </p>
                                                    <p className="truncate text-xs text-ink-muted">
                                                        {product.slug}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3.5 text-ink-secondary">
                                            {product.category_name}
                                        </td>
                                        <td className="px-5 py-3.5 font-semibold text-espresso-900">
                                            {formatRupiah(product.price)}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            {product.total_stock === 0 ? (
                                                <Badge variant="outOfStock">Habis</Badge>
                                            ) : (
                                                <div>
                                                    <p className="font-medium text-espresso-900">
                                                        {product.total_stock} pcs
                                                    </p>
                                                    <p className="text-xs text-ink-muted">
                                                        {product.variants
                                                            .map((v) => `${v.size}:${v.stock}`)
                                                            .join(' · ')}
                                                    </p>
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <button
                                                type="button"
                                                onClick={() => handleToggle(product)}
                                                className={[
                                                    'rounded-full px-3 py-1 text-xs font-medium transition',
                                                    product.is_active
                                                        ? 'bg-green-100 text-green-800 hover:bg-green-200'
                                                        : 'bg-cream-200 text-ink-secondary hover:bg-cream-200/80',
                                                ].join(' ')}
                                            >
                                                {product.is_active ? 'Aktif' : 'Nonaktif'}
                                            </button>
                                        </td>
                                        <td className="px-5 py-3.5 text-right">
                                            <div className="inline-flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditModal(product)}
                                                    aria-label={`Edit ${product.name}`}
                                                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink-muted transition hover:bg-cream-100 hover:text-soga-800"
                                                >
                                                    <PencilSquareIcon
                                                        className="h-4 w-4"
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(product)}
                                                    aria-label={`Hapus ${product.name}`}
                                                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink-muted transition hover:bg-red-50 hover:text-red-700"
                                                >
                                                    <TrashIcon
                                                        className="h-4 w-4"
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {products?.links && products.links.length > 3 && (
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cream-200 px-5 py-3.5">
                            <p className="text-xs text-ink-muted">
                                Menampilkan {products.from}–{products.to} dari {products.total} produk
                            </p>
                            <div className="flex flex-wrap gap-1">
                                {products.links.map((link, idx) => (
                                    <Link
                                        key={idx}
                                        href={link.url || '#'}
                                        preserveScroll
                                        className={[
                                            'inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg px-2.5 text-xs font-medium transition',
                                            link.active
                                                ? 'bg-soga-600 text-white'
                                                : link.url
                                                  ? 'text-ink-secondary hover:bg-cream-100'
                                                  : 'pointer-events-none text-ink-muted/50',
                                        ].join(' ')}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            <Modal show={modalOpen} maxWidth="2xl" onClose={closeModal}>
                <form onSubmit={handleSubmit} className="max-h-[85vh] overflow-y-auto p-6">
                    <div className="flex items-center justify-between border-b border-cream-200 pb-4">
                        <h2 className="font-display text-2xl font-semibold text-espresso-900">
                            {editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}
                        </h2>
                        <button
                            type="button"
                            onClick={closeModal}
                            aria-label="Tutup modal"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink-muted hover:bg-cream-100"
                        >
                            <XMarkIcon className="h-5 w-5" aria-hidden="true" />
                        </button>
                    </div>

                    <div className="mt-5 space-y-5">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Input
                                id="product-name"
                                label="Nama Produk"
                                value={form.name}
                                onChange={(e) =>
                                    setForm((p) => ({ ...p, name: e.target.value }))
                                }
                                error={errors.name}
                                placeholder="Contoh: Kemeja Linen Soga"
                                required
                            />

                            <div>
                                <label
                                    htmlFor="product-category"
                                    className="mb-1.5 block text-sm font-medium text-espresso-900"
                                >
                                    Kategori
                                </label>
                                <select
                                    id="product-category"
                                    value={form.category_id}
                                    onChange={(e) =>
                                        setForm((p) => ({
                                            ...p,
                                            category_id: e.target.value,
                                        }))
                                    }
                                    className="min-h-[44px] w-full rounded-xl border border-cream-200 bg-white px-3.5 text-sm text-espresso-900 focus:border-soga-600 focus:outline-none"
                                    required
                                >
                                    {categories.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.category_id && (
                                    <p className="mt-1 text-xs text-red-700">
                                        {errors.category_id}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Input
                                id="product-price"
                                label="Harga (Rp)"
                                type="number"
                                min="1000"
                                value={form.price}
                                onChange={(e) =>
                                    setForm((p) => ({ ...p, price: e.target.value }))
                                }
                                error={errors.price}
                                placeholder="Contoh: 289000"
                                required
                            />

                            <div className="flex items-end pb-2">
                                <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-espresso-900">
                                    <input
                                        type="checkbox"
                                        checked={form.is_active}
                                        onChange={(e) =>
                                            setForm((p) => ({
                                                ...p,
                                                is_active: e.target.checked,
                                            }))
                                        }
                                        className="h-4 w-4 rounded border-cream-200 text-soga-600 focus:ring-soga-600"
                                    />
                                    <span>Tampilkan produk di toko (Aktif)</span>
                                </label>
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="product-description"
                                className="mb-1.5 block text-sm font-medium text-espresso-900"
                            >
                                Deskripsi Produk
                            </label>
                            <textarea
                                id="product-description"
                                rows={3}
                                value={form.description}
                                onChange={(e) =>
                                    setForm((p) => ({ ...p, description: e.target.value }))
                                }
                                placeholder="Bahan, potongan, dan panduan perawatan..."
                                className="w-full rounded-xl border border-cream-200 bg-white px-4 py-2.5 text-sm text-espresso-900 placeholder:text-ink-muted focus:border-soga-600 focus:outline-none focus:ring-1 focus:ring-soga-600"
                            />
                        </div>

                        {/* Varian Ukuran & Stok */}
                        <div className="rounded-xl border border-cream-200 bg-cream-50/60 p-4">
                            <div className="mb-3 flex items-center justify-between">
                                <p className="text-sm font-semibold text-espresso-900">
                                    Varian Ukuran &amp; Stok
                                </p>
                                <button
                                    type="button"
                                    onClick={addVariantRow}
                                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-soga-600 ring-1 ring-cream-200 hover:bg-cream-100"
                                >
                                    <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                                    Tambah Ukuran
                                </button>
                            </div>

                            {errors.variants && (
                                <p className="mb-2 text-xs text-red-700">{errors.variants}</p>
                            )}

                            <div className="grid gap-2.5 sm:grid-cols-2">
                                {form.variants.map((variant, idx) => (
                                    <div
                                        key={idx}
                                        className="flex items-center gap-2 rounded-xl bg-white p-2 ring-1 ring-cream-200"
                                    >
                                        <input
                                            type="text"
                                            value={variant.size}
                                            onChange={(e) =>
                                                updateVariant(idx, 'size', e.target.value)
                                            }
                                            placeholder="Ukuran (S/M/L)"
                                            className="w-24 rounded-lg border border-cream-200 px-2.5 py-1.5 text-xs font-medium uppercase text-espresso-900 focus:border-soga-600 focus:outline-none"
                                            required
                                        />
                                        <input
                                            type="number"
                                            min="0"
                                            value={variant.stock}
                                            onChange={(e) =>
                                                updateVariant(idx, 'stock', e.target.value)
                                            }
                                            placeholder="Stok"
                                            className="w-full rounded-lg border border-cream-200 px-2.5 py-1.5 text-xs text-espresso-900 focus:border-soga-600 focus:outline-none"
                                            required
                                        />
                                        {form.variants.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => removeVariantRow(idx)}
                                                aria-label="Hapus ukuran"
                                                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-red-50 hover:text-red-700"
                                            >
                                                <XMarkIcon className="h-4 w-4" aria-hidden="true" />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Galeri Gambar */}
                        <div className="rounded-xl border border-cream-200 bg-cream-50/60 p-4 space-y-3">
                            <p className="text-sm font-semibold text-espresso-900">
                                Galeri Gambar Produk
                            </p>

                            {form.existing_images.length > 0 && (
                                <div className="flex flex-wrap gap-3">
                                    {form.existing_images.map((img) => {
                                        const isPrimary = form.primary_image_id === img.id;
                                        return (
                                            <div
                                                key={img.id}
                                                className={[
                                                    'relative overflow-hidden rounded-xl border-2 bg-white',
                                                    isPrimary
                                                        ? 'border-soga-600'
                                                        : 'border-cream-200',
                                                ].join(' ')}
                                            >
                                                <img
                                                    src={img.path}
                                                    alt="Foto produk"
                                                    className="h-20 w-16 object-cover"
                                                />
                                                <div className="flex items-center justify-between bg-white px-1 py-0.5">
                                                    <button
                                                        type="button"
                                                        title="Jadikan gambar utama"
                                                        onClick={() =>
                                                            setForm((p) => ({
                                                                ...p,
                                                                primary_image_id: img.id,
                                                            }))
                                                        }
                                                        className="p-0.5 text-gold-500"
                                                    >
                                                        {isPrimary ? (
                                                            <StarSolidIcon className="h-3.5 w-3.5" />
                                                        ) : (
                                                            <StarIcon className="h-3.5 w-3.5 text-ink-muted" />
                                                        )}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        title="Hapus gambar"
                                                        onClick={() =>
                                                            markExistingImageRemoved(img.id)
                                                        }
                                                        className="p-0.5 text-ink-muted hover:text-red-700"
                                                    >
                                                        <TrashIcon className="h-3.5 w-3.5" />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            <div>
                                <label
                                    htmlFor="product-upload-images"
                                    className="mb-1 block text-xs font-medium text-ink-secondary"
                                >
                                    Unggah Foto Baru (bisa pilih lebih dari satu)
                                </label>
                                <input
                                    id="product-upload-images"
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={(e) =>
                                        setForm((p) => ({
                                            ...p,
                                            uploaded_images: Array.from(e.target.files || []),
                                        }))
                                    }
                                    className="block w-full rounded-xl border border-cream-200 bg-white px-3 py-2 text-xs text-ink-secondary file:mr-3 file:rounded-lg file:border-0 file:bg-soga-600 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white hover:file:bg-soga-800"
                                />
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-medium text-ink-secondary">
                                        Atau Tambah URL Gambar
                                    </span>
                                    <button
                                        type="button"
                                        onClick={addImageUrlRow}
                                        className="text-xs font-medium text-soga-600 hover:text-soga-800"
                                    >
                                        + URL Lain
                                    </button>
                                </div>
                                {form.image_urls.map((url, idx) => (
                                    <input
                                        key={idx}
                                        type="text"
                                        value={url}
                                        onChange={(e) => updateImageUrl(idx, e.target.value)}
                                        placeholder="https://... atau /images/products/..."
                                        className="w-full rounded-xl border border-cream-200 bg-white px-3 py-2 text-xs text-espresso-900 placeholder:text-ink-muted focus:border-soga-600 focus:outline-none"
                                    />
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 flex items-center justify-end gap-3 border-t border-cream-200 pt-4">
                        <Button type="button" variant="secondary" onClick={closeModal}>
                            Batal
                        </Button>
                        <Button type="submit" variant="primary" disabled={submitting}>
                            {submitting
                                ? 'Menyimpan...'
                                : editingProduct
                                  ? 'Simpan Perubahan'
                                  : 'Simpan Produk'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
}
