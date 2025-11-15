<?php

namespace App\Http\Controllers;

use App\Models\Campaign;
use App\Models\Subscriber;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    /**
     * Get dashboard analytics.
     */
    public function dashboard(Request $request): JsonResponse
    {
        $userId = auth()->id() ?? 1;
        $dateRange = $request->get('date_range', 30); // days

        $startDate = now()->subDays($dateRange);

        // Campaign metrics
        $campaigns = Campaign::forUser($userId)->get();
        $totalCampaigns = $campaigns->count();
        $sentCampaigns = $campaigns->where('status', 'sent')->count();
        $draftCampaigns = $campaigns->where('status', 'draft')->count();

        // Subscriber metrics
        $totalSubscribers = Subscriber::forUser($userId)->count();
        $activeSubscribers = Subscriber::forUser($userId)->active()->count();
        $unsubscribedSubscribers = Subscriber::forUser($userId)->unsubscribed()->count();

        // Recent campaigns performance
        $recentCampaigns = Campaign::forUser($userId)
            ->where('created_at', '>=', $startDate)
            ->with('subscriberLists')
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get()
            ->map(function ($campaign) {
                return [
                    'id' => $campaign->id,
                    'name' => $campaign->name,
                    'status' => $campaign->status,
                    'sent_at' => $campaign->sent_at,
                    'subscriber_count' => $campaign->subscriberLists->sum(function ($list) {
                        return $list->subscribers()->count();
                    }),
                    'metrics' => $campaign->metrics ?? [
                        'sent' => 0,
                        'delivered' => 0,
                        'opened' => 0,
                        'clicked' => 0,
                    ]
                ];
            });

        // Monthly campaign sends (mock data for now)
        $monthlySends = [];
        for ($i = $dateRange - 1; $i >= 0; $i--) {
            $date = now()->subDays($i)->format('Y-m-d');
            $monthlySends[] = [
                'date' => $date,
                'sent' => rand(10, 100), // Mock data
                'opened' => rand(5, 50),
                'clicked' => rand(1, 20),
            ];
        }

        return response()->json([
            'overview' => [
                'total_campaigns' => $totalCampaigns,
                'sent_campaigns' => $sentCampaigns,
                'draft_campaigns' => $draftCampaigns,
                'total_subscribers' => $totalSubscribers,
                'active_subscribers' => $activeSubscribers,
                'unsubscribed_subscribers' => $unsubscribedSubscribers,
            ],
            'recent_campaigns' => $recentCampaigns,
            'monthly_sends' => $monthlySends,
        ]);
    }

    /**
     * Get campaign-specific analytics.
     */
    public function campaign(Campaign $campaign): JsonResponse
    {
        // Ensure user owns the campaign
        $userId = auth()->id() ?? 1;
        if ($campaign->user_id !== $userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        // Mock detailed analytics for the campaign
        $analytics = [
            'overview' => [
                'sent' => $campaign->metrics['sent'] ?? 0,
                'delivered' => $campaign->metrics['delivered'] ?? 0,
                'opened' => $campaign->metrics['opened'] ?? 0,
                'clicked' => $campaign->metrics['clicked'] ?? 0,
                'bounced' => $campaign->metrics['bounced'] ?? 0,
                'unsubscribed' => $campaign->metrics['unsubscribed'] ?? 0,
                'complained' => $campaign->metrics['complained'] ?? 0,
            ],
            'performance' => [
                'open_rate' => $this->calculateRate($campaign->metrics['opened'] ?? 0, $campaign->metrics['sent'] ?? 0),
                'click_rate' => $this->calculateRate($campaign->metrics['clicked'] ?? 0, $campaign->metrics['sent'] ?? 0),
                'bounce_rate' => $this->calculateRate($campaign->metrics['bounced'] ?? 0, $campaign->metrics['sent'] ?? 0),
                'unsubscribe_rate' => $this->calculateRate($campaign->metrics['unsubscribed'] ?? 0, $campaign->metrics['sent'] ?? 0),
            ],
            'timeline' => [], // Would contain hourly/daily metrics
        ];

        return response()->json($analytics);
    }

    /**
     * Get subscriber analytics.
     */
    public function subscribers(Request $request): JsonResponse
    {
        $userId = auth()->id() ?? 1;

        // Subscriber growth over time (mock data)
        $growth = [];
        for ($i = 29; $i >= 0; $i--) {
            $date = now()->subDays($i)->format('Y-m-d');
            $growth[] = [
                'date' => $date,
                'subscribed' => rand(0, 10),
                'unsubscribed' => rand(0, 3),
            ];
        }

        // Subscriber status breakdown
        $statusBreakdown = Subscriber::forUser($userId)
            ->select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->get()
            ->map(function ($item) {
                return [
                    'status' => $item->status,
                    'count' => $item->count,
                ];
            });

        return response()->json([
            'growth' => $growth,
            'status_breakdown' => $statusBreakdown,
        ]);
    }

    /**
     * Calculate percentage rate.
     */
    private function calculateRate(int $numerator, int $denominator): float
    {
        if ($denominator === 0) {
            return 0.0;
        }

        return round(($numerator / $denominator) * 100, 2);
    }
}
