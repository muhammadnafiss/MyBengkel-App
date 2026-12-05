const VARIANTS = {
    completed: { label: 'Selesai', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300' },
    cancelled: { label: 'Dibatalkan', cls: 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300' },
    pending: { label: 'Menunggu', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300' },
    approved: { label: 'Disetujui', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300' },
    rejected: { label: 'Ditolak', cls: 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300' },
    incoming: { label: 'Stok Masuk', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300' },
    outgoing: { label: 'Stok Keluar', cls: 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300' },
    sale: { label: 'Penjualan', cls: 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300' },
    adjustment: { label: 'Penyesuaian', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300' },
    active: { label: 'Aktif', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300' },
    inactive: { label: 'Nonaktif', cls: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300' },
};

export default function StatusBadge({ status, label }) {
    const config = VARIANTS[status] ?? {
        label: label ?? status ?? '-',
        cls: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    };

    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${config.cls}`}>
            {label ?? config.label}
        </span>
    );
}
