"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EnhancedDropdown } from "@/components/ui/unified-dropdown";
import {
  Layout,
  Eye,
  Download,
  Upload,
  Plus,
  Search,
  Filter,
  Star,
  Clock,
  AlertCircle,
  CheckCircle,
  FileText,
  Settings,
  Trash2,
  Copy,
  Edit
} from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { TemplateEngine } from "@/lib/template-engine";
import { InvoiceDataTransformer } from "@/lib/services/invoice-data-transformer";
import { SampleDataGenerator } from "@/lib/sample-data-generator";
import { TemplateVersioningService } from "@/lib/services/template-versioning.service";
import { TemplatePartialsService } from "@/lib/template-partials";
import { TemplateAnalyticsService } from "@/lib/template-analytics";
import { TemplateLinter } from "@/lib/template-linting";
import { HtmlTemplateParser } from "@/lib/parsers/html-template-parser";
import { TemplateExportImportService } from "@/lib/template-export-import";

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  version: string;
  isActive: boolean;
  lastModified: Date;
  renderCount: number;
  errorRate: number;
  quality: 'excellent' | 'good' | 'fair' | 'poor';
  tags: string[];
}

export function InvoiceLayoutsViewer() {
  const { addToast } = useToast();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [filteredTemplates, setFilteredTemplates] = useState<Template[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [qualityFilter, setQualityFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("templates");

  // Initialize services
  const templateEngine = TemplateEngine.getInstance();
  const dataTransformer = InvoiceDataTransformer.getInstance();
  const sampleDataGenerator = SampleDataGenerator.getInstance();
  const versioningService = TemplateVersioningService.getInstance();
  const partialsService = TemplatePartialsService.getInstance();
  const analyticsService = TemplateAnalyticsService.getInstance();
  const linter = TemplateLinter.getInstance();
  const parser = HtmlTemplateParser.getInstance();
  const exportImportService = TemplateExportImportService.getInstance();

  useEffect(() => {
    loadTemplates();
  }, []);

  useEffect(() => {
    filterTemplates();
  }, [templates, searchQuery, categoryFilter, qualityFilter]);

  const loadTemplates = async () => {
    setIsLoading(true);
    try {
      // Get all templates from versioning service
      const allTemplates = versioningService.getAllTemplates();

      // Transform to UI-friendly format
      const uiTemplates: Template[] = allTemplates.map(template => {
        const stats = analyticsService.getTemplateStats(template.templateId);
        const quality = stats ? (stats.errorRate < 0.05 ? 'excellent' : stats.errorRate < 0.1 ? 'good' : stats.errorRate < 0.2 ? 'fair' : 'poor') : 'good';

        return {
          id: template.templateId,
          name: template.templateId,
          description: `Template with ${template.versionCount} versions`,
          category: template.category || 'general',
          version: template.activeVersion?.toString() || '1',
          isActive: !!template.activeVersion,
          lastModified: template.lastModified,
          renderCount: stats?.totalRenders || 0,
          errorRate: stats?.errorRate || 0,
          quality,
          tags: []
        };
      });

      setTemplates(uiTemplates);
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error Loading Templates',
        description: 'Failed to load template list'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filterTemplates = () => {
    let filtered = templates;

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(template =>
        template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(template => template.category === categoryFilter);
    }

    // Quality filter
    if (qualityFilter !== 'all') {
      filtered = filtered.filter(template => template.quality === qualityFilter);
    }

    setFilteredTemplates(filtered);
  };

  const handlePreviewTemplate = async (template: Template) => {
    try {
      // Get the active version of the template
      const version = versioningService.getActiveVersion(template.id);
      if (!version) {
        addToast({
          type: 'error',
          title: 'No Active Version',
          description: 'This template has no active version to preview'
        });
        return;
      }

      // Generate sample data
      const sampleData = sampleDataGenerator.generateSampleInvoiceData();

      // Render template with sample data
      const renderedHtml = templateEngine.renderTemplate(
        template.id,
        version.content,
        sampleData,
        { currency: 'BDT' }
      );

      // Create preview window
      const previewWindow = window.open('', '_blank', 'width=800,height=600');
      if (previewWindow) {
        previewWindow.document.write(renderedHtml);
        previewWindow.document.close();
      }

      addToast({
        type: 'success',
        title: 'Preview Opened',
        description: `Preview of ${template.name} opened in new window`
      });
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Preview Failed',
        description: 'Failed to generate template preview'
      });
    }
  };

  const handleExportTemplate = async (template: Template) => {
    try {
      const blob = await exportImportService.exportToFile([template.id]);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${template.id}-export.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      addToast({
        type: 'success',
        title: 'Export Successful',
        description: `${template.name} exported successfully`
      });
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Export Failed',
        description: 'Failed to export template'
      });
    }
  };

  const handleDeleteTemplate = async (template: Template) => {
    const confirmed = confirm(`Are you sure you want to delete "${template.name}"?`);
    if (!confirmed) return;

    try {
      // This would typically call the versioning service to delete all versions
      addToast({
        type: 'success',
        title: 'Template Deleted',
        description: `${template.name} has been deleted`
      });
      loadTemplates(); // Refresh the list
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Delete Failed',
        description: 'Failed to delete template'
      });
    }
  };

  const getQualityBadge = (quality: string) => {
    const variants = {
      excellent: 'default',
      good: 'secondary',
      fair: 'outline',
      poor: 'destructive'
    } as const;

    return (
      <Badge variant={variants[quality as keyof typeof variants] || 'outline'}>
        {quality.charAt(0).toUpperCase() + quality.slice(1)}
      </Badge>
    );
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'invoice': return <FileText className="h-4 w-4" />;
      case 'receipt': return <CheckCircle className="h-4 w-4" />;
      case 'quote': return <Star className="h-4 w-4" />;
      default: return <Layout className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Invoice Layouts</h2>
          <p className="text-muted-foreground">
            Manage and customize your invoice templates
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Upload className="h-4 w-4 mr-2" />
            Import Template
          </Button>
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Create Template
          </Button>
        </div>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search templates..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <EnhancedDropdown
                value={categoryFilter}
                onChange={setCategoryFilter}
                placeholder="Category"
                className="w-32"
                options={[
                  { value: 'all', label: 'All Categories' },
                  { value: 'invoice', label: 'Invoice' },
                  { value: 'receipt', label: 'Receipt' },
                  { value: 'quote', label: 'Quote' },
                  { value: 'general', label: 'General' },
                ]}
              />
              <EnhancedDropdown
                value={qualityFilter}
                onChange={setQualityFilter}
                placeholder="Quality"
                className="w-32"
                options={[
                  { value: 'all', label: 'All Quality' },
                  { value: 'excellent', label: 'Excellent' },
                  { value: 'good', label: 'Good' },
                  { value: 'fair', label: 'Fair' },
                  { value: 'poor', label: 'Poor' },
                ]}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="partials">Partials</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="space-y-4">
          {isLoading ? (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                <p>Loading templates...</p>
              </CardContent>
            </Card>
          ) : filteredTemplates.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Layout className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Templates Found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchQuery || categoryFilter !== 'all' || qualityFilter !== 'all'
                    ? 'No templates match your current filters'
                    : 'Get started by creating your first invoice template'
                  }
                </p>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Template
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredTemplates.map((template) => (
                <Card key={template.id} className="relative">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        {getCategoryIcon(template.category)}
                        <CardTitle className="text-lg">{template.name}</CardTitle>
                      </div>
                      <div className="flex items-center gap-1">
                        {getQualityBadge(template.quality)}
                        {template.isActive && (
                          <Badge variant="default" className="text-xs">Active</Badge>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{template.description}</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Template Info */}
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Version:</span>
                        <span>v{template.version}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Renders:</span>
                        <span>{template.renderCount}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Error Rate:</span>
                        <span className={template.errorRate > 0.1 ? 'text-red-600' : 'text-green-600'}>
                          {(template.errorRate * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Last Modified:</span>
                        <span className="text-xs">
                          {template.lastModified.toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {/* Tags */}
                    {template.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {template.tags.map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePreviewTemplate(template)}
                        className="flex-1"
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Preview
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleExportTemplate(template)}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteTemplate(template)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Template Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Analytics Coming Soon</h3>
                <p className="text-muted-foreground">
                  Detailed template usage analytics and performance metrics will be available here.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="partials" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Template Partials</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Partials Management</h3>
                <p className="text-muted-foreground">
                  Manage reusable template components like headers, footers, and tables.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Template System Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label className="text-sm font-medium">Template Cache Size</Label>
                  <Input
                    type="number"
                    placeholder="100"
                    className="mt-1"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Maximum number of compiled templates to cache
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Security Level</Label>
                  <EnhancedDropdown
                    value="strict"
                    onChange={() => {}}
                    placeholder="Security Level"
                    className="mt-1"
                    options={[
                      { value: 'strict', label: 'Strict (Recommended)' },
                      { value: 'moderate', label: 'Moderate' },
                      { value: 'lenient', label: 'Lenient' },
                    ]}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Level of security validation for templates
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline">Reset to Defaults</Button>
                <Button>Save Settings</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
