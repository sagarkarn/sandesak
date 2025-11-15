import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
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
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import {
    Search,
    Plus,
    MoreHorizontal,
    Upload,
    Download,
    Filter,
    Users,
    UserCheck,
    UserX,
    Mail,
    Tag,
    Trash2,
    Edit,
    Eye
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Subscribers',
        href: '/subscribers',
    },
];

// Mock data - will be replaced with real API data
const subscriberLists = [
    { id: 1, name: 'All Subscribers', count: 12847, description: 'All active subscribers' },
    { id: 2, name: 'Newsletter', count: 8923, description: 'Weekly newsletter subscribers' },
    { id: 3, name: 'Product Updates', count: 4521, description: 'Product announcements' },
    { id: 4, name: 'VIP Customers', count: 234, description: 'High-value customers' },
];

const subscribers = [
    {
        id: 1,
        email: 'john.doe@example.com',
        firstName: 'John',
        lastName: 'Doe',
        status: 'active',
        lists: ['Newsletter', 'Product Updates'],
        subscribedAt: '2024-01-15',
        lastActivity: '2024-11-10',
        openRate: 85,
        clickRate: 12
    },
    {
        id: 2,
        email: 'jane.smith@example.com',
        firstName: 'Jane',
        lastName: 'Smith',
        status: 'active',
        lists: ['Newsletter'],
        subscribedAt: '2024-02-20',
        lastActivity: '2024-11-12',
        openRate: 92,
        clickRate: 18
    },
    {
        id: 3,
        email: 'bob.wilson@example.com',
        firstName: 'Bob',
        lastName: 'Wilson',
        status: 'unsubscribed',
        lists: [],
        subscribedAt: '2024-03-10',
        lastActivity: '2024-10-05',
        openRate: 0,
        clickRate: 0
    },
    {
        id: 4,
        email: 'alice.johnson@example.com',
        firstName: 'Alice',
        lastName: 'Johnson',
        status: 'active',
        lists: ['Newsletter', 'Product Updates', 'VIP Customers'],
        subscribedAt: '2024-01-08',
        lastActivity: '2024-11-14',
        openRate: 78,
        clickRate: 9
    },
];

