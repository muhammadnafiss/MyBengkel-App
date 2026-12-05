import { Link, usePage } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';
import StatusBadge from '../../Components/StatusBadge';
import { formatDateTime, formatNumber } from '../../lib/format';

export default function DashboardGudang({
    totalProducts,
    lowStockCount,
    outOfStockCount,
    incomingToday,
    outgoingToday,
    lowStockProducts = [],
    outOfStockProducts = [],
    recentStockMovements = [],
}) {
    const { props } = usePage();
    const userName = props.auth?.user?.name ?? 'Gudang';

    return (
        <AppLayout title="Dashboard Gudang">
            <div className="mb-4 flex flex-col justify-between gap-2.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-3 text-xs text-blue-900 sm:mb-6 sm:flex-row sm:items-center sm:rounded-2xl sm:px-5 sm:py-4 sm:text-sm dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-200">
                <span>
                    Halo, <strong>{userName}</strong>! Pantau ketersediaan stok dan aktivitas gudang hari ini.
                </span>
                <Link
                    href="/stock-movements/create"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                    <Plus className="h-4 w-4" />
                    Catat Pergerakan Stok
                </Link>
            </div>

            <div className="mb-5 grid grid-cols-2 gap-2.5 sm:mb-6 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5">
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:rounded-2xl sm:p-5 dark:border-slate-800 dark:bg-slate-900">
                    <p className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">Produk Aktif</p>
                    <p className="mt-1 text-lg font-bold sm:text-2xl">{formatNumber(totalProducts)}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:rounded-2xl sm:p-5 dark:border-slate-800 dark:bg-slate-900">
                    <p className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">Stok Menipis</p>
                    <p className="mt-1 text-lg font-bold text-amber-600 sm:text-2xl dark:text-amber-400">
                        {formatNumber(lowStockCount)}
                    </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:rounded-2xl sm:p-5 dark:border-slate-800 dark:bg-slate-900">
                    <p className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">Stok Habis</p>
                    <p className="mt-1 text-lg font-bold text-rose-600 sm:text-2xl dark:text-rose-400">
                        {formatNumber(outOfStockCount)}
                    </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:rounded-2xl sm:p-5 dark:border-slate-800 dark:bg-slate-900">
                    <p className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">Masuk Hari Ini</p>
                    <p className="mt-1 text-lg font-bold text-emerald-600 sm:text-2xl dark:text-emerald-400">
                        {formatNumber(incomingToday)}
                    </p>
                </div>
                <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:col-span-2 sm:rounded-2xl sm:p-5 xl:col-span-1 dark:border-slate-800 dark:bg-slate-900">
                    <p className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">Keluar Hari Ini</p>
                    <p className="mt-1 text-lg font-bold text-blue-600 sm:text-2xl dark:text-blue-400">
                        {formatNumber(outgoingToday)}
                    </p>
                </div>
            </div>

            <div className="mb-5 grid grid-cols-1 gap-4 sm:mb-6 sm:gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:rounded-2xl sm:p-5 dark:border-slate-800 dark:bg-slate-900">
                    <h3 className="mb-3 text-sm font-bold sm:text-base">Produk Stok Menipis</h3>
                    {lowStockProducts.length === 0 ? (
                        <p className="text-xs text-slate-500 sm:text-sm">Tidak ada produk dengan stok menipis.</p>
                    ) : (
                        <div className="divide-y divide-slate-200 text-xs sm:text-sm dark:divide-slate-800">
                            {lowStockProducts.map((p) => (
                                <div key={p.id} className="flex items-center justify-between gap-2 py-2">
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold">{p.name}</p>
                                        <p className="font-mono text-[11px] text-slate-400">{p.sku}</p>
                                    </div>
                                    <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                                        {formatNumber(p.stock)} / min {formatNumber(p.minimum_stock)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:rounded-2xl sm:p-5 dark:border-slate-800 dark:bg-slate-900">
                    <h3 className="mb-3 text-sm font-bold sm:text-base">Produk Stok Habis</h3>
                    {outOfStockProducts.length === 0 ? (
                        <p className="text-xs text-slate-500 sm:text-sm">Tidak ada produk yang habis.</p>
                    ) : (
                        <div className="divide-y divide-slate-200 text-xs sm:text-sm dark:divide-slate-800">
                            {outOfStockProducts.map((p) => (
                                <div key={p.id} className="flex items-center justify-between gap-2 py-2">
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold">{p.name}</p>
                                        <p className="font-mono text-[11px] text-slate-400">{p.sku}</p>
                                    </div>
                                    <span className="shrink-0 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                                        Stok 0
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs sm:rounded-2xl dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 sm:px-5 sm:py-4 dark:border-slate-800">
                    <h3 className="text-sm font-bold sm:text-base">Riwayat Pergerakan Stok Terbaru</h3>
                    <Link href="/stock-movements" className="text-xs font-semibold text-blue-600 hover:underline">
                        Lihat Semua
                    </Link>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-600 sm:text-xs dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                            <tr>
                                <th className="px-3 py-2.5 whitespace-nowrap sm:px-4 sm:py-3">Waktu</th>
                                <th className="px-3 py-2.5 sm:px-4 sm:py-3">Produk</th>
                                <th className="px-3 py-2.5 whitespace-nowrap sm:px-4 sm:py-3">Jenis</th>
                                <th className="px-3 py-2.5 text-center whitespace-nowrap sm:px-4 sm:py-3">Jumlah</th>
                                <th className="px-3 py-2.5 text-center whitespace-nowrap sm:px-4 sm:py-3">Sebelum</th>
                                <th className="px-3 py-2.5 text-center whitespace-nowrap sm:px-4 sm:py-3">Sesudah</th>
                                <th className="px-3 py-2.5 whitespace-nowrap sm:px-4 sm:py-3">Petugas</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                            {recentStockMovements.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                                        Belum ada pergerakan stok.
                                    </td>
                                </tr>
                            ) : (
                                recentStockMovements.map((m) => (
                                    <tr key={m.id}>
                                        <td className="px-3 py-2 whitespace-nowrap text-slate-500 sm:px-4 sm:py-2.5">
                                            {formatDateTime(m.created_at)}
                                        </td>
                                        <td className="px-3 py-2 font-medium whitespace-nowrap sm:px-4 sm:py-2.5">
                                            {m.product?.name ?? '-'}
                                        </td>
                                        <td className="px-3 py-2 whitespace-nowrap sm:px-4 sm:py-2.5">
                                            <StatusBadge status={m.movement_type} />
                                        </td>
                                        <td className="px-3 py-2 text-center font-semibold whitespace-nowrap sm:px-4 sm:py-2.5">
                                            <span className={m.quantity > 0 ? 'text-emerald-600' : 'text-rose-600'}>
                                                {m.quantity > 0 ? `+${formatNumber(m.quantity)}` : formatNumber(m.quantity)}
                                            </span>
                                        </td>
                                        <td className="px-3 py-2 text-center sm:px-4 sm:py-2.5">{formatNumber(m.stock_before)}</td>
                                        <td className="px-3 py-2 text-center font-semibold sm:px-4 sm:py-2.5">
                                            {formatNumber(m.stock_after)}
                                        </td>
                                        <td className="px-3 py-2 whitespace-nowrap sm:px-4 sm:py-2.5">
                                            {m.user?.name ?? '-'}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
