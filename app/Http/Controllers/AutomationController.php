<?php

namespace App\Http\Controllers;

use App\Models\Automation;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AutomationController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        $userId = auth()->id() ?? 1; // Default to user ID 1 for testing
        $query = Automation::forUser($userId);

        // Apply filters
        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        $automations = $query->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 15));

        return response()->json($automations);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'trigger_type' => 'required|in:subscribe,unsubscribe,campaign_sent,tag_added,custom_event',
            'trigger_config' => 'nullable|array',
            'actions' => 'required|array',
            'actions.*.type' => 'required|string',
            'actions.*.config' => 'nullable|array',
            'conditions' => 'nullable|array',
            'is_active' => 'boolean',
        ]);

        $validated['user_id'] = auth()->id() ?? 1;
        $validated['status'] = ($validated['is_active'] ?? false) ? 'active' : 'inactive';

        $automation = Automation::create($validated);

        return response()->json($automation, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Automation $automation): JsonResponse
    {
        // Ensure user owns the automation
        $userId = auth()->id() ?? 1;
        if ($automation->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        return response()->json($automation);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Automation $automation): JsonResponse
    {
        // Ensure user owns the automation
        $userId = auth()->id() ?? 1;
        if ($automation->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'trigger_type' => 'sometimes|required|in:subscribe,unsubscribe,campaign_sent,tag_added,custom_event',
            'trigger_config' => 'nullable|array',
            'actions' => 'sometimes|required|array',
            'actions.*.type' => 'required|string',
            'actions.*.config' => 'nullable|array',
            'conditions' => 'nullable|array',
            'is_active' => 'boolean',
        ]);

        if (isset($validated['is_active'])) {
            $validated['status'] = $validated['is_active'] ? 'active' : 'inactive';
        }

        $automation->update($validated);

        return response()->json($automation);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Automation $automation): JsonResponse
    {
        // Ensure user owns the automation
        $userId = auth()->id() ?? 1;
        if ($automation->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $automation->delete();

        return response()->json(['message' => 'Automation deleted successfully']);
    }

    /**
     * Activate an automation.
     */
    public function activate(Automation $automation): JsonResponse
    {
        // Ensure user owns the automation
        $userId = auth()->id() ?? 1;
        if ($automation->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $automation->update([
            'status' => 'active',
            'is_active' => true,
        ]);

        return response()->json(['message' => 'Automation activated successfully']);
    }

    /**
     * Deactivate an automation.
     */
    public function deactivate(Automation $automation): JsonResponse
    {
        // Ensure user owns the automation
        $userId = auth()->id() ?? 1;
        if ($automation->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $automation->update([
            'status' => 'inactive',
            'is_active' => false,
        ]);

        return response()->json(['message' => 'Automation deactivated successfully']);
    }

    /**
     * Get automation templates.
     */
    public function getTemplates(): JsonResponse
    {
        $templates = [
            [
                'id' => 'welcome-series',
                'name' => 'Welcome Series',
                'description' => 'Send a series of welcome emails to new subscribers',
                'trigger_type' => 'subscribe',
                'actions' => [
                    ['type' => 'send_email', 'delay' => 0, 'template' => 'welcome-1'],
                    ['type' => 'send_email', 'delay' => 3, 'template' => 'welcome-2'],
                    ['type' => 'send_email', 'delay' => 7, 'template' => 'welcome-3'],
                ],
            ],
            [
                'id' => 'abandoned-cart',
                'name' => 'Abandoned Cart Recovery',
                'description' => 'Recover lost sales with automated cart abandonment emails',
                'trigger_type' => 'custom_event',
                'trigger_config' => ['event' => 'cart_abandoned'],
                'actions' => [
                    ['type' => 'send_email', 'delay' => 1, 'template' => 'cart-recovery-1'],
                    ['type' => 'send_email', 'delay' => 3, 'template' => 'cart-recovery-2'],
                ],
            ],
            [
                'id' => 'birthday-emails',
                'name' => 'Birthday Emails',
                'description' => 'Send personalized birthday emails to subscribers',
                'trigger_type' => 'custom_event',
                'trigger_config' => ['event' => 'birthday'],
                'actions' => [
                    ['type' => 'send_email', 'delay' => 0, 'template' => 'birthday'],
                ],
            ],
            [
                'id' => 'win-back',
                'name' => 'Win Back Inactive Subscribers',
                'description' => 'Re-engage subscribers who haven\'t opened emails recently',
                'trigger_type' => 'custom_event',
                'trigger_config' => ['event' => 'inactive_30_days'],
                'actions' => [
                    ['type' => 'send_email', 'delay' => 0, 'template' => 'win-back-1'],
                    ['type' => 'send_email', 'delay' => 7, 'template' => 'win-back-2'],
                ],
            ],
        ];

        return response()->json($templates);
    }
}
