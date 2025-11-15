import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import {
    Zap,
    Plus,
    Settings,
    Mail,
    Target,
    Eye,
    MoreHorizontal,
    Activity
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Automation',
        href: '/automation',
    },
];

// Mock data - will be replaced with real API data
const automations = [
    {
        id: 1,
        name: 'Welcome Series',
        description: 'Automated welcome emails for new subscribers',
        status: 'active',
        type: 'series',
        trigger: 'subscription',
        steps: 3,
        enrolled: 2847,
        completed: 2156,
        openRate: 42.3,
        clickRate: 8.7,
        createdAt: '2024-10-01',
        lastRun: '2024-11-14'
    },
    {
        id: 2,
        name: 'Abandoned Cart Recovery',
        description: 'Recover lost sales with automated cart reminders',
        status: 'active',
        type: 'trigger',
        trigger: 'cart_abandoned',
        steps: 2,
        enrolled: 1247,
        completed: 892,
        openRate: 38.9,
        clickRate: 12.4,
        createdAt: '2024-09-15',
        lastRun: '2024-11-13'
    },
    {
        id: 3,
        name: 'Re-engagement Campaign',
        description: 'Win back inactive subscribers',
        status: 'paused',
        type: 'series',
        trigger: 'inactive_30_days',
        steps: 4,
        enrolled: 892,
        completed: 234,
        openRate: 28.7,
        clickRate: 4.2,
        createdAt: '2024-10-20',
        lastRun: '2024-11-08'
    },
    {
        id: 4,
        name: 'Birthday Emails',
        description: 'Personalized birthday messages',
        status: 'draft',
        type: 'trigger',
        trigger: 'birthday',
        steps: 1,
        enrolled: 0,
        completed: 0,
        openRate: 0,
        clickRate: 0,
        createdAt: '2024-11-01',
        lastRun: null
    }
];

const templates = [
    { id: 1, name: 'Welcome Email', category: 'Onboarding' },
    { id: 2, name: 'Cart Recovery', category: 'Transactional' },
    { id: 3, name: 'Re-engagement', category: 'Retention' },
    { id: 4, name: 'Birthday Message', category: 'Personal' },
];

const triggers = [
    { value: 'subscription', label: 'New Subscription' },
    { value: 'cart_abandoned', label: 'Cart Abandoned' },
    { value: 'inactive_30_days', label: 'Inactive 30 Days' },
    { value: 'inactive_90_days', label: 'Inactive 90 Days' },
    { value: 'birthday', label: 'Birthday' },
    { value: 'purchase', label: 'Purchase Made' },
    { value: 'tag_added', label: 'Tag Added' },
    { value: 'custom_event', label: 'Custom Event' }
];

