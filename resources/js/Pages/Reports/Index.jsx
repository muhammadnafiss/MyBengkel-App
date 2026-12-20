import { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { Download, Eye, Printer } from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';
import Pagination from '../../Components/Pagination';
import StatusBadge from '../../Components/StatusBadge';
import { formatDateTime, formatNumber, formatRupiah } from '../../lib/format';

export default function ReportsIndex({ filters, summary, topProducts = [], transactions }) {
    const [startDate, setStartDate] = useState(filters?.start_date ?? '');
    const [endDate, setEndDate] = useState(filters?.end_date ?? '');

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(
            '/reports',
            { start_date: startDate, end_date: endDate },
            { preserveState: true, replace: true }
        );
    };

    return (
        <AppLayout title="Laporan Penjualan">
            <form
                onSubmit={handleFilter}
                className="mb-4 grid grid-cols-2 gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:mb-6 sm:flex sm:flex-row sm:items-end sm:gap-3 sm:rounded-2xl sm:p-4 dark:border-slate-800 dark:bg-slate-900"
            >
                <div className="sm:flex-1">
                    <label className="mb-1 block text-[11px] font-medium text-slate-500 sm:text-xs">Tanggal Mulai</label>
                    <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs outline-none focus:border-blue-500 sm:px-3 sm:text-sm dark:border-slate-700 dark:bg-slate-950"
                    />
                </div>
                <div className="sm:flex-1">
                    <label className="mb-1 block text-[11px] font-medium text-slate-500 sm:text-xs">Tanggal Akhir</label>
                    <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs outline-none focus:border-blue-500 sm:px-3 sm:text-sm dark:border-slate-700 dark:bg-slate-950"
                    />
                </div>
                <div className="col-span-2 flex gap-2 sm:col-span-1">
                    <button
                        type="submit"
                        className="flex-1 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 sm:flex-none sm:text-sm"
                    >
                        Terapkan Filter
                    </button>
                    <a
                        href={`/reports/export?start_date=${encodeURIComponent(startDate)}&end_date=${encodeURIComponent(endDate)}`}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-600 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 sm:text-sm dark:border-emerald-500/60 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
                    >
                        <Download className="h-4 w-4" />
                        Export CSV
                    </a>
                    <a
                        href={`/reports/pdf?start_date=${encodeURIComponent(startDate)}&end_date=${encodeURIComponent(endDate)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-600 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 sm:text-sm dark:border-rose-500/60 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-900/60"
                    >
                        <Printer className="h-4 w-4" />
                        Export PDF
                    </a>
                </div>
            </form>

            {/* Summary Cards */}
            <div className="mb-5 grid grid-cols-2 gap-2.5 sm:mb-6 sm:gap-4 lg:grid-cols-5">
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:rounded-2xl sm:p-5 dark:border-slate-800 dark:bg-slate-900">
                    <p className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">Total Penjualan</p>
                    <p className="mt-1 truncate text-lg font-bold text-emerald-600 sm:text-2xl dark:text-emerald-400">
                        {formatRupiah(summary.totalSales)}
                    </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:rounded-2xl sm:p-5 dark:border-slate-800 dark:bg-slate-900">
                    <p className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">Estimasi Laba</p>
                    <p className="mt-1 truncate text-lg font-bold text-blue-600 sm:text-2xl dark:text-blue-400">
                        {formatRupiah(summary.estimatedProfit ?? 0)}
                    </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:rounded-2xl sm:p-5 dark:border-slate-800 dark:bg-slate-900">
                    <p className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">Total Transaksi</p>
                    <p className="mt-1 text-lg font-bold sm:text-2xl">{formatNumber(summary.totalTransactions)}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:rounded-2xl sm:p-5 dark:border-slate-800 dark:bg-slate-900">
                    <p className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">Produk Terjual</p>
                    <p className="mt-1 text-lg font-bold sm:text-2xl">{formatNumber(summary.totalProductsSold)}</p>
                </div>
                <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:rounded-2xl sm:p-5 lg:col-span-1 dark:border-slate-800 dark:bg-slate-900">
                    <p className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">Produk Aktif</p>
                    <p className="mt-1 text-lg font-bold sm:text-2xl">{formatNumber(summary.registeredProducts)}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Produk Terlaris */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
                    <h2 className="mb-4 text-base font-bold">5 Produk Terlaris</h2>
                    {topProducts.length === 0 ? (
                        <p className="text-sm text-slate-500">Belum ada data penjualan pada periode ini.</p>
                    ) : (
                        <div className="divide-y divide-slate-200 dark:divide-slate-800">
                            {topProducts.map((item, idx) => (
                                <div key={idx} className="flex items-center justify-between py-2.5 text-sm">
                                    <span className="font-medium">
                                        {idx + 1}. {item.product_name}
                                    </span>
                                    <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                                        {formatNumber(item.total_sold)} terjual
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Daftar Transaksi */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
                    <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
                        <h2 className="text-base font-bold">Transaksi Berhasil</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                                <tr>
                                    <th className="px-4 py-3">Invoice</th>
                                    <th className="px-4 py-3">Tanggal</th>
                                    <th className="px-4 py-3">Kasir</th>
                                    <th className="px-4 py-3 text-right">Total</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Detail</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                                {transactions.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                                            Tidak ada transaksi pada periode ini.
                                        </td>
                                    </tr>
                                ) : (
                                    transactions.data.map((trx) => (
                                        <tr key={trx.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                            <td className="px-4 py-3 font-mono text-xs font-semibold">
                                                {trx.invoice_number}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-slate-500">
                                                {formatDateTime(trx.created_at)}
                                            </td>
                                            <td className="px-4 py-3">{trx.user?.name ?? '-'}</td>
                                            <td className="px-4 py-3 text-right font-semibold">
                                                {formatRupiah(trx.total)}
                                            </td>
                                            <td className="px-4 py-3">
                                                <StatusBadge status={trx.status} />
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <Link
                                                    href={`/transactions/${trx.id}`}
                                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                    Lihat
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                    <div className="px-4 pb-4">
                        <Pagination paginator={transactions} />
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
