import { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { Download, Plus, Search } from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';
import Pagination from '../../Components/Pagination';
import StatusBadge from '../../Components/StatusBadge';
import { formatDateTime, formatNumber } from '../../lib/format';

export default function StockMovementsIndex({ movements, filters }) {
    const [search, setSearch] = useState(filters?.search ?? '');

    const handleSearch = (e) => {
        e.preventDefault();
        router.get('/stock-movements', search ? { search } : {}, { preserveState: true, replace: true });
    };

    return (
        <AppLayout title="Riwayat Pergerakan Stok">
            <div className="mb-3.5 flex flex-col gap-2.5 sm:mb-5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                <form onSubmit={handleSearch} className="flex w-full max-w-md gap-2">
                    <div className="relative flex-1">
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari produk, SKU, petugas, jenis, atau catatan..."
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

                <div className="flex gap-2">
                    <a
                        href={`/stock-movements/export${search ? `?search=${encodeURIComponent(search)}` : ''}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-600 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 sm:flex-none sm:text-sm dark:border-emerald-500/60 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
                    >
                        <Download className="h-4 w-4" />
                        Export CSV
                    </a>
                    <Link
                        href="/stock-movements/create"
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 sm:flex-none sm:gap-2 sm:px-4 sm:text-sm"
                    >
                        <Plus className="h-4 w-4" />
                        Catat Pergerakan Stok
                    </Link>
                </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs sm:rounded-2xl dark:border-slate-800 dark:bg-slate-900">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                            <tr>
                                <th className="px-4 py-3">Waktu</th>
                                <th className="px-4 py-3">Produk</th>
                                <th className="px-4 py-3">Jenis</th>
                                <th className="px-4 py-3 text-center">Jumlah</th>
                                <th className="px-4 py-3 text-center">Stok Sebelum</th>
                                <th className="px-4 py-3 text-center">Stok Sesudah</th>
                                <th className="px-4 py-3">Petugas</th>
                                <th className="px-4 py-3">Catatan</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                            {movements.data.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-4 py-10 text-center text-slate-500">
                                        Belum ada riwayat pergerakan stok.
                                    </td>
                                </tr>
                            ) : (
                                movements.data.map((m) => (
                                    <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                        <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
                                            {formatDateTime(m.created_at)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-semibold text-slate-900 dark:text-white">
                                                {m.product?.name ?? '-'}
                                            </div>
                                            <div className="font-mono text-xs text-slate-400">{m.product?.sku ?? '-'}</div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={m.movement_type} />
                                        </td>
                                        <td className="px-4 py-3 text-center font-semibold">
                                            <span className={m.quantity > 0 ? 'text-emerald-600' : 'text-rose-600'}>
                                                {m.quantity > 0 ? `+${formatNumber(m.quantity)}` : formatNumber(m.quantity)}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center text-slate-600 dark:text-slate-300">
                                            {formatNumber(m.stock_before)}
                                        </td>
                                        <td className="px-4 py-3 text-center font-semibold text-slate-900 dark:text-white">
                                            {formatNumber(m.stock_after)}
                                        </td>
                                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                                            {m.user?.name ?? '-'}
                                        </td>
                                        <td className="max-w-xs px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                                            {m.notes || '-'}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="px-4 pb-4">
                    <Pagination paginator={movements} />
                </div>
            </div>
        </AppLayout>
    );
}
