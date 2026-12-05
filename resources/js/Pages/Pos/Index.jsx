import { useMemo, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { CheckCircle2, Minus, Plus, Receipt, Search, ShoppingCart, Trash2 } from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';
import Modal from '../../Components/Modal';
import { formatNumber, formatRupiah } from '../../lib/format';

export default function PosIndex({ products = [] }) {
    const { props } = usePage();
    const cashierName = props.auth?.user?.name ?? '-';

    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [cart, setCart] = useState({});
    const [cartNotice, setCartNotice] = useState(null);

    const [paymentOpen, setPaymentOpen] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [paidInput, setPaidInput] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [checkoutError, setCheckoutError] = useState(null);
    const [receiptData, setReceiptData] = useState(null);

    const categories = useMemo(() => {
        const map = new Map();
        products.forEach((p) => {
            if (p.category?.id && p.category?.name) {
                map.set(String(p.category.id), p.category.name);
            }
        });
        return Array.from(map, ([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
    }, [products]);

    const filteredProducts = useMemo(() => {
        const kw = search.trim().toLowerCase();
        return products.filter((p) => {
            const matchCategory =
                selectedCategory === 'all' || String(p.category?.id ?? '') === selectedCategory;
            if (!matchCategory) return false;
            if (!kw) return true;
            return (
                p.name.toLowerCase().includes(kw) ||
                p.sku.toLowerCase().includes(kw) ||
                (p.category?.name ?? '').toLowerCase().includes(kw)
            );
        });
    }, [products, search, selectedCategory]);

    const cartItems = useMemo(() => Object.values(cart), [cart]);

    const { totalItems, grandTotal } = useMemo(() => {
        return cartItems.reduce(
            (acc, item) => ({
                totalItems: acc.totalItems + item.quantity,
                grandTotal: acc.grandTotal + item.price * item.quantity,
            }),
            { totalItems: 0, grandTotal: 0 }
        );
    }, [cartItems]);

    const addToCart = (product) => {
        setCartNotice(null);
        setCart((prev) => {
            const existing = prev[product.id];
            if (existing) {
                if (existing.quantity >= product.stock) {
                    setCartNotice(`Jumlah "${product.name}" sudah mencapai stok tersedia (${product.stock}).`);
                    return prev;
                }
                return {
                    ...prev,
                    [product.id]: { ...existing, quantity: existing.quantity + 1 },
                };
            }
            return {
                ...prev,
                [product.id]: {
                    id: product.id,
                    name: product.name,
                    sku: product.sku,
                    unit: product.unit,
                    price: Math.round(Number(product.selling_price)),
                    stock: Number(product.stock),
                    quantity: 1,
                },
            };
        });
    };

    const updateQty = (id, nextQty) => {
        setCartNotice(null);
        setCart((prev) => {
            const item = prev[id];
            if (!item) return prev;
            if (nextQty <= 0) {
                const clone = { ...prev };
                delete clone[id];
                return clone;
            }
            if (nextQty > item.stock) {
                setCartNotice(`Stok "${item.name}" maksimal ${item.stock} ${item.unit}.`);
                return { ...prev, [id]: { ...item, quantity: item.stock } };
            }
            return { ...prev, [id]: { ...item, quantity: nextQty } };
        });
    };

    const removeItem = (id) => {
        setCart((prev) => {
            const clone = { ...prev };
            delete clone[id];
            return clone;
        });
    };

    const clearCart = () => {
        if (cartItems.length === 0) return;
        if (!window.confirm('Yakin ingin mengosongkan seluruh keranjang?')) return;
        setCart({});
        setCartNotice(null);
    };

    const openPaymentModal = () => {
        setPaymentMethod('cash');
        setPaidInput('');
        setCheckoutError(null);
        setPaymentOpen(true);
    };

    const handleSelectPaymentMethod = (method) => {
        setPaymentMethod(method);
        if (method === 'cash') {
            setPaidInput('');
        } else {
            setPaidInput(String(grandTotal));
        }
    };

    const paidNumber = paymentMethod === 'cash' ? Number(paidInput) : grandTotal;
    const isPaymentValid =
        paymentMethod !== 'cash'
            ? grandTotal > 0
            : Number.isSafeInteger(paidNumber) && paidNumber >= grandTotal && paidNumber > 0;
    const changeAmount = isPaymentValid ? paidNumber - grandTotal : 0;

    const paymentMethodLabels = {
        cash: 'Tunai',
        qris: 'QRIS',
        transfer: 'Transfer Bank',
    };

    const handleConfirmPayment = async () => {
        if (cartItems.length === 0 || !isPaymentValid || submitting) return;

        setSubmitting(true);
        setCheckoutError(null);

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ?? '';
            const response = await fetch('/pos/checkout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
                body: JSON.stringify({
                    items: cartItems.map((item) => ({
                        product_id: Number(item.id),
                        quantity: Number(item.quantity),
                    })),
                    payment_method: paymentMethod,
                    paid_amount: paidNumber,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                const errs = Object.values(data.errors || {}).flat();
                throw new Error(errs.join('\n') || data.message || 'Transaksi gagal diproses.');
            }

            setPaymentOpen(false);
            setCart({});
            setReceiptData(data);
            router.reload({ only: ['products'] });
        } catch (err) {
            setCheckoutError(err.message || 'Terjadi kesalahan saat memproses transaksi.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AppLayout title="POS / Kasir">
            <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
                {/* Daftar Produk */}
                <div className="lg:col-span-8">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs sm:rounded-2xl sm:p-5 dark:border-slate-800 dark:bg-slate-900">
                        <div className="relative mb-3">
                            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama produk, SKU, atau kategori..."
                                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-4 pl-10 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
                            />
                        </div>

                        {categories.length > 0 && (
                            <div className="mb-3.5 flex gap-1.5 overflow-x-auto pb-1">
                                <button
                                    type="button"
                                    onClick={() => setSelectedCategory('all')}
                                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                                        selectedCategory === 'all'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                                    }`}
                                >
                                    Semua
                                </button>
                                {categories.map((cat) => (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() => setSelectedCategory(cat.id)}
                                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                                            selectedCategory === cat.id
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                                        }`}
                                    >
                                        {cat.name}
                                    </button>
                                ))}
                            </div>
                        )}

                        {filteredProducts.length === 0 ? (
                            <div className="py-16 text-center text-sm text-slate-500">
                                {products.length === 0
                                    ? 'Belum ada produk yang tersedia untuk dijual.'
                                    : 'Produk tidak ditemukan.'}
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-3">
                                {filteredProducts.map((product) => {
                                    const inCartQty = cart[product.id]?.quantity ?? 0;
                                    const reachedMax = inCartQty >= product.stock;
                                    return (
                                        <div
                                            key={product.id}
                                            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-3 transition hover:border-blue-400 sm:p-4 dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-blue-600"
                                        >
                                            <div>
                                                <div className="flex items-start justify-between gap-1.5">
                                                    <h3 className="line-clamp-2 text-xs font-bold text-slate-900 sm:text-sm dark:text-white">
                                                        {product.name}
                                                    </h3>
                                                    {inCartQty > 0 && (
                                                        <span className="shrink-0 rounded-full bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white sm:px-2 sm:text-[11px]">
                                                            {inCartQty}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="mt-0.5 truncate font-mono text-[11px] text-slate-500 sm:text-xs">
                                                    {product.sku}
                                                </p>
                                                {product.category?.name && (
                                                    <span className="mt-1 inline-block max-w-full truncate rounded-md bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-700 sm:px-2 sm:text-[11px] dark:bg-slate-800 dark:text-slate-300">
                                                        {product.category.name}
                                                    </span>
                                                )}
                                                <p className="mt-2 text-sm font-bold text-blue-600 sm:mt-3 sm:text-base dark:text-blue-400">
                                                    {formatRupiah(product.selling_price)}
                                                </p>
                                                <p className="text-[11px] text-slate-500 sm:text-xs">
                                                    Stok: {formatNumber(product.stock)} {product.unit}
                                                </p>
                                            </div>

                                            <button
                                                type="button"
                                                disabled={reachedMax}
                                                onClick={() => addToCart(product)}
                                                className="mt-2.5 inline-flex w-full items-center justify-center gap-1 rounded-xl bg-blue-600 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 sm:mt-3 sm:gap-1.5 sm:px-3 sm:py-2 sm:text-xs dark:disabled:bg-slate-800"
                                            >
                                                <Plus className="h-3.5 w-3.5" />
                                                {reachedMax ? 'Maksimal' : 'Tambah'}
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* Keranjang Belanja */}
                <div className="space-y-4 lg:col-span-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-base font-bold text-slate-900 dark:text-white">Keranjang Belanja</h2>
                            {cartItems.length > 0 && (
                                <button
                                    type="button"
                                    onClick={clearCart}
                                    className="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400 dark:hover:bg-rose-950/60"
                                >
                                    Kosongkan
                                </button>
                            )}
                        </div>

                        {cartNotice && (
                            <div className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
                                {cartNotice}
                            </div>
                        )}

                        {cartItems.length === 0 ? (
                            <div className="flex flex-col items-center py-10 text-center text-slate-400">
                                <ShoppingCart className="mb-2 h-10 w-10 opacity-50" />
                                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                                    Keranjang masih kosong
                                </p>
                                <p className="text-xs">Pilih produk untuk memulai transaksi.</p>
                            </div>
                        ) : (
                            <div className="max-h-[420px] divide-y divide-slate-200 overflow-y-auto pr-1 dark:divide-slate-800">
                                {cartItems.map((item) => (
                                    <div key={item.id} className="py-3">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                                                    {item.name}
                                                </p>
                                                <p className="font-mono text-xs text-slate-400">{item.sku}</p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => removeItem(item.id)}
                                                className="rounded-lg p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/60"
                                                aria-label="Hapus item"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>

                                        <div className="mt-2 flex items-center justify-between gap-2">
                                            <div className="inline-flex items-center rounded-lg border border-slate-300 dark:border-slate-700">
                                                <button
                                                    type="button"
                                                    onClick={() => updateQty(item.id, item.quantity - 1)}
                                                    className="px-2 py-1 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                                                >
                                                    <Minus className="h-3.5 w-3.5" />
                                                </button>
                                                <input
                                                    type="number"
                                                    min={1}
                                                    max={item.stock}
                                                    value={item.quantity}
                                                    onChange={(e) => {
                                                        const parsed = parseInt(e.target.value, 10);
                                                        updateQty(item.id, Number.isInteger(parsed) ? parsed : 1);
                                                    }}
                                                    className="w-12 bg-transparent text-center text-xs font-semibold outline-none"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => updateQty(item.id, item.quantity + 1)}
                                                    className="px-2 py-1 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                                                >
                                                    <Plus className="h-3.5 w-3.5" />
                                                </button>
                                            </div>

                                            <span className="text-sm font-bold text-slate-900 dark:text-white">
                                                {formatRupiah(item.price * item.quantity)}
                                            </span>
                                        </div>

                                        <p className="mt-1 text-xs text-slate-500">
                                            {formatRupiah(item.price)} / {item.unit}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm dark:border-slate-800">
                            <div className="flex justify-between text-slate-600 dark:text-slate-300">
                                <span>Total item</span>
                                <span className="font-semibold">{formatNumber(totalItems)}</span>
                            </div>
                            <div className="flex justify-between text-base font-bold">
                                <span>Total Pembayaran</span>
                                <span className="text-blue-600 dark:text-blue-400">{formatRupiah(grandTotal)}</span>
                            </div>
                        </div>

                        <button
                            type="button"
                            disabled={cartItems.length === 0}
                            onClick={openPaymentModal}
                            className="mt-4 w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Lanjut ke Pembayaran
                        </button>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                        <p className="text-xs text-slate-500">Kasir yang bertugas</p>
                        <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">{cashierName}</p>
                    </div>
                </div>
            </div>

            {/* Modal Pembayaran */}
            <Modal open={paymentOpen} onClose={() => !submitting && setPaymentOpen(false)} title="Pembayaran Transaksi">
                <div className="space-y-4">
                    <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950">
                        <p className="text-xs text-slate-500">Total Belanja</p>
                        <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                            {formatRupiah(grandTotal)}
                        </p>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium">Metode Pembayaran</label>
                        <div className="grid grid-cols-3 gap-2">
                            {[
                                { value: 'cash', label: 'Tunai' },
                                { value: 'qris', label: 'QRIS' },
                                { value: 'transfer', label: 'Transfer' },
                            ].map((opt) => (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => handleSelectPaymentMethod(opt.value)}
                                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                                        paymentMethod === opt.value
                                            ? 'border-blue-600 bg-blue-600 text-white'
                                            : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
                                    }`}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {paymentMethod === 'cash' ? (
                        <div>
                            <label className="mb-1.5 block text-sm font-medium">Uang Diterima (Rp)</label>
                            <input
                                type="number"
                                min="0"
                                step="1"
                                value={paidInput}
                                onChange={(e) => setPaidInput(e.target.value)}
                                placeholder="Masukkan nominal uang pelanggan"
                                autoFocus
                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
                            />
                            <div className="mt-2 flex flex-wrap gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => setPaidInput(String(grandTotal))}
                                    className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                                >
                                    Uang Pas
                                </button>
                                {[50000, 100000, 200000].map((nominal) => (
                                    <button
                                        key={nominal}
                                        type="button"
                                        onClick={() => setPaidInput(String(nominal))}
                                        className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                                    >
                                        {formatRupiah(nominal)}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs text-blue-800 dark:border-blue-900 dark:bg-blue-950/60 dark:text-blue-200">
                            Pembayaran <strong>{paymentMethodLabels[paymentMethod]}</strong> otomatis dicatat lunas
                            sesuai total belanja ({formatRupiah(grandTotal)}).
                        </div>
                    )}

                    <div className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 dark:border-slate-800">
                        <span className="text-sm text-slate-600 dark:text-slate-300">Kembalian</span>
                        <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                            {formatRupiah(changeAmount)}
                        </span>
                    </div>

                    {paidInput !== '' && !isPaymentValid && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
                            Uang pembayaran belum mencukupi atau tidak valid.
                        </div>
                    )}

                    {checkoutError && (
                        <div className="whitespace-pre-line rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
                            {checkoutError}
                        </div>
                    )}

                    <div className="flex justify-end gap-2 pt-2">
                        <button
                            type="button"
                            disabled={submitting}
                            onClick={() => setPaymentOpen(false)}
                            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            Batal
                        </button>
                        <button
                            type="button"
                            disabled={!isPaymentValid || submitting}
                            onClick={handleConfirmPayment}
                            className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {submitting ? 'Memproses...' : 'Konfirmasi Pembayaran'}
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Modal Transaksi Berhasil */}
            <Modal open={Boolean(receiptData)} onClose={() => setReceiptData(null)} title="Transaksi Berhasil">
                {receiptData && (
                    <div className="space-y-4 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                            <CheckCircle2 className="h-8 w-8" />
                        </div>
                        <div>
                            <p className="text-xs text-slate-500">Nomor Invoice</p>
                            <p className="font-mono text-base font-bold text-slate-900 dark:text-white">
                                {receiptData.invoice_number}
                            </p>
                        </div>
                        <div className="space-y-1.5 rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-950">
                            <div className="flex justify-between">
                                <span className="text-slate-500">Metode</span>
                                <span className="font-semibold">
                                    {paymentMethodLabels[receiptData.payment_method] ?? receiptData.payment_method ?? 'Tunai'}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Total</span>
                                <span className="font-semibold">{formatRupiah(receiptData.total)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Dibayar</span>
                                <span className="font-semibold">{formatRupiah(receiptData.paid_amount)}</span>
                            </div>
                            <div className="flex justify-between border-t border-slate-200 pt-1.5 font-bold text-emerald-600 dark:border-slate-800 dark:text-emerald-400">
                                <span>Kembalian</span>
                                <span>{formatRupiah(receiptData.change_amount)}</span>
                            </div>
                        </div>
                        <div className="flex justify-center gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setReceiptData(null)}
                                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                            >
                                Transaksi Baru
                            </button>
                            {receiptData.transaction_id && (
                                <Link
                                    href={`/transactions/${receiptData.transaction_id}`}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                                >
                                    <Receipt className="h-4 w-4" />
                                    Lihat & Cetak Struk
                                </Link>
                            )}
                        </div>
                    </div>
                )}
            </Modal>
        </AppLayout>
    );
}
