import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import {
    BarChart3,
    TrendingUp,
    TrendingDown,
    Eye,
    MousePointer,
    Send,
    Mail,
    Download,
    Share
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Analytics',
        href: '/analytics',
    },
];

// Mock data - will be replaced with real API data
const overviewMetrics = [
    {
        title: 'Total Campaigns',
        value: '24',
        change: '+12%',
        changeType: 'positive' as const,
        icon: Mail,
        description: 'This month'
    },
    {
        title: 'Total Sent',
        value: '45,231',
        change: '+18%',
        changeType: 'positive' as const,
        icon: Send,
        description: 'Emails delivered'
    },
    {
        title: 'Avg. Open Rate',
        value: '32.4%',
        change: '-2.1%',
        changeType: 'negative' as const,
        icon: Eye,
        description: 'Across all campaigns'
    },
    {
        title: 'Avg. Click Rate',
        value: '4.8%',
        change: '+0.7%',
        changeType: 'positive' as const,
        icon: MousePointer,
        description: 'Click-through rate'
    }
];

const campaignPerformance = [
    {
        name: 'Welcome Series',
        sent: 2847,
        opens: 894,
        clicks: 142,
        conversions: 23,
        openRate: 31.4,
        clickRate: 5.0,
        status: 'completed'
    },
    {
        name: 'Product Launch',
        sent: 5210,
        opens: 1833,
        clicks: 312,
        conversions: 67,
        openRate: 35.2,
        clickRate: 6.0,
        status: 'completed'
    },
    {
        name: 'Monthly Newsletter',
        sent: 8923,
        opens: 2677,
        clicks: 428,
        conversions: 89,
        openRate: 30.0,
        clickRate: 4.8,
        status: 'completed'
    },
    {
        name: 'Holiday Sale',
        sent: 15420,
        opens: 5397,
        clicks: 1079,
        conversions: 215,
        openRate: 35.0,
        clickRate: 7.0,
        status: 'active'
    }
];

const timeRanges = ['Last 7 days', 'Last 30 days', 'Last 3 months', 'Last year'];

