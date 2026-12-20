<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Court;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CourtController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $courts = Court::query()
            ->when(!$request->user()->isAdmin(), fn ($query) => $query->where('status', 'active'))
            ->orderBy('name')
            ->get()
            ->map(fn (Court $court) => $this->serializeCourt($court));

        return response()->json($courts);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'surface' => ['required', 'string', 'max:255'],
            'hourlyRate' => ['required', 'numeric', 'min:0'],
            'active' => ['required', 'boolean'],
            'openingTime' => ['nullable', 'date_format:H:i'],
            'closingTime' => ['nullable', 'date_format:H:i'],
        ]);

        $court = Court::create($this->toDatabaseFields($validated));

        return response()->json($this->serializeCourt($court), 201);
    }

    public function update(Request $request, Court $court): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'surface' => ['sometimes', 'required', 'string', 'max:255'],
            'hourlyRate' => ['sometimes', 'required', 'numeric', 'min:0'],
            'active' => ['sometimes', 'required', 'boolean'],
            'openingTime' => ['sometimes', 'nullable', 'date_format:H:i'],
            'closingTime' => ['sometimes', 'nullable', 'date_format:H:i'],
        ]);

        $court->update($this->toDatabaseFields($validated));

        return response()->json($this->serializeCourt($court->refresh()));
    }

    public function destroy(Court $court): JsonResponse
    {
        if ($court->bookings()->exists()) {
            return response()->json([
                'message' => 'This court has bookings and cannot be deleted. Deactivate it instead.',
            ], 409);
        }

        $court->delete();

        return response()->json(['message' => 'Court deleted.']);
    }

    public function availability(Request $request, Court $court): JsonResponse
    {
        $validated = $request->validate([
            'date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
        ]);

        if (!$request->user()->isAdmin() && $court->status !== 'active') {
            return response()->json(['message' => 'Court is unavailable.'], 404);
        }

        $bookedSlots = Booking::query()
            ->where('court_id', $court->id)
            ->whereDate('booking_date', $validated['date'])
            ->whereNotIn('status', ['rejected', 'cancelled'])
            ->get(['start_time', 'end_time'])
            ->map(fn (Booking $booking) => [
                'startTime' => substr((string) $booking->getRawOriginal('start_time'), 0, 5),
                'endTime' => substr((string) $booking->getRawOriginal('end_time'), 0, 5),
            ]);

        return response()->json($bookedSlots);
    }

    private function serializeCourt(Court $court): array
    {
        return [
            'id' => (string) $court->id,
            'name' => $court->name,
            'surface' => $court->surface,
            'hourlyRate' => (float) $court->hourly_rate,
            'active' => $court->status === 'active',
            'openingTime' => $court->getRawOriginal('opening_time'),
            'closingTime' => $court->getRawOriginal('closing_time'),
        ];
    }

    private function toDatabaseFields(array $data): array
    {
        $fields = [];

        foreach ([
            'name' => 'name',
            'surface' => 'surface',
            'hourlyRate' => 'hourly_rate',
            'active' => 'status',
            'openingTime' => 'opening_time',
            'closingTime' => 'closing_time',
        ] as $input => $column) {
            if (array_key_exists($input, $data)) {
                $fields[$column] = $input === 'active'
                    ? ($data[$input] ? 'active' : 'inactive')
                    : $data[$input];
            }
        }

        return $fields;
    }
}
