import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';

export default function ProductForm({ product = null, categories = [] }) {
    const isEdit = Boolean(product);

    const { data, setData, post, put, processing, errors } = useForm({
        category_id: product?.category_id ?? '',
        sku: product?.sku ?? '',
        name: product?.name ?? '',
        unit: product?.unit ?? 'pcs',
        cost_price: product?.cost_price ?? '',
        selling_price: product?.selling_price ?? '',
        minimum_stock: product?.minimum_stock ?? 0,
        is_active: product ? Boolean(product.is_active) : true,
    });

    const submit = (e) => {
        e.preventDefault();
        if (isEdit) {
            put(`/products/${product.id}`);
        } else {
            post('/products');
        }
    };

    return (
        <AppLayout title={isEdit ? 'Edit Produk' : 'Tambah Produk'}>
            <div className="mx-auto max-w-2xl">
                <Link
                    href="/products"
                    className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Kembali ke Daftar Produk
                </Link>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                    <form onSubmit={submit} className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium">SKU</label>
                                <input
                                    type="text"
                                    value={data.sku}
                                    onChange={(e) => setData('sku', e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
                                />
                                {errors.sku && <p className="mt-1 text-xs text-rose-600">{errors.sku}</p>}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium">Kategori</label>
                                <select
                                    value={data.category_id}
                                    onChange={(e) => setData('category_id', e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
                                >
                                    <option value="">-- Tanpa Kategori --</option>
                                    {categories.map((cat) => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.category_id && <p className="mt-1 text-xs text-rose-600">{errors.category_id}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium">Nama Produk</label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                required
                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
                            />
                            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium">Satuan</label>
                                <input
                                    type="text"
                                    maxLength={30}
                                    value={data.unit}
                                    onChange={(e) => setData('unit', e.target.value)}
                                    placeholder="pcs / botol / liter"
                                    required
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
                                />
                                {errors.unit && <p className="mt-1 text-xs text-rose-600">{errors.unit}</p>}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium">Harga Modal (Rp)</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={data.cost_price}
                                    onChange={(e) => setData('cost_price', e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
                                />
                                {errors.cost_price && <p className="mt-1 text-xs text-rose-600">{errors.cost_price}</p>}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium">Harga Jual (Rp)</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={data.selling_price}
                                    onChange={(e) => setData('selling_price', e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
                                />
                                {errors.selling_price && <p className="mt-1 text-xs text-rose-600">{errors.selling_price}</p>}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium">Stok Minimum</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={data.minimum_stock}
                                    onChange={(e) => setData('minimum_stock', e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
                                />
                                {errors.minimum_stock && <p className="mt-1 text-xs text-rose-600">{errors.minimum_stock}</p>}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium">Status</label>
                                <select
                                    value={data.is_active ? '1' : '0'}
                                    onChange={(e) => setData('is_active', e.target.value === '1')}
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
                                >
                                    <option value="1">Aktif</option>
                                    <option value="0">Nonaktif</option>
                                </select>
                                {errors.is_active && <p className="mt-1 text-xs text-rose-600">{errors.is_active}</p>}
                            </div>
                        </div>

                        {!isEdit && (
                            <p className="rounded-xl bg-blue-50 px-3.5 py-2.5 text-xs text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                                Stok awal produk otomatis diset ke <strong>0</strong>. Gunakan menu{' '}
                                <strong>Pergerakan Stok</strong> untuk menambahkan stok masuk.
                            </p>
                        )}

                        <div className="flex justify-end gap-2 pt-2">
                            <Link
                                href="/products"
                                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                            >
                                {processing ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Produk'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
