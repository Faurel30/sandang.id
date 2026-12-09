import { useState } from 'react';
import { Head } from '@inertiajs/react';
import { TrashIcon } from '@heroicons/react/24/outline';
import AdminLayout from '@/Layouts/AdminLayout';
import Input from '@/Components/Input';
import Button from '@/Components/Button';
import EmptyState from '@/Components/EmptyState';
import Toast from '@/Components/Toast';
import { MOCK_CATEGORIES } from '@/lib/mockData';

export default function AdminCategories({ initialCategories = MOCK_CATEGORIES }) {
    const [categories, setCategories] = useState(initialCategories);
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const [toast, setToast] = useState('');

    const handleAdd = (e) => {
        e.preventDefault();
        const trimmed = name.trim();
        if (!trimmed) {
            setError('Nama kategori wajib diisi.');
            return;
        }
        const slug = trimmed
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');

        setCategories((prev) => [{ name: trimmed, slug, count: 0 }, ...prev]);
        setName('');
        setError('');
        setToast(`Kategori "${trimmed}" ditambahkan.`);
        window.setTimeout(() => setToast(''), 3000);
    };

    const handleDelete = (slug) => {
        setCategories((prev) => prev.filter((c) => c.slug !== slug));
    };

    return (
        <AdminLayout title="Kelola Kategori">
            <Head title="Admin Kategori" />

            <div className="grid gap-6 lg:grid-cols-12">
                <form
                    onSubmit={handleAdd}
                    className="h-fit rounded-2xl border border-cream-200 bg-white p-5 shadow-card lg:col-span-4"
                >
                    <h2 className="font-display text-2xl font-semibold text-espresso-900">
                        Tambah Kategori
                    </h2>
                    <div className="mt-4 space-y-4">
                        <Input
                            id="category-name"
                            label="Nama Kategori"
                            value={name}
                            onChange={(e) => {
                                setName(e.target.value);
                                setError('');
                            }}
                            error={error}
                            placeholder="Contoh: Dress & Tunik"
                        />
                        <Button type="submit" variant="primary" className="w-full">
                            Simpan Kategori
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
                            <table className="w-full text-left text-sm">
                                <thead className="bg-cream-100 text-xs uppercase text-ink-secondary">
                                    <tr>
                                        <th className="px-5 py-3 font-semibold">Nama</th>
                                        <th className="px-5 py-3 font-semibold">Slug</th>
                                        <th className="px-5 py-3 text-right font-semibold">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-cream-200">
                                    {categories.map((cat) => (
                                        <tr key={cat.slug}>
                                            <td className="px-5 py-3.5 font-medium text-espresso-900">
                                                {cat.name}
                                            </td>
                                            <td className="px-5 py-3.5 text-ink-muted">
                                                {cat.slug}
                                            </td>
                                            <td className="px-5 py-3.5 text-right">
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(cat.slug)}
                                                    aria-label={`Hapus kategori ${cat.name}`}
                                                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink-muted hover:bg-red-50 hover:text-red-700"
                                                >
                                                    <TrashIcon
                                                        className="h-4 w-4"
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            <Toast message={toast} onClose={() => setToast('')} />
        </AdminLayout>
    );
}