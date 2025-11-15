<?php

namespace App\Http\Controllers;

use App\Models\Template;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class TemplateController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        $userId = auth()->id() ?? 1; // Default to user ID 1 for testing
        $query = Template::forUser($userId);

        // Apply filters
        if ($request->has('type') && $request->type !== 'all') {
            $query->where('type', $request->type);
        }

        if ($request->has('search') && !empty($request->search)) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }

        $templates = $query->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 15));

        return response()->json($templates);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'type' => 'required|in:email,automation',
            'structure' => 'nullable|array',
            'html_content' => 'nullable|string',
            'text_content' => 'nullable|string',
            'is_default' => 'boolean',
        ]);

        $validated['user_id'] = auth()->id() ?? 1;

        $template = Template::create($validated);

        return response()->json($template, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Template $template): JsonResponse
    {
        // Ensure user owns the template
        $userId = auth()->id() ?? 1;
        if ($template->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        return response()->json($template);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Template $template): JsonResponse
    {
        // Ensure user owns the template
        $userId = auth()->id() ?? 1;
        if ($template->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'type' => 'sometimes|required|in:email,automation',
            'structure' => 'nullable|array',
            'html_content' => 'nullable|string',
            'text_content' => 'nullable|string',
            'is_default' => 'boolean',
        ]);

        $template->update($validated);

        return response()->json($template);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Template $template): JsonResponse
    {
        // Ensure user owns the template
        $userId = auth()->id() ?? 1;
        if ($template->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $template->delete();

        return response()->json(['message' => 'Template deleted successfully']);
    }

    /**
     * Duplicate a template.
     */
    public function duplicate(Template $template): JsonResponse
    {
        // Ensure user owns the template
        $userId = auth()->id() ?? 1;
        if ($template->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $newTemplate = $template->replicate();
        $newTemplate->name = $template->name . ' (Copy)';
        $newTemplate->is_default = false;
        $newTemplate->save();

        return response()->json($newTemplate);
    }

    /**
     * Get default templates by type.
     */
    public function getDefaults($type): JsonResponse
    {
        $templates = Template::where('type', $type)
            ->where('is_default', true)
            ->orderBy('name')
            ->get();

        return response()->json($templates);
    }
}
