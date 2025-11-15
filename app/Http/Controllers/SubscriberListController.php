<?php

namespace App\Http\Controllers;

use App\Models\SubscriberList;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class SubscriberListController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        $userId = auth()->id() ?? 1; // Default to user ID 1 for testing
        $lists = SubscriberList::forUser($userId)
            ->withCount('subscribers')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($lists);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
        ]);

        $validated['user_id'] = auth()->id() ?? 1;

        $list = SubscriberList::create($validated);

        return response()->json($list, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(SubscriberList $subscriberList): JsonResponse
    {
        // Ensure user owns the list
        $userId = auth()->id() ?? 1;
        if ($subscriberList->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        return response()->json($subscriberList->loadCount('subscribers'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, SubscriberList $subscriberList): JsonResponse
    {
        // Ensure user owns the list
        $userId = auth()->id() ?? 1;
        if ($subscriberList->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
        ]);

        $subscriberList->update($validated);

        return response()->json($subscriberList);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(SubscriberList $subscriberList): JsonResponse
    {
        // Ensure user owns the list
        $userId = auth()->id() ?? 1;
        if ($subscriberList->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $subscriberList->delete();

        return response()->json(['message' => 'Subscriber list deleted successfully']);
    }
}
