# Bengkel Management (My Bengkel App)

Aplikasi manajemen bengkel dan Point of Sale (POS) berbasis web yang dikembangkan menggunakan **Laravel 13**, **Inertia.js**, **React (JSX)**, **Tailwind CSS v4**, dan **MySQL**.

## Fitur Utama

1. **Dashboard Berbasis Role (`Owner`, `Kasir`, `Gudang`)**
   - Ringkasan penjualan harian, jumlah transaksi, produk terjual, rata-rata transaksi, stok menipis/habis, grafik penjualan 7 hari terakhir (Recharts), produk terlaris, dan aktivitas stok terbaru.
2. **Manajemen Produk & Kategori**
   - CRUD kategori & produk lengkap dengan SKU, satuan, harga modal (`cost_price`), harga jual (`selling_price`), stok minimum, dan status aktif/nonaktif.
   - Proteksi penghapusan produk yang sudah memiliki riwayat transaksi atau pergerakan stok.
3. **POS / Kasir (React SPA)**
   - Pencarian instan berdasarkan nama, SKU, atau kategori, plus filter kategori cepat.
   - Dukungan metode pembayaran **Tunai (Cash)**, **QRIS**, dan **Transfer Bank**.
   - Validasi stok & penguncian transaksi atomik (`DB::transaction` + `lockForUpdate`), snapshot `cost_price`, serta modal transaksi sukses dengan akses langsung ke struk cetak.
4. **Riwayat Transaksi & Pembatalan Terkontrol**
   - Pencarian invoice/kasir/status dan filter tanggal, cetak struk (`window.print`).
   - Kasir dapat mengajukan pembatalan (`CancellationRequest`); Owner dapat menyetujui/menolak atau membatalkan langsung dengan pengembalian stok otomatis dan sinkronisasi status pengajuan.
5. **Manajemen Inventaris & Pergerakan Stok**
   - Pencatatan barang masuk, barang keluar, dan penyesuaian stok (`+/-`) lengkap dengan audit trail `stock_before` dan `stock_after`.
6. **Manajemen Karyawan**
   - Pengelolaan akun `kasir` dan `gudang` dengan proteksi penghapusan jika akun memiliki riwayat operasional.
7. **Laporan Penjualan & Export CSV**
   - Filter periode tanggal, ringkasan omzet, **estimasi laba**, produk terlaris, riwayat transaksi selesai, serta **Export CSV** (UTF-8 BOM untuk Excel).

## Hak Akses Pengguna

| Role | Hak Akses |
|---|---|
| **Owner** | Akses penuh ke seluruh fitur, manajemen karyawan, laporan, export CSV, dan persetujuan pembatalan. |
| **Kasir** | Dashboard kasir, POS / Kasir, riwayat transaksi, cetak struk, dan pengajuan pembatalan. |
| **Gudang** | Dashboard gudang, pencatatan pergerakan stok, dan pemantauan stok menipis/habis. |

## Teknologi yang Digunakan

- **Backend:** Laravel 13 (PHP 8.3+)
- **Frontend:** React 19 (JSX) + Inertia.js v3
- **Styling & Icons:** Tailwind CSS v4 + Lucide React
- **Visualisasi Grafik:** Recharts
- **Build Tool:** Vite 8 (100% offline-ready, tanpa ketergantungan CDN)
- **Database:** MySQL / MariaDB
- **Testing:** PHPUnit 12

## Instalasi & Menjalankan Proyek

1. **Install dependensi PHP & Frontend:**
   ```bash
   composer install
   npm install
   ```
2. **Siapkan `.env` & Application Key:**
   ```bash
   copy .env.example .env
   php artisan key:generate
   ```
   Sesuaikan konfigurasi database (`DB_DATABASE=bengkel_management`, dll.) di file `.env`.
3. **Jalankan Migrasi & Seeder:**
   ```bash
   php artisan migrate --seed
   ```
   Seeder otomatis membuat role dan akun demo awal (password: `password`):
   - **Owner:** `owner` / `owner@bengkel.test`
   - **Kasir:** `kasir` / `kasir@bengkel.test`
   - **Gudang:** `gudang` / `gudang@bengkel.test`
4. **Build Frontend & Jalankan Server:**
   ```bash
   npm run build
   php artisan serve
   ```
   Untuk mode pengembangan dengan live-reload, jalankan `npm run dev` di terminal kedua.

## Menjalankan Pengujian Otomatis

```bash
php artisan test
```
