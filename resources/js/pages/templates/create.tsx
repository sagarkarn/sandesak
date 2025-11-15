import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Save,
    Eye,
    Smartphone,
    Monitor,
    Tablet,
    Palette,
    Type,
    Image,
    Square,
    AlignLeft,
    AlignCenter,
    AlignRight,
    Bold,
    Italic,
    Underline,
    Plus,
    Trash2,
    GripVertical,
    Minus,
    Move
} from 'lucide-react';

// Mock TipTap editor component - in real implementation, this would use the actual TipTap
const RichTextEditor = ({ content, onChange }: { content: string; onChange: (content: string) => void }) => (
    <div className="border rounded-lg">
        <div className="border-b p-2 flex gap-1">
            <Button variant="ghost" size="sm"><Bold className="h-4 w-4" /></Button>
            <Button variant="ghost" size="sm"><Italic className="h-4 w-4" /></Button>
            <Button variant="ghost" size="sm"><Underline className="h-4 w-4" /></Button>
            <Separator orientation="vertical" className="h-6" />
            <Button variant="ghost" size="sm"><AlignLeft className="h-4 w-4" /></Button>
            <Button variant="ghost" size="sm"><AlignCenter className="h-4 w-4" /></Button>
            <Button variant="ghost" size="sm"><AlignRight className="h-4 w-4" /></Button>
            <Separator orientation="vertical" className="h-6" />
            <Button variant="ghost" size="sm"><LinkIcon className="h-4 w-4" /></Button>
        </div>
        <Textarea
            value={content}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Enter your content here..."
            className="min-h-32 border-0 resize-none"
        />
    </div>
);

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Templates',
        href: '/templates',
    },
    {
        title: 'Create Template',
        href: '/templates/create',
    },
];

type TemplateElement = {
    id: string;
    type: 'text' | 'image' | 'button' | 'spacer' | 'divider';
    content: string;
    styles: Record<string, string | number>;
    settings: Record<string, string | number>;
};

type Template = {
    id: string;
    name: string;
    category: string;
    elements: TemplateElement[];
    settings: {
        backgroundColor: string;
        width: number;
        padding: number;
    };
};

const availableComponents = [
    {
        type: 'text' as const,
        name: 'Text Block',
        icon: Type,
        description: 'Add text content with rich formatting'
    },
    {
        type: 'image' as const,
        name: 'Image',
        icon: Image,
        description: 'Add images or banners'
    },
    {
        type: 'button' as const,
        name: 'Button',
        icon: Square,
        description: 'Add call-to-action buttons'
    },
    {
        type: 'spacer' as const,
        name: 'Spacer',
        icon: Move,
        description: 'Add vertical spacing'
    },
    {
        type: 'divider' as const,
        name: 'Divider',
        icon: Minus,
        description: 'Add horizontal dividers'
    }
];

