import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { useApi } from '@/hooks/use-api';
import { Loader2 } from 'lucide-react';
import {
    ArrowLeft,
    Play,
    Pause,
    Square,
    MoreHorizontal,
    Eye,
    MousePointer,
    Users,
    TrendingUp,
    Calendar,
    Activity,
    Copy,
    Settings,
    Share,
    Download,
    CheckCircle,
    Mail
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Campaigns',
        href: '/campaigns',
    },
    {
        title: 'Campaign Details',
        href: '/campaigns',
    },
];

// Mock data - will be replaced with real API data
const campaigns = [
    {
        id: 1,
        name: 'Welcome Series - Week 1',
        subject: 'Welcome to Our Newsletter! 🎉',
        status: 'sent',
        type: 'automated',
        template: 'Welcome Email',
        scheduledAt: '2024-11-15T10:00:00Z',
        sentAt: '2024-11-15T10:05:00Z',
        completedAt: '2024-11-15T10:30:00Z',
        recipients: 2847,
        sent: 2847,
        delivered: 2798,
        opened: 894,
        clicked: 142,
        bounced: 49,
        unsubscribed: 12,
        complained: 3,
        openRate: 31.4,
        clickRate: 5.0,
        bounceRate: 1.7,
        unsubscribeRate: 0.4,
        complaintRate: 0.1,
        revenue: 2847,
        conversionRate: 3.2,
        abTestEnabled: false
    },
    {
        id: 2,
        name: 'Product Launch Newsletter',
        subject: 'Introducing Our New Product Line',
        status: 'scheduled',
        type: 'one-time',
        template: 'Product Launch',
        scheduledAt: '2024-11-20T14:00:00Z',
        sentAt: null,
        completedAt: null,
        recipients: 8923,
        sent: 0,
        delivered: 0,
        opened: 0,
        clicked: 0,
        bounced: 0,
        unsubscribed: 0,
        complained: 0,
        openRate: 0,
        clickRate: 0,
        bounceRate: 0,
        unsubscribeRate: 0,
        complaintRate: 0,
        revenue: 0,
        conversionRate: 0,
        abTestEnabled: false
    },
    {
        id: 3,
        name: 'Monthly Newsletter',
        subject: 'November Updates & Insights',
        status: 'draft',
        type: 'recurring',
        template: 'Monthly Newsletter',
        scheduledAt: null,
        sentAt: null,
        completedAt: null,
        recipients: 8923,
        sent: 0,
        delivered: 0,
        opened: 0,
        clicked: 0,
        bounced: 0,
        unsubscribed: 0,
        complained: 0,
        openRate: 0,
        clickRate: 0,
        bounceRate: 0,
        unsubscribeRate: 0,
        complaintRate: 0,
        revenue: 0,
        conversionRate: 0,
        abTestEnabled: false
    },
    {
        id: 4,
        name: 'Black Friday Sale',
        subject: '🎁 50% OFF Everything - Limited Time!',
        status: 'sending',
        type: 'promotional',
        template: 'Sale Promotion',
        scheduledAt: '2024-11-18T09:00:00Z',
        sentAt: '2024-11-18T09:00:00Z',
        completedAt: null,
        recipients: 12847,
        sent: 15420,
        delivered: 15234,
        opened: 4821,
        clicked: 892,
        bounced: 186,
        unsubscribed: 23,
        complained: 8,
        openRate: 31.2,
        clickRate: 5.8,
        bounceRate: 1.2,
        unsubscribeRate: 0.15,
        complaintRate: 0.05,
        revenue: 44560,
        conversionRate: 4.1,
        abTestEnabled: true
    },
    {
        id: 5,
        name: 'Re-engagement Campaign',
        subject: 'We Miss You! Here\'s What You Missed',
        status: 'paused',
        type: 'one-time',
        template: 'Re-engagement',
        scheduledAt: '2024-11-10T16:00:00Z',
        sentAt: '2024-11-10T16:00:00Z',
        completedAt: null,
        recipients: 690,
        sent: 892,
        delivered: 876,
        opened: 234,
        clicked: 45,
        bounced: 16,
        unsubscribed: 3,
        complained: 1,
        openRate: 26.7,
        clickRate: 5.1,
        bounceRate: 1.8,
        unsubscribeRate: 0.3,
        complaintRate: 0.1,
        revenue: 5400,
        conversionRate: 3.8,
        abTestEnabled: false
    }
];