export default function Automation() {

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'active':
                return <Badge className="bg-green-500">Active</Badge>;
            case 'paused':
                return <Badge variant="outline" className="text-orange-600 border-orange-600">Paused</Badge>;
            case 'draft':
                return <Badge variant="outline">Draft</Badge>;
            default:
                return <Badge variant="secondary">{status}</Badge>;
        }
    };

    const getTypeBadge = (type: string) => {
        const colors: Record<string, string> = {
            'series': 'bg-blue-500',
            'trigger': 'bg-purple-500',
            'workflow': 'bg-green-500'
        };
        return <Badge className={`${colors[type] || 'bg-gray-500'} text-white`}>
            {type.charAt(0).toUpperCase() + type.slice(1)}
        </Badge>;
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Email Automation" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Email Automation</h1>
                        <p className="text-muted-foreground">
                            Create automated email sequences and workflows to nurture your audience
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" className="gap-2">
                            <Settings className="h-4 w-4" />
                            Settings
                        </Button>
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button className="gap-2">
                                    <Plus className="h-4 w-4" />
                                    Create Automation
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                    <DialogTitle>Create New Automation</DialogTitle>
                                    <DialogDescription>
                                        Set up automated email sequences to engage your subscribers.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-6 py-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="automationName">Automation Name</Label>
                                            <Input id="automationName" placeholder="Welcome Series" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="automationType">Type</Label>
                                            <Select>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select type" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="series">Email Series</SelectItem>
                                                    <SelectItem value="trigger">Trigger-based</SelectItem>
                                                    <SelectItem value="workflow">Workflow</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="automationDescription">Description</Label>
                                        <Textarea
                                            id="automationDescription"
                                            placeholder="Describe what this automation does..."
                                            rows={3}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="trigger">Trigger</Label>
                                        <Select>
                                            <SelectTrigger>
                                                <SelectValue placeholder="When should this run?" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {triggers.map((trigger) => (
                                                    <SelectItem key={trigger.value} value={trigger.value}>
                                                        {trigger.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="startTemplate">Starting Email Template</Label>
                                        <Select>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Choose a template" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {templates.map((template) => (
                                                    <SelectItem key={template.id} value={template.id.toString()}>
                                                        {template.name} ({template.category})
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button variant="outline">Save as Draft</Button>
                                    <Button>Create Automation</Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid gap-4 md:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Active Automations</CardTitle>
                            <Zap className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">3</div>
                            <p className="text-xs text-muted-foreground">
                                Currently running
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Emails Sent</CardTitle>
                            <Mail className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">12,847</div>
                            <p className="text-xs text-muted-foreground">
                                This month
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Avg. Open Rate</CardTitle>
                            <Eye className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">38.7%</div>
                            <p className="text-xs text-muted-foreground">
                                +5.2% vs manual
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Conversions</CardTitle>
                            <Target className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">2,341</div>
                            <p className="text-xs text-muted-foreground">
                                +18.3% this month
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <Tabs defaultValue="automations" className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="automations">My Automations</TabsTrigger>
                        <TabsTrigger value="templates">Automation Templates</TabsTrigger>
                        <TabsTrigger value="workflows">Workflow Builder</TabsTrigger>
                    </TabsList>

                    <TabsContent value="automations" className="space-y-4">
                        {/* Automations List */}
                        <div className="grid gap-4">
                            {automations.map((automation) => (
                                <Card key={automation.id} className="hover:shadow-md transition-shadow">
                                    <CardContent className="p-6">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <h3 className="text-lg font-semibold">{automation.name}</h3>
                                                    {getTypeBadge(automation.type)}
                                                    {getStatusBadge(automation.status)}
                                                </div>
                                                <p className="text-muted-foreground">{automation.description}</p>
                                            </div>
                                            <Button variant="ghost" size="sm">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </div>

                                        <div className="grid gap-4 md:grid-cols-4 mb-4">
                                            <div className="text-center">
                                                <div className="text-2xl font-bold text-blue-600">{automation.enrolled}</div>
                                                <div className="text-sm text-muted-foreground">Enrolled</div>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-2xl font-bold text-green-600">{automation.completed}</div>
                                                <div className="text-sm text-muted-foreground">Completed</div>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-2xl font-bold text-purple-600">{automation.openRate}%</div>
                                                <div className="text-sm text-muted-foreground">Open Rate</div>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-2xl font-bold text-orange-600">{automation.clickRate}%</div>
                                                <div className="text-sm text-muted-foreground">Click Rate</div>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                                            <span>Trigger: {automation.trigger.replace('_', ' ')}</span>
                                            <span>{automation.steps} steps • Last run: {automation.lastRun || 'Never'}</span>
                                        </div>

                                        {/* Progress Visualization */}
                                        <div className="mt-4">
                                            <div className="flex items-center justify-between text-sm mb-2">
                                                <span>Completion Progress</span>
                                                <span>{Math.round((automation.completed / automation.enrolled) * 100)}%</span>
                                            </div>
                                            <div className="w-full bg-secondary rounded-full h-2">
                                                <div
                                                    className="bg-primary h-2 rounded-full transition-all duration-300"
                                                    style={{ width: `${(automation.completed / automation.enrolled) * 100}%` }}
                                                />
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </TabsContent>

                    <TabsContent value="templates" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Automation Templates</CardTitle>
                                <CardDescription>
                                    Pre-built automation sequences you can customize and deploy
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                    {[
                                        {
                                            name: 'Welcome Series',
                                            description: '5-email welcome sequence for new subscribers',
                                            steps: 5,
                                            category: 'Onboarding'
                                        },
                                        {
                                            name: 'Cart Recovery',
                                            description: '3-step abandoned cart recovery sequence',
                                            steps: 3,
                                            category: 'Transactional'
                                        },
                                        {
                                            name: 'Re-engagement',
                                            description: 'Win back inactive subscribers',
                                            steps: 4,
                                            category: 'Retention'
                                        },
                                        {
                                            name: 'Birthday Campaign',
                                            description: 'Personalized birthday emails',
                                            steps: 1,
                                            category: 'Personal'
                                        },
                                        {
                                            name: 'Post-Purchase',
                                            description: 'Thank you and follow-up sequence',
                                            steps: 3,
                                            category: 'Transactional'
                                        },
                                        {
                                            name: 'Lead Nurturing',
                                            description: 'Educational content for prospects',
                                            steps: 6,
                                            category: 'Lead Generation'
                                        }
                                    ].map((template) => (
                                        <Card key={template.name} className="hover:shadow-lg transition-shadow">
                                            <CardContent className="p-6">
                                                <div className="space-y-3">
                                                    <div className="flex items-center justify-between">
                                                        <h3 className="font-semibold">{template.name}</h3>
                                                        <Badge variant="secondary">{template.category}</Badge>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground">
                                                        {template.description}
                                                    </p>
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-sm text-muted-foreground">
                                                            {template.steps} emails
                                                        </span>
                                                        <Button size="sm" variant="outline">
                                                            Use Template
                                                        </Button>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="workflows" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Workflow Builder</CardTitle>
                                <CardDescription>
                                    Create complex automation workflows with conditional logic and branching
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-center py-12 text-muted-foreground">
                                    <Activity className="h-12 w-12 mx-auto mb-4" />
                                    <h3 className="text-lg font-medium mb-2">Visual Workflow Builder</h3>
                                    <p className="mb-4">Design sophisticated automation sequences with drag-and-drop simplicity</p>
                                    <Button>Start Building</Button>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </AppLayout>
    );
}