export default function CreateTemplate() {
    const [template, setTemplate] = useState<Template>({
        id: '',
        name: '',
        category: 'newsletter',
        elements: [],
        settings: {
            backgroundColor: '#ffffff',
            width: 600,
            padding: 20
        }
    });

    const [selectedElement, setSelectedElement] = useState<string | null>(null);
    const [previewMode, setPreviewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
    const [showSaveDialog, setShowSaveDialog] = useState(false);

    const addElement = useCallback((type: TemplateElement['type']) => {
        const newElement: TemplateElement = {
            id: `element-${Date.now()}`,
            type,
            content: type === 'text' ? 'Enter your text here...' :
                    type === 'button' ? 'Click Here' :
                    type === 'spacer' ? '' : '',
            styles: {
                padding: '16px',
                margin: '8px 0',
                fontSize: '16px',
                fontWeight: 'normal',
                color: '#333333',
                textAlign: 'left',
                ...(type === 'button' && {
                    backgroundColor: '#007bff',
                    color: '#ffffff',
                    padding: '12px 24px',
                    borderRadius: '4px',
                    textAlign: 'center' as const
                }),
                ...(type === 'spacer' && {
                    height: '20px'
                })
            },
            settings: {}
        };

        setTemplate(prev => ({
            ...prev,
            elements: [...prev.elements, newElement]
        }));
    }, []);

    const updateElement = useCallback((id: string, updates: Partial<TemplateElement>) => {
        setTemplate(prev => ({
            ...prev,
            elements: prev.elements.map(el =>
                el.id === id ? { ...el, ...updates } : el
            )
        }));
    }, []);

    const deleteElement = useCallback((id: string) => {
        setTemplate(prev => ({
            ...prev,
            elements: prev.elements.filter(el => el.id !== id)
        }));
        if (selectedElement === id) {
            setSelectedElement(null);
        }
    }, [selectedElement]);


    const renderElement = (element: TemplateElement) => {
        const isSelected = selectedElement === element.id;

        const elementContent = (() => {
            switch (element.type) {
                case 'text':
                    return (
                        <div
                            style={element.styles}
                            dangerouslySetInnerHTML={{ __html: element.content }}
                        />
                    );
                case 'image':
                    return (
                        <div style={element.styles} className="text-center">
                            <div className="w-full h-32 bg-muted rounded-lg flex items-center justify-center mb-2">
                                <Image className="h-8 w-8 text-muted-foreground" />
                            </div>
                            <p className="text-sm text-muted-foreground">Image placeholder</p>
                        </div>
                    );
                case 'button':
                    return (
                        <div className="text-center">
                            <button
                                style={element.styles}
                                className="inline-block"
                            >
                                {element.content}
                            </button>
                        </div>
                    );
                case 'spacer':
                    return <div style={{ height: element.styles.height || '20px' }} />;
                case 'divider':
                    return <hr style={element.styles} />;
                default:
                    return null;
            }
        })();

        return (
            <div
                key={element.id}
                className={`relative group border-2 transition-colors cursor-pointer ${
                    isSelected ? 'border-primary bg-primary/5' : 'border-transparent hover:border-muted-foreground/50'
                }`}
                onClick={() => setSelectedElement(element.id)}
            >
                {/* Drag Handle */}
                <div className="absolute -left-8 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <GripVertical className="h-4 w-4 text-muted-foreground cursor-move" />
                </div>

                {/* Element Content */}
                <div className="p-4">
                    {elementContent}
                </div>

                {/* Element Actions */}
                <div className={`absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity ${
                    isSelected ? 'opacity-100' : ''
                }`}>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            deleteElement(element.id);
                        }}
                    >
                        <Trash2 className="h-3 w-3" />
                    </Button>
                </div>

                {/* Element Type Badge */}
                <div className="absolute top-2 left-2">
                    <Badge variant="secondary" className="text-xs">
                        {element.type}
                    </Badge>
                </div>
            </div>
        );
    };

    const renderElementEditor = () => {
        if (!selectedElement) {
            return (
                <div className="text-center py-8 text-muted-foreground">
                    <Palette className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Select an element to edit its properties</p>
                </div>
            );
        }

        const element = template.elements.find(el => el.id === selectedElement);
        if (!element) return null;

        return (
            <ScrollArea className="h-full">
                <div className="p-4 space-y-4">
                    <div>
                        <Label className="text-sm font-medium">Element Type</Label>
                        <Badge variant="outline" className="ml-2 capitalize">
                            {element.type}
                        </Badge>
                    </div>

                    {element.type === 'text' && (
                        <>
                            <div className="space-y-2">
                                <Label>Content</Label>
                                <RichTextEditor
                                    content={element.content}
                                    onChange={(content) => updateElement(element.id, { content })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Font Size</Label>
                                    <Select
                                        value={element.styles.fontSize}
                                        onValueChange={(value) => updateElement(element.id, {
                                            styles: { ...element.styles, fontSize: value }
                                        })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="12px">12px</SelectItem>
                                            <SelectItem value="14px">14px</SelectItem>
                                            <SelectItem value="16px">16px</SelectItem>
                                            <SelectItem value="18px">18px</SelectItem>
                                            <SelectItem value="24px">24px</SelectItem>
                                            <SelectItem value="32px">32px</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label>Text Color</Label>
                                    <Input
                                        type="color"
                                        value={element.styles.color}
                                        onChange={(e) => updateElement(element.id, {
                                            styles: { ...element.styles, color: e.target.value }
                                        })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Text Alignment</Label>
                                <div className="flex gap-2">
                                    {[
                                        { value: 'left', icon: AlignLeft },
                                        { value: 'center', icon: AlignCenter },
                                        { value: 'right', icon: AlignRight }
                                    ].map(({ value, icon: Icon }) => (
                                        <Button
                                            key={value}
                                            variant={element.styles.textAlign === value ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => updateElement(element.id, {
                                                styles: { ...element.styles, textAlign: value }
                                            })}
                                        >
                                            <Icon className="h-4 w-4" />
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}

                    {element.type === 'button' && (
                        <>
                            <div className="space-y-2">
                                <Label>Button Text</Label>
                                <Input
                                    value={element.content}
                                    onChange={(e) => updateElement(element.id, { content: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Background Color</Label>
                                    <Input
                                        type="color"
                                        value={element.styles.backgroundColor}
                                        onChange={(e) => updateElement(element.id, {
                                            styles: { ...element.styles, backgroundColor: e.target.value }
                                        })}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Text Color</Label>
                                    <Input
                                        type="color"
                                        value={element.styles.color}
                                        onChange={(e) => updateElement(element.id, {
                                            styles: { ...element.styles, color: e.target.value }
                                        })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Button URL</Label>
                                <Input
                                    placeholder="https://example.com"
                                    value={element.settings.url || ''}
                                    onChange={(e) => updateElement(element.id, {
                                        settings: { ...element.settings, url: e.target.value }
                                    })}
                                />
                            </div>
                        </>
                    )}

                    {element.type === 'spacer' && (
                        <div className="space-y-2">
                            <Label>Height</Label>
                            <Select
                                value={element.styles.height}
                                onValueChange={(value) => updateElement(element.id, {
                                    styles: { ...element.styles, height: value }
                                })}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="10px">10px</SelectItem>
                                    <SelectItem value="20px">20px</SelectItem>
                                    <SelectItem value="30px">30px</SelectItem>
                                    <SelectItem value="50px">50px</SelectItem>
                                    <SelectItem value="100px">100px</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    {/* Common Styles */}
                    <div className="space-y-2">
                        <Label>Padding</Label>
                        <Select
                            value={element.styles.padding}
                            onValueChange={(value) => updateElement(element.id, {
                                styles: { ...element.styles, padding: value }
                            })}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="8px">Small</SelectItem>
                                <SelectItem value="16px">Medium</SelectItem>
                                <SelectItem value="24px">Large</SelectItem>
                                <SelectItem value="32px">Extra Large</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </ScrollArea>
        );
    };

    const saveTemplate = () => {
        // This would save the template to backend
        console.log('Saving template:', template);
        router.visit('/templates');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Template" />

            <div className="flex h-full flex-1">
                {/* Left Sidebar - Components */}
                <div className="w-64 border-r bg-muted/20 p-4">
                    <div className="space-y-4">
                        <div>
                            <h3 className="font-semibold mb-2">Components</h3>
                            <div className="space-y-2">
                                {availableComponents.map((component) => {
                                    const Icon = component.icon;
                                    return (
                                        <Card
                                            key={component.type}
                                            className="cursor-pointer hover:shadow-md transition-shadow"
                                            onClick={() => addElement(component.type)}
                                        >
                                            <CardContent className="p-3">
                                                <div className="flex items-center gap-3">
                                                    <Icon className="h-5 w-5 text-muted-foreground" />
                                                    <div>
                                                        <div className="font-medium text-sm">{component.name}</div>
                                                        <div className="text-xs text-muted-foreground">
                                                            {component.description}
                                                        </div>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content - Canvas */}
                <div className="flex-1 flex flex-col">
                    {/* Header */}
                    <div className="border-b p-4 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link href="/templates">
                                <Button variant="outline" size="sm">
                                    <ArrowLeft className="h-4 w-4 mr-2" />
                                    Back
                                </Button>
                            </Link>
                            <div>
                                <Input
                                    placeholder="Template name"
                                    value={template.name}
                                    onChange={(e) => setTemplate(prev => ({ ...prev, name: e.target.value }))}
                                    className="font-medium"
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="flex border rounded-lg">
                                <Button
                                    variant={previewMode === 'desktop' ? 'default' : 'ghost'}
                                    size="sm"
                                    onClick={() => setPreviewMode('desktop')}
                                >
                                    <Monitor className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant={previewMode === 'tablet' ? 'default' : 'ghost'}
                                    size="sm"
                                    onClick={() => setPreviewMode('tablet')}
                                >
                                    <Tablet className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant={previewMode === 'mobile' ? 'default' : 'ghost'}
                                    size="sm"
                                    onClick={() => setPreviewMode('mobile')}
                                >
                                    <Smartphone className="h-4 w-4" />
                                </Button>
                            </div>

                            <Button variant="outline" size="sm">
                                <Eye className="h-4 w-4 mr-2" />
                                Preview
                            </Button>

                            <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
                                <DialogTrigger asChild>
                                    <Button>
                                        <Save className="h-4 w-4 mr-2" />
                                        Save Template
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-md max-h-[90vh] overflow-hidden">
                                    <DialogHeader>
                                        <DialogTitle>Save Template</DialogTitle>
                                        <DialogDescription>
                                            Choose how you want to save this template.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <ScrollArea className="max-h-[60vh]">
                                        <div className="space-y-4 py-4 pr-6">
                                            <div className="space-y-2">
                                                <Label htmlFor="templateName">Template Name</Label>
                                                <Input
                                                    id="templateName"
                                                    value={template.name}
                                                    onChange={(e) => setTemplate(prev => ({ ...prev, name: e.target.value }))}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="templateCategory">Category</Label>
                                                <Select
                                                    value={template.category}
                                                    onValueChange={(value) => setTemplate(prev => ({ ...prev, category: value }))}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="newsletter">Newsletter</SelectItem>
                                                        <SelectItem value="promotional">Promotional</SelectItem>
                                                        <SelectItem value="transactional">Transactional</SelectItem>
                                                        <SelectItem value="welcome">Welcome</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                    </ScrollArea>
                                    <DialogFooter>
                                        <Button variant="outline" onClick={() => setShowSaveDialog(false)}>
                                            Cancel
                                        </Button>
                                        <Button onClick={() => {
                                            saveTemplate();
                                            setShowSaveDialog(false);
                                        }}>
                                            Save Template
                                        </Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </div>

                    {/* Canvas Area */}
                    <div className="flex-1 flex">
                        <div className="flex-1 p-8 flex items-start justify-center bg-gray-50">
                            <div
                                className={`bg-white shadow-lg ${
                                    previewMode === 'desktop' ? 'w-full max-w-2xl' :
                                    previewMode === 'tablet' ? 'w-full max-w-md' :
                                    'w-full max-w-sm'
                                }`}
                                style={{
                                    backgroundColor: template.settings.backgroundColor,
                                    padding: `${template.settings.padding}px`
                                }}
                            >
                                {template.elements.length === 0 ? (
                                    <div className="text-center py-16 text-muted-foreground">
                                        <Palette className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                        <h3 className="text-lg font-medium mb-2">Start Building Your Template</h3>
                                        <p className="mb-4">Drag components from the left sidebar to begin</p>
                                        <Button onClick={() => addElement('text')}>
                                            <Plus className="h-4 w-4 mr-2" />
                                            Add Your First Element
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        {template.elements.map((element) => renderElement(element))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Sidebar - Element Properties */}
                        <div className="w-80 border-l bg-white">
                            <div className="p-4 border-b">
                                <h3 className="font-semibold">Element Properties</h3>
                            </div>
                            <div className="h-full">
                                {renderElementEditor()}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
