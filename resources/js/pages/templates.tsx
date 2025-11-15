import { useState } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import {
    Search,
    Plus,
    MoreHorizontal,
    Eye,
    Edit,
    Star,
    Palette,
    Mail,
    FileText,
    Image,
    Loader2,
    Copy,
    Archive,
    Trash2
} from 'lucide-react';
import { useApi } from '@/hooks/use-api';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Templates',
        href: '/templates',
    },
];

const categories = ['All', 'Email', 'Automation'];

export default function Templates() {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');

    // Create template form state
    const [createForm, setCreateForm] = useState({
        name: '',
        description: '',
        type: 'email',
        category: '',
        startingPoint: '' as 'blank' | 'starter' | ''
    });
    const [isCreating, setIsCreating] = useState(false);
    const [createDialogOpen, setCreateDialogOpen] = useState(false);

    // Import template state
    const [importDialogOpen, setImportDialogOpen] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isImporting, setIsImporting] = useState(false);

    // Preview template state
    const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
    const [previewTemplate, setPreviewTemplate] = useState<any>(null);

    // Edit template state
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState<any>(null);
    const [editForm, setEditForm] = useState({
        name: '',
        description: '',
        html_content: '',
        text_content: ''
    });
    const [isSaving, setIsSaving] = useState(false);

    // Gallery templates state
    const { data: galleryData, loading: galleryLoading } = useApi<{
        data: any[];
    }>('templates/default/email', 'GET', undefined, []);

    // Build API URL with query parameters
    const buildApiUrl = () => {
        const params = new URLSearchParams();
        if (searchQuery.trim()) {
            params.append('search', searchQuery.trim());
        }
        if (selectedCategory !== 'All') {
            params.append('type', selectedCategory.toLowerCase());
        }
        const queryString = params.toString();
        return queryString ? `templates?${queryString}` : 'templates';
    };

    // Fetch templates from API with server-side filtering
    const { data: templatesData, loading: templatesLoading, error: templatesError, refetch } = useApi<{
        data: any[];
        current_page: number;
        per_page: number;
        total: number;
    }>(buildApiUrl(), 'GET', undefined, [searchQuery, selectedCategory]);

    const templates = templatesData?.data || [];

    const getCategoryColor = (type: string) => {
        const colors: Record<string, string> = {
            'email': 'bg-blue-500',
            'automation': 'bg-purple-500'
        };
        return colors[type] || 'bg-gray-500';
    };

    // Template action handlers
    const handleDuplicateTemplate = async (templateId: number) => {
        try {
            await axios.post(`/api/templates/${templateId}/duplicate`, {}, {
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
            });
            // Refresh the template list
            refetch();
        } catch (error) {
            console.error('Failed to duplicate template:', error);
        }
    };

    const handleDeleteTemplate = async (templateId: number) => {
        if (!confirm('Are you sure you want to delete this template? This action cannot be undone.')) {
            return;
        }

        try {
            await axios.delete(`/api/templates/${templateId}`, {
                headers: {
                    'Accept': 'application/json',
                },
            });
            // Refresh the template list
            refetch();
        } catch (error) {
            console.error('Failed to delete template:', error);
        }
    };

    // For now, archive functionality is not implemented in the backend
    const handleArchiveTemplate = (templateId: number) => {
        alert('Archive functionality coming soon!');
    };

    // Handle create template form submission
    const handleCreateTemplate = async () => {
        if (!createForm.name.trim()) {
            alert('Template name is required');
            return;
        }

        if (!createForm.startingPoint) {
            alert('Please select a starting point');
            return;
        }

        setIsCreating(true);
        try {
            const payload = {
                name: createForm.name.trim(),
                description: createForm.description.trim(),
                type: createForm.type,
                structure: createForm.startingPoint === 'blank' ? {} : null,
                html_content: createForm.startingPoint === 'blank' ? '<div>Start building your template here...</div>' : null,
                text_content: createForm.startingPoint === 'blank' ? 'Start building your template here...' : null,
                is_default: false
            };

            const response = await axios.post('/api/templates', payload, {
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
            });
            refetch(); // Refresh the template list
            setCreateDialogOpen(false);
            resetCreateForm();

            // Navigate to template editor (for now just show success)
            alert(`Template "${createForm.name}" created successfully! Template editor coming soon.`);
        } catch (error) {
            console.error('Failed to create template:', error);
            alert('Failed to create template. Please try again.');
        } finally {
            setIsCreating(false);
        }
    };

    // Reset create form
    const resetCreateForm = () => {
        setCreateForm({
            name: '',
            description: '',
            type: 'email',
            category: '',
            startingPoint: ''
        });
    };

    // Handle import template
    const handleImportTemplate = async () => {
        if (!selectedFile) {
            alert('Please select a file to import');
            return;
        }

        // Check file type
        const allowedTypes = ['application/json', 'text/html', 'text/plain'];
        if (!allowedTypes.includes(selectedFile.type)) {
            alert('Please select a JSON or HTML file');
            return;
        }

        setIsImporting(true);
        try {
            const fileContent = await selectedFile.text();
            let templateData;

            if (selectedFile.type === 'application/json') {
                templateData = JSON.parse(fileContent);
            } else {
                // For HTML files, create basic template structure
                templateData = {
                    name: selectedFile.name.replace(/\.(html|json)$/i, ''),
                    description: 'Imported template',
                    type: 'email',
                    html_content: fileContent,
                    text_content: '', // Could extract text content from HTML
                    is_default: false
                };
            }

            // Ensure required fields
            const payload = {
                name: templateData.name || 'Imported Template',
                description: templateData.description || 'Imported template',
                type: templateData.type || 'email',
                structure: templateData.structure || {},
                html_content: templateData.html_content || '<div>Imported template content</div>',
                text_content: templateData.text_content || '',
                is_default: false
            };

            await axios.post('/api/templates', payload, {
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
            });
            refetch(); // Refresh the template list
            setImportDialogOpen(false);
            setSelectedFile(null);

            alert(`Template "${payload.name}" imported successfully!`);
        } catch (error) {
            console.error('Failed to import template:', error);
            alert('Failed to import template. Please check the file format and try again.');
        } finally {
            setIsImporting(false);
        }
    };

    // Handle preview template
    const handlePreviewTemplate = async (templateId: number) => {
        try {
            const response = await axios.get(`/api/templates/${templateId}`, {
                headers: {
                    'Accept': 'application/json',
                },
            });
            setPreviewTemplate(response.data);
            setPreviewDialogOpen(true);
        } catch (error) {
            console.error('Failed to load template for preview:', error);
            alert('Failed to load template preview');
        }
    };

    // Handle edit template
    const handleEditTemplate = async (templateId: number) => {
        try {
            const response = await axios.get(`/api/templates/${templateId}`, {
                headers: {
                    'Accept': 'application/json',
                },
            });

            const template = response.data;
            setEditingTemplate(template);
            setEditForm({
                name: template.name || '',
                description: template.description || '',
                html_content: template.html_content || '',
                text_content: template.text_content || ''
            });
            setEditDialogOpen(true);
        } catch (error) {
            console.error('Failed to load template for editing:', error);
            alert('Failed to load template for editing. Please try again.');
        }
    };

    // Handle save edited template
    const handleSaveEditedTemplate = async () => {
        if (!editingTemplate) return;

        setIsSaving(true);
        try {
            const payload = {
                name: editForm.name,
                description: editForm.description,
                html_content: editForm.html_content,
                text_content: editForm.text_content
            };

            await axios.put(`/api/templates/${editingTemplate.id}`, payload, {
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
            });

            setEditDialogOpen(false);
            setEditingTemplate(null);
            refetch(); // Refresh the template list

            alert('Template updated successfully!');
        } catch (error) {
            console.error('Failed to save template:', error);
            alert('Failed to save template. Please try again.');
        } finally {
            setIsSaving(false);
        }
    };

    // Handle using gallery template
    const handleUseGalleryTemplate = async (galleryTemplate: any) => {
        try {
            const payload = {
                name: `${galleryTemplate.name} (Copy)`,
                description: `Based on ${galleryTemplate.name} template`,
                type: galleryTemplate.type,
                structure: galleryTemplate.structure || {},
                html_content: galleryTemplate.html_content || '<div>Template content</div>',
                text_content: galleryTemplate.text_content || '',
                is_default: false
            };

            await axios.post('/api/templates', payload, {
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
            });
            refetch(); // Refresh the template list

            alert(`Template "${payload.name}" created successfully! You can now edit it to customize for your needs.`);
        } catch (error) {
            console.error('Failed to create template from gallery:', error);
            alert('Failed to use gallery template. Please try again.');
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Email Templates" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Email Templates</h1>
                        <p className="text-muted-foreground">
                            Create, manage, and customize your email templates
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
                            <DialogTrigger asChild>
                                <Button variant="outline" className="gap-2">
                                    <Image className="h-4 w-4" />
                                    Import Template
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-md">
                                <DialogHeader>
                                    <DialogTitle>Import Template</DialogTitle>
                                    <DialogDescription>
                                        Upload a JSON or HTML file to import a template.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="templateFile">Template File</Label>
                                        <Input
                                            id="templateFile"
                                            type="file"
                                            accept=".json,.html,.txt"
                                            onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                                        />
                                        <p className="text-sm text-muted-foreground">
                                            Supported formats: JSON, HTML, TXT
                                        </p>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button
                                        variant="outline"
                                        onClick={() => {
                                            setImportDialogOpen(false);
                                            setSelectedFile(null);
                                        }}
                                        disabled={isImporting}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={handleImportTemplate}
                                        disabled={isImporting || !selectedFile}
                                    >
                                        {isImporting ? (
                                            <>
                                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                Importing...
                                            </>
                                        ) : (
                                            'Import Template'
                                        )}
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                            <DialogTrigger asChild>
                                <Button className="gap-2">
                                    <Plus className="h-4 w-4" />
                                    Create Template
                                </Button>
                            </DialogTrigger>
                                <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto w-full max-w-[calc(100vw-2rem)] sm:max-w-2xl">
                                <DialogHeader>
                                    <DialogTitle>Create New Template</DialogTitle>
                                    <DialogDescription>
                                        Design a new email template from scratch or use a starter template.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-6 py-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="templateName">Template Name</Label>
                                            <Input
                                                id="templateName"
                                                placeholder="My Awesome Template"
                                                value={createForm.name}
                                                onChange={(e) => setCreateForm(prev => ({ ...prev, name: e.target.value }))}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="templateType">Type</Label>
                                            <Select
                                                value={createForm.type}
                                                onValueChange={(value) => setCreateForm(prev => ({ ...prev, type: value }))}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select type" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="email">Email</SelectItem>
                                                    <SelectItem value="automation">Automation</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="templateDescription">Description</Label>
                                        <Textarea
                                            id="templateDescription"
                                            placeholder="Describe what this template is used for..."
                                            rows={3}
                                            value={createForm.description}
                                            onChange={(e) => setCreateForm(prev => ({ ...prev, description: e.target.value }))}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Starting Point</Label>
                                        <div className="grid grid-cols-2 gap-4">
                                            <Card
                                                className={`cursor-pointer hover:bg-muted/50 transition-colors ${
                                                    createForm.startingPoint === 'blank' ? 'ring-2 ring-primary' : ''
                                                }`}
                                                onClick={() => setCreateForm(prev => ({ ...prev, startingPoint: 'blank' }))}
                                            >
                                                <CardContent className="p-4 text-center">
                                                    <FileText className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                                                    <div className="font-medium">Blank Template</div>
                                                    <div className="text-sm text-muted-foreground">Start from scratch</div>
                                                </CardContent>
                                            </Card>
                                            <Card
                                                className={`cursor-pointer hover:bg-muted/50 transition-colors ${
                                                    createForm.startingPoint === 'starter' ? 'ring-2 ring-primary' : ''
                                                }`}
                                                onClick={() => setCreateForm(prev => ({ ...prev, startingPoint: 'starter' }))}
                                            >
                                                <CardContent className="p-4 text-center">
                                                    <Palette className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                                                    <div className="font-medium">Use Starter</div>
                                                    <div className="text-sm text-muted-foreground">Pre-built template</div>
                                                </CardContent>
                                            </Card>
                                        </div>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button
                                        variant="outline"
                                        onClick={() => setCreateDialogOpen(false)}
                                        disabled={isCreating}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={handleCreateTemplate}
                                        disabled={isCreating}
                                    >
                                        {isCreating ? (
                                            <>
                                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                Creating...
                                            </>
                                        ) : (
                                            'Create Template'
                                        )}
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                        {/* Preview Template Dialog */}
                        <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
                            <DialogContent className="max-w-4xl ">
                                <DialogHeader>
                                    <DialogTitle>Template Preview: {previewTemplate?.name}</DialogTitle>
                                    <DialogDescription>
                                        Preview of your email template
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                    {previewTemplate && (
                                        <>
                                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                                <span>Type: {previewTemplate.type}</span>
                                                <span>Created: {new Date(previewTemplate.created_at).toLocaleDateString()}</span>
                                            </div>
                                            <div className="border rounded-lg p-4 bg-white">
                                                <div className="text-sm font-medium mb-2">Template Content:</div>
                                                {previewTemplate.html_content ? (
                                                    <div
                                                        className="prose prose-sm max-w-none"
                                                        dangerouslySetInnerHTML={{
                                                            __html: previewTemplate.html_content
                                                        }}
                                                    />
                                                ) : (
                                                    <div className="text-muted-foreground italic">
                                                        No HTML content available for preview
                                                    </div>
                                                )}
                                            </div>
                                            {previewTemplate.text_content && (
                                                <div className="border rounded-lg p-4 bg-gray-50">
                                                    <div className="text-sm font-medium mb-2">Text Version:</div>
                                                    <pre className="whitespace-pre-wrap text-sm text-muted-foreground">
                                                        {previewTemplate.text_content}
                                                    </pre>
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>
                                <DialogFooter>
                                    <Button onClick={() => setPreviewDialogOpen(false)}>
                                        Close
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                        {/* Edit Template Modal */}
                        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                                <DialogHeader>
                                    <DialogTitle>Edit Template: {editingTemplate?.name}</DialogTitle>
                                    <DialogDescription>
                                        Modify your template content, design, and settings
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="edit-name">Template Name</Label>
                                            <Input
                                                id="edit-name"
                                                value={editForm.name}
                                                onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                                                placeholder="Enter template name"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="edit-description">Description</Label>
                                            <Input
                                                id="edit-description"
                                                value={editForm.description}
                                                onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                                                placeholder="Enter template description"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="edit-html-content">HTML Content</Label>
                                        <Textarea
                                            id="edit-html-content"
                                            value={editForm.html_content}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, html_content: e.target.value }))}
                                            placeholder="Enter HTML content for your template"
                                            rows={12}
                                            className="font-mono text-sm"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="edit-text-content">Text Content (Optional)</Label>
                                        <Textarea
                                            id="edit-text-content"
                                            value={editForm.text_content}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, text_content: e.target.value }))}
                                            placeholder="Enter plain text version of your template"
                                            rows={6}
                                            className="font-mono text-sm"
                                        />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button
                                        variant="outline"
                                        onClick={() => setEditDialogOpen(false)}
                                        disabled={isSaving}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={handleSaveEditedTemplate}
                                        disabled={isSaving || !editForm.name.trim()}
                                    >
                                        {isSaving ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Saving...
                                            </>
                                        ) : (
                                            'Save Changes'
                                        )}
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                <Tabs defaultValue="templates" className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="templates">My Templates</TabsTrigger>
                        <TabsTrigger value="gallery">Template Gallery</TabsTrigger>
                        <TabsTrigger value="themes">Themes</TabsTrigger>
                    </TabsList>

                    <TabsContent value="templates" className="space-y-4">
                        {/* Filters */}
                        <div className="flex items-center gap-4">
                            <div className="relative flex-1 max-w-sm">
                                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    placeholder="Search templates..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                                <SelectTrigger className="w-48">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories.map((category) => (
                                        <SelectItem key={category} value={category}>
                                            {category}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Templates Grid */}
                            {templatesLoading ? (
                                <div className="flex items-center justify-center py-12">
                                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                                    <span className="ml-2 text-muted-foreground">Loading templates...</span>
                                </div>
                            ) : templatesError ? (
                                <div className="text-center py-12 text-destructive">
                                    <p>Failed to load templates: {templatesError}</p>
                                </div>
                            ) : templates.length === 0 ? (
                                <div className="text-center py-12 text-muted-foreground">
                                    {searchQuery || selectedCategory !== 'All' ? 'No templates match your search criteria.' : 'No templates found. Create your first template!'}
                                </div>
                            ) : (
                                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                                    {templates.map((template) => (
                                    <Card key={template.id} className="group hover:shadow-lg transition-shadow">
                                        <CardHeader className="pb-3">
                                            <div className="flex items-start justify-between">
                                                <div className="space-y-1">
                                                    <CardTitle className="text-lg flex items-center gap-2">
                                                        {template.name}
                                                        {template.is_default && (
                                                            <Star className="h-4 w-4 text-yellow-500 fill-current" />
                                                        )}
                                                    </CardTitle>
                                                    <CardDescription className="line-clamp-2">
                                                        {template.description}
                                                    </CardDescription>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Badge className={`${getCategoryColor(template.type)} text-white`}>
                                                        {template.type}
                                                    </Badge>
                                                </div>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            {/* Template Preview Placeholder */}
                                            <div className="aspect-[3/2] bg-muted rounded-lg flex items-center justify-center">
                                                <Mail className="h-8 w-8 text-muted-foreground" />
                                            </div>

                                            {/* Template Stats */}
                                            <div className="flex items-center justify-between text-sm text-muted-foreground">
                                                <span>Created {new Date(template.created_at).toLocaleDateString()}</span>
                                            </div>

                                            {/* Actions */}
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="flex-1"
                                                    onClick={() => handlePreviewTemplate(template.id)}
                                                >
                                                    <Eye className="h-4 w-4 mr-2" />
                                                    Preview
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="flex-1"
                                                    onClick={() => handleEditTemplate(template.id)}
                                                >
                                                    <Edit className="h-4 w-4 mr-2" />
                                                    Edit
                                                </Button>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="sm">
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem onClick={() => handleDuplicateTemplate(template.id)}>
                                                            <Copy className="h-4 w-4 mr-2" />
                                                            Duplicate
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => handleArchiveTemplate(template.id)}>
                                                            <Archive className="h-4 w-4 mr-2" />
                                                            Archive
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            onClick={() => handleDeleteTemplate(template.id)}
                                                            className="text-destructive"
                                                        >
                                                            <Trash2 className="h-4 w-4 mr-2" />
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="gallery" className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold tracking-tight">Template Gallery</h2>
                                <p className="text-muted-foreground">
                                    Browse pre-built templates from our collection
                                </p>
                            </div>
                        </div>

                        {galleryLoading ? (
                            <div className="flex items-center justify-center py-12">
                                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                                <span className="ml-2 text-muted-foreground">Loading gallery templates...</span>
                            </div>
                        ) : (galleryData?.data && galleryData.data.length > 0) ? (
                            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                                {galleryData.data.map((template) => (
                                    <Card key={template.id} className="group hover:shadow-lg transition-shadow">
                                        <CardHeader className="pb-3">
                                            <div className="space-y-1">
                                                <CardTitle className="text-lg flex items-center gap-2">
                                                    {template.name}
                                                    <Star className="h-4 w-4 text-yellow-500 fill-current" />
                                                </CardTitle>
                                                <CardDescription className="line-clamp-2">
                                                    {template.description}
                                                </CardDescription>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            {/* Template Preview Placeholder */}
                                            <div className="aspect-[3/2] bg-muted rounded-lg flex items-center justify-center">
                                                <Mail className="h-8 w-8 text-muted-foreground" />
                                            </div>

                                            {/* Template Stats */}
                                            <div className="flex items-center justify-between text-sm text-muted-foreground">
                                                <span>Default template</span>
                                                <Badge className="bg-green-500 text-white">
                                                    Ready to use
                                                </Badge>
                                            </div>

                                            {/* Actions */}
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="flex-1"
                                                    onClick={() => handlePreviewTemplate(template.id)}
                                                >
                                                    <Eye className="h-4 w-4 mr-2" />
                                                    Preview
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    className="flex-1"
                                                    onClick={() => handleUseGalleryTemplate(template)}
                                                >
                                                    <Plus className="h-4 w-4 mr-2" />
                                                    Use Template
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        ) : (
                            <Card>
                                <CardContent className="text-center py-12 text-muted-foreground">
                                    <div>No default templates available at the moment.</div>
                                    <div className="mt-2">Check back soon for professionally designed templates!</div>
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>

                    <TabsContent value="themes" className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold tracking-tight">Theme Builder</h2>
                                <p className="text-muted-foreground">
                                    Create and manage custom themes for your templates
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-6 md:grid-cols-2">
                            {/* Theme Settings */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Palette className="h-5 w-5" />
                                        Theme Settings
                                    </CardTitle>
                                    <CardDescription>
                                        Customize colors, fonts, and branding for your templates
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="themeName">Theme Name</Label>
                                        <Input id="themeName" placeholder="My Custom Theme" />
                                    </div>

                                    <div className="space-y-4">
                                        <Label>Color Scheme</Label>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="primaryColor" className="text-sm">Primary Color</Label>
                                                <div className="flex gap-2">
                                                    <Input
                                                        id="primaryColor"
                                                        type="color"
                                                        defaultValue="#3b82f6"
                                                        className="w-12 h-10 p-1 border rounded"
                                                    />
                                                    <Input placeholder="#3b82f6" className="flex-1" />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="secondaryColor" className="text-sm">Secondary Color</Label>
                                                <div className="flex gap-2">
                                                    <Input
                                                        id="secondaryColor"
                                                        type="color"
                                                        defaultValue="#64748b"
                                                        className="w-12 h-10 p-1 border rounded"
                                                    />
                                                    <Input placeholder="#64748b" className="flex-1" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="fontFamily">Font Family</Label>
                                        <Select defaultValue="inter">
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="inter">Inter</SelectItem>
                                                <SelectItem value="roboto">Roboto</SelectItem>
                                                <SelectItem value="opensans">Open Sans</SelectItem>
                                                <SelectItem value="lato">Lato</SelectItem>
                                                <SelectItem value="poppins">Poppins</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="borderRadius">Border Radius</Label>
                                        <Select defaultValue="rounded">
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">None</SelectItem>
                                                <SelectItem value="sm">Small</SelectItem>
                                                <SelectItem value="rounded">Rounded</SelectItem>
                                                <SelectItem value="lg">Large</SelectItem>
                                                <SelectItem value="full">Full</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <Button className="w-full">
                                        Save Theme
                                    </Button>
                                </CardContent>
                            </Card>

                            {/* Theme Preview */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Eye className="h-5 w-5" />
                                        Preview
                                    </CardTitle>
                                    <CardDescription>
                                        See how your theme looks in action
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {/* Sample Email Preview */}
                                        <div className="border rounded-lg p-4 bg-white">
                                            <div className="space-y-3">
                                                <div className="h-6 bg-blue-500 rounded text-white text-sm flex items-center px-3 font-medium">
                                                    Email Subject Line
                                                </div>
                                                <div className="space-y-2">
                                                    <div className="h-4 bg-gray-200 rounded"></div>
                                                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                                </div>
                                                <div className="pt-3 border-t">
                                                    <div className="h-10 bg-blue-500 rounded text-white flex items-center justify-center font-medium">
                                                        Call to Action Button
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="text-center text-sm text-muted-foreground">
                                            Preview updates in real-time as you customize your theme
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Saved Themes */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Your Themes</CardTitle>
                                <CardDescription>
                                    Manage your saved custom themes
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-center py-8 text-muted-foreground">
                                    <Palette className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                    <div>No custom themes saved yet.</div>
                                    <div className="mt-2">Create your first theme above to get started!</div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </AppLayout>
    );
}
