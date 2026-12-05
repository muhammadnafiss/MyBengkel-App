import { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { Eye, Search } from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';
import Pagination from '../../Components/Pagination';
import StatusBadge from '../../Components/StatusBadge';
import { formatDateTime, formatRupiah } from '../../lib/format';

export default function TransactionsIndex({ transactions, filters }) {
    const [search, setSearch] = useState(filters?.search ?? '');
    const [date, setDate] = useState(filters?.date ?? '');

    const handleFilter = (e) => {
        e.preventDefault();
        const params = {};
        if (search.trim()) params.search = search.trim();
        if (date) params.date = date;
        router.get('/transactions', params, { preserveState: true, replace: true });
    };

    const handleReset = () => {
        setSearch('');
        setDate('');
        router.get('/transactions', {}, { preserveState: true, replace: true });
    };

    return (
        <AppLayout title="Riwayat Transaksi">
            <form
                onSubmit={handleFilter}
                className="mb-4 flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:mb-5 sm:flex-row sm:items-center sm:gap-3 sm:rounded-2xl sm:p-4 dark:border-slate-800 dark:bg-slate-900"
            >
                <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari invoice, kasir, atau status..."
                        className="w-full rounded-xl border border-slate-300 bg-white py-2 pr-3 pl-9 text-xs outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 sm:text-sm dark:border-slate-700 dark:bg-slate-950"
                    />
                </div>
                <div className="flex gap-2">
                    <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="flex-1 rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 sm:flex-none sm:px-3 sm:text-sm dark:border-slate-700 dark:bg-slate-950"
                    />
                    <button
                        type="submit"
                        className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 sm:text-sm"
                    >
                        Filter
                    </button>
                    {(filters?.search || filters?.date) && (
                        <button
                            type="button"
                            onClick={handleReset}
                            className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:text-sm dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            Reset
                        </button>
                    )}
                </div>
            </form>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs sm:rounded-2xl dark:border-slate-800 dark:bg-slate-900">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                            <tr>
                                <th className="px-4 py-3">Invoice</th>
                                <th className="px-4 py-3">Tanggal</th>
                                <th className="px-4 py-3">Kasir</th>
                                <th className="px-4 py-3 text-right">Total</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                            {transactions.data.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                                        Belum ada riwayat transaksi.
                                    </td>
                                </tr>
                            ) : (
                                transactions.data.map((trx) => (
                                    <tr key={trx.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                        <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-900 dark:text-white">
                                            {trx.invoice_number}
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                                            {formatDateTime(trx.created_at)}
                                        </td>
                                        <td className="px-4 py-3 text-slate-700 dark:text-slate-200">
                                            {trx.user?.name ?? '-'}
                                        </td>
                                        <td className="px-4 py-3 text-right font-semibold text-slate-900 dark:text-white">
                                            {formatRupiah(trx.total)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={trx.status} />
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <Link
                                                href={`/transactions/${trx.id}`}
                                                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                            >
                                                <Eye className="h-3.5 w-3.5" />
                                                Detail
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
        </AppLayout>
    );
}
