import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import { Check, Search, X } from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';
import Modal from '../../Components/Modal';
import Pagination from '../../Components/Pagination';
import StatusBadge from '../../Components/StatusBadge';
import { formatDateTime } from '../../lib/format';

export default function CancellationRequestsIndex({ cancellationRequests, filters }) {
    const [search, setSearch] = useState(filters?.search ?? '');
    const [activeAction, setActiveAction] = useState(null); // { type: 'approve' | 'reject', item }

    const form = useForm({ review_notes: '' });

    const handleSearch = (e) => {
        e.preventDefault();
        router.get('/cancellation-requests', search ? { search } : {}, { preserveState: true, replace: true });
    };

    const openModal = (type, item) => {
        form.reset();
        form.clearErrors();
        setActiveAction({ type, item });
    };

    const submitDecision = (e) => {
        e.preventDefault();
        if (!activeAction) return;
        const endpoint =
            activeAction.type === 'approve'
                ? `/cancellation-requests/${activeAction.item.id}/approve`
                : `/cancellation-requests/${activeAction.item.id}/reject`;

        form.post(endpoint, {
            onSuccess: () => {
                setActiveAction(null);
                form.reset();
            },
        });
    };

    return (
        <AppLayout title="Pengajuan Pembatalan Transaksi">
            <div className="mb-3.5 sm:mb-5">
                <form onSubmit={handleSearch} className="flex w-full max-w-md gap-2">
                    <div className="relative flex-1">
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari invoice, kasir, alasan, atau status..."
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
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs sm:rounded-2xl dark:border-slate-800 dark:bg-slate-900">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                            <tr>
                                <th className="px-4 py-3">Invoice</th>
                                <th className="px-4 py-3">Diajukan Oleh</th>
                                <th className="px-4 py-3">Alasan</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Peninjau & Catatan</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                            {cancellationRequests.data.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                                        Belum ada pengajuan pembatalan.
                                    </td>
                                </tr>
                            ) : (
                                cancellationRequests.data.map((req) => (
                                    <tr key={req.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                        <td className="px-4 py-3">
                                            {req.transaction ? (
                                                <Link
                                                    href={`/transactions/${req.transaction.id}`}
                                                    className="font-mono text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                                                >
                                                    {req.transaction.invoice_number}
                                                </Link>
                                            ) : (
                                                '-'
                                            )}
                                            <div className="text-[11px] text-slate-400">
                                                {formatDateTime(req.created_at)}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-slate-700 dark:text-slate-200">
                                            {req.requester?.name ?? '-'}
                                        </td>
                                        <td className="max-w-xs px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                                            {req.reason}
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={req.status} />
                                        </td>
                                        <td className="max-w-xs px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                                            {req.reviewer ? (
                                                <>
                                                    <div className="font-medium text-slate-700 dark:text-slate-200">
                                                        {req.reviewer.name}
                                                    </div>
                                                    <div>{req.review_notes || '-'}</div>
                                                </>
                                            ) : (
                                                '-'
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {req.status === 'pending' ? (
                                                <div className="flex justify-end gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => openModal('approve', req)}
                                                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                                                    >
                                                        <Check className="h-3.5 w-3.5" />
                                                        Setujui
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => openModal('reject', req)}
                                                        className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                                                    >
                                                        <X className="h-3.5 w-3.5" />
                                                        Tolak
                                                    </button>
                                                </div>
                                            ) : (
                                                <span className="text-xs text-slate-400">Selesai</span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="px-4 pb-4">
                    <Pagination paginator={cancellationRequests} />
                </div>
            </div>

            <Modal
                open={Boolean(activeAction)}
                onClose={() => setActiveAction(null)}
                title={
                    activeAction?.type === 'approve'
                        ? 'Setujui Pengajuan Pembatalan'
                        : 'Tolak Pengajuan Pembatalan'
                }
            >
                {activeAction && (
                    <form onSubmit={submitDecision} className="space-y-4">
                        <div className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-950">
                            <p>
                                <strong>Invoice:</strong> {activeAction.item.transaction?.invoice_number}
                            </p>
                            <p className="mt-1">
                                <strong>Alasan Kasir:</strong> {activeAction.item.reason}
                            </p>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium">
                                Catatan Owner{' '}
                                {activeAction.type === 'reject' ? (
                                    <span className="text-rose-500">*</span>
                                ) : (
                                    <span className="text-xs font-normal text-slate-400">(opsional)</span>
                                )}
                            </label>
                            <textarea
                                rows={3}
                                required={activeAction.type === 'reject'}
                                minLength={activeAction.type === 'reject' ? 5 : undefined}
                                value={form.data.review_notes}
                                onChange={(e) => form.setData('review_notes', e.target.value)}
                                placeholder={
                                    activeAction.type === 'approve'
                                        ? 'Catatan opsional persetujuan...'
                                        : 'Wajib diisi minimal 5 karakter...'
                                }
                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
                            />
                            {form.errors.review_notes && (
                                <p className="mt-1 text-xs text-rose-600">{form.errors.review_notes}</p>
                            )}
                            {form.errors.request && (
                                <p className="mt-1 text-xs text-rose-600">{form.errors.request}</p>
                            )}
                        </div>

                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setActiveAction(null)}
                                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium dark:border-slate-700"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={form.processing}
                                className={`rounded-xl px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 ${
                                    activeAction.type === 'approve'
                                        ? 'bg-emerald-600 hover:bg-emerald-700'
                                        : 'bg-rose-600 hover:bg-rose-700'
                                }`}
                            >
                                {form.processing
                                    ? 'Memproses...'
                                    : activeAction.type === 'approve'
                                      ? 'Ya, Setujui & Kembalikan Stok'
                                      : 'Ya, Tolak Pengajuan'}
                            </button>
                        </div>
                    </form>
                )}
            </Modal>
        </AppLayout>
    );
}
