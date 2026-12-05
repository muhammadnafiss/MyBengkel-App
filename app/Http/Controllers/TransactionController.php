<?php

namespace App\Http\Controllers;

use App\Models\CancellationRequest;
use App\Models\Transaction;
use App\Services\TransactionCancellationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class TransactionController extends Controller
{
    public function __construct(
        private readonly TransactionCancellationService $cancellationService
    ) {}

    public function index(Request $request): Response
    {
        $search = trim($request->input('search', ''));
        $date = $request->input('date', '');

        $query = Transaction::with('user')
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('invoice_number', 'like', "%{$search}%")
                        ->orWhereHas('user', function ($userQuery) use ($search) {
                            $userQuery->where('name', 'like', "%{$search}%");
                        })
                        ->orWhere('status', 'like', "%{$search}%");

                    $statusKeywords = [
                        'selesai' => 'completed',
                        'dibatalkan' => 'cancelled',
                        'batal' => 'cancelled',
                    ];

                    foreach ($statusKeywords as $keyword => $status) {
                        if (
                            stripos($keyword, $search) !== false ||
                            stripos($search, $keyword) !== false
                        ) {
                            $query->orWhere('status', $status);
                        }
                    }
                });
            })
            ->when($date, function ($query) use ($date) {
                $query->whereDate('created_at', $date);
            })
            ->latest();

        $transactions = $query
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Transactions/Index', [
            'transactions' => $transactions,
            'filters' => [
                'search' => $search,
                'date' => $date,
            ],
        ]);
    }

    public function show(Transaction $transaction): Response
    {
        $transaction->load([
            'user',
            'details',
            'cancelledBy',
        ]);

        $pendingCancellationRequest = $transaction
            ->cancellationRequests()
            ->with('requester')
            ->where('status', 'pending')
            ->latest()
            ->first();

        $latestCancellationRequest = $transaction
            ->cancellationRequests()
            ->with(['requester', 'reviewer'])
            ->latest()
            ->first();

        return Inertia::render('Transactions/Show', [
            'transaction' => $transaction,
            'pendingCancellationRequest' => $pendingCancellationRequest,
            'latestCancellationRequest' => $latestCancellationRequest,
        ]);
    }

    public function requestCancellation(
        Request $request,
        Transaction $transaction
    ): RedirectResponse {
        $validated = $request->validate([
            'reason' => ['required', 'string', 'min:5', 'max:1000'],
        ], [
            'reason.required' => 'Alasan pembatalan wajib diisi.',
            'reason.min' => 'Alasan pembatalan minimal 5 karakter.',
        ]);

        DB::transaction(function () use ($transaction, $validated) {
            $lockedTransaction = Transaction::whereKey($transaction->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedTransaction->status !== 'completed') {
                throw ValidationException::withMessages([
                    'transaction' => 'Transaksi ini tidak dapat diajukan pembatalannya.',
                ]);
            }

            $existingRequest = CancellationRequest::where(
                'transaction_id',
                $lockedTransaction->id
            )
                ->where('status', 'pending')
                ->exists();

            if ($existingRequest) {
                throw ValidationException::withMessages([
                    'reason' => 'Pengajuan pembatalan untuk transaksi ini masih menunggu persetujuan Owner.',
                ]);
            }

            CancellationRequest::create([
                'transaction_id' => $lockedTransaction->id,
                'requested_by' => auth()->id(),
                'reason' => $validated['reason'],
                'status' => 'pending',
            ]);
        }, 3);

        return redirect()
            ->route('transactions.show', $transaction)
            ->with(
                'success',
                'Pengajuan pembatalan berhasil dikirim dan sedang menunggu persetujuan Owner.'
            );
    }

    public function cancel(
        Request $request,
        Transaction $transaction
    ): RedirectResponse {
        $validated = $request->validate([
            'cancellation_reason' => [
                'required',
                'string',
                'min:5',
                'max:1000',
            ],
        ], [
            'cancellation_reason.required' => 'Alasan pembatalan wajib diisi.',
            'cancellation_reason.min' => 'Alasan pembatalan minimal 5 karakter.',
        ]);

        $this->cancellationService->cancelDirectly(
            $transaction,
            $validated['cancellation_reason'],
            (int) auth()->id()
        );

        return redirect()
            ->route('transactions.show', $transaction)
            ->with('success', 'Transaksi berhasil dibatalkan dan stok telah dikembalikan.');
    }
}
