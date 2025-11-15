import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Save,
    AlertTriangle,
    CheckCircle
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
        title: 'Edit Campaign',
        href: '/campaigns/1/edit',
    },
];

// Mock campaign data - will be replaced with API call
const mockCampaignData = {
    id: 1,
    name: 'Welcome Series - Week 1',
    subject: 'Welcome to Our Newsletter! 🎉',
    fromName: 'Acme Company',
    fromEmail: 'hello@acme.com',
    replyToEmail: 'support@acme.com',
    template: 'Welcome Email',
    status: 'sent',
    type: 'automated',
    scheduledAt: '2024-11-15T10:00:00Z',
    sentAt: '2024-11-15T10:05:00Z',
    recipients: 2847,
    sent: 2847,
    delivered: 2798,
    opens: 894,
    clicks: 142
};

const templates = [
    { id: 1, name: 'Welcome Email', category: 'Onboarding' },
    { id: 2, name: 'Product Launch', category: 'Promotional' },
    { id: 3, name: 'Monthly Newsletter', category: 'Newsletter' },
    { id: 4, name: 'Sale Promotion', category: 'Promotional' },
    { id: 5, name: 'Re-engagement', category: 'Retention' },
];


export default function EditCampaign() {
    const { params } = usePage().props as { params?: { id?: string } };
    const campaignId = params?.id || '1';

    const [campaignData, setCampaignData] = useState({
        name: '',
        subject: '',
        fromName: '',
        fromEmail: '',
        replyToEmail: '',
        templateId: '',
        status: 'draft'
    });

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);

    // Load campaign data
    useEffect(() => {
        // Simulate API call
        setTimeout(() => {
            setCampaignData({
                name: mockCampaignData.name,
                subject: mockCampaignData.subject,
                fromName: mockCampaignData.fromName,
                fromEmail: mockCampaignData.fromEmail,
                replyToEmail: mockCampaignData.replyToEmail,
                templateId: mockCampaignData.template.toLowerCase().replace(' ', '-'),
                status: mockCampaignData.status
            });
            setIsLoading(false);
        }, 1000);
    }, [campaignId]);

    const updateCampaignData = (field: string, value: string) => {
        setCampaignData(prev => ({ ...prev, [field]: value }));
        setSaveSuccess(false);
    };

    const handleSave = async () => {
        setIsSaving(true);
        setSaveSuccess(false);

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));

        setIsSaving(false);
        setSaveSuccess(true);

        // Hide success message after 3 seconds
        setTimeout(() => setSaveSuccess(false), 3000);
    };

    const handleDuplicate = () => {
        router.visit(`/campaigns/create?duplicate=${campaignId}`);
    };

    const canEdit = () => {
        // Only allow editing if campaign is in draft or scheduled status
        return ['draft', 'scheduled'].includes(campaignData.status);
    };

    if (isLoading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Edit Campaign" />
                <div className="flex h-full flex-1 flex-col gap-6 p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Edit Campaign</h1>
                            <p className="text-muted-foreground">Loading campaign details...</p>
                        </div>
                    </div>
                    <div className="space-y-4">
                        <Card className="animate-pulse">
                            <CardContent className="p-6">
                                <div className="space-y-4">
                                    <div className="h-4 bg-muted rounded w-1/4"></div>
                                    <div className="h-8 bg-muted rounded w-3/4"></div>
                                    <div className="h-4 bg-muted rounded w-1/2"></div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit: ${campaignData.name}`} />

            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href={`/campaigns/${campaignId}`}>
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Back to Campaign
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Edit Campaign</h1>
                            <p className="text-muted-foreground">
                                Make changes to your campaign settings and content
                            </p>
                        </div>
                        <Badge variant={campaignData.status === 'sent' ? 'secondary' : 'default'}>
                            {campaignData.status.charAt(0).toUpperCase() + campaignData.status.slice(1)}
                        </Badge>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button variant="outline" onClick={handleDuplicate}>
                            Duplicate
                        </Button>
                        <Button onClick={handleSave} disabled={isSaving || !canEdit()}>
                            <Save className="h-4 w-4 mr-2" />
                            {isSaving ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </div>
                </div>

                {/* Success Message */}
                {saveSuccess && (
                    <Alert className="border-green-200 bg-green-50">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <AlertDescription className="text-green-800">
                            Campaign updated successfully!
                        </AlertDescription>
                    </Alert>
                )}

                {/* Edit Restriction Warning */}
                {!canEdit() && (
                    <Alert className="border-orange-200 bg-orange-50">
                        <AlertTriangle className="h-4 w-4 text-orange-600" />
                        <AlertDescription className="text-orange-800">
                            This campaign has already been sent and cannot be edited. You can duplicate it to create a new version.
                        </AlertDescription>
                    </Alert>
                )}

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Basic Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Basic Information</CardTitle>
                                <CardDescription>
                                    Update your campaign's core details
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Campaign Name</Label>
                                        <Input
                                            id="name"
                                            value={campaignData.name}
                                            onChange={(e) => updateCampaignData('name', e.target.value)}
                                            disabled={!canEdit()}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="subject">Email Subject</Label>
                                        <Input
                                            id="subject"
                                            value={campaignData.subject}
                                            onChange={(e) => updateCampaignData('subject', e.target.value)}
                                            disabled={!canEdit()}
                                        />
                                    </div>
                                </div>

                                <Separator />

                                <div className="grid gap-4 md:grid-cols-3">
                                    <div className="space-y-2">
                                        <Label htmlFor="fromName">From Name</Label>
                                        <Input
                                            id="fromName"
                                            value={campaignData.fromName}
                                            onChange={(e) => updateCampaignData('fromName', e.target.value)}
                                            disabled={!canEdit()}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="fromEmail">From Email</Label>
                                        <Input
                                            id="fromEmail"
                                            type="email"
                                            value={campaignData.fromEmail}
                                            onChange={(e) => updateCampaignData('fromEmail', e.target.value)}
                                            disabled={!canEdit()}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="replyToEmail">Reply-To Email</Label>
                                        <Input
                                            id="replyToEmail"
                                            type="email"
                                            value={campaignData.replyToEmail}
                                            onChange={(e) => updateCampaignData('replyToEmail', e.target.value)}
                                            disabled={!canEdit()}
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Template Selection */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Email Template</CardTitle>
                                <CardDescription>
                                    Choose or change the template for this campaign
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="template">Template</Label>
                                        <Select
                                            value={campaignData.templateId}
                                            onValueChange={(value) => updateCampaignData('templateId', value)}
                                            disabled={!canEdit()}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a template" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {templates.map((template) => (
                                                    <SelectItem key={template.id} value={template.name.toLowerCase().replace(' ', '-')}>
                                                        {template.name} ({template.category})
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {canEdit() && (
                                        <Button variant="outline" className="w-full">
                                            Edit Template Content
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Campaign Stats */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Campaign Stats</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid gap-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Recipients</span>
                                        <span className="font-medium">{mockCampaignData.recipients.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Sent</span>
                                        <span className="font-medium">{mockCampaignData.sent.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Delivered</span>
                                        <span className="font-medium">{mockCampaignData.delivered.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Opens</span>
                                        <span className="font-medium">{mockCampaignData.opens.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Clicks</span>
                                        <span className="font-medium">{mockCampaignData.clicks.toLocaleString()}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Quick Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Quick Actions</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <Button variant="outline" className="w-full justify-start" asChild>
                                    <Link href={`/campaigns/${campaignId}`}>
                                        View Campaign Details
                                    </Link>
                                </Button>
                                <Button variant="outline" className="w-full justify-start" onClick={handleDuplicate}>
                                    Duplicate Campaign
                                </Button>
                                <Button variant="outline" className="w-full justify-start text-orange-600" disabled={campaignData.status !== 'sending'}>
                                    Pause Campaign
                                </Button>
                                <Button variant="outline" className="w-full justify-start text-red-600" disabled={campaignData.status === 'sent'}>
                                    Cancel Campaign
                                </Button>
                            </CardContent>
                        </Card>

                        {/* Campaign Timeline */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Timeline</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex gap-3">
                                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                                    <div className="flex-1">
                                        <div className="text-sm font-medium">Campaign Created</div>
                                        <div className="text-xs text-muted-foreground">Nov 14, 2024</div>
                                    </div>
                                </div>
                                {mockCampaignData.sentAt && (
                                    <div className="flex gap-3">
                                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                                        <div className="flex-1">
                                            <div className="text-sm font-medium">Campaign Sent</div>
                                            <div className="text-xs text-muted-foreground">
                                                {new Date(mockCampaignData.sentAt).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </div>
                                )}
                                {saveSuccess && (
                                    <div className="flex gap-3">
                                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                                        <div className="flex-1">
                                            <div className="text-sm font-medium">Campaign Updated</div>
                                            <div className="text-xs text-muted-foreground">Just now</div>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
