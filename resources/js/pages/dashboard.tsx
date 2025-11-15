import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { useApi } from '@/hooks/use-api';
import {
    Mail,
    Users,
    TrendingUp,
    Eye,
    MousePointer,
    Send,
    Plus,
    Calendar,
    ArrowUpRight,
    ArrowDownRight,
    Target,
    Zap,
    Loader2
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

export default function Dashboard() {
    const { data: analyticsData, loading: analyticsLoading, error: analyticsError } = useApi<{
        overview: {
            total_campaigns: number;
            sent_campaigns: number;
            draft_campaigns: number;
            total_subscribers: number;
            active_subscribers: number;
            unsubscribed_subscribers: number;
        };
        recent_campaigns: Array<{
            id: number;
            name: string;
            status: string;
            sent_at: string | null;
            subscriber_count: number;
            metrics: {
                sent: number;
                delivered: number;
                opened: number;
                clicked: number;
            };
        }>;
        monthly_sends: Array<{
            date: string;
            sent: number;
            opened: number;
            clicked: number;
        }>;
    }>('/analytics/dashboard');

    // Generate stats from API data
    const stats = analyticsData ? [
        {
            title: 'Total Subscribers',
            value: analyticsData.overview.total_subscribers.toLocaleString(),
            change: '+12.5%', // This would come from API comparison
            changeType: 'positive' as const,
            icon: Users,
            description: `${analyticsData.overview.active_subscribers.toLocaleString()} active subscribers`
        },
        {
            title: 'Emails Sent',
            value: analyticsData.overview.sent_campaigns.toLocaleString(),
            change: '+8.2%',
            changeType: 'positive' as const,
            icon: Send,
            description: 'Campaigns sent'
        },
        {
            title: 'Open Rate',
            value: '32.4%', // This would be calculated from metrics
            change: '-2.1%',
            changeType: 'negative' as const,
            icon: Eye,
            description: 'Average open rate'
        },
        {
            title: 'Click Rate',
            value: '4.8%',
            change: '+0.7%',
            changeType: 'positive' as const,
            icon: MousePointer,
            description: 'Average click rate'
        }
    ] : [];

    // Transform recent campaigns data
    const recentCampaigns = analyticsData?.recent_campaigns.map(campaign => ({
        id: campaign.id,
        name: campaign.name,
        status: campaign.status,
        sent: campaign.metrics.sent,
        opens: campaign.metrics.opened,
        clicks: campaign.metrics.clicked,
        scheduled: campaign.sent_at
    })) || [];

    const quickActions = [
        {
            title: 'Create Campaign',
            description: 'Start a new email campaign',
            icon: Plus,
            href: '/campaigns/create',
            color: 'bg-blue-500'
        },
        {
            title: 'Import Subscribers',
            description: 'Add new subscribers to your lists',
            icon: Users,
            href: '/subscribers/import',
            color: 'bg-green-500'
        },
        {
            title: 'Design Template',
            description: 'Create or edit email templates',
            icon: Mail,
            href: '/templates/create',
            color: 'bg-purple-500'
        },
        {
            title: 'View Analytics',
            description: 'Check campaign performance',
            icon: TrendingUp,
            href: '/analytics',
            color: 'bg-orange-500'
        }
    ];

    if (analyticsLoading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Email Marketing Dashboard" />
                <div className="flex h-full flex-1 items-center justify-center">
                    <div className="flex items-center gap-2">
                        <Loader2 className="h-6 w-6 animate-spin" />
                        <span>Loading dashboard...</span>
                    </div>
                </div>
            </AppLayout>
        );
    }

    if (analyticsError) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Email Marketing Dashboard" />
                <div className="flex h-full flex-1 items-center justify-center">
                    <div className="text-center">
                        <p className="text-red-500 mb-4">Failed to load dashboard data</p>
                        <Button onClick={() => window.location.reload()}>
                            Try Again
                        </Button>
                    </div>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Email Marketing Dashboard" />

            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Email Marketing Dashboard</h1>
                        <p className="text-muted-foreground">
                            Monitor your campaigns, subscribers, and performance metrics
                        </p>
                    </div>
                    <Button asChild className="gap-2">
                        <Link href="/campaigns/create">
                            <Plus className="h-4 w-4" />
                            New Campaign
                        </Link>
                    </Button>
                </div>

                {/* Stats Grid */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {stats.map((stat) => {
                        const Icon = stat.icon;
                        return (
                            <Card key={stat.title} className="relative overflow-hidden">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">
                                        {stat.title}
                                    </CardTitle>
                                    <Icon className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{stat.value}</div>
                                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                        {stat.changeType === 'positive' ? (
                                            <ArrowUpRight className="h-3 w-3 text-green-500" />
                                        ) : (
                                            <ArrowDownRight className="h-3 w-3 text-red-500" />
                                        )}
                                        <span className={stat.changeType === 'positive' ? 'text-green-500' : 'text-red-500'}>
                                            {stat.change}
                                        </span>
                                        <span>{stat.description}</span>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Recent Campaigns */}
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Mail className="h-5 w-5" />
                                Recent Campaigns
                            </CardTitle>
                            <CardDescription>
                                Your latest email campaigns and their performance
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {recentCampaigns.map((campaign) => (
                                    <div key={campaign.id} className="flex items-center justify-between p-4 border rounded-lg">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <h4 className="font-medium">{campaign.name}</h4>
                                                <Badge
                                                    variant={campaign.status === 'sent' ? 'default' :
                                                           campaign.status === 'scheduled' ? 'secondary' : 'outline'}
                                                >
                                                    {campaign.status}
                                                </Badge>
                                            </div>
                                            {campaign.sent > 0 && (
                                                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                                    <span>{campaign.sent.toLocaleString()} sent</span>
                                                    <span>{Math.round((campaign.opens / campaign.sent) * 100)}% open rate</span>
                                                    <span>{Math.round((campaign.clicks / campaign.sent) * 100)}% click rate</span>
                                                </div>
                                            )}
                                            {campaign.scheduled && (
                                                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                                    <Calendar className="h-3 w-3" />
                                                    {campaign.scheduled}
                                                </div>
                                            )}
                                        </div>
                                        <Button variant="ghost" size="sm" asChild>
                                            <Link href={`/campaigns/${campaign.id}`}>
                                                View
                                            </Link>
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Quick Actions */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Zap className="h-5 w-5" />
                                Quick Actions
                            </CardTitle>
                            <CardDescription>
                                Common tasks to get you started
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-3">
                                {quickActions.map((action) => {
                                    const Icon = action.icon;
                                    return (
                                        <Button
                                            key={action.title}
                                            variant="outline"
                                            className="h-auto p-4 justify-start"
                                            asChild
                                        >
                                            <Link href={action.href}>
                                                <div className={`rounded-md p-2 ${action.color}`}>
                                                    <Icon className="h-4 w-4 text-white" />
                                                </div>
                                                <div className="ml-3 text-left">
                                                    <div className="font-medium">{action.title}</div>
                                                    <div className="text-sm text-muted-foreground">
                                                        {action.description}
                                                    </div>
                                                </div>
                                            </Link>
                                        </Button>
                                    );
                                })}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Performance Overview */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Target className="h-5 w-5" />
                            Performance Overview
                        </CardTitle>
                        <CardDescription>
                            Key performance indicators for your email marketing efforts
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-6 md:grid-cols-3">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                    <span>Subscriber Growth</span>
                                    <span className="font-medium">+15.3%</span>
                                </div>
                                <Progress value={78} className="h-2" />
                                <p className="text-xs text-muted-foreground">
                                    1,847 new subscribers this month
                                </p>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                    <span>Email Engagement</span>
                                    <span className="font-medium">32.4%</span>
                                </div>
                                <Progress value={32} className="h-2" />
                                <p className="text-xs text-muted-foreground">
                                    Average open rate across campaigns
                                </p>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                    <span>Conversion Rate</span>
                                    <span className="font-medium">4.8%</span>
                                </div>
                                <Progress value={48} className="h-2" />
                                <p className="text-xs text-muted-foreground">
                                    Emails leading to conversions
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
