import { useEffect, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeftRight,
    BarChart3,
    Box,
    ChevronLeft,
    ChevronRight,
    LayoutDashboard,
    LogOut,
    Menu,
    Moon,
    Receipt,
    ShoppingCart,
    Sun,
    Tags,
    UserCog,
    Users,
    Wrench,
    X,
    XCircle,
} from 'lucide-react';

function getNavSections(role) {
    if (role === 'owner') {
        return [
            {
                title: 'ADMIN',
                items: [
                    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, match: '/dashboard' },
                    { label: 'Manajemen Owner', href: '/owner', icon: UserCog, match: '/owner' },
                    { label: 'Karyawan', href: '/employees', icon: Users, match: '/employees' },
                    { label: 'Laporan', href: '/reports', icon: BarChart3, match: '/reports' },
                ],
            },
            {
                title: 'KASIR',
                items: [
                    { label: 'POS / Kasir', href: '/pos', icon: ShoppingCart, match: '/pos' },
                    { label: 'Riwayat Transaksi', href: '/transactions', icon: Receipt, match: '/transactions' },
                    { label: 'Pengajuan Pembatalan', href: '/cancellation-requests', icon: XCircle, match: '/cancellation-requests' },
                    { label: 'Pergerakan Stok', href: '/stock-movements', icon: ArrowLeftRight, match: '/stock-movements' },
                ],
            },
            {
                title: 'GUDANG',
                items: [
                    { label: 'Data Produk', href: '/products', icon: Box, match: '/products' },
                    { label: 'Kategori', href: '/categories', icon: Tags, match: '/categories' },
                ],
            },
        ];
    }

    if (role === 'kasir') {
        return [
            {
                title: 'KASIR',
                items: [
                    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, match: '/dashboard' },
                    { label: 'POS / Kasir', href: '/pos', icon: ShoppingCart, match: '/pos' },
                    { label: 'Riwayat Transaksi', href: '/transactions', icon: Receipt, match: '/transactions' },
                ],
            },
        ];
    }

    return [
        {
            title: 'GUDANG',
            items: [
                { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, match: '/dashboard' },
                { label: 'Pergerakan Stok', href: '/stock-movements', icon: ArrowLeftRight, match: '/stock-movements' },
            ],
        },
    ];
}

