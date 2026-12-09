import { useState } from 'react';
import { Head } from '@inertiajs/react';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import AdminLayout from '@/Layouts/AdminLayout';
import Badge from '@/Components/Badge';
import Button from '@/Components/Button';
import Input from '@/Components/Input';
import Toast from '@/Components/Toast';
import { formatRupiah } from '@/lib/format';
import { MOCK_CATEGORIES, MOCK_PRODUCTS } from '@/lib/mockData';

export default function AdminProducts({ initialProducts = MOCK_PRODUCTS }) {
    const [products, setProducts] = useState(initialProducts);
    const [showForm, setShowForm] = useState(false);
    const [name, setName] = useState('');
    const [category, setCategory] = useState(MOCK_CATEGORIES[0].name);
    const [price, setPrice] = useState('');
    const [toast, setToast] = useState('');

    const handleAddProduct = (e) => {
        e.preventDefault();
        if (!name.trim() || !price) return;

        const newItem = {
            id: Date.now(),
            name: name.trim(),
            slug: name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            category,
            price: Number(price),
            image: MOCK_PRODUCTS[0].image,
            variants: [
                { id: Date.now() + 1, size: 'M', stock: 5 },
                { id: Date.now() + 2, size: 'L', stock: 5 },
            ],
        };

        setProducts((prev) => [newItem, ...prev]);
        setName('');
        setPrice('');
        setShowForm(false);
        setToast(`Produk "${newItem.name}" ditambahkan.`);
        window.setTimeout(() => setToast(''), 3000);
    };

    const handleDelete = (id) => {
        setProducts((prev) => prev.filter((p) => p.id !== id));
    };

    return (
        <AdminLayout title="Kelola Produk">
            <Head title="Admin Produk" />

            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-ink-secondary">
                    Total {products.length} produk terdaftar
                </p>
                <Button variant="primary" onClick={() => setShowForm((v) => !v)}>
                    <PlusIcon className="h-4 w-4" aria-hidden="true" />
                    {showForm ? 'Tutup Form' : 'Tambah Produk'}
                </Button>
            </div>

            {showForm && (
                <form
                    onSubmit={handleAddProduct}
                    className="mb-6 grid gap-4 rounded-2xl border border-cream-200 bg-white p-5 shadow-card sm:grid-cols-3"
                >
                    <Input
                        id="product-name"
                        label="Nama Produk"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nama pakaian"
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
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="min-h-[44px] w-full rounded-xl border border-cream-200 bg-white px-3.5 text-sm text-espresso-900 focus:border-soga-600 focus:outline-none"
                        >
                            {MOCK_CATEGORIES.map((c) => (
                                <option key={c.slug} value={c.name}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <Input
                        id="product-price"
                        label="Harga (Rp)"
                        type="number"
                        min="1000"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="Contoh: 279000"
                        required
                    />
                    <div className="sm:col-span-3">
                        <Button type="submit" variant="primary">
                            Simpan Produk
                        </Button>
                    </div>
                </form>
            )}

            <div className="overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-card">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-cream-100 text-xs uppercase text-ink-secondary">
                            <tr>
                                <th className="px-5 py-3 font-semibold">Produk</th>
                                <th className="px-5 py-3 font-semibold">Kategori</th>
                                <th className="px-5 py-3 font-semibold">Harga</th>
                                <th className="px-5 py-3 font-semibold">Stok Total</th>
                                <th className="px-5 py-3 text-right font-semibold">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-cream-200">
                            {products.map((product) => {
                                const totalStock = product.variants.reduce(
                                    (s, v) => s + v.stock,
                                    0,
                                );
                                return (
                                    <tr key={product.id}>
                                        <td className="px-5 py-3.5 font-medium text-espresso-900">
                                            {product.name}
                                        </td>
                                        <td className="px-5 py-3.5 text-ink-secondary">
                                            {product.category}
                                        </td>
                                        <td className="px-5 py-3.5 font-medium text-espresso-900">
                                            {formatRupiah(product.price)}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            {totalStock > 0 ? (
                                                <span>{totalStock} pcs</span>
                                            ) : (
                                                <Badge variant="outOfStock">Habis</Badge>
                                            )}
                                        </td>
                                        <td className="px-5 py-3.5 text-right">
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(product.id)}
                                                aria-label={`Hapus ${product.name}`}
                                                className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink-muted hover:bg-red-50 hover:text-red-700"
                                            >
                                                <TrashIcon
                                                    className="h-4 w-4"
                                                    aria-hidden="true"
                                                />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            <Toast message={toast} onClose={() => setToast('')} />
        </AdminLayout>
    );
}