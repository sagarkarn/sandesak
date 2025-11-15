<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\CampaignController;
use App\Http\Controllers\SubscriberController;
use App\Http\Controllers\SubscriberListController;
use App\Http\Controllers\TemplateController;
use App\Http\Controllers\EmailSettingController;
use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\AutomationController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

// Protected API routes - temporarily disabled for testing
Route::group([], function () {

    // Campaign routes
    Route::delete('campaigns/bulk-delete', [CampaignController::class, 'bulkDelete']);
    Route::post('campaigns/bulk-duplicate', [CampaignController::class, 'bulkDuplicate']);
    Route::post('campaigns/bulk-archive', [CampaignController::class, 'bulkArchive']);
    Route::apiResource('campaigns', CampaignController::class);
    Route::post('campaigns/{campaign}/duplicate', [CampaignController::class, 'duplicate']);
    Route::post('campaigns/{campaign}/send', [CampaignController::class, 'send']);
    Route::post('campaigns/{campaign}/pause', [CampaignController::class, 'pause']);
    Route::post('campaigns/{campaign}/cancel', [CampaignController::class, 'cancel']);

    // Subscriber routes
    Route::delete('subscribers/bulk-delete', [SubscriberController::class, 'bulkDelete']);
    Route::post('subscribers/bulk-unsubscribe', [SubscriberController::class, 'bulkUnsubscribe']);
    Route::apiResource('subscribers', SubscriberController::class);
    Route::post('subscribers/import', [SubscriberController::class, 'import']);
    Route::get('subscribers/export/{listId}', [SubscriberController::class, 'export']);

    // Subscriber List routes
    Route::apiResource('subscriber-lists', SubscriberListController::class);

    // Template routes
    Route::apiResource('templates', TemplateController::class);
    Route::post('templates/{template}/duplicate', [TemplateController::class, 'duplicate']);
    Route::get('templates/default/{type}', [TemplateController::class, 'getDefaults']);
    Route::get('templates/{template}/preview', [TemplateController::class, 'getPreview']);

    // Email Settings routes
    Route::apiResource('email-settings', EmailSettingController::class)->only(['index', 'store', 'update']);
    Route::post('email-settings/test-connection', [EmailSettingController::class, 'testConnection']);

    // Analytics routes
    Route::get('analytics/dashboard', [AnalyticsController::class, 'dashboard']);
    Route::get('analytics/campaigns/{campaign}', [AnalyticsController::class, 'campaign']);
    Route::get('analytics/subscribers', [AnalyticsController::class, 'subscribers']);

    // Automation routes
    Route::apiResource('automations', AutomationController::class);
    Route::post('automations/{automation}/activate', [AutomationController::class, 'activate']);
    Route::post('automations/{automation}/deactivate', [AutomationController::class, 'deactivate']);
    Route::get('automations/templates/list', [AutomationController::class, 'getTemplates']);

});
