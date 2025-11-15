<?php

namespace App\Http\Controllers;

use App\Models\EmailSetting;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Mail;

class EmailSettingController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        $userId = auth()->id() ?? 1;
        $settings = EmailSetting::where('user_id', $userId)->first();

        if (!$settings) {
            return response()->json(null);
        }

        return response()->json($settings);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'smtp_host' => 'nullable|string|max:255',
            'smtp_port' => 'required|integer|min:1|max:65535',
            'smtp_username' => 'nullable|string|max:255',
            'smtp_password' => 'nullable|string|max:255',
            'smtp_encryption' => 'required|in:tls,ssl',
            'from_email' => 'nullable|email|max:255',
            'from_name' => 'nullable|string|max:255',
            'enable_tracking' => 'boolean',
            'enable_unsubscribe' => 'boolean',
            'unsubscribe_url' => 'nullable|url',
            'webhooks' => 'nullable|array',
        ]);

        $validated['user_id'] = auth()->id() ?? 1;

        $settings = EmailSetting::create($validated);

        return response()->json($settings, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        // Not used - only one settings record per user
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, EmailSetting $emailSetting): JsonResponse
    {
        // Ensure user owns the settings
        $userId = auth()->id() ?? 1;
        if ($emailSetting->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'smtp_host' => 'nullable|string|max:255',
            'smtp_port' => 'sometimes|required|integer|min:1|max:65535',
            'smtp_username' => 'nullable|string|max:255',
            'smtp_password' => 'nullable|string|max:255',
            'smtp_encryption' => 'sometimes|required|in:tls,ssl',
            'from_email' => 'nullable|email|max:255',
            'from_name' => 'nullable|string|max:255',
            'enable_tracking' => 'boolean',
            'enable_unsubscribe' => 'boolean',
            'unsubscribe_url' => 'nullable|url',
            'webhooks' => 'nullable|array',
        ]);

        $emailSetting->update($validated);

        return response()->json($emailSetting);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        // Not used - settings are not deleted
    }

    /**
     * Test SMTP connection.
     */
    public function testConnection(Request $request): JsonResponse
    {
        $userId = auth()->id() ?? 1;
        $settings = EmailSetting::where('user_id', $userId)->first();

        if (!$settings) {
            return response()->json(['error' => 'Email settings not configured'], 400);
        }

        try {
            // Configure mail dynamically
            config([
                'mail.mailers.smtp.host' => $settings->smtp_host,
                'mail.mailers.smtp.port' => $settings->smtp_port,
                'mail.mailers.smtp.username' => $settings->smtp_username,
                'mail.mailers.smtp.password' => $settings->smtp_password,
                'mail.mailers.smtp.encryption' => $settings->smtp_encryption,
            ]);

            // Try to send a test email
            Mail::raw('Test email from Laravel Email Marketing', function ($message) use ($settings) {
                $message->to($settings->from_email)
                        ->subject('SMTP Test Connection');
            });

            return response()->json(['message' => 'SMTP connection successful']);

        } catch (\Exception $e) {
            return response()->json(['error' => 'SMTP connection failed: ' . $e->getMessage()], 400);
        }
    }
}
