"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EnhancedDropdown } from "@/components/ui/unified-dropdown";

import { Settings, Check } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { invoiceService } from "@/lib/services/invoice.service";
import { InvoiceTemplate } from "@/lib/invoice-templates";

export function InvoiceTemplatesManager() {
  const { addToast } = useToast();

  // Company settings state
  const [companySettings, setCompanySettings] = useState({
    selectedTemplate: 'modern',
    companyName: 'Leaf.io',
    companyAddress: '123 Business Ave, City, State 12345',
    companyPhone: '(555) 123-4567',
    companyEmail: 'info@leaf.io',
  });

  const [availableTemplates, setAvailableTemplates] = useState<InvoiceTemplate[]>([]);

  useEffect(() => {
    loadCompanySettings();
  }, []);

  const loadCompanySettings = () => {
    // Load available templates from service
    const serviceTemplates = invoiceService.getAvailableTemplates();
    setAvailableTemplates(serviceTemplates);

    // Load current settings
    const currentSettings = invoiceService.getPrintSettings();
    setCompanySettings(currentSettings);
  };

  const handleSaveCompanySettings = () => {
    try {
      invoiceService.updatePrintSettings(companySettings);
      addToast({
        type: 'success',
        title: 'Settings Saved',
        description: 'Company settings have been updated successfully'
      });
    } catch {
      addToast({
        type: 'error',
        title: 'Save Error',
        description: 'Failed to save company settings'
      });
    }
  };



  return (
    <div className="space-y-6">
      {/* Default Template Selection */}
      <div className="space-y-2">
        <Label className="text-sm font-medium" id="template-label">Default Template</Label>
        <EnhancedDropdown
          value={companySettings.selectedTemplate}
          onChange={(value) => setCompanySettings({ ...companySettings, selectedTemplate: value })}
          placeholder="Select default template"
          options={availableTemplates.map((template) => ({
            value: template.id,
            label: template.name,
            description: template.description,
          }))}
        />
        <div id="template-help" className="sr-only">
          Select your preferred default invoice template for generating new invoices
        </div>
      </div>

      {/* Company Settings */}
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
              value={companySettings.companyName}
              onChange={(e) => setCompanySettings({ ...companySettings, companyName: e.target.value })}
              placeholder="Your Company Name"
            />
          </div>

          <div>
            <Label htmlFor="companyAddress">Company Address</Label>
            <Input
              id="companyAddress"
              value={companySettings.companyAddress}
              onChange={(e) => setCompanySettings({ ...companySettings, companyAddress: e.target.value })}
              placeholder="123 Business Ave, City, State 12345"
            />
          </div>

          <div>
            <Label htmlFor="companyPhone">Phone Number</Label>
            <Input
              id="companyPhone"
              value={companySettings.companyPhone}
              onChange={(e) => setCompanySettings({ ...companySettings, companyPhone: e.target.value })}
              placeholder="(555) 123-4567"
            />
          </div>

          <div>
            <Label htmlFor="companyEmail">Email Address</Label>
            <Input
              id="companyEmail"
              value={companySettings.companyEmail}
              onChange={(e) => setCompanySettings({ ...companySettings, companyEmail: e.target.value })}
              placeholder="info@yourcompany.com"
            />
          </div>

          <div className="flex justify-end">
            <Button onClick={handleSaveCompanySettings}>
              Save Company Settings
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}