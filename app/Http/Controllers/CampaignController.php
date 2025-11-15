<?php

namespace App\Http\Controllers;

use App\Models\Campaign;
use App\Models\SubscriberList;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class CampaignController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        $userId = auth()->id() ?? 1; // Default to user ID 1 for testing
        $query = Campaign::forUser($userId)
            ->with(['template', 'subscriberLists']);

        // Apply filters
        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->has('search') && !empty($request->search)) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }

        // Apply sorting
        $sortBy = $request->get('sort_by', 'created_at');
        $sortDirection = $request->get('sort_direction', 'desc');

        $query->orderBy($sortBy, $sortDirection);

        $campaigns = $query->paginate($request->get('per_page', 15));

        return response()->json($campaigns);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'subject' => 'required|string|max:255',
            'from_name' => 'required|string|max:255',
            'from_email' => 'required|email|max:255',
            'content' => 'nullable|string',
            'template_id' => 'nullable|exists:templates,id',
            'subscriber_list_ids' => 'nullable|array',
            'subscriber_list_ids.*' => 'exists:subscriber_lists,id',
            'scheduled_at' => 'nullable|date|after:now',
        ]);

        $validated['user_id'] = auth()->id() ?? 1;

        DB::beginTransaction();
        try {
            $campaign = Campaign::create($validated);

            // Attach subscriber lists
            if (isset($validated['subscriber_list_ids'])) {
                $campaign->subscriberLists()->attach($validated['subscriber_list_ids']);
            }

            DB::commit();

            return response()->json($campaign->load(['template', 'subscriberLists']), 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['error' => 'Failed to create campaign'], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Campaign $campaign): JsonResponse
    {
        // Ensure user owns the campaign
        $userId = auth()->id() ?? 1;
        if ($campaign->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        return response()->json($campaign->load(['template', 'subscriberLists']));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Campaign $campaign): JsonResponse
    {
        // Ensure user owns the campaign
        $userId = auth()->id() ?? 1;
        if ($campaign->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'subject' => 'sometimes|required|string|max:255',
            'from_name' => 'sometimes|required|string|max:255',
            'from_email' => 'sometimes|required|email|max:255',
            'content' => 'nullable|string',
            'template_id' => 'nullable|exists:templates,id',
            'subscriber_list_ids' => 'nullable|array',
            'subscriber_list_ids.*' => 'exists:subscriber_lists,id',
            'scheduled_at' => 'nullable|date|after:now',
        ]);

        DB::beginTransaction();
        try {
            $campaign->update($validated);

            // Update subscriber lists
            if (isset($validated['subscriber_list_ids'])) {
                $campaign->subscriberLists()->sync($validated['subscriber_list_ids']);
            }

            DB::commit();

            return response()->json($campaign->load(['template', 'subscriberLists']));
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['error' => 'Failed to update campaign'], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Campaign $campaign): JsonResponse
    {
        // Ensure user owns the campaign
        $userId = auth()->id() ?? 1;
        if ($campaign->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $campaign->delete();

        return response()->json(['message' => 'Campaign deleted successfully']);
    }

    /**
     * Duplicate a campaign.
     */
    public function duplicate(Campaign $campaign): JsonResponse
    {
        // Ensure user owns the campaign
        $userId = auth()->id() ?? 1;
        if ($campaign->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $newCampaign = $campaign->replicate();
        $newCampaign->name = $campaign->name . ' (Copy)';
        $newCampaign->status = 'draft';
        $newCampaign->scheduled_at = null;
        $newCampaign->sent_at = null;
        $newCampaign->save();

        // Copy subscriber lists
        $newCampaign->subscriberLists()->attach($campaign->subscriberLists->pluck('id'));

        return response()->json($newCampaign->load(['template', 'subscriberLists']));
    }

    /**
     * Send a campaign.
     */
    public function send(Campaign $campaign): JsonResponse
    {
        // Ensure user owns the campaign
        $userId = auth()->id() ?? 1;
        if ($campaign->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        if ($campaign->status !== 'draft') {
            return response()->json(['error' => 'Campaign is not in draft status'], 400);
        }

        $campaign->update([
            'status' => 'sending',
            'sent_at' => now(),
        ]);

        // TODO: Queue the actual email sending job

        return response()->json(['message' => 'Campaign queued for sending']);
    }

    /**
     * Pause a campaign.
     */
    public function pause(Campaign $campaign): JsonResponse
    {
        // Ensure user owns the campaign
        $userId = auth()->id() ?? 1;
        if ($campaign->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        if ($campaign->status !== 'sending') {
            return response()->json(['error' => 'Campaign is not currently sending'], 400);
        }

        $campaign->update(['status' => 'paused']);

        return response()->json(['message' => 'Campaign paused successfully']);
    }

    /**
     * Cancel a campaign.
     */
    public function cancel(Campaign $campaign): JsonResponse
    {
        // Ensure user owns the campaign
        $userId = auth()->id() ?? 1;
        if ($campaign->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        if (!in_array($campaign->status, ['sending', 'scheduled', 'paused'])) {
            return response()->json(['error' => 'Campaign cannot be cancelled'], 400);
        }

        $campaign->update(['status' => 'cancelled']);

        return response()->json(['message' => 'Campaign cancelled successfully']);
    }

    /**
     * Bulk delete campaigns.
     */
    public function bulkDelete(Request $request): JsonResponse
    {
        $request->validate([
            'campaign_ids' => 'required|array',
            'campaign_ids.*' => 'exists:campaigns,id',
        ]);

        $userId = auth()->id() ?? 1;
        Campaign::whereIn('id', $request->campaign_ids)
            ->where('user_id', $userId)
            ->delete();

        return response()->json(['message' => 'Campaigns deleted successfully']);
    }

    /**
     * Bulk duplicate campaigns.
     */
    public function bulkDuplicate(Request $request): JsonResponse
    {
        $request->validate([
            'campaign_ids' => 'required|array',
            'campaign_ids.*' => 'exists:campaigns,id',
        ]);

        $userId = auth()->id() ?? 1;
        $campaigns = Campaign::whereIn('id', $request->campaign_ids)
            ->where('user_id', $userId)
            ->get();

        $duplicated = [];
        foreach ($campaigns as $campaign) {
            $newCampaign = $campaign->replicate();
            $newCampaign->name = $campaign->name . ' (Copy)';
            $newCampaign->status = 'draft';
            $newCampaign->scheduled_at = null;
            $newCampaign->sent_at = null;
            $newCampaign->save();

            // Copy subscriber lists
            $newCampaign->subscriberLists()->attach($campaign->subscriberLists->pluck('id'));
            $duplicated[] = $newCampaign->load(['template', 'subscriberLists']);
        }

        return response()->json($duplicated);
    }

    /**
     * Bulk archive campaigns.
     */
    public function bulkArchive(Request $request): JsonResponse
    {
        $request->validate([
            'campaign_ids' => 'required|array',
            'campaign_ids.*' => 'exists:campaigns,id',
        ]);

        $userId = auth()->id() ?? 1;
        Campaign::whereIn('id', $request->campaign_ids)
            ->where('user_id', $userId)
            ->update(['status' => 'cancelled']);

        return response()->json(['message' => 'Campaigns archived successfully']);
    }
}
