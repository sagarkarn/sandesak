import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import {
    Settings,
    Mail,
    Shield,
    TestTube,
    Save,
    Server,
    Eye,
    Database,
    Webhook,
    CheckCircle,
    Bell
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Email Settings',
        href: '/email-settings',
    },
];

export default function EmailSettings() {
    const [smtpSettings, setSmtpSettings] = useState({
        host: 'smtp.gmail.com',
        port: '587',
        username: '',
        password: '',
        encryption: 'tls',
        fromEmail: '',
        fromName: ''
    });

    const [trackingSettings, setTrackingSettings] = useState({
        openTracking: true,
        clickTracking: true,
        unsubscribeTracking: true,
        googleAnalytics: false,
        facebookPixel: false
    });

    const [complianceSettings, setComplianceSettings] = useState({
        gdprCompliance: true,
        canSpamCompliance: true,
        physicalAddress: '',
        unsubscribeHeader: true,
        listUnsubscribe: true
    });

    const handleSaveSettings = () => {
        // This would save settings to backend
        console.log('Saving settings...');
    };

    const testConnection = () => {
        // This would test SMTP connection
        console.log('Testing SMTP connection...');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Email Settings" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Email Settings</h1>
                        <p className="text-muted-foreground">
                            Configure your email delivery, tracking, and compliance settings
                        </p>
                    </div>
                    <Button onClick={handleSaveSettings} className="gap-2">
                        <Save className="h-4 w-4" />
                        Save Settings
                    </Button>
                </div>

                <Tabs defaultValue="smtp" className="space-y-4">
                    <TabsList className="grid w-full grid-cols-5">
                        <TabsTrigger value="smtp">SMTP</TabsTrigger>
                        <TabsTrigger value="tracking">Tracking</TabsTrigger>
                        <TabsTrigger value="compliance">Compliance</TabsTrigger>
                        <TabsTrigger value="integrations">Integrations</TabsTrigger>
                        <TabsTrigger value="advanced">Advanced</TabsTrigger>
                    </TabsList>

                    <TabsContent value="smtp" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Server className="h-5 w-5" />
                                    SMTP Configuration
                                </CardTitle>
                                <CardDescription>
                                    Configure your SMTP server settings for email delivery
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="smtpHost">SMTP Host</Label>
                                        <Input
                                            id="smtpHost"
                                            value={smtpSettings.host}
                                            onChange={(e) => setSmtpSettings(prev => ({ ...prev, host: e.target.value }))}
                                            placeholder="smtp.gmail.com"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="smtpPort">Port</Label>
                                        <Select
                                            value={smtpSettings.port}
                                            onValueChange={(value) => setSmtpSettings(prev => ({ ...prev, port: value }))}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="25">25 (SMTP)</SelectItem>
                                                <SelectItem value="465">465 (SMTPS)</SelectItem>
                                                <SelectItem value="587">587 (SMTP with TLS)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="smtpUsername">Username</Label>
                                        <Input
                                            id="smtpUsername"
                                            value={smtpSettings.username}
                                            onChange={(e) => setSmtpSettings(prev => ({ ...prev, username: e.target.value }))}
                                            placeholder="your-email@gmail.com"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="smtpPassword">Password / App Password</Label>
                                        <Input
                                            id="smtpPassword"
                                            type="password"
                                            value={smtpSettings.password}
                                            onChange={(e) => setSmtpSettings(prev => ({ ...prev, password: e.target.value }))}
                                            placeholder="••••••••"
                                        />
                                    </div>
                                </div>

                                <div className="grid gap-4 md:grid-cols-3">
                                    <div className="space-y-2">
                                        <Label htmlFor="encryption">Encryption</Label>
                                        <Select
                                            value={smtpSettings.encryption}
                                            onValueChange={(value) => setSmtpSettings(prev => ({ ...prev, encryption: value }))}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">None</SelectItem>
                                                <SelectItem value="ssl">SSL</SelectItem>
                                                <SelectItem value="tls">TLS</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="fromEmail">From Email</Label>
                                        <Input
                                            id="fromEmail"
                                            value={smtpSettings.fromEmail}
                                            onChange={(e) => setSmtpSettings(prev => ({ ...prev, fromEmail: e.target.value }))}
                                            placeholder="noreply@yourcompany.com"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="fromName">From Name</Label>
                                        <Input
                                            id="fromName"
                                            value={smtpSettings.fromName}
                                            onChange={(e) => setSmtpSettings(prev => ({ ...prev, fromName: e.target.value }))}
                                            placeholder="Your Company Name"
                                        />
                                    </div>
                                </div>

                                <Separator />

                                <div className="flex items-center gap-4">
                                    <Button onClick={testConnection} variant="outline" className="gap-2">
                                        <TestTube className="h-4 w-4" />
                                        Test Connection
                                    </Button>
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <CheckCircle className="h-4 w-4 text-green-500" />
                                        Connection successful
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="tracking" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Eye className="h-5 w-5" />
                                    Email Tracking
                                </CardTitle>
                                <CardDescription>
                                    Configure how you track email opens, clicks, and subscriber behavior
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label className="text-base">Open Tracking</Label>
                                        <div className="text-sm text-muted-foreground">
                                            Track when subscribers open your emails
                                        </div>
                                    </div>
                                    <Switch
                                        checked={trackingSettings.openTracking}
                                        onCheckedChange={(checked) =>
                                            setTrackingSettings(prev => ({ ...prev, openTracking: checked }))
                                        }
                                    />
                                </div>

                                <Separator />

                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label className="text-base">Click Tracking</Label>
                                        <div className="text-sm text-muted-foreground">
                                            Track clicks on links within your emails
                                        </div>
                                    </div>
                                    <Switch
                                        checked={trackingSettings.clickTracking}
                                        onCheckedChange={(checked) =>
                                            setTrackingSettings(prev => ({ ...prev, clickTracking: checked }))
                                        }
                                    />
                                </div>

                                <Separator />

                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label className="text-base">Unsubscribe Tracking</Label>
                                        <div className="text-sm text-muted-foreground">
                                            Track unsubscribe requests and reasons
                                        </div>
                                    </div>
                                    <Switch
                                        checked={trackingSettings.unsubscribeTracking}
                                        onCheckedChange={(checked) =>
                                            setTrackingSettings(prev => ({ ...prev, unsubscribeTracking: checked }))
                                        }
                                    />
                                </div>

                                <Separator />

                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label className="text-base">Google Analytics Integration</Label>
                                        <div className="text-sm text-muted-foreground">
                                            Add Google Analytics tracking to email links
                                        </div>
                                    </div>
                                    <Switch
                                        checked={trackingSettings.googleAnalytics}
                                        onCheckedChange={(checked) =>
                                            setTrackingSettings(prev => ({ ...prev, googleAnalytics: checked }))
                                        }
                                    />
                                </div>

                                <Separator />

                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label className="text-base">Facebook Pixel</Label>
                                        <div className="text-sm text-muted-foreground">
                                            Track email conversions with Facebook Pixel
                                        </div>
                                    </div>
                                    <Switch
                                        checked={trackingSettings.facebookPixel}
                                        onCheckedChange={(checked) =>
                                            setTrackingSettings(prev => ({ ...prev, facebookPixel: checked }))
                                        }
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="compliance" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Shield className="h-5 w-5" />
                                    Compliance Settings
                                </CardTitle>
                                <CardDescription>
                                    Ensure your email marketing complies with legal requirements
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label className="text-base">GDPR Compliance</Label>
                                        <div className="text-sm text-muted-foreground">
                                            Include GDPR consent and data processing information
                                        </div>
                                    </div>
                                    <Switch
                                        checked={complianceSettings.gdprCompliance}
                                        onCheckedChange={(checked) =>
                                            setComplianceSettings(prev => ({ ...prev, gdprCompliance: checked }))
                                        }
                                    />
                                </div>

                                <Separator />

                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label className="text-base">CAN-SPAM Compliance</Label>
                                        <div className="text-sm text-muted-foreground">
                                            Include required CAN-SPAM headers and footer text
                                        </div>
                                    </div>
                                    <Switch
                                        checked={complianceSettings.canSpamCompliance}
                                        onCheckedChange={(checked) =>
                                            setComplianceSettings(prev => ({ ...prev, canSpamCompliance: checked }))
                                        }
                                    />
                                </div>

                                <Separator />

                                <div className="space-y-2">
                                    <Label htmlFor="physicalAddress">Physical Mailing Address</Label>
                                    <Textarea
                                        id="physicalAddress"
                                        value={complianceSettings.physicalAddress}
                                        onChange={(e) => setComplianceSettings(prev => ({ ...prev, physicalAddress: e.target.value }))}
                                        placeholder="123 Business St, City, State, ZIP Code"
                                        rows={3}
                                    />
                                    <div className="text-sm text-muted-foreground">
                                        Required for CAN-SPAM compliance
                                    </div>
                                </div>

                                <Separator />

                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label className="text-base">List-Unsubscribe Header</Label>
                                        <div className="text-sm text-muted-foreground">
                                            Include RFC 2369 List-Unsubscribe header
                                        </div>
                                    </div>
                                    <Switch
                                        checked={complianceSettings.unsubscribeHeader}
                                        onCheckedChange={(checked) =>
                                            setComplianceSettings(prev => ({ ...prev, unsubscribeHeader: checked }))
                                        }
                                    />
                                </div>

                                <Separator />

                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label className="text-base">One-Click Unsubscribe</Label>
                                        <div className="text-sm text-muted-foreground">
                                            Include one-click unsubscribe link in footer
                                        </div>
                                    </div>
                                    <Switch
                                        checked={complianceSettings.listUnsubscribe}
                                        onCheckedChange={(checked) =>
                                            setComplianceSettings(prev => ({ ...prev, listUnsubscribe: checked }))
                                        }
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="integrations" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Webhook className="h-5 w-5" />
                                    Third-Party Integrations
                                </CardTitle>
                                <CardDescription>
                                    Connect with external services and APIs
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-4 border rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                                <Mail className="h-5 w-5 text-blue-600" />
                                            </div>
                                            <div>
                                                <h4 className="font-medium">SendGrid</h4>
                                                <p className="text-sm text-muted-foreground">API Key: ••••••••</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <CheckCircle className="h-4 w-4 text-green-500" />
                                            <span className="text-sm text-green-600">Connected</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between p-4 border rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                                                <Database className="h-5 w-5 text-purple-600" />
                                            </div>
                                            <div>
                                                <h4 className="font-medium">Mailchimp</h4>
                                                <p className="text-sm text-muted-foreground">API Key: Not connected</p>
                                            </div>
                                        </div>
                                        <Button variant="outline" size="sm">
                                            Connect
                                        </Button>
                                    </div>

                                    <div className="flex items-center justify-between p-4 border rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                                <Bell className="h-5 w-5 text-green-600" />
                                            </div>
                                            <div>
                                                <h4 className="font-medium">Slack Notifications</h4>
                                                <p className="text-sm text-muted-foreground">Webhook URL: Not configured</p>
                                            </div>
                                        </div>
                                        <Button variant="outline" size="sm">
                                            Configure
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="advanced" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Settings className="h-5 w-5" />
                                    Advanced Settings
                                </CardTitle>
                                <CardDescription>
                                    Fine-tune your email delivery and performance settings
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="rateLimit">Rate Limit (emails per hour)</Label>
                                        <Input
                                            id="rateLimit"
                                            type="number"
                                            placeholder="1000"
                                            defaultValue="1000"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="batchSize">Batch Size</Label>
                                        <Select defaultValue="50">
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="10">10 emails</SelectItem>
                                                <SelectItem value="25">25 emails</SelectItem>
                                                <SelectItem value="50">50 emails</SelectItem>
                                                <SelectItem value="100">100 emails</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="retryAttempts">Retry Attempts</Label>
                                        <Select defaultValue="3">
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="1">1 attempt</SelectItem>
                                                <SelectItem value="2">2 attempts</SelectItem>
                                                <SelectItem value="3">3 attempts</SelectItem>
                                                <SelectItem value="5">5 attempts</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label className="text-base">Bounce Handling</Label>
                                            <div className="text-sm text-muted-foreground">
                                                Automatically handle bounced emails
                                            </div>
                                        </div>
                                        <Switch defaultChecked />
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label className="text-base">Spam Complaint Handling</Label>
                                            <div className="text-sm text-muted-foreground">
                                                Process spam complaints and suppress emails
                                            </div>
                                        </div>
                                        <Switch defaultChecked />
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
