import { useRef, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
    PencilSquareIcon,
    PhotoIcon,
    TrashIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import AdminLayout from '@/Layouts/AdminLayout';
import Button from '@/Components/Button';
import EmptyState from '@/Components/EmptyState';
import Input from '@/Components/Input';

export default function AdminCategories({ categories = [] }) {
    const [editingCategory, setEditingCategory] = useState(null);
    const fileInputRef = useRef(null);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        name: '',
        image_path: '',
        image_file: null,
        image_position: '50% 50%',
    });

    const startEdit = (category) => {
        setEditingCategory(category);
        clearErrors();
        setData({
            name: category.name,
            image_path: category.image_path || '',
            image_file: null,
            image_position: category.image_position || '50% 50%',
        });
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const cancelEdit = () => {
        setEditingCategory(null);
        clearErrors();
        reset();
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (editingCategory) {
            router.post(
                route('admin.categories.update', editingCategory.id),
                {
                    _method: 'PUT',
                    name: data.name,
                    image_path: data.image_path,
                    image_file: data.image_file,
                    image_position: data.image_position,
                },
                {
                    forceFormData: true,
                    preserveScroll: true,
                    onSuccess: () => cancelEdit(),
                },
            );
            return;
        }

        post(route('admin.categories.store'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset();
                if (fileInputRef.current) fileInputRef.current.value = '';
            },
        });
    };

    const handleDelete = (category) => {
        if (
            !window.confirm(
                `Hapus kategori "${category.name}"? Tindakan ini tidak dapat dibatalkan.`,
            )
        ) {
            return;
        }

        router.delete(route('admin.categories.destroy', category.id), {
            preserveScroll: true,
            onSuccess: () => {
                if (editingCategory?.id === category.id) {
                    cancelEdit();
                }
            },
        });
    };

    return (
        <AdminLayout title="Kelola Kategori">
            <Head title="Admin Kategori" />

            <div className="grid gap-6 lg:grid-cols-12">
                <form
                    onSubmit={handleSubmit}
                    className="h-fit rounded-2xl border border-cream-200 bg-white p-5 shadow-card lg:col-span-4"
                >
                    <div className="flex items-center justify-between gap-2">
                        <h2 className="font-display text-2xl font-semibold text-espresso-900">
                            {editingCategory ? 'Edit Kategori' : 'Tambah Kategori'}
                        </h2>
                        {editingCategory && (
                            <button
                                type="button"
                                onClick={cancelEdit}
                                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-ink-muted hover:bg-cream-100 hover:text-espresso-900"
                            >
                                <XMarkIcon className="h-4 w-4" aria-hidden="true" />
                                Batal
                            </button>
                        )}
                    </div>

                    <div className="mt-4 space-y-4">
                        <Input
                            id="category-name"
                            label="Nama Kategori"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            error={errors.name}
                            placeholder="Contoh: Dress & Tunik"
                            required
                        />

                        <Input
                            id="category-image-path"
                            label="URL Gambar (Opsional)"
                            value={data.image_path}
                            onChange={(e) => setData('image_path', e.target.value)}
                            error={errors.image_path}
                            placeholder="/images/categories/batik-tenun.jpg atau https://..."
                        />

                        <div>
                            <label
                                htmlFor="category-image-file"
                                className="mb-1.5 block text-sm font-medium text-espresso-900"
                            >
                                Atau Unggah Gambar
                            </label>
                            <input
                                ref={fileInputRef}
                                id="category-image-file"
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                    setData('image_file', e.target.files?.[0] || null)
                                }
                                className="block w-full rounded-xl border border-cream-200 bg-cream-50/50 px-3 py-2 text-xs text-ink-secondary file:mr-3 file:rounded-lg file:border-0 file:bg-soga-600 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white hover:file:bg-soga-800"
                            />
                            {errors.image_file && (
                                <p className="mt-1 text-xs text-red-700">
                                    {errors.image_file}
                                </p>
                            )}
                        </div>

                        <Input
                            id="category-image-position"
                            label="Posisi Fokus Gambar"
                            value={data.image_position}
                            onChange={(e) => setData('image_position', e.target.value)}
                            error={errors.image_position}
                            placeholder="50% 50%"
                        />

                        <Button
                            type="submit"
                            variant="primary"
                            disabled={processing}
                            className="w-full"
                        >
                            {processing
                                ? 'Menyimpan...'
                                : editingCategory
                                  ? 'Simpan Perubahan'
                                  : 'Simpan Kategori'}
                        </Button>
                    </div>
                </form>

                <div className="lg:col-span-8">
                    {categories.length === 0 ? (
                        <EmptyState
                            title="Belum ada kategori"
                            description="Tambahkan kategori pertama melalui form di sebelah kiri."
                        />
                    ) : (
                        <div className="overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-card">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-cream-100 text-xs uppercase text-ink-secondary">
                                        <tr>
                                            <th className="px-5 py-3 font-semibold">Kategori</th>
                                            <th className="px-5 py-3 font-semibold">Slug</th>
                                            <th className="px-5 py-3 font-semibold">Produk</th>
                                            <th className="px-5 py-3 text-right font-semibold">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-cream-200">
                                        {categories.map((cat) => (
                                            <tr
                                                key={cat.id}
                                                className={[
                                                    'transition hover:bg-cream-50/70',
                                                    editingCategory?.id === cat.id
                                                        ? 'bg-cream-100/60'
                                                        : '',
                                                ].join(' ')}
                                            >
                                                <td className="px-5 py-3.5">
                                                    <div className="flex items-center gap-3">
                                                        {cat.image_path ? (
                                                            <img
                                                                src={cat.image_path}
                                                                alt={cat.name}
                                                                style={{
                                                                    objectPosition:
                                                                        cat.image_position ||
                                                                        '50% 50%',
                                                                }}
                                                                className="h-10 w-10 shrink-0 rounded-xl border border-cream-200 object-cover"
                                                            />
                                                        ) : (
                                                            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream-100 text-ink-muted">
                                                                <PhotoIcon
                                                                    className="h-5 w-5"
                                                                    aria-hidden="true"
                                                                />
                                                            </span>
                                                        )}
                                                        <span className="font-medium text-espresso-900">
                                                            {cat.name}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3.5 text-ink-muted">
                                                    {cat.slug}
                                                </td>
                                                <td className="px-5 py-3.5 text-ink-secondary">
                                                    {cat.products_count} produk
                                                </td>
                                                <td className="px-5 py-3.5 text-right">
                                                    <div className="inline-flex items-center gap-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => startEdit(cat)}
                                                            aria-label={`Edit kategori ${cat.name}`}
                                                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink-muted transition hover:bg-cream-100 hover:text-soga-800"
                                                        >
                                                            <PencilSquareIcon
                                                                className="h-4 w-4"
                                                                aria-hidden="true"
                                                            />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDelete(cat)}
                                                            aria-label={`Hapus kategori ${cat.name}`}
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
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
