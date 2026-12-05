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

class CancellationRequestController extends Controller
{
    public function __construct(
        private readonly TransactionCancellationService $cancellationService
    ) {}

    public function index(Request $request): Response
    {
        $search = trim($request->input('search', ''));

        $cancellationRequests = CancellationRequest::with([
            'transaction',
            'requester',
            'reviewer',
        ])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->whereHas('transaction', function ($transactionQuery) use ($search) {
                        $transactionQuery->where('invoice_number', 'like', "%{$search}%");
                    })
                        ->orWhereHas('requester', function ($requesterQuery) use ($search) {
                            $requesterQuery->where('name', 'like', "%{$search}%");
                        })
                        ->orWhere('reason', 'like', "%{$search}%")
                        ->orWhere('status', 'like', "%{$search}%");

                    $statusKeywords = [
                        'menunggu' => 'pending',
                        'disetujui' => 'approved',
                        'ditolak' => 'rejected',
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
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('CancellationRequests/Index', [
            'cancellationRequests' => $cancellationRequests,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    public function approve(
        Request $request,
        CancellationRequest $cancellationRequest
    ): RedirectResponse {
        $validated = $request->validate([
            'review_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $this->cancellationService->approveRequest(
            $cancellationRequest,
            $validated['review_notes'] ?? null,
            (int) auth()->id()
        );

        return redirect()
            ->route('cancellation-requests.index')
            ->with(
                'success',
                'Pengajuan pembatalan berhasil disetujui. Stok telah dikembalikan.'
            );
    }

    public function reject(
        Request $request,
        CancellationRequest $cancellationRequest
    ): RedirectResponse {
        $validated = $request->validate([
            'review_notes' => ['required', 'string', 'min:5', 'max:1000'],
        ], [
            'review_notes.required' => 'Alasan penolakan wajib diisi.',
            'review_notes.min' => 'Alasan penolakan minimal 5 karakter.',
        ]);

        DB::transaction(function () use ($cancellationRequest, $validated) {
            $lockedRequest = CancellationRequest::whereKey($cancellationRequest->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedRequest->status !== 'pending') {
                throw ValidationException::withMessages([
                    'request' => 'Pengajuan ini sudah pernah diproses.',
                ]);
            }

            $transaction = Transaction::whereKey($lockedRequest->transaction_id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($transaction->status !== 'completed') {
                throw ValidationException::withMessages([
                    'request' => 'Transaksi ini sudah tidak berstatus selesai.',
                ]);
            }

            $lockedRequest->update([
                'status' => 'rejected',
                'reviewed_by' => auth()->id(),
                'reviewed_at' => now(),
                'review_notes' => $validated['review_notes'],
            ]);
        }, 3);

        return redirect()
            ->route('cancellation-requests.index')
            ->with(
                'success',
                'Pengajuan pembatalan berhasil ditolak. Stok tidak berubah.'
            );
    }
}