export default function AppLayout({ title = 'Dashboard', children }) {
    const { props, url } = usePage();
    const user = props.auth?.user;
    const flash = props.flash ?? {};

    const [collapsed, setCollapsed] = useState(() => {
        try {
            return localStorage.getItem('bengkelSidebarCollapsed') === 'true';
        } catch {
            return false;
        }
    });
    const [mobileOpen, setMobileOpen] = useState(false);
    const [dark, setDark] = useState(() => {
        try {
            return document.documentElement.classList.contains('dark');
        } catch {
            return false;
        }
    });
    const [dismissedFlash, setDismissedFlash] = useState(null);

    useEffect(() => {
        setDismissedFlash(null);
        setMobileOpen(false);
    }, [url, flash.success, flash.error]);

    useEffect(() => {
        if (!mobileOpen) return;

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') setMobileOpen(false);
        };
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [mobileOpen]);

    const toggleSidebar = () => {
        const next = !collapsed;
        setCollapsed(next);
        try {
            localStorage.setItem('bengkelSidebarCollapsed', String(next));
        } catch {}
    };

    const toggleTheme = () => {
        const next = !dark;
        setDark(next);
        document.documentElement.classList.toggle('dark', next);
        try {
            localStorage.setItem('bengkelTheme', next ? 'dark' : 'light');
        } catch {}
    };

    const handleLogout = (e) => {
        e.preventDefault();
        setMobileOpen(false);
        router.post('/logout');
    };

    const sections = getNavSections(user?.role);

    const isActive = (match) => {
        const path = url.split('?')[0];
        if (match === '/dashboard' || match === '/owner' || match === '/pos') {
            return path === match;
        }
        return path === match || path.startsWith(`${match}/`);
    };

    const renderNavItems = (isMobile = false) => {
        const isCompact = collapsed && !isMobile;

        return (
            <div
                className={`flex h-full flex-col border-r border-slate-300/80 text-slate-700 shadow-[2px_0_10px_-4px_rgba(15,23,42,0.12)] dark:border-slate-800 dark:bg-[#060b16] dark:text-slate-200 dark:shadow-[4px_0_16px_-4px_rgba(0,0,0,0.6)] ${
                    isMobile ? 'bg-slate-100' : 'bg-slate-200/85'
                }`}
            >
                {/* Mobile drawer header + user info */}
                {isMobile ? (
                    <div className="border-b border-slate-200/90 dark:border-slate-800">
                        <div className="flex h-16 items-center justify-between border-b border-slate-200/80 px-4 dark:border-slate-800/80">
                            <Link
                                href="/dashboard"
                                onClick={() => setMobileOpen(false)}
                                className="flex items-center gap-2.5"
                            >
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
                                    <Wrench className="h-5 w-5" />
                                </div>
                                <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                                    MyBengkel App
                                </span>
                            </Link>
                            <button
                                type="button"
                                onClick={() => setMobileOpen(false)}
                                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-2xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                                aria-label="Tutup menu"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="px-3 py-3.5">
                            <div className="flex items-center gap-3 rounded-xl border border-slate-200/90 bg-white px-3 py-2.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                                    {(user?.name ?? 'U').slice(0, 1).toUpperCase()}
                                </div>
                                <div className="min-w-0 leading-tight">
                                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                                        {user?.name}
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-500 capitalize dark:text-slate-400">
                                        {user?.role ?? '-'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* Desktop sidebar top bar dengan tombol bulat chevron */
                    <div
                        className={`flex items-center pt-4 pb-2 ${
                            isCompact ? 'justify-center px-2' : 'justify-between px-3'
                        }`}
                    >
                        {!isCompact && (
                            <span className="px-2 text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                                Menu Utama
                            </span>
                        )}
                        <button
                            type="button"
                            onClick={toggleSidebar}
                            title={isCompact ? 'Perluas sidebar' : 'Minimalkan sidebar'}
                            aria-label={isCompact ? 'Perluas sidebar' : 'Minimalkan sidebar'}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-600 shadow-sm transition hover:border-blue-400 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-blue-500 dark:hover:text-blue-400"
                        >
                            {isCompact ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                        </button>
                    </div>
                )}

                <div className={`flex-1 overflow-y-auto py-3 ${isCompact ? 'space-y-4 px-2' : 'space-y-5 px-3'}`}>
                    {sections.map((section) => (
                        <div key={section.title}>
                            {!isCompact && (
                                <p className="mb-1.5 px-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-500">
                                    {section.title}
                                </p>
                            )}
                            <div className="space-y-1">
                                {section.items.map((item) => {
                                    const Icon = item.icon;
                                    const active = isActive(item.match);
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={() => isMobile && setMobileOpen(false)}
                                            title={item.label}
                                            className={`flex items-center rounded-xl text-sm font-medium transition ${
                                                active
                                                    ? 'bg-white text-blue-600 shadow-xs ring-1 ring-slate-300/70 dark:bg-blue-600 dark:text-white dark:ring-0'
                                                    : 'text-slate-700 hover:bg-white/60 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
                                            } ${isCompact ? 'mx-auto h-10 w-10 justify-center p-0' : 'gap-3 px-3 py-2.5'}`}
                                        >
                                            <Icon className="h-5 w-5 shrink-0" />
                                            {!isCompact && <span className="truncate">{item.label}</span>}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>

                <div className={`border-t border-slate-300/80 dark:border-slate-800 ${isCompact ? 'flex justify-center p-3' : 'p-3'}`}>
                    <button
                        type="button"
                        onClick={handleLogout}
                        title="Logout"
                        className={`flex items-center justify-center rounded-xl bg-rose-600 text-sm font-semibold text-white shadow-xs transition hover:bg-rose-700 ${
                            isCompact ? 'h-10 w-10 p-0' : 'w-full gap-2 px-3 py-2.5'
                        }`}
                    >
                        <LogOut className="h-5 w-5 shrink-0" />
                        {!isCompact && <span>Logout</span>}
                    </button>
                </div>
            </div>
        );
    };

    const flashSuccess = flash.success && dismissedFlash !== 'success' ? flash.success : null;
    const flashError = flash.error && dismissedFlash !== 'error' ? flash.error : null;

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
            <Head title={title} />

            {/* Full-Width Top Navbar — mobile: tanpa logo & judul center; desktop: logo + judul kiri */}
            <header className="no-print fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-slate-200 bg-white/95 px-3 backdrop-blur-md sm:px-6 dark:border-slate-800 dark:bg-slate-900/95">
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                    <button
                        type="button"
                        onClick={() => setMobileOpen(true)}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
                        aria-label="Buka menu"
                    >
                        <Menu className="h-5 w-5" />
                    </button>

                    <Link
                        href="/dashboard"
                        className="absolute left-1/2 flex -translate-x-1/2 items-center gap-2.5 lg:static lg:translate-x-0"
                    >
                        <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm lg:flex">
                            <Wrench className="h-5 w-5" />
                        </div>
                        <span className="whitespace-nowrap text-base font-bold tracking-tight text-slate-900 dark:text-white">
                            MyBengkel App
                        </span>
                    </Link>

                    <span className="hidden h-5 w-px bg-slate-200 lg:inline-block dark:bg-slate-700" />
                    <h1 className="hidden truncate text-sm font-semibold text-slate-600 lg:block dark:text-slate-300">
                        {title}
                    </h1>
                </div>

                <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                    <button
                        type="button"
                        onClick={toggleTheme}
                        title={dark ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
                    >
                        {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    </button>

                    <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                            {(user?.name ?? 'U').slice(0, 1).toUpperCase()}
                        </div>
                        <div className="hidden leading-tight sm:block">
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">{user?.name}</p>
                            <p className="text-xs text-slate-500 capitalize dark:text-slate-400">
                                {user?.role ?? '-'}
                            </p>
                        </div>
                    </div>
                </div>
            </header>

            {/* Desktop Sidebar (di bawah Top Navbar) */}
            <aside
                className={`no-print fixed top-16 bottom-0 left-0 z-20 hidden transition-all duration-200 lg:block ${
                    collapsed ? 'w-[72px]' : 'w-64'
                }`}
            >
                {renderNavItems(false)}
            </aside>

            {/* Mobile Drawer (overlay penuh dengan animasi halus) */}
            <div
                className={`no-print fixed inset-0 z-40 transition-opacity duration-200 lg:hidden ${
                    mobileOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
                }`}
                aria-hidden={!mobileOpen}
            >
                <div
                    className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
                    onClick={() => setMobileOpen(false)}
                />
                <aside
                    className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] transform transition-transform duration-200 ease-out ${
                        mobileOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
                >
                    {renderNavItems(true)}
                </aside>
            </div>

            {/* Main Area */}
            <div className={`pt-16 transition-all duration-200 ${collapsed ? 'lg:pl-[72px]' : 'lg:pl-64'}`}>
                <main className="p-3 sm:p-6">
                    {/* Judul halaman khusus layar mobile/tablet (< lg) */}
                    <h1 className="mb-3 text-base font-bold text-slate-900 lg:hidden dark:text-white">
                        {title}
                    </h1>

                    {flashSuccess && (
                        <div className="no-print mb-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200">
                            <span>{flashSuccess}</span>
                            <button
                                type="button"
                                onClick={() => setDismissedFlash('success')}
                                className="ml-3 rounded p-0.5 hover:bg-emerald-200/60 dark:hover:bg-emerald-900"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    )}

                    {flashError && (
                        <div className="no-print mb-4 flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200">
                            <span>{flashError}</span>
                            <button
                                type="button"
                                onClick={() => setDismissedFlash('error')}
                                className="ml-3 rounded p-0.5 hover:bg-rose-200/60 dark:hover:bg-rose-900"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    )}

                    {children}
                </main>
            </div>
        </div>
    );
}
