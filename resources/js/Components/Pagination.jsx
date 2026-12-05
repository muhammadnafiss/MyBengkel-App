import { Link } from '@inertiajs/react';

export default function Pagination({ paginator }) {
    if (!paginator || !paginator.links || paginator.last_page <= 1) {
        return null;
    }

    return (
        <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-4 text-sm sm:flex-row dark:border-slate-800">
            <p className="text-slate-500 dark:text-slate-400">
                Menampilkan <span className="font-medium text-slate-700 dark:text-slate-200">{paginator.from ?? 0}</span>–
                <span className="font-medium text-slate-700 dark:text-slate-200">{paginator.to ?? 0}</span> dari{' '}
                <span className="font-medium text-slate-700 dark:text-slate-200">{paginator.total ?? 0}</span> data
            </p>
            <nav className="flex flex-wrap items-center gap-1" aria-label="Pagination">
                {paginator.links.map((link, idx) => {
                    const label = link.label
                        .replace('&laquo; Previous', 'Sebelumnya')
                        .replace('Next &raquo;', 'Berikutnya')
                        .replace('&laquo;', '«')
                        .replace('&raquo;', '»');

                    if (!link.url) {
                        return (
                            <span
                                key={idx}
                                className="rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-600"
                            >
                                {label}
                            </span>
                        );
                    }

                    return (
                        <Link
                            key={idx}
                            href={link.url}
                            preserveScroll
                            preserveState
                            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                                link.active
                                    ? 'border-blue-600 bg-blue-600 text-white'
                                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                            }`}
                        >
                            {label}
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}
