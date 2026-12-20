<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Court;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class BookingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $bookings = Booking::query()
            ->with(['user:id,name,email', 'court:id,name'])
            ->when(!$request->user()->isAdmin(), fn ($query) => $query->where('user_id', $request->user()->id))
            ->latest()
            ->get()
            ->map(fn (Booking $booking) => $this->serializeBooking($booking));

        return response()->json($bookings);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'courtId' => ['required', 'integer', 'exists:courts,id'],
            'bookingDate' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'startTime' => ['required', 'date_format:H:i'],
            'endTime' => ['required', 'date_format:H:i', 'after:startTime'],
            'groupSize' => ['nullable', 'integer', 'min:1', 'max:20'],
            'purpose' => ['nullable', 'string', 'max:255'],
            'specialRequirements' => ['nullable', 'string', 'max:2000'],
        ]);

        $start = Carbon::parse($validated['bookingDate'].' '.$validated['startTime']);
        $end = Carbon::parse($validated['bookingDate'].' '.$validated['endTime']);
        if ($start->isPast()) {
            throw ValidationException::withMessages([
                'startTime' => 'Choose a future booking time.',
            ]);
        }

        $booking = DB::transaction(function () use ($request, $validated, $start, $end) {
            $court = Court::query()
                ->where('status', 'active')
                ->lockForUpdate()
                ->findOrFail($validated['courtId']);

            $overlaps = Booking::query()
                ->where('court_id', $court->id)
                ->whereDate('booking_date', $validated['bookingDate'])
                ->whereNotIn('status', ['rejected', 'cancelled'])
                ->where('start_time', '<', $validated['endTime'])
                ->where('end_time', '>', $validated['startTime'])
                ->exists();

            if ($overlaps) {
                throw ValidationException::withMessages([
                    'startTime' => 'That time slot has already been booked.',
                ]);
            }

            $hours = $start->diffInMinutes($end) / 60;

            return Booking::create([
                'user_id' => $request->user()->id,
                'court_id' => $court->id,
                'booking_date' => $validated['bookingDate'],
                'start_time' => $validated['startTime'],
                'end_time' => $validated['endTime'],
                'group_size' => $validated['groupSize'] ?? 1,
                'purpose' => $validated['purpose'] ?? 'Pickleball court reservation',
                'special_requirements' => $validated['specialRequirements'] ?? '',
                'status' => 'pending',
                'total_amount' => round((float) $court->hourly_rate * $hours, 2),
                'payment_status' => 'unpaid',
            ]);
        });

        return response()->json(
            $this->serializeBooking($booking->load(['user:id,name,email', 'court:id,name'])),
            201,
        );
    }

    public function updateStatus(Request $request, Booking $booking): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:approved,rejected'],
            'adminFeedback' => ['nullable', 'string', 'max:2000'],
        ]);

        $booking->update([
            'status' => $validated['status'],
            'admin_feedback' => $validated['adminFeedback'] ?? null,
        ]);

        return response()->json(
            $this->serializeBooking($booking->refresh()->load(['user:id,name,email', 'court:id,name'])),
        );
    }

    public function destroy(Booking $booking): JsonResponse
    {
        $booking->delete();

        return response()->json(['message' => 'Booking deleted.']);
    }

    private function serializeBooking(Booking $booking): array
    {
        $date = (string) $booking->getRawOriginal('booking_date');
        $startTime = substr((string) $booking->getRawOriginal('start_time'), 0, 5);
        $endTime = substr((string) $booking->getRawOriginal('end_time'), 0, 5);

        return [
            'id' => (string) $booking->id,
            'customerName' => $booking->user?->name ?? 'Customer',
            'email' => $booking->user?->email ?? '',
            'visitDate' => $date.'T'.$startTime,
            'groupSize' => (int) $booking->group_size,
            'purpose' => $booking->purpose ?? '',
            'specialRequirements' => $booking->special_requirements ?? '',
            'status' => match ($booking->status) {
                'confirmed' => 'approved',
                'cancelled' => 'rejected',
                default => $booking->status,
            },
            'adminFeedback' => $booking->admin_feedback,
            'courtId' => (string) $booking->court_id,
            'courtName' => $booking->court?->name,
            'endTime' => $endTime,
            'amount' => (float) $booking->total_amount,
            'paymentStatus' => $booking->payment_status,
            'createdAt' => $booking->created_at?->toISOString(),
        ];
    }
}
