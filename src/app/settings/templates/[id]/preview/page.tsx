"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { PageWrapper } from "@/components/shared/page-wrapper";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { EnhancedDropdown } from "@/components/ui/unified-dropdown";
import { Separator } from "@/components/ui/separator";
import {
  Eye,
  ArrowLeft,
  Download,
  Settings,
  Palette,
  Type,
  Layout,
  Save,
  RotateCcw
} from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { invoiceService } from "@/lib/services/invoice.service";
import { Order, mockData } from "@/lib/data";
import { useSystemSettings } from "@/lib/system-settings";

interface PreviewSettings {
  showLogo: boolean;
  showCompanyDetails: boolean;
  showCustomerDetails: boolean;
  showLineItems: boolean;
  showTotals: boolean;
  showFooter: boolean;
  fontSize: 'small' | 'medium' | 'large';
  colorScheme: 'default' | 'blue' | 'green' | 'purple';
  paperSize: 'a4' | 'letter' | 'legal';
}

export default function TemplatePreviewPage() {
  const params = useParams();
  const router = useRouter();
  const { addToast } = useToast();
  const { settings: systemSettings } = useSystemSettings();

  const [templateId, setTemplateId] = useState<string>("");
  const [previewOrder, setPreviewOrder] = useState<Order | null>(null);
  const [previewHtml, setPreviewHtml] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const [settings, setSettings] = useState<PreviewSettings>({
    showLogo: true,
    showCompanyDetails: true,
    showCustomerDetails: true,
    showLineItems: true,
    showTotals: true,
    showFooter: true,
    fontSize: 'medium',
    colorScheme: 'default',
    paperSize: 'a4'
  });

  const generatePreviewHtml = (order: Order, customer: any, settings: PreviewSettings): string => {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice Preview</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 20px;
            font-size: ${settings.fontSize === 'small' ? '12px' : settings.fontSize === 'large' ? '16px' : '14px'};
            color: ${settings.colorScheme === 'blue' ? '#1e40af' : settings.colorScheme === 'green' ? '#059669' : settings.colorScheme === 'purple' ? '#7c3aed' : '#000'};
          }
          .header { border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
          .company { float: right; text-align: right; }
          .customer { margin-bottom: 20px; }
          .items { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          .items th, .items td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          .total { text-align: right; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>INVOICE</h1>
          ${settings.showCompanyDetails ? `
            <div class="company">
              <strong>Leaf.io</strong><br>
              123 Business Ave<br>
              City, State 12345<br>
              (555) 123-4567
            </div>
          ` : ''}
        </div>

        ${settings.showCustomerDetails ? `
          <div class="customer">
            <h3>Bill To:</h3>
            <p><strong>${customer?.name || 'Sample Customer'}</strong></p>
            <p>${customer?.email || 'customer@example.com'}</p>
            <p>${customer?.phone || '(555) 987-6543'}</p>
          </div>
        ` : ''}

        ${settings.showLineItems ? `
          <table class="items">
            <thead>
              <tr>
                <th>Description</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${order.items?.map((item: any) => `
                <tr>
                  <td>Sample Product</td>
                  <td>${item.quantity}</td>
                  <td>$${item.price.toFixed(2)}</td>
                  <td>$${(item.quantity * item.price).toFixed(2)}</td>
                </tr>
              `).join('') || '<tr><td colspan="4">No items</td></tr>'}
            </tbody>
          </table>
        ` : ''}

        ${settings.showTotals ? `
          <div class="total">
            <p>Total: $${order.total?.toFixed(2) || '0.00'}</p>
          </div>
        ` : ''}

        ${settings.showFooter ? `
          <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; color: #666;">
            <p>Thank you for your business!</p>
          </div>
        ` : ''}
      </body>
      </html>
    `;
  };

  useEffect(() => {
    if (params.id) {
      setTemplateId(params.id as string);
      loadPreviewData();
    }
  }, [params.id]);

  useEffect(() => {
    if (templateId && previewOrder) {
      generatePreview();
    }
  }, [templateId, previewOrder, settings]);

  const loadPreviewData = () => {
    // Get sample order for preview
    const sampleOrder = mockData.orders[0] || null;
    setPreviewOrder(sampleOrder);
  };

  const generatePreview = async () => {
    if (!previewOrder) return;

    setIsLoading(true);
    try {
      const customer = mockData.customers.find(c => c.id === previewOrder.customerId);

      // For now, use the existing preview method - in a real implementation,
      // this would generate HTML with the settings applied
      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Invoice Preview</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
            .company { float: right; text-align: right; }
            .customer { margin-bottom: 20px; }
            .items { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
            .items th, .items td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            .total { text-align: right; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>INVOICE</h1>
            ${settings.showCompanyDetails ? `
              <div class="company">
                <strong>Leaf.io</strong><br>
                123 Business Ave<br>
                City, State 12345<br>
                (555) 123-4567
              </div>
            ` : ''}
          </div>

          ${settings.showCustomerDetails ? `
            <div class="customer">
              <h3>Bill To:</h3>
              <p><strong>${customer?.name || 'Sample Customer'}</strong></p>
              <p>${customer?.email || 'customer@example.com'}</p>
              <p>${customer?.phone || '(555) 987-6543'}</p>
            </div>
          ` : ''}

          ${settings.showLineItems ? `
            <table class="items">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                ${previewOrder.items?.map((item: any) => `
                  <tr>
                    <td>Sample Product</td>
                    <td>${item.quantity}</td>
                    <td>$${item.price.toFixed(2)}</td>
                    <td>$${(item.quantity * item.price).toFixed(2)}</td>
                  </tr>
                `).join('') || '<tr><td colspan="4">No items</td></tr>'}
              </tbody>
            </table>
          ` : ''}

          ${settings.showTotals ? `
            <div class="total">
              <p>Total: $${previewOrder.total?.toFixed(2) || '0.00'}</p>
            </div>
          ` : ''}

          ${settings.showFooter ? `
            <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; color: #666;">
              <p>Thank you for your business!</p>
            </div>
          ` : ''}
        </body>
        </html>
      `;

      setPreviewHtml(html);
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Preview Error',
        description: 'Failed to generate template preview'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async (format: 'pdf' | 'html') => {
    if (!previewOrder) return;

    try {
      const customer = mockData.customers.find(c => c.id === previewOrder.customerId);

      if (format === 'pdf') {
        await invoiceService.printInvoice(previewOrder, customer || null, templateId, systemSettings.currency);
      } else {
        // Download HTML
        // Generate HTML inline for preview
        const html = generatePreviewHtml(previewOrder, customer, settings);

        const blob = new Blob([html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `invoice-${templateId}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }

      addToast({
        type: 'success',
        title: 'Download Complete',
        description: `Invoice downloaded as ${format.toUpperCase()}`
      });
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Download Failed',
        description: `Failed to download ${format.toUpperCase()}`
      });
    }
  };

  const resetSettings = () => {
    setSettings({
      showLogo: true,
      showCompanyDetails: true,
      showCustomerDetails: true,
      showLineItems: true,
      showTotals: true,
      showFooter: true,
      fontSize: 'medium',
      colorScheme: 'default',
      paperSize: 'a4'
    });
  };

  const saveSettings = () => {
    // In a real app, this would save to user preferences
    addToast({
      type: 'success',
      title: 'Settings Saved',
      description: 'Preview settings have been saved'
    });
  };

  return (
    <PageWrapper>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.back()}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Settings
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Template Preview</h1>
            <p className="text-muted-foreground">
              Preview and customize your {templateId} template
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => handleDownload('html')}>
            <Download className="h-4 w-4 mr-2" />
            Download HTML
          </Button>
          <Button onClick={() => handleDownload('pdf')}>
            <Download className="h-4 w-4 mr-2" />
            Download PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Settings Panel */}
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Layout Controls
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Section Visibility */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Show Sections</Label>

                <div className="flex items-center justify-between">
                  <Label htmlFor="show-logo" className="text-sm">Company Logo</Label>
                  <Switch
                    id="show-logo"
                    checked={settings.showLogo}
                    onCheckedChange={(checked: boolean) => setSettings({ ...settings, showLogo: checked })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="show-company" className="text-sm">Company Details</Label>
                  <Switch
                    id="show-company"
                    checked={settings.showCompanyDetails}
                    onCheckedChange={(checked: boolean) => setSettings({ ...settings, showCompanyDetails: checked })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="show-customer" className="text-sm">Customer Details</Label>
                  <Switch
                    id="show-customer"
                    checked={settings.showCustomerDetails}
                    onCheckedChange={(checked: boolean) => setSettings({ ...settings, showCustomerDetails: checked })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="show-items" className="text-sm">Line Items</Label>
                  <Switch
                    id="show-items"
                    checked={settings.showLineItems}
                    onCheckedChange={(checked: boolean) => setSettings({ ...settings, showLineItems: checked })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="show-totals" className="text-sm">Totals</Label>
                  <Switch
                    id="show-totals"
                    checked={settings.showTotals}
                    onCheckedChange={(checked: boolean) => setSettings({ ...settings, showTotals: checked })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="show-footer" className="text-sm">Footer</Label>
                  <Switch
                    id="show-footer"
                    checked={settings.showFooter}
                    onCheckedChange={(checked: boolean) => setSettings({ ...settings, showFooter: checked })}
                  />
                </div>
              </div>

              <Separator />

              {/* Styling Options */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Styling</Label>

                <div className="space-y-2">
                  <Label htmlFor="font-size" className="text-sm">Font Size</Label>
                  <EnhancedDropdown
                    value={settings.fontSize}
                    onChange={(value) =>
                      setSettings({ ...settings, fontSize: value as 'small' | 'medium' | 'large' })
                    }
                    placeholder="Select font size"
                    options={[
                      { value: 'small', label: 'Small' },
                      { value: 'medium', label: 'Medium' },
                      { value: 'large', label: 'Large' },
                    ]}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="color-scheme" className="text-sm">Color Scheme</Label>
                  <EnhancedDropdown
                    value={settings.colorScheme}
                    onChange={(value) =>
                      setSettings({ ...settings, colorScheme: value as 'default' | 'blue' | 'green' | 'purple' })
                    }
                    placeholder="Select color scheme"
                    options={[
                      { value: 'default', label: 'Default' },
                      { value: 'blue', label: 'Blue' },
                      { value: 'green', label: 'Green' },
                      { value: 'purple', label: 'Purple' },
                    ]}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="paper-size" className="text-sm">Paper Size</Label>
                  <EnhancedDropdown
                    value={settings.paperSize}
                    onChange={(value) =>
                      setSettings({ ...settings, paperSize: value as 'a4' | 'letter' | 'legal' })
                    }
                    placeholder="Select paper size"
                    options={[
                      { value: 'a4', label: 'A4' },
                      { value: 'letter', label: 'Letter' },
                      { value: 'legal', label: 'Legal' },
                    ]}
                  />
                </div>
              </div>

              <Separator />

              {/* Actions */}
              <div className="space-y-2">
                <Button onClick={saveSettings} className="w-full">
                  <Save className="h-4 w-4 mr-2" />
                  Save Settings
                </Button>
                <Button variant="outline" onClick={resetSettings} className="w-full">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset to Default
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Preview Panel */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-4 w-4" />
                Live Preview
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center h-96">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : (
                <div className="bg-white border rounded-lg overflow-hidden">
                  <iframe
                    srcDoc={previewHtml}
                    className="w-full h-96 border-0"
                    title="Invoice Preview"
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageWrapper>
  );
}