export default function Analytics() {
    const [selectedRange, setSelectedRange] = useState('Last 30 days');

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'active':
                return <Badge className="bg-green-500">Active</Badge>;
            case 'completed':
                return <Badge variant="secondary">Completed</Badge>;
            case 'draft':
                return <Badge variant="outline">Draft</Badge>;
            default:
                return <Badge variant="secondary">{status}</Badge>;
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Email Analytics" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Email Analytics</h1>
                        <p className="text-muted-foreground">
                            Comprehensive insights into your email marketing performance
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Select value={selectedRange} onValueChange={setSelectedRange}>
                            <SelectTrigger className="w-40">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {timeRanges.map((range) => (
                                    <SelectItem key={range} value={range}>
                                        {range}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Button variant="outline" className="gap-2">
                            <Download className="h-4 w-4" />
                            Export
                        </Button>
                        <Button variant="outline" className="gap-2">
                            <Share className="h-4 w-4" />
                            Share
                        </Button>
                    </div>
                </div>

                {/* Overview Metrics */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {overviewMetrics.map((metric) => {
                        const Icon = metric.icon;
                        return (
                            <Card key={metric.title}>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">
                                        {metric.title}
                                    </CardTitle>
                                    <Icon className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{metric.value}</div>
                                    <div className="flex items-center gap-1 text-xs">
                                        {metric.changeType === 'positive' ? (
                                            <TrendingUp className="h-3 w-3 text-green-500" />
                                        ) : (
                                            <TrendingDown className="h-3 w-3 text-red-500" />
                                        )}
                                        <span className={metric.changeType === 'positive' ? 'text-green-500' : 'text-red-500'}>
                                            {metric.change}
                                        </span>
                                        <span className="text-muted-foreground">{metric.description}</span>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                <Tabs defaultValue="overview" className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="campaigns">Campaign Performance</TabsTrigger>
                        <TabsTrigger value="audience">Audience Insights</TabsTrigger>
                        <TabsTrigger value="automation">Automation Analytics</TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-6">
                        {/* Performance Charts */}
                        <div className="grid gap-6 lg:grid-cols-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Email Performance Trends</CardTitle>
                                    <CardDescription>
                                        Open and click rates over time
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="h-80 flex items-center justify-center bg-muted/20 rounded-lg">
                                        <div className="text-center">
                                            <BarChart3 className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                                            <p className="text-muted-foreground">Interactive charts coming soon</p>
                                            <p className="text-sm text-muted-foreground mt-1">
                                                Real-time performance visualization
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Delivery & Engagement</CardTitle>
                                    <CardDescription>
                                        Email delivery success and engagement metrics
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                                <span className="text-sm">Delivered</span>
                                            </div>
                                            <span className="font-medium">98.7%</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                                                <span className="text-sm">Opened</span>
                                            </div>
                                            <span className="font-medium">32.4%</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                                                <span className="text-sm">Clicked</span>
                                            </div>
                                            <span className="font-medium">4.8%</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                                                <span className="text-sm">Bounced</span>
                                            </div>
                                            <span className="font-medium">1.3%</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                                                <span className="text-sm">Unsubscribed</span>
                                            </div>
                                            <span className="font-medium">0.8%</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Top Performing Campaigns */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Top Performing Campaigns</CardTitle>
                                <CardDescription>
                                    Your best performing email campaigns this month
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {campaignPerformance.slice(0, 3).map((campaign, index) => (
                                        <div key={campaign.name} className="flex items-center justify-between p-4 border rounded-lg">
                                            <div className="flex items-center gap-4">
                                                <div className="flex items-center justify-center w-8 h-8 bg-primary/10 rounded-full">
                                                    <span className="text-sm font-medium text-primary">#{index + 1}</span>
                                                </div>
                                                <div>
                                                    <h4 className="font-medium">{campaign.name}</h4>
                                                    <p className="text-sm text-muted-foreground">
                                                        {campaign.sent.toLocaleString()} sent • {campaign.opens} opens • {campaign.clicks} clicks
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="font-medium">{campaign.openRate}%</div>
                                                <div className="text-sm text-muted-foreground">open rate</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="campaigns" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Campaign Performance Details</CardTitle>
                                <CardDescription>
                                    Detailed analytics for each campaign
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {campaignPerformance.map((campaign) => (
                                        <div key={campaign.name} className="p-6 border rounded-lg">
                                            <div className="flex items-center justify-between mb-4">
                                                <div>
                                                    <h3 className="font-semibold text-lg">{campaign.name}</h3>
                                                    <p className="text-sm text-muted-foreground">
                                                        {campaign.sent.toLocaleString()} emails sent
                                                    </p>
                                                </div>
                                                {getStatusBadge(campaign.status)}
                                            </div>

                                            <div className="grid gap-4 md:grid-cols-4">
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-blue-600">{campaign.opens}</div>
                                                    <div className="text-sm text-muted-foreground">Opens</div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-green-600">{campaign.openRate}%</div>
                                                    <div className="text-sm text-muted-foreground">Open Rate</div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-purple-600">{campaign.clicks}</div>
                                                    <div className="text-sm text-muted-foreground">Clicks</div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-orange-600">{campaign.clickRate}%</div>
                                                    <div className="text-sm text-muted-foreground">Click Rate</div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="audience" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Audience Insights</CardTitle>
                                <CardDescription>
                                    Understand your subscriber behavior and engagement patterns
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-center py-12 text-muted-foreground">
                                    Advanced audience analytics with segmentation insights coming soon!
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="automation" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Automation Performance</CardTitle>
                                <CardDescription>
                                    Track the performance of your automated email sequences
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-center py-12 text-muted-foreground">
                                    Automation workflow analytics coming soon!
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </AppLayout>
    );
}
