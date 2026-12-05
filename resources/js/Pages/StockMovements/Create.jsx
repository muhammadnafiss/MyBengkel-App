import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';
import { formatNumber } from '../../lib/format';

export default function StockMovementCreate({ products = [] }) {
    const { data, setData, post, processing, errors } = useForm({
        product_id: products[0]?.id ?? '',
        movement_type: 'incoming',
        quantity: '',
        notes: '',
    });

    const selectedProduct = products.find((p) => String(p.id) === String(data.product_id));
    const requiresNotes = data.movement_type === 'outgoing' || data.movement_type === 'adjustment';

    const submit = (e) => {
        e.preventDefault();
        post('/stock-movements');
    };

    return (
        <AppLayout title="Catat Pergerakan Stok">
            <div className="mx-auto max-w-2xl">
                <Link
                    href="/stock-movements"
                    className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Kembali ke Riwayat Pergerakan Stok
                </Link>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                    <form onSubmit={submit} className="space-y-4">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium">Produk</label>
                            <select
                                value={data.product_id}
                                onChange={(e) => setData('product_id', e.target.value)}
                                required
                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
                            >
                                <option value="">-- Pilih Produk --</option>
                                {products.map((product) => (
                                    <option key={product.id} value={product.id}>
                                        [{product.sku}] {product.name} (Stok: {formatNumber(product.stock)} {product.unit})
                                    </option>
                                ))}
                            </select>
                            {errors.product_id && <p className="mt-1 text-xs text-rose-600">{errors.product_id}</p>}
                            {selectedProduct && (
                                <p className="mt-1.5 text-xs text-slate-500">
                                    Stok saat ini: <strong>{formatNumber(selectedProduct.stock)} {selectedProduct.unit}</strong>
                                </p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium">Jenis Pergerakan</label>
                                <select
                                    value={data.movement_type}
                                    onChange={(e) => setData('movement_type', e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
                                >
                                    <option value="incoming">Stok Masuk</option>
                                    <option value="outgoing">Stok Keluar</option>
                                    <option value="adjustment">Penyesuaian Stok (+/-)</option>
                                </select>
                                {errors.movement_type && (
                                    <p className="mt-1 text-xs text-rose-600">{errors.movement_type}</p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium">Jumlah</label>
                                <input
                                    type="number"
                                    value={data.quantity}
                                    onChange={(e) => setData('quantity', e.target.value)}
                                    min={data.movement_type === 'adjustment' ? undefined : 1}
                                    required
                                    placeholder={
                                        data.movement_type === 'adjustment'
                                            ? 'Contoh: 5 atau -3'
                                            : 'Masukkan jumlah (> 0)'
                                    }
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
                                />
                                {errors.quantity && <p className="mt-1 text-xs text-rose-600">{errors.quantity}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium">
                                Catatan / Alasan {requiresNotes && <span className="text-rose-500">*</span>}
                            </label>
                            <textarea
                                rows={3}
                                value={data.notes}
                                onChange={(e) => setData('notes', e.target.value)}
                                required={requiresNotes}
                                placeholder={
                                    requiresNotes
                                        ? 'Wajib diisi untuk stok keluar atau penyesuaian stok.'
                                        : 'Opsional, misal: Restok dari supplier.'
                                }
                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
                            />
                            {errors.notes && <p className="mt-1 text-xs text-rose-600">{errors.notes}</p>}
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <Link
                                href="/stock-movements"
                                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                            >
                                {processing ? 'Menyimpan...' : 'Simpan Pergerakan'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
