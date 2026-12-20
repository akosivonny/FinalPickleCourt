<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index(): JsonResponse
    {
        $users = User::query()
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (User $user) => $this->serializeUser($user));

        return response()->json($users);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => ['sometimes', 'required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'role' => ['sometimes', 'required', 'in:admin,customer'],
            'status' => ['sometimes', 'required', 'in:active,inactive'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:30'],
            'address' => ['sometimes', 'nullable', 'string', 'max:2000'],
        ]);

        if ($user->is($request->user()) &&
            (($validated['status'] ?? $user->status) !== 'active' ||
             ($validated['role'] ?? $user->role) !== 'admin')) {
            return response()->json([
                'message' => 'You cannot deactivate or remove your own administrator account.',
            ], 422);
        }

        $user->update($validated);

        if (($validated['status'] ?? null) === 'inactive') {
            $user->tokens()->delete();
        }

        return response()->json($this->serializeUser($user->refresh()));
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        if ($user->is($request->user())) {
            return response()->json(['message' => 'You cannot delete your own account.'], 422);
        }

        $user->delete();

        return response()->json(['message' => 'User deleted.']);
    }

    private function serializeUser(User $user): array
    {
        return [
            'id' => (string) $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role === 'admin' ? 'admin' : 'customer',
            'status' => $user->status ?? 'active',
            'joinDate' => $user->created_at?->toISOString(),
            'lastLogin' => $user->last_login_at?->toISOString() ?? $user->created_at?->toISOString(),
            'phone' => $user->phone,
            'address' => $user->address,
        ];
    }
}
