import { Link, usePage } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';
import SalesChart from '../../Components/SalesChart';
import StatusBadge from '../../Components/StatusBadge';
import { formatDateTime, formatNumber, formatRupiah } from '../../lib/format';

function StatCard({ label, value, hint, valueClass = '', className = '' }) {
    return (
        <div
            className={`rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:rounded-2xl sm:p-5 dark:border-slate-800 dark:bg-slate-900 ${className}`}
        >
            <p className="truncate text-[11px] font-medium text-slate-500 sm:text-xs dark:text-slate-400">{label}</p>
            <p className={`mt-1 truncate text-lg font-bold sm:text-2xl ${valueClass}`}>{value}</p>
            {hint && <p className="mt-0.5 truncate text-[11px] text-slate-400 sm:text-xs">{hint}</p>}
        </div>
    );
}

export default function DashboardOwner({
    totalSalesToday,
    totalTransactionsToday,
    totalProductsSoldToday,
    averageTransaction,
    totalProducts,
    lowStockCount,
    outOfStockCount,
    incomingToday,
    outgoingToday,
    salesLabels,
    salesData,
    topProducts = [],
    lowStockProducts = [],
    outOfStockProducts = [],
    recentTransactions = [],
    recentStockMovements = [],
}) {
    const { props } = usePage();
    const userName = props.auth?.user?.name ?? 'Owner';

    return (
        <AppLayout title="Dashboard Owner">
            <div className="mb-4 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-3 text-xs text-blue-900 sm:mb-6 sm:rounded-2xl sm:px-5 sm:py-4 sm:text-sm dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-200">
                Selamat datang, <strong>{userName}</strong>! Berikut ringkasan aktivitas penjualan dan persediaan
                bengkel hari ini.
            </div>

            {/* Ringkasan Penjualan */}
            <h2 className="mb-2.5 text-xs font-bold tracking-wide text-slate-600 uppercase sm:mb-3 sm:text-sm dark:text-slate-400">
                Ringkasan Penjualan Hari Ini
            </h2>
            <div className="mb-5 grid grid-cols-2 gap-2.5 sm:mb-6 sm:gap-4 xl:grid-cols-4">
                <StatCard
                    label="Total Pemasukan"
                    value={formatRupiah(totalSalesToday)}
                    hint="Seluruh kasir"
                    valueClass="text-emerald-600 dark:text-emerald-400"
                />
                <StatCard
                    label="Total Transaksi"
                    value={formatNumber(totalTransactionsToday)}
                    hint="Transaksi berhasil"
                />
                <StatCard
                    label="Produk Terjual"
                    value={formatNumber(totalProductsSoldToday)}
                    hint="Unit hari ini"
                />
                <StatCard
                    label="Rata-rata Transaksi"
                    value={formatRupiah(averageTransaction)}
                    hint="Nilai rata-rata"
                />
            </div>

            {/* Ringkasan Persediaan */}
            <h2 className="mb-2.5 text-xs font-bold tracking-wide text-slate-600 uppercase sm:mb-3 sm:text-sm dark:text-slate-400">
                Ringkasan Persediaan Gudang
            </h2>
            <div className="mb-5 grid grid-cols-2 gap-2.5 sm:mb-6 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5">
                <StatCard label="Produk Aktif" value={formatNumber(totalProducts)} />
                <StatCard
                    label="Stok Menipis"
                    value={formatNumber(lowStockCount)}
                    valueClass="text-amber-600 dark:text-amber-400"
                />
                <StatCard
                    label="Stok Habis"
                    value={formatNumber(outOfStockCount)}
                    valueClass="text-rose-600 dark:text-rose-400"
                />
                <StatCard
                    label="Barang Masuk"
                    value={formatNumber(incomingToday)}
                    hint="Hari ini"
                    valueClass="text-emerald-600 dark:text-emerald-400"
                />
                <StatCard
                    label="Barang Keluar"
                    value={formatNumber(outgoingToday)}
                    hint="Hari ini"
                    valueClass="text-blue-600 dark:text-blue-400"
                    className="col-span-2 sm:col-span-2 xl:col-span-1"
                />
            </div>

            {/* Grafik & Produk Terlaris */}
            <div className="mb-5 grid grid-cols-1 gap-4 sm:mb-6 sm:gap-6 lg:grid-cols-12">
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:rounded-2xl sm:p-5 lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
                    <h3 className="mb-3 text-sm font-bold sm:mb-4 sm:text-base">Grafik Penjualan 7 Hari Terakhir</h3>
                    <SalesChart labels={salesLabels} data={salesData} />
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:rounded-2xl sm:p-5 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
                    <h3 className="mb-3 text-sm font-bold sm:mb-4 sm:text-base">5 Produk Terlaris (7 Hari)</h3>
                    {topProducts.length === 0 ? (
                        <p className="text-xs text-slate-500 sm:text-sm">Belum ada data penjualan.</p>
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

            {/* Peringatan Stok & Transaksi Terbaru */}
            <div className="mb-5 grid grid-cols-1 gap-4 sm:mb-6 sm:gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:rounded-2xl sm:p-5 dark:border-slate-800 dark:bg-slate-900">
                    <h3 className="mb-3 text-sm font-bold sm:text-base">Stok Menipis & Habis</h3>
                    {lowStockProducts.length === 0 && outOfStockProducts.length === 0 ? (
                        <p className="text-xs text-slate-500 sm:text-sm">Semua stok produk dalam kondisi aman.</p>
                    ) : (
                        <div className="divide-y divide-slate-200 text-xs sm:text-sm dark:divide-slate-800">
                            {outOfStockProducts.map((p) => (
                                <div key={`out-${p.id}`} className="flex items-center justify-between gap-2 py-2">
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold">{p.name}</p>
                                        <p className="font-mono text-[11px] text-slate-400">{p.sku}</p>
                                    </div>
                                    <span className="shrink-0 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                                        Habis (0)
                                    </span>
                                </div>
                            ))}
                            {lowStockProducts.map((p) => (
                                <div key={`low-${p.id}`} className="flex items-center justify-between gap-2 py-2">
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold">{p.name}</p>
                                        <p className="font-mono text-[11px] text-slate-400">{p.sku}</p>
                                    </div>
                                    <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                                        Sisa {formatNumber(p.stock)} {p.unit}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:rounded-2xl sm:p-5 dark:border-slate-800 dark:bg-slate-900">
                    <div className="mb-3 flex items-center justify-between">
                        <h3 className="text-sm font-bold sm:text-base">Transaksi Terbaru</h3>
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
                                        <p className="truncate text-[11px] text-slate-400">
                                            {trx.user?.name ?? '-'} • {formatDateTime(trx.created_at)}
                                        </p>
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
            </div>

            {/* Pergerakan Stok Terbaru */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs sm:rounded-2xl dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 sm:px-5 sm:py-4 dark:border-slate-800">
                    <h3 className="text-sm font-bold sm:text-base">Aktivitas Pergerakan Stok Terbaru</h3>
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
                                        Belum ada aktivitas pergerakan stok.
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
