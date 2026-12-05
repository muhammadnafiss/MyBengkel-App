import { Link } from '@inertiajs/react';
import { AlertTriangle, ArrowLeftRight, Box, Tags, Users } from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';
import { formatNumber } from '../../lib/format';

export default function OwnerIndex({
    totalEmployees,
    totalProducts,
    totalCategories,
    lowStockProducts,
    totalStockMovements,
}) {
    const cards = [
        {
            label: 'Total Karyawan',
            value: formatNumber(totalEmployees),
            href: '/employees',
            icon: Users,
            accent: 'text-blue-600 bg-blue-50 dark:bg-blue-950/60 dark:text-blue-400',
        },
        {
            label: 'Total Produk',
            value: formatNumber(totalProducts),
            href: '/products',
            icon: Box,
            accent: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400',
        },
        {
            label: 'Total Kategori',
            value: formatNumber(totalCategories),
            href: '/categories',
            icon: Tags,
            accent: 'text-violet-600 bg-violet-50 dark:bg-violet-950/60 dark:text-violet-400',
        },
        {
            label: 'Stok Menipis',
            value: formatNumber(lowStockProducts),
            href: '/products',
            icon: AlertTriangle,
            accent: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-400',
        },
        {
            label: 'Pergerakan Stok',
            value: formatNumber(totalStockMovements),
            href: '/stock-movements',
            icon: ArrowLeftRight,
            accent: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-950/60 dark:text-cyan-400',
            span: 'col-span-2 lg:col-span-1',
        },
    ];

    return (
        <AppLayout title="Manajemen Owner">
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
                {cards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <Link
                            key={card.label}
                            href={card.href}
                            className={`flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs transition hover:border-blue-400 sm:rounded-2xl sm:p-5 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-600 ${
                                card.span ?? ''
                            }`}
                        >
                            <div className="min-w-0">
                                <p className="truncate text-[11px] font-medium text-slate-500 sm:text-sm dark:text-slate-400">
                                    {card.label}
                                </p>
                                <p className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
                                    {card.value}
                                </p>
                            </div>
                            <div
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 sm:rounded-2xl ${card.accent}`}
                            >
                                <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                            </div>
                        </Link>
                    );
                })}
            </div>
        </AppLayout>
    );
}
