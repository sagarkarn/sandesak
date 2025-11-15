import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { useApi } from '@/hooks/use-api';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    Search,
    Plus,
    MoreHorizontal,
    Play,
    Calendar,
    Mail,
    Eye,
    MousePointer,
    Copy,
    Edit,
    Trash2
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
];

// Real API data is fetched below


export default function Campaigns() {
    const [selectedCampaigns, setSelectedCampaigns] = useState<number[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');

    // API call for campaigns
    const { data: campaignsData, loading, error, refetch } = useApi<{
        data: Array<{
            id: number;
            name: string;
            subject: string;
            status: string;
            sent_at: string | null;
            scheduled_at: string | null;
            metrics: {
                sent: number;
                delivered: number;
                opened: number;
                clicked: number;
            };
            subscriber_lists: Array<{
                id: number;
                name: string;
            }>;
            template?: {
                id: number;
                name: string;
            };
        }>;
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    }>(`/campaigns?status=${statusFilter}&search=${searchQuery}&per_page=15`);

    // Filter campaigns based on local filters (since API handles most filtering)
    const filteredCampaigns = campaignsData?.data || [];

    const handleBulkDuplicate = async () => {
        try {
            await fetch('/api/campaigns/bulk-duplicate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({ campaign_ids: selectedCampaigns }),
            });
            setSelectedCampaigns([]);
            refetch(); // Refresh the campaigns list
        } catch (error) {
            console.error('Failed to duplicate campaigns:', error);
        }
    };

    const handleBulkArchive = async () => {
        try {
            await fetch('/api/campaigns/bulk-archive', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({ campaign_ids: selectedCampaigns }),
            });
            setSelectedCampaigns([]);
            refetch(); // Refresh the campaigns list
        } catch (error) {
            console.error('Failed to archive campaigns:', error);
        }
    };

    const handleBulkDelete = async () => {
        try {
            await fetch('/api/campaigns/bulk-delete', {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({ campaign_ids: selectedCampaigns }),
            });
            setSelectedCampaigns([]);
            refetch(); // Refresh the campaigns list
        } catch (error) {
            console.error('Failed to delete campaigns:', error);
        }
    };

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedCampaigns(filteredCampaigns.map(campaign => campaign.id));
        } else {
            setSelectedCampaigns([]);
        }
    };

    const handleSelectCampaign = (campaignId: number, checked: boolean) => {
        if (checked) {
            setSelectedCampaigns(prev => [...prev, campaignId]);
        } else {
            setSelectedCampaigns(prev => prev.filter(id => id !== campaignId));
        }
    };

    const handleCampaignAction = async (campaignId: number, action: string) => {
        try {
            switch (action) {
                case 'duplicate':
                    await fetch(`/api/campaigns/${campaignId}/duplicate`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json',
                        },
                    });
                    // Refresh campaigns list
                    refetch();
                    break;
                case 'delete':
                    await fetch(`/api/campaigns/${campaignId}`, {
                        method: 'DELETE',
                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json',
                        },
                    });
                    // Refresh campaigns list
                    refetch();
                    break;
                case 'pause':
                    await fetch(`/api/campaigns/${campaignId}/pause`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json',
                        },
                    });
                    // Refresh campaigns list
                    refetch();
                    break;
                case 'resume':
                    await fetch(`/api/campaigns/${campaignId}/send`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json',
                        },
                    });
                    // Refresh campaigns list
                    refetch();
                    break;
                default:
                    break;
            }
        } catch (error) {
            console.error(`Error performing ${action} on campaign:`, error);
            // You could add toast notifications here for user feedback
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'sent':
                return <Badge className="bg-green-500">Sent</Badge>;
            case 'scheduled':
                return <Badge variant="secondary">Scheduled</Badge>;
            case 'sending':
                return <Badge className="bg-blue-500">Sending</Badge>;
            case 'paused':
                return <Badge variant="outline" className="text-orange-600 border-orange-600">Paused</Badge>;
            case 'draft':
                return <Badge variant="outline">Draft</Badge>;
            default:
                return <Badge variant="secondary">{status}</Badge>;
        }
    };

    const getTypeBadge = (type: string) => {
        const colors = {
            'one-time': 'bg-purple-500',
            'recurring': 'bg-indigo-500',
            'automated': 'bg-cyan-500',
            'promotional': 'bg-pink-500'
        };
        return <Badge className={colors[type as keyof typeof colors] || 'bg-gray-500'}>{type}</Badge>;
    };

    const calculateMetrics = (campaign: typeof filteredCampaigns[0]) => {
        const sent = campaign.metrics?.sent || 0;
        if (sent === 0) return { openRate: 0, clickRate: 0, conversionRate: 0 };

        return {
            openRate: Math.round(((campaign.metrics?.opened || 0) / sent) * 100),
            clickRate: Math.round(((campaign.metrics?.clicked || 0) / sent) * 100),
            conversionRate: 0 // We'll add this later when we implement conversions
        };
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Campaign Management" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Campaign Management</h1>
                        <p className="text-muted-foreground">
                            Create, schedule, and manage your email campaigns
                        </p>
                    </div>
                    <Button onClick={() => router.visit('/campaigns/create')} className="gap-2">
                        <Plus className="h-4 w-4" />
                        New Campaign
                    </Button>
                </div>

                {/* Stats Cards */}
                <div className="grid gap-4 md:grid-cols-5">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Campaigns</CardTitle>
                            <Mail className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{filteredCampaigns.length}</div>
                            <p className="text-xs text-muted-foreground">
                                All campaigns
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Active</CardTitle>
                            <Play className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {filteredCampaigns.filter(c => c.status === 'sending').length}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Currently sending
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Scheduled</CardTitle>
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {filteredCampaigns.filter(c => c.status === 'scheduled').length}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Ready to send
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Avg. Open Rate</CardTitle>
                            <Eye className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">32.4%</div>
                            <p className="text-xs text-muted-foreground">
                                +2.1% from last month
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Avg. Click Rate</CardTitle>
                            <MousePointer className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">4.8%</div>
                            <p className="text-xs text-muted-foreground">
                                +0.7% from last month
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <Tabs defaultValue="campaigns" className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="campaigns">All Campaigns</TabsTrigger>
                        <TabsTrigger value="analytics">Analytics</TabsTrigger>
                        <TabsTrigger value="automation">Automation</TabsTrigger>
                    </TabsList>

                    <TabsContent value="campaigns" className="space-y-4">
                        {/* Filters and Search */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Campaign List</CardTitle>
                                <CardDescription>
                                    Manage and monitor your email campaigns
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="relative flex-1 max-w-sm">
                                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                        <Input
                                            placeholder="Search campaigns..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="pl-10"
                                        />
                                    </div>
                                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                                        <SelectTrigger className="w-32">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Status</SelectItem>
                                            <SelectItem value="draft">Draft</SelectItem>
                                            <SelectItem value="scheduled">Scheduled</SelectItem>
                                            <SelectItem value="sending">Sending</SelectItem>
                                            <SelectItem value="sent">Sent</SelectItem>
                                            <SelectItem value="paused">Paused</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <Select value={typeFilter} onValueChange={setTypeFilter}>
                                        <SelectTrigger className="w-32">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Types</SelectItem>
                                            <SelectItem value="one-time">One-time</SelectItem>
                                            <SelectItem value="recurring">Recurring</SelectItem>
                                            <SelectItem value="automated">Automated</SelectItem>
                                            <SelectItem value="promotional">Promotional</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Bulk Actions */}
                                {selectedCampaigns.length > 0 && (
                                    <div className="flex items-center gap-2 mb-4 p-3 bg-muted rounded-lg">
                                        <span className="text-sm font-medium">
                                            {selectedCampaigns.length} campaign{selectedCampaigns.length > 1 ? 's' : ''} selected
                                        </span>
                                        <div className="flex gap-2 ml-auto">
                                            <Button variant="outline" size="sm" onClick={() => handleBulkDuplicate()}>
                                                <Copy className="h-4 w-4 mr-2" />
                                                Duplicate
                                            </Button>
                                            <Button variant="outline" size="sm" onClick={() => handleBulkArchive()}>
                                                Archive
                                            </Button>
                                            <Button variant="outline" size="sm" className="text-destructive" onClick={() => handleBulkDelete()}>
                                                <Trash2 className="h-4 w-4 mr-2" />
                                                Delete
                                            </Button>
                                        </div>
                                    </div>
                                )}

                                {/* Campaigns Table */}
                                <div className="rounded-md border">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="w-12">
                                                    <Checkbox
                                                        checked={selectedCampaigns.length === filteredCampaigns.length && filteredCampaigns.length > 0}
                                                        onCheckedChange={handleSelectAll}
                                                    />
                                                </TableHead>
                                                <TableHead>Campaign</TableHead>
                                                <TableHead>Template</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead>Recipients</TableHead>
                                                <TableHead>Open Rate</TableHead>
                                                <TableHead>Click Rate</TableHead>
                                                <TableHead>Scheduled</TableHead>
                                                <TableHead className="w-12"></TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {filteredCampaigns.map((campaign) => {
                                                const metrics = calculateMetrics(campaign);
                                                return (
                                                    <TableRow
                                                        key={campaign.id}
                                                        className="cursor-pointer hover:bg-muted/50"
                                                        onClick={() => router.visit(`/campaigns/${campaign.id}`)}
                                                    >
                                                        <TableCell onClick={(e) => e.stopPropagation()}>
                                                            <Checkbox
                                                                checked={selectedCampaigns.includes(campaign.id)}
                                                                onCheckedChange={(checked) => handleSelectCampaign(campaign.id, checked)}
                                                            />
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="space-y-1">
                                                                <div className="font-medium">{campaign.name}</div>
                                                                <div className="text-sm text-muted-foreground">
                                                                    {campaign.subject}
                                                                </div>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            {campaign.template?.name || '-'}
                                                        </TableCell>
                                                        <TableCell>{getStatusBadge(campaign.status)}</TableCell>
                                                        <TableCell>
                                                            <div className="text-sm">
                                                                {(campaign.metrics?.sent || 0).toLocaleString()}
                                                                {campaign.status === 'sending' && (
                                                                    <div className="text-xs text-muted-foreground">
                                                                        of {campaign.subscriber_lists?.reduce((total, list) => total + (list.subscribers_count || 0), 0).toLocaleString() || '0'}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-sm">{metrics.openRate}%</span>
                                                                <div className="w-12 bg-secondary rounded-full h-1.5">
                                                                    <div
                                                                        className="bg-primary h-1.5 rounded-full"
                                                                        style={{ width: `${Math.min(metrics.openRate, 100)}%` }}
                                                                    />
                                                                </div>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-sm">{metrics.clickRate}%</span>
                                                                <div className="w-12 bg-secondary rounded-full h-1.5">
                                                                    <div
                                                                        className="bg-primary h-1.5 rounded-full"
                                                                        style={{ width: `${Math.min(metrics.clickRate * 10, 100)}%` }}
                                                                    />
                                                                </div>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="text-sm text-muted-foreground">
                                                            {campaign.scheduledAt ?
                                                                new Date(campaign.scheduledAt).toLocaleDateString() :
                                                                '-'
                                                            }
                                                        </TableCell>
                                                        <TableCell>
                                                            <DropdownMenu>
                                                                <DropdownMenuTrigger asChild>
                                                                    <Button variant="ghost" size="sm">
                                                                        <MoreHorizontal className="h-4 w-4" />
                                                                    </Button>
                                                                </DropdownMenuTrigger>
                                                                <DropdownMenuContent align="end">
                                                                    <DropdownMenuItem asChild>
                                                                        <Link href={`/campaigns/${campaign.id}`}>
                                                                            <Eye className="h-4 w-4 mr-2" />
                                                                            View Details
                                                                        </Link>
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem onClick={() => router.visit(`/campaigns/${campaign.id}/edit`)}>
                                                                        <Edit className="h-4 w-4 mr-2" />
                                                                        Edit
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem onClick={() => handleCampaignAction(campaign.id, 'duplicate')}>
                                                                        <Copy className="h-4 w-4 mr-2" />
                                                                        Duplicate
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuSeparator />
                                                                    <DropdownMenuItem
                                                                        className="text-destructive"
                                                                        onClick={() => handleCampaignAction(campaign.id, 'delete')}
                                                                    >
                                                                        <Trash2 className="h-4 w-4 mr-2" />
                                                                        Delete
                                                                    </DropdownMenuItem>
                                                                </DropdownMenuContent>
                                                            </DropdownMenu>
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="analytics" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Campaign Analytics</CardTitle>
                                <CardDescription>
                                    Performance metrics and insights across all campaigns
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-center py-12 text-muted-foreground">
                                    Campaign analytics dashboard coming soon...
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="automation" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Automated Campaigns</CardTitle>
                                <CardDescription>
                                    Set up drip campaigns and automated email sequences
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-center py-12 text-muted-foreground">
                                    Automation workflow builder coming soon...
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>

            </div>
        </AppLayout>
    );
}
