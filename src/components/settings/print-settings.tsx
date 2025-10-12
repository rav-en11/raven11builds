"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EnhancedDropdown } from "@/components/ui/unified-dropdown";

import { Badge } from "@/components/ui/badge";
import { Eye, Settings, Save } from "lucide-react";
import { invoiceService } from "@/lib/services/invoice.service";
import { InvoiceTemplate, PrintSettings as PrintSettingsType } from "@/lib/invoice-templates";
import { Order, mockData } from "@/lib/data";
import { useToast } from "@/components/ui/toast";
import { useSystemSettings } from "@/lib/system-settings";

export function PrintSettings() {
  const { addToast } = useToast();
  const { settings: systemSettings } = useSystemSettings();
  const [settings, setSettings] = useState<PrintSettingsType>({
    selectedTemplate: 'modern',
    companyName: 'Leaf.io',
    companyAddress: '123 Business Ave, City, State 12345',
    companyPhone: '(555) 123-4567',
    companyEmail: 'info@leaf.io',
  });

  const [availableTemplates, setAvailableTemplates] = useState<InvoiceTemplate[]>([]);
  const [previewOrder, setPreviewOrder] = useState<Order | null>(null);

  useEffect(() => {
    // Load current settings
    const currentSettings = invoiceService.getPrintSettings();
    setSettings(currentSettings);

    // Load available templates
    const templates = invoiceService.getAvailableTemplates();
    setAvailableTemplates(templates);

    // Get a sample order for preview
    const sampleOrder = mockData.orders[0] || null;
    setPreviewOrder(sampleOrder);
  }, []);

  const handleSaveSettings = () => {
    try {
      invoiceService.updatePrintSettings(settings);
      addToast({
        type: 'success',
        title: 'Settings Saved',
        description: 'Your print settings have been updated successfully'
      });
    } catch {
      addToast({
        type: 'error',
        title: 'Save Error',
        description: 'Failed to save print settings'
      });
    }
  };

  const handlePreviewTemplate = (templateId: string) => {
    if (!previewOrder) return;

    try {
      const customer = mockData.customers.find(c => c.id === previewOrder.customerId);
      invoiceService.previewInvoice(previewOrder, customer || null, templateId, systemSettings.currency);
    } catch {
      addToast({
        type: 'error',
        title: 'Preview Error',
        description: 'Failed to open template preview'
      });
    }
  };

  const handleTestPrint = () => {
    if (!previewOrder) return;

    try {
      const customer = mockData.customers.find(c => c.id === previewOrder.customerId);
      invoiceService.printInvoice(previewOrder, customer || null, settings.selectedTemplate, systemSettings.currency);
    } catch {
      addToast({
        type: 'error',
        title: 'Print Error',
        description: 'Failed to print test invoice'
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Company Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Company Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="companyName">Company Name</Label>
              <Input
                id="companyName"
                value={settings.companyName}
                onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
                placeholder="Your Company Name"
              />
            </div>

            <div>
              <Label htmlFor="companyAddress">Company Address</Label>
              <Input
                id="companyAddress"
                value={settings.companyAddress}
                onChange={(e) => setSettings({ ...settings, companyAddress: e.target.value })}
                placeholder="123 Business Ave, City, State 12345"
              />
            </div>

            <div>
              <Label htmlFor="companyPhone">Phone Number</Label>
              <Input
                id="companyPhone"
                value={settings.companyPhone}
                onChange={(e) => setSettings({ ...settings, companyPhone: e.target.value })}
                placeholder="(555) 123-4567"
              />
            </div>

            <div>
              <Label htmlFor="companyEmail">Email Address</Label>
              <Input
                id="companyEmail"
                value={settings.companyEmail}
                onChange={(e) => setSettings({ ...settings, companyEmail: e.target.value })}
                placeholder="info@yourcompany.com"
              />
            </div>
          </CardContent>
        </Card>

        {/* Template Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Invoice Templates</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="templateSelect">Default Template</Label>
              <EnhancedDropdown
                value={settings.selectedTemplate}
                onChange={(value: string) => setSettings({ ...settings, selectedTemplate: value })}
                placeholder="Select a template"
                options={availableTemplates.map((template) => ({
                  value: template.id,
                  label: `${template.name} - ${template.description}`,
                }))}
              />
            </div>

            <div className="space-y-3">
              <Label>Available Templates</Label>
              {availableTemplates.map((template) => (
                <div key={template.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">{template.name}</div>
                    <div className="text-sm text-muted-foreground">{template.description}</div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePreviewTemplate(template.id)}
                      disabled={!previewOrder}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Preview
                    </Button>
                    {settings.selectedTemplate === template.id && (
                      <Badge variant="secondary">Default</Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Test Print</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                Test your current settings with a sample invoice
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => handlePreviewTemplate(settings.selectedTemplate)}
                disabled={!previewOrder}
              >
                <Eye className="h-4 w-4 mr-2" />
                Preview
              </Button>
              <Button onClick={handleTestPrint} disabled={!previewOrder}>
                Test Print
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSaveSettings} className="flex items-center gap-2">
          <Save className="h-4 w-4" />
          Save Settings
        </Button>
      </div>
    </div>
  );
}
