import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { useApi } from '@/hooks/use-api';
import {
    ArrowLeft,
    ArrowRight,
    Users,
    Palette,
    Clock,
    Send,
    CheckCircle,
    Sparkles,
    Target,
    Eye,
    Calendar,
    FileText,
    Image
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
        title: 'Create Campaign',
        href: '/campaigns/create',
    },
];

// API data will be used inside the component

type CampaignData = {
    name: string;
    subject: string;
    fromName: string;
    fromEmail: string;
    replyToEmail: string;
    templateId: string;
    subscriberListIds: number[];
    scheduleType: 'now' | 'later' | 'draft';
    scheduledDate: string;
    scheduledTime: string;
    aBTestEnabled: boolean;
    aBTestType: 'subject' | 'content';
    aBTestSubjectVariations: string[];
    trackingEnabled: boolean;
};

const steps = [
    { id: 1, title: 'Campaign Details', description: 'Basic information and settings' },
    { id: 2, title: 'Choose Template', description: 'Select or create your email design' },
    { id: 3, title: 'Select Audience', description: 'Choose who will receive your campaign' },
    { id: 4, title: 'Schedule & Send', description: 'Set timing and delivery options' },
    { id: 5, title: 'Review & Launch', description: 'Final review before sending' }
];

export default function CreateCampaign() {
    // API calls for data
    const { data: templatesData } = useApi<{
        data: Array<{
            id: number;
            name: string;
            description?: string;
            type: string;
        }>;
    }>('/templates?type=email');

    const { data: subscriberListsData } = useApi<{
        data: Array<{
            id: number;
            name: string;
            subscribers_count?: number;
        }>;
    }>('/subscriber-lists');

    // Use API data instead of mock data
    const templates = templatesData?.data || [];
    const subscriberLists = subscriberListsData?.data || [];

    const [currentStep, setCurrentStep] = useState(1);
    const [campaignData, setCampaignData] = useState<CampaignData>({
        name: 'Test Campaign',
        subject: 'Welcome to our newsletter!',
        fromName: 'Newsletter Team',
        fromEmail: 'newsletter@company.com',
        replyToEmail: '',
        templateId: '',
        subscriberListIds: [],
        scheduleType: 'draft',
        scheduledDate: '',
        scheduledTime: '',
        aBTestEnabled: false,
        aBTestType: 'subject',
        aBTestSubjectVariations: [''],
        trackingEnabled: true
    });

    const [selectedTemplate, setSelectedTemplate] = useState<number | null>(null);

    // Debug logging for campaignData changes
    useEffect(() => {
        console.log('campaignData changed:', campaignData);
        console.log('canProceedToNext result:', canProceedToNext());
    }, [campaignData]);

    const updateCampaignData = <K extends keyof CampaignData>(field: K, value: CampaignData[K]) => {
        console.log('updateCampaignData called:', field, value);
        setCampaignData(prev => {
            const newData = { ...prev, [field]: value };
            console.log('New campaignData:', newData);
            return newData;
        });
    };

    const nextStep = () => {
        if (currentStep < steps.length) {
            setCurrentStep(currentStep + 1);
        }
    };

    const prevStep = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1);
        }
    };

    const handleCreateCampaign = async () => {
        try {
            const campaignPayload = {
                name: campaignData.name,
                subject: campaignData.subject,
                from_name: campaignData.fromName,
                from_email: campaignData.fromEmail,
                content: campaignData.content,
                template_id: campaignData.templateId ? parseInt(campaignData.templateId) : null,
                subscriber_list_ids: campaignData.subscriberListIds,
                scheduled_at: campaignData.scheduleType === 'later' ? campaignData.scheduledDate : null,
            };

            const response = await fetch('/api/campaigns', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify(campaignPayload),
            });

            if (response.ok) {
                router.visit('/campaigns');
            } else {
                console.error('Failed to create campaign');
            }
        } catch (error) {
            console.error('Error creating campaign:', error);
        }
    };

        const canProceedToNext = () => {
            switch (currentStep) {
                case 1: {
                    const trimmedName = campaignData.name.trim();
                    const trimmedSubject = campaignData.subject.trim();
                    const trimmedFromName = campaignData.fromName.trim();
                    const trimmedFromEmail = campaignData.fromEmail.trim();
                    const result = !!(trimmedName && trimmedSubject && trimmedFromName && trimmedFromEmail);
                    console.log('canProceedToNext step 1:', {
                        name: campaignData.name,
                        subject: campaignData.subject,
                        fromName: campaignData.fromName,
                        fromEmail: campaignData.fromEmail,
                        trimmedName,
                        trimmedSubject,
                        trimmedFromName,
                        trimmedFromEmail,
                        result
                    });
                    return !!(trimmedName && trimmedSubject && trimmedFromName && trimmedFromEmail);
                }
            case 2:
                return selectedTemplate !== null;
            case 3:
                return campaignData.subscriberListIds.length > 0;
            case 4:
                return true;
            case 5:
                return true;
            default:
                return false;
        }
    };

    const renderStepIndicator = () => (
        <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
                {steps.map((step, index) => (
                    <div key={step.id} className="flex items-center">
                        <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                            currentStep > step.id
                                ? 'bg-primary border-primary text-primary-foreground'
                                : currentStep === step.id
                                ? 'border-primary text-primary'
                                : 'border-muted-foreground/30 text-muted-foreground'
                        }`}>
                            {currentStep > step.id ? (
                                <CheckCircle className="h-5 w-5" />
                            ) : (
                                <span className="text-sm font-medium">{step.id}</span>
                            )}
                        </div>
                        {index < steps.length - 1 && (
                            <div className={`flex-1 h-0.5 mx-4 ${
                                currentStep > step.id ? 'bg-primary' : 'bg-muted-foreground/30'
                            }`} />
                        )}
                    </div>
                ))}
            </div>
            <div className="text-center">
                <h2 className="text-lg font-semibold">{steps[currentStep - 1].title}</h2>
                <p className="text-muted-foreground">{steps[currentStep - 1].description}</p>
            </div>
        </div>
    );

    const renderStepContent = () => {
        switch (currentStep) {
            case 1:
                return (
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Campaign Information</CardTitle>
                                <CardDescription>
                                    Set up the basic details for your email campaign
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="campaignName">Campaign Name *</Label>
                                        <Input
                                            id="campaignName"
                                            placeholder="My Awesome Campaign"
                                            value={campaignData.name}
                                            onChange={(e) => updateCampaignData('name', e.target.value)}
                                        />
                                        <p className="text-xs text-muted-foreground">
                                            Internal name for your reference
                                        </p>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="campaignSubject">Email Subject *</Label>
                                        <Input
                                            id="campaignSubject"
                                            placeholder="Exciting news inside! 📧"
                                            value={campaignData.subject}
                                            onChange={(e) => updateCampaignData('subject', e.target.value)}
                                        />
                                        <p className="text-xs text-muted-foreground">
                                            Appears in recipient's inbox
                                        </p>
                                    </div>
                                </div>

                                <Separator />

                                <div className="grid gap-4 md:grid-cols-3">
                                    <div className="space-y-2">
                                        <Label htmlFor="fromName">From Name *</Label>
                                        <Input
                                            id="fromName"
                                            placeholder="Your Company Name"
                                            value={campaignData.fromName}
                                            onChange={(e) => updateCampaignData('fromName', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="fromEmail">From Email *</Label>
                                        <Input
                                            id="fromEmail"
                                            type="email"
                                            placeholder="hello@yourcompany.com"
                                            value={campaignData.fromEmail}
                                            onChange={(e) => updateCampaignData('fromEmail', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="replyToEmail">Reply-To Email</Label>
                                        <Input
                                            id="replyToEmail"
                                            type="email"
                                            placeholder="Same as from email"
                                            value={campaignData.replyToEmail}
                                            onChange={(e) => updateCampaignData('replyToEmail', e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="ab-test"
                                        checked={campaignData.aBTestEnabled}
                                        onCheckedChange={(checked) => updateCampaignData('aBTestEnabled', checked)}
                                    />
                                    <Label htmlFor="ab-test" className="flex items-center gap-2">
                                        <Sparkles className="h-4 w-4" />
                                        Enable A/B Testing
                                    </Label>
                                </div>

                                {campaignData.aBTestEnabled && (
                                    <Card className="border-dashed">
                                        <CardContent className="pt-6">
                                            <div className="space-y-4">
                                                <div className="space-y-2">
                                                    <Label>Test Type</Label>
                                                    <RadioGroup
                                                        value={campaignData.aBTestType}
                                                        onValueChange={(value: 'subject' | 'content') => updateCampaignData('aBTestType', value)}
                                                    >
                                                        <div className="flex items-center space-x-2">
                                                            <RadioGroupItem value="subject" id="subject-test" />
                                                            <Label htmlFor="subject-test">Subject Line Test</Label>
                                                        </div>
                                                        <div className="flex items-center space-x-2">
                                                            <RadioGroupItem value="content" id="content-test" />
                                                            <Label htmlFor="content-test">Content Test</Label>
                                                        </div>
                                                    </RadioGroup>
                                                </div>

                                                {campaignData.aBTestType === 'subject' && (
                                                    <div className="space-y-2">
                                                        <Label>Subject Line Variations</Label>
                                                        {campaignData.aBTestSubjectVariations.map((variation, index) => (
                                                            <Input
                                                                key={index}
                                                                placeholder={`Variation ${index + 1}`}
                                                                value={variation}
                                                                onChange={(e) => {
                                                                    const newVariations = [...campaignData.aBTestSubjectVariations];
                                                                    newVariations[index] = e.target.value;
                                                                    updateCampaignData('aBTestSubjectVariations', newVariations);
                                                                }}
                                                            />
                                                        ))}
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => updateCampaignData('aBTestSubjectVariations', [...campaignData.aBTestSubjectVariations, ''])}
                                                        >
                                                            Add Variation
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                );

            case 2:
                return (
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Palette className="h-5 w-5" />
                                    Choose Email Template
                                </CardTitle>
                                <CardDescription>
                                    Select a template or start with a blank design
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                    <Card
                                        className={`cursor-pointer transition-all hover:shadow-md ${
                                            selectedTemplate === 0 ? 'ring-2 ring-primary' : ''
                                        }`}
                                        onClick={() => setSelectedTemplate(0)}
                                    >
                                        <CardContent className="p-6 text-center">
                                            <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center mx-auto mb-4">
                                                <FileText className="h-8 w-8 text-muted-foreground" />
                                            </div>
                                            <h3 className="font-semibold mb-2">Blank Template</h3>
                                            <p className="text-sm text-muted-foreground mb-4">
                                                Start from scratch with a clean slate
                                            </p>
                                            <Badge variant="secondary">Free</Badge>
                                        </CardContent>
                                    </Card>

                                    {templates.map((template) => (
                                        <Card
                                            key={template.id}
                                            className={`cursor-pointer transition-all hover:shadow-md ${
                                                selectedTemplate === template.id ? 'ring-2 ring-primary' : ''
                                            }`}
                                            onClick={() => setSelectedTemplate(template.id)}
                                        >
                                            <CardContent className="p-6">
                                                <div className="aspect-[3/2] bg-muted rounded-lg mb-4 flex items-center justify-center">
                                                    <Image className="h-8 w-8 text-muted-foreground" />
                                                </div>
                                                <div className="space-y-2">
                                                    <div className="flex items-center justify-between">
                                                        <h3 className="font-semibold">{template.name}</h3>
                                                        <Badge variant="outline">{template.category}</Badge>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground">
                                                        {template.description}
                                                    </p>
                                                    <div className="flex items-center justify-between">
                                                        <Badge variant={template.isPremium ? "default" : "secondary"}>
                                                            {template.isPremium ? "Premium" : "Free"}
                                                        </Badge>
                                                        {selectedTemplate === template.id && (
                                                            <CheckCircle className="h-4 w-4 text-primary" />
                                                        )}
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                );

            case 3:
                return (
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Users className="h-5 w-5" />
                                    Select Your Audience
                                </CardTitle>
                                <CardDescription>
                                    Choose which subscribers will receive this campaign
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-3">
                                    {subscriberLists.map((list) => (
                                        <div
                                            key={list.id}
                                            className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors hover:bg-muted/50 ${
                                                campaignData.subscriberListIds.includes(list.id) ? 'border-primary bg-primary/5' : ''
                                            }`}
                                            onClick={() => {
                                                const newIds = campaignData.subscriberListIds.includes(list.id)
                                                    ? campaignData.subscriberListIds.filter(id => id !== list.id)
                                                    : [...campaignData.subscriberListIds, list.id];
                                                updateCampaignData('subscriberListIds', newIds);
                                            }}
                                        >
                                            <div className="flex items-center space-x-3">
                                                <Checkbox
                                                    checked={campaignData.subscriberListIds.includes(list.id)}
                                                    onChange={() => {}}
                                                />
                                                <div>
                                                    <h4 className="font-medium">{list.name}</h4>
                                                    <p className="text-sm text-muted-foreground">{list.description}</p>
                                                </div>
                                            </div>
                                            <Badge variant="secondary">
                                                {list.count.toLocaleString()} subscribers
                                            </Badge>
                                        </div>
                                    ))}
                                </div>

                                <Separator />

                                <div className="bg-muted/50 p-4 rounded-lg">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h4 className="font-medium">Total Recipients</h4>
                                            <p className="text-sm text-muted-foreground">
                                                Estimated based on selected lists
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-2xl font-bold">
                                                {campaignData.subscriberListIds.reduce((total, listId) => {
                                                    const list = subscriberLists.find(l => l.id === listId);
                                                    return total + (list?.count || 0);
                                                }, 0).toLocaleString()}
                                            </div>
                                            <p className="text-sm text-muted-foreground">subscribers</p>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                );

            case 4:
                return (
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Clock className="h-5 w-5" />
                                    Schedule Your Campaign
                                </CardTitle>
                                <CardDescription>
                                    Choose when to send your campaign
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <RadioGroup
                                    value={campaignData.scheduleType}
                                    onValueChange={(value: 'now' | 'later' | 'draft') => updateCampaignData('scheduleType', value)}
                                >
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="now" id="send-now" />
                                        <Label htmlFor="send-now" className="flex items-center gap-2 cursor-pointer">
                                            <Send className="h-4 w-4" />
                                            Send immediately
                                        </Label>
                                    </div>
                                    <p className="text-sm text-muted-foreground ml-6 mb-4">
                                        Campaign will be sent right after you complete the setup
                                    </p>

                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="later" id="schedule-later" />
                                        <Label htmlFor="schedule-later" className="flex items-center gap-2 cursor-pointer">
                                            <Calendar className="h-4 w-4" />
                                            Schedule for later
                                        </Label>
                                    </div>
                                    <div className="ml-6 space-y-2 mb-4">
                                        <p className="text-sm text-muted-foreground">
                                            Choose the perfect time to reach your audience
                                        </p>
                                        <div className="grid gap-2 md:grid-cols-2">
                                            <div className="space-y-1">
                                                <Label htmlFor="schedule-date">Date</Label>
                                                <Input
                                                    id="schedule-date"
                                                    type="date"
                                                    value={campaignData.scheduledDate}
                                                    onChange={(e) => updateCampaignData('scheduledDate', e.target.value)}
                                                    disabled={campaignData.scheduleType !== 'later'}
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label htmlFor="schedule-time">Time</Label>
                                                <Input
                                                    id="schedule-time"
                                                    type="time"
                                                    value={campaignData.scheduledTime}
                                                    onChange={(e) => updateCampaignData('scheduledTime', e.target.value)}
                                                    disabled={campaignData.scheduleType !== 'later'}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="draft" id="save-draft" />
                                        <Label htmlFor="save-draft" className="flex items-center gap-2 cursor-pointer">
                                            <FileText className="h-4 w-4" />
                                            Save as draft
                                        </Label>
                                    </div>
                                    <p className="text-sm text-muted-foreground ml-6">
                                        Save your progress and send later
                                    </p>
                                </RadioGroup>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Target className="h-5 w-5" />
                                    Advanced Options
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label className="text-base">Email Tracking</Label>
                                        <div className="text-sm text-muted-foreground">
                                            Track opens, clicks, and conversions
                                        </div>
                                    </div>
                                    <Checkbox
                                        checked={campaignData.trackingEnabled}
                                        onCheckedChange={(checked) => updateCampaignData('trackingEnabled', checked)}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                );

            case 5:
                return (
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <CheckCircle className="h-5 w-5 text-green-500" />
                                    Campaign Review
                                </CardTitle>
                                <CardDescription>
                                    Review your campaign details before launching
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="grid gap-6 md:grid-cols-2">
                                    <div className="space-y-4">
                                        <div>
                                            <h4 className="font-medium mb-2">Campaign Details</h4>
                                            <div className="space-y-2 text-sm">
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">Name:</span>
                                                    <span>{campaignData.name}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">Subject:</span>
                                                    <span>{campaignData.subject}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">From:</span>
                                                    <span>{campaignData.fromName} &lt;{campaignData.fromEmail}&gt;</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">Template:</span>
                                                    <span>
                                                        {selectedTemplate === 0
                                                            ? 'Blank Template'
                                                            : templates.find(t => t.id === selectedTemplate)?.name
                                                        }
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div>
                                            <h4 className="font-medium mb-2">Audience</h4>
                                            <div className="space-y-1">
                                                {campaignData.subscriberListIds.map(listId => {
                                                    const list = subscriberLists.find(l => l.id === listId);
                                                    return (
                                                        <Badge key={listId} variant="secondary" className="mr-2">
                                                            {list?.name} ({list?.count.toLocaleString()})
                                                        </Badge>
                                                    );
                                                })}
                                            </div>
                                            <p className="text-sm text-muted-foreground mt-2">
                                                Total: {campaignData.subscriberListIds.reduce((total, listId) => {
                                                    const list = subscriberLists.find(l => l.id === listId);
                                                    return total + (list?.count || 0);
                                                }, 0).toLocaleString()} subscribers
                                            </p>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div>
                                            <h4 className="font-medium mb-2">Schedule</h4>
                                            <div className="text-sm">
                                                {campaignData.scheduleType === 'now' && (
                                                    <div className="flex items-center gap-2">
                                                        <Send className="h-4 w-4 text-green-500" />
                                                        <span>Send immediately</span>
                                                    </div>
                                                )}
                                                {campaignData.scheduleType === 'later' && (
                                                    <div className="flex items-center gap-2">
                                                        <Calendar className="h-4 w-4 text-blue-500" />
                                                        <span>
                                                            {campaignData.scheduledDate} at {campaignData.scheduledTime}
                                                        </span>
                                                    </div>
                                                )}
                                                {campaignData.scheduleType === 'draft' && (
                                                    <div className="flex items-center gap-2">
                                                        <FileText className="h-4 w-4 text-orange-500" />
                                                        <span>Save as draft</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {campaignData.aBTestEnabled && (
                                            <div>
                                                <h4 className="font-medium mb-2">A/B Testing</h4>
                                                <div className="text-sm">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <Sparkles className="h-4 w-4 text-purple-500" />
                                                        <span>Enabled - {campaignData.aBTestType} testing</span>
                                                    </div>
                                                    {campaignData.aBTestType === 'subject' && (
                                                        <div className="text-muted-foreground">
                                                            {campaignData.aBTestSubjectVariations.length} subject variations
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        <div>
                                            <h4 className="font-medium mb-2">Features</h4>
                                            <div className="flex flex-wrap gap-2">
                                                {campaignData.trackingEnabled && (
                                                    <Badge variant="outline">
                                                        <Eye className="h-3 w-3 mr-1" />
                                                        Tracking
                                                    </Badge>
                                                )}
                                                {campaignData.aBTestEnabled && (
                                                    <Badge variant="outline">
                                                        <Sparkles className="h-3 w-3 mr-1" />
                                                        A/B Test
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Campaign" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                {/* Progress Bar */}
                <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Progress</span>
                        <span className="text-sm text-muted-foreground">
                            Step {currentStep} of {steps.length}
                        </span>
                    </div>
                    <Progress value={(currentStep / steps.length) * 100} className="h-2" />
                </div>

                {/* Step Indicator */}
                {renderStepIndicator()}

                {/* Step Content */}
                {renderStepContent()}

                {/* Navigation */}
                <div className="flex items-center justify-between pt-6 border-t">
                    <Button
                        variant="outline"
                        onClick={prevStep}
                        disabled={currentStep === 1}
                        className="gap-2"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Previous
                    </Button>

                    <div className="flex items-center gap-4">
                        <Link href="/campaigns">
                            <Button variant="ghost">Cancel</Button>
                        </Link>

                        {currentStep < steps.length ? (
                            <Button
                                onClick={nextStep}
                                disabled={!canProceedToNext()}
                                className="gap-2"
                            >
                                Next
                                <ArrowRight className="h-4 w-4" />
                            </Button>
                        ) : (
                            <Button
                                onClick={handleCreateCampaign}
                                disabled={!canProceedToNext()}
                                className="gap-2"
                            >
                                {campaignData.scheduleType === 'now' ? (
                                    <>
                                        <Send className="h-4 w-4" />
                                        Launch Campaign
                                    </>
                                ) : campaignData.scheduleType === 'later' ? (
                                    <>
                                        <Calendar className="h-4 w-4" />
                                        Schedule Campaign
                                    </>
                                ) : (
                                    <>
                                        <FileText className="h-4 w-4" />
                                        Save Draft
                                    </>
                                )}
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
