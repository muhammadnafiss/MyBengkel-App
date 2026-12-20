<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Laporan Penjualan {{ $startDate }} s.d. {{ $endDate }} - MyBengkel App</title>
    <style>
        * { box-sizing: border-box; }
        body {
            font-family: 'Segoe UI', Arial, Helvetica, sans-serif;
            color: #0f172a;
            background: #f1f5f9;
            margin: 0;
            padding: 24px;
            font-size: 12px;
            line-height: 1.45;
        }
        .toolbar {
            max-width: 210mm;
            margin: 0 auto 14px;
            display: flex;
            justify-content: flex-end;
            gap: 8px;
        }
        .btn {
            border: 1px solid #cbd5e1;
            background: #ffffff;
            color: #0f172a;
            padding: 8px 14px;
            border-radius: 8px;
            font-size: 12px;
            font-weight: 600;
            cursor: pointer;
            text-decoration: none;
        }
        .btn-primary {
            background: #2563eb;
            border-color: #2563eb;
            color: #ffffff;
        }
        .page {
            max-width: 210mm;
            margin: 0 auto;
            background: #ffffff;
            padding: 18mm 16mm;
            border-radius: 10px;
            box-shadow: 0 4px 20px rgba(15, 23, 42, 0.08);
        }
        .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            border-bottom: 2px solid #0f172a;
            padding-bottom: 12px;
            margin-bottom: 16px;
        }
        .brand { font-size: 20px; font-weight: 800; color: #1d4ed8; margin: 0; }
        .subtitle { font-size: 11px; color: #475569; margin: 2px 0 0; }
        .doc-title { text-align: right; }
        .doc-title h2 { font-size: 15px; margin: 0; text-transform: uppercase; letter-spacing: 0.4px; }
        .doc-title p { margin: 2px 0 0; font-size: 11px; color: #475569; }
        .meta {
            display: flex;
            justify-content: space-between;
            font-size: 11px;
            color: #475569;
            margin-bottom: 14px;
        }
        .summary-grid {
            display: grid;
            grid-template-columns: repeat(5, 1fr);
            gap: 8px;
            margin-bottom: 18px;
        }
        .card {
            border: 1px solid #cbd5e1;
            border-radius: 6px;
            padding: 8px 10px;
            background: #f8fafc;
        }
        .card .label { font-size: 10px; color: #64748b; text-transform: uppercase; }
        .card .value { font-size: 13px; font-weight: 700; margin-top: 3px; color: #0f172a; }
        .card .value.green { color: #047857; }
        .card .value.blue { color: #1d4ed8; }
        h3 {
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.3px;
            margin: 16px 0 8px;
            color: #1e293b;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            font-size: 11px;
        }
        th, td {
            border: 1px solid #cbd5e1;
            padding: 6px 8px;
            text-align: left;
            vertical-align: top;
        }
        th {
            background: #f1f5f9;
            font-weight: 700;
            color: #334155;
            font-size: 10px;
            text-transform: uppercase;
        }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .mono { font-family: Consolas, 'Courier New', monospace; font-size: 10px; }
        tfoot td {
            background: #f8fafc;
            font-weight: 700;
            border-top: 2px solid #0f172a;
        }
        .footer {
            margin-top: 22px;
            display: flex;
            justify-content: space-between;
            font-size: 10px;
            color: #64748b;
        }
        .signature {
            text-align: center;
            width: 180px;
            color: #0f172a;
        }
        .signature .space { height: 50px; }
        .signature .name { border-top: 1px solid #0f172a; padding-top: 4px; font-weight: 600; }

        @page { size: A4; margin: 12mm; }
        @media print {
            body { background: #ffffff; padding: 0; }
            .toolbar { display: none !important; }
            .page { box-shadow: none; padding: 0; max-width: 100%; border-radius: 0; }
            .card { background: #ffffff; }
            tr { page-break-inside: avoid; }
        }
    </style>
</head>
<body>
    <div class="toolbar">
        <button type="button" class="btn" onclick="window.close()">Tutup</button>
        <button type="button" class="btn btn-primary" onclick="window.print()">Cetak / Simpan PDF</button>
    </div>

    <div class="page">
        <div class="header">
            <div>
                <h1 class="brand">MyBengkel App</h1>
                <p class="subtitle">Sistem Manajemen Penjualan &amp; Persediaan Bengkel</p>
            </div>
            <div class="doc-title">
                <h2>Laporan Penjualan</h2>
                <p>Periode: {{ \Illuminate\Support\Carbon::parse($startDate)->format('d M Y') }} – {{ \Illuminate\Support\Carbon::parse($endDate)->format('d M Y') }}</p>
            </div>
        </div>

        <div class="meta">
            <span>Dicetak oleh: <strong>{{ $printedBy }}</strong></span>
            <span>Tanggal cetak: {{ $printedAt->format('d M Y H:i') }}</span>
        </div>

        <div class="summary-grid">
            <div class="card">
                <div class="label">Total Penjualan</div>
                <div class="value green">Rp {{ number_format($summary['totalSales'], 0, ',', '.') }}</div>
            </div>
            <div class="card">
                <div class="label">Total Modal</div>
                <div class="value">Rp {{ number_format($summary['totalCost'], 0, ',', '.') }}</div>
            </div>
            <div class="card">
                <div class="label">Estimasi Laba</div>
                <div class="value blue">Rp {{ number_format($summary['estimatedProfit'], 0, ',', '.') }}</div>
            </div>
            <div class="card">
                <div class="label">Total Transaksi</div>
                <div class="value">{{ number_format($summary['totalTransactions'], 0, ',', '.') }}</div>
            </div>
            <div class="card">
                <div class="label">Produk Terjual</div>
                <div class="value">{{ number_format($summary['totalProductsSold'], 0, ',', '.') }}</div>
            </div>
        </div>

        @if ($topProducts->isNotEmpty())
            <h3>5 Produk Terlaris</h3>
            <table>
                <thead>
                    <tr>
                        <th style="width: 40px;" class="text-center">No</th>
                        <th>Nama Produk</th>
                        <th style="width: 110px;" class="text-right">Jumlah Terjual</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach ($topProducts as $idx => $item)
                        <tr>
                            <td class="text-center">{{ $idx + 1 }}</td>
                            <td>{{ $item->product_name }}</td>
                            <td class="text-right">{{ number_format($item->total_sold, 0, ',', '.') }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        @endif

        <h3>Rincian Transaksi Berhasil</h3>
        <table>
            <thead>
                <tr>
                    <th style="width: 32px;" class="text-center">No</th>
                    <th>Invoice</th>
                    <th>Tanggal</th>
                    <th>Kasir</th>
                    <th class="text-center">Metode</th>
                    <th class="text-right">Qty</th>
                    <th class="text-right">Penjualan</th>
                    <th class="text-right">Modal</th>
                    <th class="text-right">Laba</th>
                </tr>
            </thead>
            <tbody>
                @forelse ($transactions as $idx => $trx)
                    <tr>
                        <td class="text-center">{{ $idx + 1 }}</td>
                        <td class="mono">{{ $trx['invoice_number'] }}</td>
                        <td>{{ $trx['created_at']?->format('d/m/Y H:i') }}</td>
                        <td>{{ $trx['cashier'] }}</td>
                        <td class="text-center">{{ $trx['payment_method'] }}</td>
                        <td class="text-right">{{ number_format($trx['qty'], 0, ',', '.') }}</td>
                        <td class="text-right">Rp {{ number_format($trx['total'], 0, ',', '.') }}</td>
                        <td class="text-right">Rp {{ number_format($trx['cost'], 0, ',', '.') }}</td>
                        <td class="text-right">Rp {{ number_format($trx['profit'], 0, ',', '.') }}</td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="9" class="text-center" style="padding: 16px; color: #64748b;">
                            Tidak ada transaksi pada periode ini.
                        </td>
                    </tr>
                @endforelse
            </tbody>
            @if ($transactions->isNotEmpty())
                <tfoot>
                    <tr>
                        <td colspan="5" class="text-right">TOTAL</td>
                        <td class="text-right">{{ number_format($summary['totalProductsSold'], 0, ',', '.') }}</td>
                        <td class="text-right">Rp {{ number_format($summary['totalSales'], 0, ',', '.') }}</td>
                        <td class="text-right">Rp {{ number_format($summary['totalCost'], 0, ',', '.') }}</td>
                        <td class="text-right">Rp {{ number_format($summary['estimatedProfit'], 0, ',', '.') }}</td>
                    </tr>
                </tfoot>
            @endif
        </table>

        <div class="footer">
            <div>Dokumen ini dibuat otomatis oleh MyBengkel App.</div>
            <div class="signature">
                <div>Mengetahui,</div>
                <div class="space"></div>
                <div class="name">{{ $printedBy }}</div>
                <div>Owner</div>
            </div>
        </div>
    </div>

    <script>
        window.addEventListener('load', function () {
            window.print();
        });
    </script>
</body>
</html>
