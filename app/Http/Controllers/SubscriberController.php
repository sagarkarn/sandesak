<?php

namespace App\Http\Controllers;

use App\Models\Subscriber;
use App\Models\SubscriberList;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class SubscriberController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        $userId = auth()->id() ?? 1; // Default to user ID 1 for testing
        $query = Subscriber::forUser($userId)
            ->with(['subscriberList']);

        // Apply filters
        if ($request->has('list_id')) {
            $query->where('subscriber_list_id', $request->list_id);
        }

        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->has('search') && !empty($request->search)) {
            $query->where(function ($q) use ($request) {
                $q->where('email', 'like', '%' . $request->search . '%')
                  ->orWhere('first_name', 'like', '%' . $request->search . '%')
                  ->orWhere('last_name', 'like', '%' . $request->search . '%');
            });
        }

        // Apply sorting
        $sortBy = $request->get('sort_by', 'created_at');
        $sortDirection = $request->get('sort_direction', 'desc');

        $query->orderBy($sortBy, $sortDirection);

        $subscribers = $query->paginate($request->get('per_page', 15));

        return response()->json($subscribers);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => 'required|email|unique:subscribers,email',
            'first_name' => 'nullable|string|max:255',
            'last_name' => 'nullable|string|max:255',
            'custom_fields' => 'nullable|array',
            'subscriber_list_id' => 'required|exists:subscriber_lists,id',
        ]);

        $validated['user_id'] = auth()->id() ?? 1;
        $validated['subscribed_at'] = now();

        // Ensure user owns the subscriber list
        $list = SubscriberList::find($validated['subscriber_list_id']);
        $userId = auth()->id() ?? 1;
        if ($list->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $subscriber = Subscriber::create($validated);

        return response()->json($subscriber->load('subscriberList'), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Subscriber $subscriber): JsonResponse
    {
        // Ensure user owns the subscriber
        $userId = auth()->id() ?? 1;
        if ($subscriber->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        return response()->json($subscriber->load('subscriberList'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Subscriber $subscriber): JsonResponse
    {
        // Ensure user owns the subscriber
        $userId = auth()->id() ?? 1;
        if ($subscriber->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'email' => 'sometimes|required|email|unique:subscribers,email,' . $subscriber->id,
            'first_name' => 'nullable|string|max:255',
            'last_name' => 'nullable|string|max:255',
            'custom_fields' => 'nullable|array',
            'status' => 'sometimes|required|in:active,unsubscribed,bounced,complained',
        ]);

        if (isset($validated['status']) && $validated['status'] === 'unsubscribed') {
            $validated['unsubscribed_at'] = now();
        }

        $subscriber->update($validated);

        return response()->json($subscriber->load('subscriberList'));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Subscriber $subscriber): JsonResponse
    {
        // Ensure user owns the subscriber
        $userId = auth()->id() ?? 1;
        if ($subscriber->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $subscriber->delete();

        return response()->json(['message' => 'Subscriber deleted successfully']);
    }

    /**
     * Import subscribers from CSV.
     */
    public function import(Request $request): JsonResponse
    {
        $request->validate([
            'file' => 'required|file|mimes:csv,txt|max:10240', // 10MB max
            'subscriber_list_id' => 'required|exists:subscriber_lists,id',
            'has_header' => 'boolean',
            'field_mapping' => 'required|array',
            'field_mapping.email' => 'required|string',
        ]);

        // Ensure user owns the subscriber list
        $list = SubscriberList::find($request->subscriber_list_id);
        if ($list->user_id !== auth()->id()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $file = $request->file('file');
        $path = $file->store('temp');

        try {
            $data = $this->parseCsvFile(Storage::path($path), $request->has_header ?? true);

            $mapping = $request->field_mapping;
            $imported = 0;
            $duplicates = 0;
            $errors = [];

            DB::beginTransaction();

            foreach ($data as $rowIndex => $row) {
                try {
                    $email = trim($row[$mapping['email']] ?? '');

                    if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
                        $errors[] = "Row " . ($rowIndex + 1) . ": Invalid email address";
                        continue;
                    }

                    // Check for duplicates
                    $existing = Subscriber::where('email', $email)
                        ->where('user_id', auth()->id() ?? 1)
                        ->first();

                    if ($existing) {
                        $duplicates++;
                        continue;
                    }

                    $subscriberData = [
                        'email' => $email,
                        'first_name' => isset($mapping['first_name']) ? trim($row[$mapping['first_name']] ?? '') : null,
                        'last_name' => isset($mapping['last_name']) ? trim($row[$mapping['last_name']] ?? '') : null,
                        'custom_fields' => [],
                        'subscriber_list_id' => $request->subscriber_list_id,
                        'user_id' => auth()->id() ?? 1,
                        'subscribed_at' => now(),
                    ];

                    // Add custom fields
                    foreach ($mapping as $field => $columnIndex) {
                        if (!in_array($field, ['email', 'first_name', 'last_name']) && isset($row[$columnIndex])) {
                            $subscriberData['custom_fields'][$field] = trim($row[$columnIndex]);
                        }
                    }

                    Subscriber::create($subscriberData);
                    $imported++;

                } catch (\Exception $e) {
                    $errors[] = "Row " . ($rowIndex + 1) . ": " . $e->getMessage();
                }
            }

            DB::commit();

            // Clean up temp file
            Storage::delete($path);

            return response()->json([
                'message' => 'Import completed',
                'imported' => $imported,
                'duplicates' => $duplicates,
                'errors' => $errors,
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Storage::delete($path);
            return response()->json(['error' => 'Import failed: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Export subscribers to CSV.
     */
    public function export($listId): JsonResponse
    {
        $list = SubscriberList::findOrFail($listId);

        // Ensure user owns the list
        $userId = auth()->id() ?? 1;
        if ($list->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $subscribers = Subscriber::where('subscriber_list_id', $listId)
            ->where('user_id', auth()->id() ?? 1)
            ->get();

        $filename = 'subscribers_' . $list->name . '_' . date('Y-m-d_H-i-s') . '.csv';

        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ];

        $callback = function () use ($subscribers) {
            $file = fopen('php://output', 'w');

            // Write headers
            fputcsv($file, ['Email', 'First Name', 'Last Name', 'Status', 'Subscribed At', 'Unsubscribed At']);

            // Write data
            foreach ($subscribers as $subscriber) {
                fputcsv($file, [
                    $subscriber->email,
                    $subscriber->first_name,
                    $subscriber->last_name,
                    $subscriber->status,
                    $subscriber->subscribed_at?->format('Y-m-d H:i:s'),
                    $subscriber->unsubscribed_at?->format('Y-m-d H:i:s'),
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    /**
     * Bulk delete subscribers.
     */
    public function bulkDelete(Request $request): JsonResponse
    {
        $request->validate([
            'subscriber_ids' => 'required|array',
            'subscriber_ids.*' => 'exists:subscribers,id',
        ]);

        Subscriber::whereIn('id', $request->subscriber_ids)
            ->where('user_id', auth()->id() ?? 1)
            ->delete();

        return response()->json(['message' => 'Subscribers deleted successfully']);
    }

    /**
     * Bulk unsubscribe subscribers.
     */
    public function bulkUnsubscribe(Request $request): JsonResponse
    {
        $request->validate([
            'subscriber_ids' => 'required|array',
            'subscriber_ids.*' => 'exists:subscribers,id',
        ]);

        Subscriber::whereIn('id', $request->subscriber_ids)
            ->where('user_id', auth()->id() ?? 1)
            ->update([
                'status' => 'unsubscribed',
                'unsubscribed_at' => now(),
            ]);

        return response()->json(['message' => 'Subscribers unsubscribed successfully']);
    }

    /**
     * Parse CSV file and return array of rows.
     */
    private function parseCsvFile(string $filePath, bool $hasHeader = true): array
    {
        $data = [];
        $handle = fopen($filePath, 'r');

        if ($handle === false) {
            throw new \Exception('Unable to open file');
        }

        // Skip BOM if present
        if (fgets($handle, 4) !== "\xef\xbb\xbf") {
            rewind($handle);
        }

        $rowIndex = 0;
        while (($row = fgetcsv($handle)) !== false) {
            if ($hasHeader && $rowIndex === 0) {
                $rowIndex++;
                continue;
            }

            $data[] = $row;
            $rowIndex++;
        }

        fclose($handle);
        return $data;
    }
}
