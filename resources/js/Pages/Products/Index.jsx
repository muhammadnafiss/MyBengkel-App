import { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';
import Pagination from '../../Components/Pagination';
import StatusBadge from '../../Components/StatusBadge';
import { formatNumber, formatRupiah } from '../../lib/format';

export default function ProductsIndex({ products, filters }) {
    const [search, setSearch] = useState(filters?.search ?? '');

    const handleSearch = (e) => {
        e.preventDefault();
        router.get('/products', search ? { search } : {}, { preserveState: true, replace: true });
    };

    const handleDelete = (product) => {
        if (!window.confirm(`Hapus produk "${product.name}"?`)) return;
        router.delete(`/products/${product.id}`);
    };

    return (
        <AppLayout title="Data Produk">
            <div className="mb-3.5 flex flex-col gap-2.5 sm:mb-5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                <form onSubmit={handleSearch} className="flex w-full max-w-md gap-2">
                    <div className="relative flex-1">
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari SKU, nama produk, atau kategori..."
                            className="w-full rounded-xl border border-slate-300 bg-white py-2 pr-3 pl-9 text-xs outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 sm:text-sm dark:border-slate-700 dark:bg-slate-900"
                        />
                    </div>
                    <button
                        type="submit"
                        className="rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-700 sm:px-4 sm:text-sm dark:bg-slate-700 dark:hover:bg-slate-600"
                    >
                        Cari
                    </button>
                </form>

                <Link
                    href="/products/create"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 sm:gap-2 sm:px-4 sm:text-sm"
                >
                    <Plus className="h-4 w-4" />
                    Tambah Produk
                </Link>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs sm:rounded-2xl dark:border-slate-800 dark:bg-slate-900">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                            <tr>
                                <th className="px-4 py-3">SKU</th>
                                <th className="px-4 py-3">Produk</th>
                                <th className="px-4 py-3">Kategori</th>
                                <th className="px-4 py-3 text-right">Harga Modal</th>
                                <th className="px-4 py-3 text-right">Harga Jual</th>
                                <th className="px-4 py-3 text-center">Stok</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                            {products.data.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-4 py-10 text-center text-slate-500">
                                        Belum ada data produk.
                                    </td>
                                </tr>
                            ) : (
                                products.data.map((product) => {
                                    const isOut = product.stock <= 0;
                                    const isLow = product.stock > 0 && product.stock <= product.minimum_stock;
                                    return (
                                        <tr key={product.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                            <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                                                {product.sku}
                                            </td>
                                            <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                                                {product.name}
                                            </td>
                                            <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                                                {product.category?.name ?? '-'}
                                            </td>
                                            <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-300">
                                                {formatRupiah(product.cost_price)}
                                            </td>
                                            <td className="px-4 py-3 text-right font-semibold text-blue-600 dark:text-blue-400">
                                                {formatRupiah(product.selling_price)}
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <span
                                                    className={`font-semibold ${
                                                        isOut
                                                            ? 'text-rose-600'
                                                            : isLow
                                                              ? 'text-amber-600'
                                                              : 'text-slate-800 dark:text-slate-200'
                                                    }`}
                                                >
                                                    {formatNumber(product.stock)} {product.unit}
                                                </span>
                                                <div className="text-[11px] text-slate-400">
                                                    Min: {formatNumber(product.minimum_stock)}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <StatusBadge status={product.is_active ? 'active' : 'inactive'} />
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex justify-end gap-2">
                                                    <Link
                                                        href={`/products/${product.id}/edit`}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                        Edit
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(product)}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400 dark:hover:bg-rose-950/60"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                        Hapus
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="px-4 pb-4">
                    <Pagination paginator={products} />
                </div>
            </div>
        </AppLayout>
    );
}