export default function Subscribers() {
    const [selectedSubscribers, setSelectedSubscribers] = useState<number[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedList, setSelectedList] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');

    const filteredSubscribers = subscribers.filter(subscriber => {
        const matchesSearch = subscriber.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            `${subscriber.firstName} ${subscriber.lastName}`.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'all' || subscriber.status === statusFilter;
        const matchesList = selectedList === 'all' || subscriber.lists.includes(selectedList);

        return matchesSearch && matchesStatus && matchesList;
    });

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedSubscribers(filteredSubscribers.map(s => s.id));
        } else {
            setSelectedSubscribers([]);
        }
    };

    const handleSelectSubscriber = (subscriberId: number, checked: boolean) => {
        if (checked) {
            setSelectedSubscribers(prev => [...prev, subscriberId]);
        } else {
            setSelectedSubscribers(prev => prev.filter(id => id !== subscriberId));
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'active':
                return <Badge variant="default" className="bg-green-500">Active</Badge>;
            case 'unsubscribed':
                return <Badge variant="destructive">Unsubscribed</Badge>;
            case 'bounced':
                return <Badge variant="outline" className="text-orange-600 border-orange-600">Bounced</Badge>;
            default:
                return <Badge variant="secondary">{status}</Badge>;
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Subscriber Management" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Subscriber Management</h1>
                        <p className="text-muted-foreground">
                            Manage your subscriber lists, segments, and contacts
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" className="gap-2">
                            <Download className="h-4 w-4" />
                            Export
                        </Button>
                        <Button variant="outline" className="gap-2" onClick={() => router.visit('/subscribers/import')}>
                            <Upload className="h-4 w-4" />
                            Import
                        </Button>
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button className="gap-2">
                                    <Plus className="h-4 w-4" />
                                    Add Subscriber
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Add New Subscriber</DialogTitle>
                                    <DialogDescription>
                                        Add a new subscriber to your mailing list.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="firstName">First Name</Label>
                                            <Input id="firstName" placeholder="John" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="lastName">Last Name</Label>
                                            <Input id="lastName" placeholder="Doe" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email Address</Label>
                                        <Input id="email" type="email" placeholder="john.doe@example.com" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="lists">Add to Lists</Label>
                                        <div className="flex flex-wrap gap-2">
                                            {subscriberLists.slice(1).map((list) => (
                                                <Badge key={list.id} variant="outline" className="cursor-pointer hover:bg-secondary">
                                                    {list.name}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="tags">Tags</Label>
                                        <Input id="tags" placeholder="premium, early-adopter, etc." />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button type="submit">Add Subscriber</Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                <Tabs defaultValue="subscribers" className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="subscribers">All Subscribers</TabsTrigger>
                        <TabsTrigger value="lists">Lists & Segments</TabsTrigger>
                        <TabsTrigger value="analytics">Analytics</TabsTrigger>
                    </TabsList>

                    <TabsContent value="subscribers" className="space-y-4">
                        {/* Stats Cards */}
                        <div className="grid gap-4 md:grid-cols-4">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Total Subscribers</CardTitle>
                                    <Users className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">12,847</div>
                                    <p className="text-xs text-muted-foreground">
                                        +180 from last month
                                    </p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Active</CardTitle>
                                    <UserCheck className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">11,923</div>
                                    <p className="text-xs text-muted-foreground">
                                        92.8% of total
                                    </p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Unsubscribed</CardTitle>
                                    <UserX className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">924</div>
                                    <p className="text-xs text-muted-foreground">
                                        7.2% of total
                                    </p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Avg. Engagement</CardTitle>
                                    <Mail className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">68%</div>
                                    <p className="text-xs text-muted-foreground">
                                        Open rate this month
                                    </p>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Filters and Search */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Subscriber List</CardTitle>
                                <CardDescription>
                                    Manage and filter your subscribers
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="relative flex-1 max-w-sm">
                                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                        <Input
                                            placeholder="Search subscribers..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="pl-10"
                                        />
                                    </div>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="outline" className="gap-2">
                                                <Filter className="h-4 w-4" />
                                                Status: {statusFilter === 'all' ? 'All' : statusFilter}
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                            <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem onClick={() => setStatusFilter('all')}>
                                                All Statuses
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => setStatusFilter('active')}>
                                                Active
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => setStatusFilter('unsubscribed')}>
                                                Unsubscribed
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => setStatusFilter('bounced')}>
                                                Bounced
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="outline" className="gap-2">
                                                <Tag className="h-4 w-4" />
                                                List: {selectedList === 'all' ? 'All' : selectedList}
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                            <DropdownMenuLabel>Filter by List</DropdownMenuLabel>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem onClick={() => setSelectedList('all')}>
                                                All Lists
                                            </DropdownMenuItem>
                                            {subscriberLists.slice(1).map((list) => (
                                                <DropdownMenuItem key={list.id} onClick={() => setSelectedList(list.name)}>
                                                    {list.name}
                                                </DropdownMenuItem>
                                            ))}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>

                                {/* Bulk Actions */}
                                {selectedSubscribers.length > 0 && (
                                    <div className="flex items-center gap-2 mb-4 p-3 bg-muted rounded-lg">
                                        <span className="text-sm font-medium">
                                            {selectedSubscribers.length} subscriber{selectedSubscribers.length > 1 ? 's' : ''} selected
                                        </span>
                                        <div className="flex gap-2 ml-auto">
                                            <Button variant="outline" size="sm">
                                                Add to List
                                            </Button>
                                            <Button variant="outline" size="sm">
                                                Remove from List
                                            </Button>
                                            <Button variant="outline" size="sm" className="text-destructive">
                                                Unsubscribe
                                            </Button>
                                        </div>
                                    </div>
                                )}

                                {/* Subscribers Table */}
                                <div className="rounded-md border">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="w-12">
                                                    <Checkbox
                                                        checked={selectedSubscribers.length === filteredSubscribers.length && filteredSubscribers.length > 0}
                                                        onCheckedChange={handleSelectAll}
                                                    />
                                                </TableHead>
                                                <TableHead>Name</TableHead>
                                                <TableHead>Email</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead>Lists</TableHead>
                                                <TableHead>Subscribed</TableHead>
                                                <TableHead>Open Rate</TableHead>
                                                <TableHead className="w-12"></TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {filteredSubscribers.map((subscriber) => (
                                                <TableRow key={subscriber.id}>
                                                    <TableCell>
                                                        <Checkbox
                                                            checked={selectedSubscribers.includes(subscriber.id)}
                                                            onCheckedChange={(checked) => handleSelectSubscriber(subscriber.id, checked as boolean)}
                                                        />
                                                    </TableCell>
                                                    <TableCell className="font-medium">
                                                        {subscriber.firstName} {subscriber.lastName}
                                                    </TableCell>
                                                    <TableCell>{subscriber.email}</TableCell>
                                                    <TableCell>{getStatusBadge(subscriber.status)}</TableCell>
                                                    <TableCell>
                                                        <div className="flex flex-wrap gap-1">
                                                            {subscriber.lists.slice(0, 2).map((list) => (
                                                                <Badge key={list} variant="secondary" className="text-xs">
                                                                    {list}
                                                                </Badge>
                                                            ))}
                                                            {subscriber.lists.length > 2 && (
                                                                <Badge variant="secondary" className="text-xs">
                                                                    +{subscriber.lists.length - 2}
                                                                </Badge>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-sm text-muted-foreground">
                                                        {new Date(subscriber.subscribedAt).toLocaleDateString()}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-12 bg-secondary rounded-full h-2">
                                                                <div
                                                                    className="bg-primary h-2 rounded-full"
                                                                    style={{ width: `${subscriber.openRate}%` }}
                                                                />
                                                            </div>
                                                            <span className="text-sm">{subscriber.openRate}%</span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" size="sm">
                                                                    <MoreHorizontal className="h-4 w-4" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end">
                                                                <DropdownMenuItem>
                                                                    <Eye className="h-4 w-4 mr-2" />
                                                                    View Details
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem>
                                                                    <Edit className="h-4 w-4 mr-2" />
                                                                    Edit
                                                                </DropdownMenuItem>
                                                                <DropdownMenuSeparator />
                                                                <DropdownMenuItem className="text-destructive">
                                                                    <Trash2 className="h-4 w-4 mr-2" />
                                                                    Delete
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="lists" className="space-y-4">
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {subscriberLists.map((list) => (
                                <Card key={list.id}>
                                    <CardHeader>
                                        <CardTitle className="flex items-center justify-between">
                                            {list.name}
                                            <Badge variant="secondary">{list.count.toLocaleString()}</Badge>
                                        </CardTitle>
                                        <CardDescription>{list.description}</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex gap-2">
                                            <Button variant="outline" size="sm" className="flex-1">
                                                View Subscribers
                                            </Button>
                                            <Button variant="outline" size="sm">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </TabsContent>

                    <TabsContent value="analytics" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Subscriber Analytics</CardTitle>
                                <CardDescription>
                                    Detailed insights into your subscriber base
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-center py-12 text-muted-foreground">
                                    Analytics dashboard coming soon...
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </AppLayout>
    );
}
