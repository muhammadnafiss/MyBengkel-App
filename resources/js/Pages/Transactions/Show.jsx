import { useState } from 'react';
import { Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Printer, XCircle } from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';
import Modal from '../../Components/Modal';
import StatusBadge from '../../Components/StatusBadge';
import { formatDateTime, formatNumber, formatRupiah } from '../../lib/format';

export default function TransactionShow({
    transaction,
    pendingCancellationRequest,
    latestCancellationRequest,
}) {
    const { props } = usePage();
    const role = props.auth?.user?.role;

    const [cancelModalOpen, setCancelModalOpen] = useState(false);
    const [requestModalOpen, setRequestModalOpen] = useState(false);

    const cancelForm = useForm({ cancellation_reason: '' });
    const requestForm = useForm({ reason: '' });

    const submitCancel = (e) => {
        e.preventDefault();
        cancelForm.post(`/transactions/${transaction.id}/cancel`, {
            onSuccess: () => {
                setCancelModalOpen(false);
                cancelForm.reset();
            },
        });
    };

    const submitRequest = (e) => {
        e.preventDefault();
        requestForm.post(`/transactions/${transaction.id}/request-cancellation`, {
            onSuccess: () => {
                setRequestModalOpen(false);
                requestForm.reset();
            },
        });
    };

    const canDirectCancel = transaction.status === 'completed' && role === 'owner';
    const canRequestCancel =
        transaction.status === 'completed' && role === 'kasir' && !pendingCancellationRequest;

    return (
        <AppLayout title="Detail Transaksi">
            <div className="mx-auto max-w-3xl space-y-4">
                <div className="no-print flex flex-wrap items-center justify-between gap-2">
                    <Link
                        href="/transactions"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Kembali
                    </Link>

                    <div className="flex flex-wrap gap-2">
                        {canDirectCancel && (
                            <button
                                type="button"
                                onClick={() => setCancelModalOpen(true)}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
                            >
                                <XCircle className="h-4 w-4" />
                                Batalkan Transaksi
                            </button>
                        )}

                        {canRequestCancel && (
                            <button
                                type="button"
                                onClick={() => setRequestModalOpen(true)}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-600"
                            >
                                <XCircle className="h-4 w-4" />
                                Ajukan Pembatalan
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                        >
                            <Printer className="h-4 w-4" />
                            Cetak Struk
                        </button>
                    </div>
                </div>

                {/* Status Banners */}
                {pendingCancellationRequest && (
                    <div className="no-print rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
                        <p className="font-bold">Pengajuan Pembatalan Menunggu Persetujuan</p>
                        <p className="mt-1">
                            <strong>Diajukan oleh:</strong> {pendingCancellationRequest.requester?.name ?? '-'}
                        </p>
                        <p>
                            <strong>Alasan:</strong> {pendingCancellationRequest.reason}
                        </p>
                    </div>
                )}

                {!pendingCancellationRequest && latestCancellationRequest?.status === 'rejected' && (
                    <div className="no-print rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200">
                        <p className="font-bold">Pengajuan Pembatalan Ditolak</p>
                        <p className="mt-1">
                            <strong>Alasan pengajuan:</strong> {latestCancellationRequest.reason}
                        </p>
                        <p>
                            <strong>Diputuskan oleh:</strong> {latestCancellationRequest.reviewer?.name ?? '-'}
                        </p>
                        <p>
                            <strong>Catatan Owner:</strong> {latestCancellationRequest.review_notes ?? '-'}
                        </p>
                    </div>
                )}

                {transaction.status === 'cancelled' && (
                    <div className="no-print rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200">
                        <p className="font-bold">Transaksi Dibatalkan</p>
                        <p className="mt-1">
                            <strong>Waktu Pembatalan:</strong> {formatDateTime(transaction.cancelled_at)}
                        </p>
                        <p>
                            <strong>Dibatalkan Oleh:</strong> {transaction.cancelled_by?.name ?? '-'}
                        </p>
                        <p>
                            <strong>Alasan:</strong> {transaction.cancellation_reason ?? '-'}
                        </p>
                    </div>
                )}

                {/* Printable Receipt Card */}
                <div
                    id="receipt"
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                >
                    <div className="border-b border-slate-200 pb-4 text-center dark:border-slate-800">
                        <h2 className="text-xl font-bold tracking-tight">MY BENGKEL APP</h2>
                        <p className="text-xs text-slate-500">Struk Transaksi Penjualan</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-b border-slate-200 py-4 text-sm dark:border-slate-800">
                        <div>
                            <p className="text-xs text-slate-500">Nomor Invoice</p>
                            <p className="font-mono font-semibold">{transaction.invoice_number}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-slate-500">Tanggal Transaksi</p>
                            <p className="font-semibold">{formatDateTime(transaction.created_at)}</p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500">Kasir</p>
                            <p>{transaction.user?.name ?? '-'}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-slate-500">Status</p>
                            <div className="mt-0.5">
                                <StatusBadge status={transaction.status} />
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto py-4">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
                                <tr>
                                    <th className="py-2">Produk</th>
                                    <th className="py-2 text-center">Qty</th>
                                    <th className="py-2 text-right">Harga</th>
                                    <th className="py-2 text-right">Subtotal</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {(transaction.details ?? []).map((detail) => (
                                    <tr key={detail.id}>
                                        <td className="py-2.5">
                                            <div className="font-semibold">{detail.product_name}</div>
                                            <div className="font-mono text-xs text-slate-400">{detail.sku}</div>
                                        </td>
                                        <td className="py-2.5 text-center">{formatNumber(detail.quantity)}</td>
                                        <td className="py-2.5 text-right">{formatRupiah(detail.unit_price)}</td>
                                        <td className="py-2.5 text-right font-semibold">
                                            {formatRupiah(detail.subtotal)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
                        <div className="ml-auto max-w-xs space-y-1.5 text-sm">
                            <div className="flex justify-between font-bold">
                                <span>Total</span>
                                <span>{formatRupiah(transaction.total)}</span>
                            </div>
                            <div className="flex justify-between text-slate-600 dark:text-slate-300">
                                <span>Uang Dibayar</span>
                                <span>{formatRupiah(transaction.paid_amount)}</span>
                            </div>
                            <div className="flex justify-between text-slate-600 dark:text-slate-300">
                                <span>Kembalian</span>
                                <span>{formatRupiah(transaction.change_amount)}</span>
                            </div>
                            <div className="flex justify-between text-slate-600 dark:text-slate-300">
                                <span>Metode Pembayaran</span>
                                <span>
                                    {{ cash: 'Tunai', qris: 'QRIS', transfer: 'Transfer Bank' }[
                                        transaction.payment_method
                                    ] ?? transaction.payment_method}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 border-t border-slate-200 pt-4 text-center text-xs text-slate-500 dark:border-slate-800">
                        {transaction.status === 'cancelled' ? (
                            <p className="font-bold text-rose-600">TRANSAKSI DIBATALKAN</p>
                        ) : (
                            <p className="font-semibold text-slate-700 dark:text-slate-200">
                                Terima kasih atas kunjungan Anda.
                            </p>
                        )}
                        <p className="mt-0.5">Simpan struk ini sebagai bukti transaksi.</p>
                    </div>
                </div>
            </div>

            {/* Modal Pembatalan Langsung (Owner) */}
            <Modal open={cancelModalOpen} onClose={() => setCancelModalOpen(false)} title="Batalkan Transaksi">
                <form onSubmit={submitCancel} className="space-y-4">
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
                        Pembatalan akan mengembalikan stok produk secara otomatis. Transaksi tidak dihapus dari riwayat.
                    </div>
                    <div>
                        <label className="mb-1.5 block text-sm font-medium">Alasan Pembatalan</label>
                        <textarea
                            rows={4}
                            required
                            minLength={5}
                            maxLength={1000}
                            value={cancelForm.data.cancellation_reason}
                            onChange={(e) => cancelForm.setData('cancellation_reason', e.target.value)}
                            placeholder="Contoh: Kesalahan input jumlah pembelian."
                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
                        />
                        {cancelForm.errors.cancellation_reason && (
                            <p className="mt-1 text-xs text-rose-600">{cancelForm.errors.cancellation_reason}</p>
                        )}
                        {cancelForm.errors.transaction && (
                            <p className="mt-1 text-xs text-rose-600">{cancelForm.errors.transaction}</p>
                        )}
                    </div>
                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setCancelModalOpen(false)}
                            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium dark:border-slate-700"
                        >
                            Kembali
                        </button>
                        <button
                            type="submit"
                            disabled={cancelForm.processing}
                            className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                        >
                            {cancelForm.processing ? 'Memproses...' : 'Ya, Batalkan Transaksi'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Modal Pengajuan Pembatalan (Kasir) */}
            <Modal open={requestModalOpen} onClose={() => setRequestModalOpen(false)} title="Ajukan Pembatalan Transaksi">
                <form onSubmit={submitRequest} className="space-y-4">
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
                        Pengajuan ini harus disetujui Owner. Stok belum dikembalikan sebelum Owner menyetujui.
                    </div>
                    <div>
                        <label className="mb-1.5 block text-sm font-medium">Alasan Pembatalan</label>
                        <textarea
                            rows={4}
                            required
                            minLength={5}
                            maxLength={1000}
                            value={requestForm.data.reason}
                            onChange={(e) => requestForm.setData('reason', e.target.value)}
                            placeholder="Contoh: Customer salah membeli produk."
                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
                        />
                        {requestForm.errors.reason && (
                            <p className="mt-1 text-xs text-rose-600">{requestForm.errors.reason}</p>
                        )}
                        {requestForm.errors.transaction && (
                            <p className="mt-1 text-xs text-rose-600">{requestForm.errors.transaction}</p>
                        )}
                    </div>
                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setRequestModalOpen(false)}
                            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium dark:border-slate-700"
                        >
                            Kembali
                        </button>
                        <button
                            type="submit"
                            disabled={requestForm.processing}
                            className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-600 disabled:opacity-60"
                        >
                            {requestForm.processing ? 'Mengirim...' : 'Kirim Pengajuan'}
                        </button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