const getCampaignById = (id: number) => {
    return campaigns.find(campaign => campaign.id === id) || campaigns[0];
};

const timelineEvents = [
    {
        id: 1,
        type: 'scheduled',
        title: 'Campaign Scheduled',
        description: 'Campaign was scheduled for delivery',
        timestamp: '2024-11-15T10:00:00Z',
        icon: Calendar,
        color: 'blue'
    },
    {
        id: 2,
        type: 'sent',
        title: 'Campaign Started',
        description: 'Campaign delivery began to 2,847 recipients',
        timestamp: '2024-11-15T10:05:00Z',
        icon: Mail,
        color: 'green'
    },
    {
        id: 3,
        type: 'completed',
        title: 'Campaign Completed',
        description: 'All emails have been delivered successfully',
        timestamp: '2024-11-15T10:30:00Z',
        icon: CheckCircle,
        color: 'green'
    },
    {
        id: 4,
        type: 'opened',
        title: 'First Opens Detected',
        description: '894 recipients have opened the email',
        timestamp: '2024-11-15T10:15:00Z',
        icon: Eye,
        color: 'blue'
    },
    {
        id: 5,
        type: 'clicked',
        title: 'First Clicks Recorded',
        description: '142 recipients clicked links in the email',
        timestamp: '2024-11-15T10:20:00Z',
        icon: MousePointer,
        color: 'purple'
    }
];

const topLinks = [
    { url: 'https://example.com/welcome', clicks: 89, uniqueClicks: 76, clickRate: 26.8 },
    { url: 'https://example.com/products', clicks: 34, uniqueClicks: 28, clickRate: 9.5 },
    { url: 'https://example.com/about', clicks: 19, uniqueClicks: 17, clickRate: 6.0 }
];

const deviceStats = [
    { device: 'Desktop', opens: 623, percentage: 69.7 },
    { device: 'Mobile', opens: 234, percentage: 26.2 },
    { device: 'Tablet', opens: 37, percentage: 4.1 }
];

const locationStats = [
    { country: 'United States', opens: 456, percentage: 51.0 },
    { country: 'United Kingdom', opens: 123, percentage: 13.7 },
    { country: 'Canada', opens: 98, percentage: 11.0 },
    { country: 'Australia', opens: 76, percentage: 8.5 },
    { country: 'Germany', opens: 54, percentage: 6.0 }
];

