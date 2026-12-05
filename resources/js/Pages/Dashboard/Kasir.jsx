import { Link, usePage } from '@inertiajs/react';
import { ShoppingCart } from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';
import SalesChart from '../../Components/SalesChart';
import StatusBadge from '../../Components/StatusBadge';
import { formatDateTime, formatNumber, formatRupiah } from '../../lib/format';

export default function DashboardKasir({
    totalSalesToday,
    totalTransactionsToday,
    totalProductsSoldToday,
    averageTransaction,
    salesLabels,
    salesData,
    topProducts = [],
    recentTransactions = [],
}) {
    const { props } = usePage();
    const userName = props.auth?.user?.name ?? 'Kasir';

    return (
        <AppLayout title="Dashboard Kasir">
            <div className="mb-4 flex flex-col justify-between gap-2.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-3 text-xs text-blue-900 sm:mb-6 sm:flex-row sm:items-center sm:rounded-2xl sm:px-5 sm:py-4 sm:text-sm dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-200">
                <span>
                    Halo, <strong>{userName}</strong>! Berikut ringkasan transaksi Anda hari ini.
                </span>
                <Link
                    href="/pos"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                    <ShoppingCart className="h-4 w-4" />
                    Buka POS / Kasir
                </Link>
            </div>

            <div className="mb-5 grid grid-cols-2 gap-2.5 sm:mb-6 sm:gap-4 xl:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:rounded-2xl sm:p-5 dark:border-slate-800 dark:bg-slate-900">
                    <p className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">Penjualan Hari Ini</p>
                    <p className="mt-1 truncate text-lg font-bold text-emerald-600 sm:text-2xl dark:text-emerald-400">
                        {formatRupiah(totalSalesToday)}
                    </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:rounded-2xl sm:p-5 dark:border-slate-800 dark:bg-slate-900">
                    <p className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">Transaksi Hari Ini</p>
                    <p className="mt-1 text-lg font-bold sm:text-2xl">{formatNumber(totalTransactionsToday)}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:rounded-2xl sm:p-5 dark:border-slate-800 dark:bg-slate-900">
                    <p className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">Produk Terjual</p>
                    <p className="mt-1 text-lg font-bold sm:text-2xl">{formatNumber(totalProductsSoldToday)}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:rounded-2xl sm:p-5 dark:border-slate-800 dark:bg-slate-900">
                    <p className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">Rata-rata Transaksi</p>
                    <p className="mt-1 truncate text-lg font-bold sm:text-2xl">{formatRupiah(averageTransaction)}</p>
                </div>
            </div>

            <div className="mb-5 grid grid-cols-1 gap-4 sm:mb-6 sm:gap-6 lg:grid-cols-12">
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:rounded-2xl sm:p-5 lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
                    <h3 className="mb-3 text-sm font-bold sm:mb-4 sm:text-base">Penjualan Anda (7 Hari Terakhir)</h3>
                    <SalesChart labels={salesLabels} data={salesData} />
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:rounded-2xl sm:p-5 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
                    <h3 className="mb-3 text-sm font-bold sm:mb-4 sm:text-base">Produk Terlaris Hari Ini</h3>
                    {topProducts.length === 0 ? (
                        <p className="text-xs text-slate-500 sm:text-sm">Belum ada penjualan hari ini.</p>
                    ) : (
                        <div className="divide-y divide-slate-200 dark:divide-slate-800">
                            {topProducts.map((p, i) => (
                                <div key={i} className="flex items-center justify-between gap-2 py-2 text-xs sm:py-2.5 sm:text-sm">
                                    <span className="truncate font-medium">
                                        {i + 1}. {p.product_name}
                                    </span>
                                    <span className="shrink-0 rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                                        {formatNumber(p.total_sold)} terjual
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:rounded-2xl sm:p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-bold sm:text-base">Transaksi Terbaru Anda</h3>
                    <Link href="/transactions" className="text-xs font-semibold text-blue-600 hover:underline">
                        Lihat Semua
                    </Link>
                </div>
                {recentTransactions.length === 0 ? (
                    <p className="text-xs text-slate-500 sm:text-sm">Belum ada transaksi.</p>
                ) : (
                    <div className="divide-y divide-slate-200 text-xs sm:text-sm dark:divide-slate-800">
                        {recentTransactions.map((trx) => (
                            <div key={trx.id} className="flex items-center justify-between gap-2 py-2">
                                <div className="min-w-0">
                                    <Link
                                        href={`/transactions/${trx.id}`}
                                        className="block truncate font-mono text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                                    >
                                        {trx.invoice_number}
                                    </Link>
                                    <p className="text-[11px] text-slate-400">{formatDateTime(trx.created_at)}</p>
                                </div>
                                <div className="shrink-0 text-right">
                                    <p className="font-semibold">{formatRupiah(trx.total)}</p>
                                    <StatusBadge status={trx.status} />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