export default function CampaignShow() {
    const { id } = usePage().props as { id: number };
    const [selectedTab, setSelectedTab] = useState('overview');

    // Fetch real campaign data from API
    const { data: campaignData, loading, error } = useApi<{
        id: number;
        name: string;
        subject: string;
        from_name: string;
        from_email: string;
        content: string;
        status: string;
        scheduled_at: string | null;
        sent_at: string | null;
        subscriber_list_ids: number[];
        template_id: number | null;
        user_id: number;
        metrics?: {
            sent: number;
            delivered: number;
            opened: number;
            clicked: number;
        } | null;
        template?: {
            id: number;
            name: string;
        };
        subscriber_lists: Array<{
            id: number;
            name: string;
            subscribers_count?: number;
        }>;
    }>(`/campaigns/${id}`);

    // Handle loading state
    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Campaign Detail" />
                <div className="flex h-full flex-1 items-center justify-center">
                    <div className="flex items-center gap-2">
                        <Loader2 className="h-6 w-6 animate-spin" />
                        <span>Loading campaign details...</span>
                    </div>
                </div>
            </AppLayout>
        );
    }

    // Handle error state
    if (error) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Campaign Detail" />
                <div className="flex h-full flex-1 items-center justify-center">
                    <div className="text-center">
                        <p className="text-red-500 mb-4">Failed to load campaign data</p>
                        <Button onClick={() => window.location.reload()}>
                            Try Again
                        </Button>
                    </div>
                </div>
            </AppLayout>
        );
    }

    // Handle case where campaign data is not found
    if (!campaignData) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Campaign Detail" />
                <div className="flex h-full flex-1 items-center justify-center">
                    <div className="text-center">
                        <p className="text-muted-foreground mb-4">Campaign not found</p>
                        <Button asChild>
                            <Link href="/campaigns">Back to Campaigns</Link>
                        </Button>
                    </div>
                </div>
            </AppLayout>
        );
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'draft':
                return <Badge variant="outline">Draft</Badge>;
            case 'scheduled':
                return <Badge variant="secondary">Scheduled</Badge>;
            case 'sending':
                return <Badge className="bg-blue-500">Sending</Badge>;
            case 'completed':
                return <Badge className="bg-green-500">Completed</Badge>;
            case 'paused':
                return <Badge variant="outline" className="text-orange-600 border-orange-600">Paused</Badge>;
            case 'cancelled':
                return <Badge variant="destructive">Cancelled</Badge>;
            default:
                return <Badge variant="secondary">{status}</Badge>;
        }
    };

    const getStatusActions = () => {
        switch (campaignData.status) {
            case 'draft':
                return [
                    { label: 'Edit Campaign', icon: Settings, action: () => {} },
                    { label: 'Schedule Send', icon: Calendar, action: () => {} },
                    { label: 'Send Now', icon: Play, action: () => {} }
                ];
            case 'scheduled':
                return [
                    { label: 'Edit Schedule', icon: Settings, action: () => {} },
                    { label: 'Send Now', icon: Play, action: () => {} },
                    { label: 'Cancel Campaign', icon: Square, action: () => {} }
                ];
            case 'sending':
                return [
                    { label: 'Pause Campaign', icon: Pause, action: () => {} },
                    { label: 'View Progress', icon: Activity, action: () => {} }
                ];
            case 'completed':
                return [
                    { label: 'Duplicate Campaign', icon: Copy, action: () => {} },
                    { label: 'View Recipients', icon: Users, action: () => {} },
                    { label: 'Export Results', icon: Download, action: () => {} }
                ];
            case 'paused':
                return [
                    { label: 'Resume Campaign', icon: Play, action: () => {} },
                    { label: 'Cancel Campaign', icon: Square, action: () => {} }
                ];
            default:
                return [];
        }
    };

    const formatTimestamp = (timestamp: string) => {
        return new Date(timestamp).toLocaleString();
    };

    const calculateProgress = () => {
        if (campaignData.status === 'sent') return 100;
        if (campaignData.status === 'sending') return 75;
        if (campaignData.status === 'scheduled') return 25;
        return 0;
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Campaign: ${campaignData.name}`} />

            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/campaigns">
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Back to Campaigns
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">{campaignData.name}</h1>
                            <p className="text-muted-foreground">{campaignData.subject}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {getStatusBadge(campaignData.status)}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline">
                                    <MoreHorizontal className="h-4 w-4 mr-2" />
                                    Actions
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Campaign Actions</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                {getStatusActions().map((action, index) => (
                                    <DropdownMenuItem key={index} onClick={action.action}>
                                        <action.icon className="h-4 w-4 mr-2" />
                                        {action.label}
                                    </DropdownMenuItem>
                                ))}
                                <DropdownMenuSeparator />
                                <DropdownMenuItem>
                                    <Share className="h-4 w-4 mr-2" />
                                    Share Campaign
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                {/* Progress Bar for Active Campaigns */}
                {(campaignData.status === 'sending' || campaignData.status === 'scheduled') && (
                    <Card>
                        <CardContent className="pt-6">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Activity className="h-5 w-5 text-blue-500" />
                                        <span className="font-medium">Campaign Progress</span>
                                    </div>
                                    <span className="text-sm text-muted-foreground">
                                        {calculateProgress()}% complete
                                    </span>
                                </div>
                                <Progress value={calculateProgress()} className="h-2" />
                                <div className="grid grid-cols-3 gap-4 text-sm">
                                    <div>
                                        <div className="font-medium">{((campaignData.metrics?.sent || 0)).toLocaleString()}</div>
                                        <div className="text-muted-foreground">Sent</div>
                                    </div>
                                    <div>
                                        <div className="font-medium">{(campaignData.metrics?.opened || 0).toLocaleString()}</div>
                                        <div className="text-muted-foreground">Opened</div>
                                    </div>
                                    <div>
                                        <div className="font-medium">{(campaignData.metrics?.clicked || 0).toLocaleString()}</div>
                                        <div className="text-muted-foreground">Clicked</div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Key Metrics */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Recipients</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{campaignData.subscriber_lists?.reduce((total, list) => total + (list.subscribers_count || 0), 0).toLocaleString() || '0'}</div>
                            <p className="text-xs text-muted-foreground">
                                {(campaignData.metrics?.delivered || 0).toLocaleString()} delivered
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Open Rate</CardTitle>
                            <Eye className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{campaignData.metrics?.sent ? ((campaignData.metrics.opened / campaignData.metrics.sent) * 100).toFixed(1) : '0'}%</div>
                            <p className="text-xs text-muted-foreground">
                                {(campaignData.metrics?.opened || 0).toLocaleString()} opens
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Click Rate</CardTitle>
                            <MousePointer className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{campaignData.metrics?.sent ? ((campaignData.metrics.clicked / campaignData.metrics.sent) * 100).toFixed(1) : '0'}%</div>
                            <p className="text-xs text-muted-foreground">
                                {(campaignData.metrics?.clicked || 0).toLocaleString()} clicks
                            </p>
                        </CardContent>
                    </Card>

                </div>

                <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="performance">Performance</TabsTrigger>
                        <TabsTrigger value="recipients">Recipients</TabsTrigger>
                        <TabsTrigger value="timeline">Timeline</TabsTrigger>
                        <TabsTrigger value="settings">Settings</TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-6">
                        <div className="grid gap-6 lg:grid-cols-2">
                            {/* Campaign Details */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Campaign Details</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div>
                                            <Label className="text-sm font-medium">Status</Label>
                                            <div className="mt-1">{getStatusBadge(campaignData.status)}</div>
                                        </div>
                                        <div>
                                            <Label className="text-sm font-medium">Type</Label>
                                            <div className="mt-1">
                                                <Badge variant="outline" className="capitalize">
                                                    Email
                                                </Badge>
                                            </div>
                                        </div>
                                        <div>
                                            <Label className="text-sm font-medium">Template</Label>
                                            <div className="mt-1 text-sm">{campaignData.template?.name || 'No template'}</div>
                                        </div>
                                        <div>
                                            <Label className="text-sm font-medium">Scheduled</Label>
                                            <div className="mt-1 text-sm">
                                                {campaignData.scheduled_at ? formatTimestamp(campaignData.scheduled_at) : 'Not scheduled'}
                                            </div>
                                        </div>
                                        {campaignData.sent_at && (
                                            <div>
                                                <Label className="text-sm font-medium">Sent</Label>
                                                <div className="mt-1 text-sm">
                                                    {formatTimestamp(campaignData.sent_at)}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Performance Overview */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Performance Overview</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm">Delivery Rate</span>
                                            <span className="font-medium">
                                                {campaignData.metrics?.sent ? ((campaignData.metrics.delivered / campaignData.metrics.sent) * 100).toFixed(1) : '0'}%
                                            </span>
                                        </div>
                                        <Progress
                                            value={campaignData.metrics?.sent ? (campaignData.metrics.delivered / campaignData.metrics.sent) * 100 : 0}
                                            className="h-2"
                                        />
                                    </div>

                                    <Separator />

                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2">
                                                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                                                <span className="text-sm">Bounced</span>
                                            </div>
                                            <div className="text-lg font-bold">{campaignData.bounced}</div>
                                            <div className="text-xs text-muted-foreground">
                                                {campaignData.bounceRate}%
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2">
                                                <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                                                <span className="text-sm">Unsubscribed</span>
                                            </div>
                                            <div className="text-lg font-bold">{campaignData.unsubscribed}</div>
                                            <div className="text-xs text-muted-foreground">
                                                {campaignData.unsubscribeRate}%
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    <TabsContent value="performance" className="space-y-6">
                        <div className="grid gap-6 lg:grid-cols-2">
                            {/* Click Performance */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Top Performing Links</CardTitle>
                                    <CardDescription>Most clicked links in your campaign</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {topLinks.map((link, index) => (
                                            <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium truncate">{link.url}</p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {link.uniqueClicks} unique clicks
                                                    </p>
                                                </div>
                                                <div className="text-right ml-4">
                                                    <div className="font-bold">{link.clicks}</div>
                                                    <div className="text-xs text-muted-foreground">{link.clickRate}%</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Device Breakdown */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Device Breakdown</CardTitle>
                                    <CardDescription>Email opens by device type</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {deviceStats.map((device, index) => (
                                            <div key={index} className="space-y-2">
                                                <div className="flex items-center justify-between text-sm">
                                                    <span>{device.device}</span>
                                                    <span className="font-medium">
                                                        {device.opens} ({device.percentage}%)
                                                    </span>
                                                </div>
                                                <Progress value={device.percentage} className="h-2" />
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Geographic Performance */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Geographic Performance</CardTitle>
                                <CardDescription>Email opens by country</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {locationStats.map((location, index) => (
                                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-5 bg-muted rounded-sm flex items-center justify-center">
                                                    <span className="text-xs font-medium">
                                                        {location.country.slice(0, 2).toUpperCase()}
                                                    </span>
                                                </div>
                                                <span className="font-medium">{location.country}</span>
                                            </div>
                                            <div className="text-right">
                                                <div className="font-bold">{location.opens}</div>
                                                <div className="text-xs text-muted-foreground">{location.percentage}%</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="recipients" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Recipient Statistics</CardTitle>
                                <CardDescription>Detailed breakdown of campaign recipients</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid gap-6 md:grid-cols-3">
                                    <div className="text-center p-4 bg-green-50 rounded-lg">
                                        <div className="text-3xl font-bold text-green-600">{(campaignData.metrics?.delivered || 0).toLocaleString()}</div>
                                        <div className="text-sm text-green-800">Delivered</div>
                                        <div className="text-xs text-green-600 mt-1">
                                            {campaignData.metrics?.sent ? ((campaignData.metrics.delivered / campaignData.metrics.sent) * 100).toFixed(1) : '0'}%
                                        </div>
                                    </div>

                                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                                        <div className="text-3xl font-bold text-blue-600">{(campaignData.metrics?.opened || 0).toLocaleString()}</div>
                                        <div className="text-sm text-blue-800">Opened</div>
                                        <div className="text-xs text-blue-600 mt-1">
                                            {campaignData.metrics?.sent ? ((campaignData.metrics.opened / campaignData.metrics.sent) * 100).toFixed(1) : '0'}%
                                        </div>
                                    </div>

                                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                                        <div className="text-3xl font-bold text-purple-600">{(campaignData.metrics?.clicked || 0).toLocaleString()}</div>
                                        <div className="text-sm text-purple-800">Clicked</div>
                                        <div className="text-xs text-purple-600 mt-1">
                                            {campaignData.metrics?.sent ? ((campaignData.metrics.clicked / campaignData.metrics.sent) * 100).toFixed(1) : '0'}%
                                        </div>
                                    </div>
                                </div>

                                <Separator className="my-6" />

                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-3">
                                        <h4 className="font-medium">Delivery Issues</h4>
                                        <div className="space-y-2">
                                            <div className="flex justify-between text-sm">
                                                <span className="text-red-600">Bounced</span>
                                                <span>{campaignData.bounced}</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-orange-600">Unsubscribed</span>
                                                <span>{campaignData.unsubscribed}</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-yellow-600">Complaints</span>
                                                <span>{campaignData.complained}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <h4 className="font-medium">Performance Metrics</h4>
                                        <div className="space-y-2">
                                            <div className="flex justify-between text-sm">
                                                <span>Revenue Generated</span>
                                                <span className="font-medium">${campaignData.revenue}</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span>Conversion Rate</span>
                                                <span className="font-medium">{campaignData.conversionRate}%</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span>Avg. Order Value</span>
                                                <span className="font-medium">$89.50</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="timeline" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Campaign Timeline</CardTitle>
                                <CardDescription>Chronological events and activities for this campaign</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-6">
                                    {timelineEvents.map((event, index) => {
                                        const Icon = event.icon;
                                        return (
                                            <div key={event.id} className="flex gap-4">
                                                <div className="flex flex-col items-center">
                                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                                        event.color === 'green' ? 'bg-green-100 text-green-600' :
                                                        event.color === 'blue' ? 'bg-blue-100 text-blue-600' :
                                                        event.color === 'purple' ? 'bg-purple-100 text-purple-600' :
                                                        'bg-gray-100 text-gray-600'
                                                    }`}>
                                                        <Icon className="h-5 w-5" />
                                                    </div>
                                                    {index < timelineEvents.length - 1 && (
                                                        <div className="w-0.5 h-8 bg-muted mt-2"></div>
                                                    )}
                                                </div>
                                                <div className="flex-1 pb-8">
                                                    <div className="flex items-center justify-between">
                                                        <h4 className="font-medium">{event.title}</h4>
                                                        <span className="text-sm text-muted-foreground">
                                                            {formatTimestamp(event.timestamp)}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground mt-1">
                                                        {event.description}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="settings" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Campaign Settings</CardTitle>
                                <CardDescription>Manage campaign configuration and advanced options</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="grid gap-6 md:grid-cols-2">
                                    <div className="space-y-4">
                                        <div>
                                            <Label className="text-sm font-medium">Campaign Name</Label>
                                            <Input value={campaignData.name} className="mt-1" />
                                        </div>
                                        <div>
                                            <Label className="text-sm font-medium">Email Subject</Label>
                                            <Input value={campaignData.subject} className="mt-1" />
                                        </div>
                                        <div>
                                            <Label className="text-sm font-medium">Campaign Type</Label>
                                            <Badge variant="outline" className="mt-1 capitalize">
                                                {campaignData.type}
                                            </Badge>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div>
                                            <Label className="text-sm font-medium">Template Used</Label>
                                            <div className="mt-1 text-sm">{campaignData.template}</div>
                                        </div>
                                        <div>
                                            <Label className="text-sm font-medium">A/B Testing</Label>
                                            <div className="mt-1">
                                                {campaignData.abTestEnabled ? (
                                                    <Badge className="bg-purple-500">Enabled</Badge>
                                                ) : (
                                                    <Badge variant="secondary">Not Enabled</Badge>
                                                )}
                                            </div>
                                        </div>
                                        <div>
                                            <Label className="text-sm font-medium">Status</Label>
                                            <div className="mt-1">{getStatusBadge(campaignData.status)}</div>
                                        </div>
                                    </div>
                                </div>

                                <Separator />

                                <div className="flex items-center justify-between">
                                    <div>
                                        <h4 className="font-medium">Danger Zone</h4>
                                        <p className="text-sm text-muted-foreground">
                                            Irreversible actions for this campaign
                                        </p>
                                    </div>
                                    <div className="space-x-2">
                                        <Button variant="outline" size="sm" className="text-orange-600 border-orange-600">
                                            Pause Campaign
                                        </Button>
                                        <Button variant="outline" size="sm" className="text-red-600 border-red-600">
                                            Cancel Campaign
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </AppLayout>
    );
}
