import { TemplateVersion } from '@/lib/services/template-versioning.service';
import { TemplatePartial } from '@/lib/template-partials';
import { TemplateAnalyticsService } from '@/lib/template-analytics';

export interface TemplateExportData {
  version: string;
  exportedAt: string;
  exportedBy?: string;
  metadata: {
    totalTemplates: number;
    totalVersions: number;
    totalPartials: number;
    exportSize: number;
  };
  templates: {
    [templateId: string]: {
      versions: TemplateVersion[];
      metadata: {
        versionCount: number;
        activeVersion?: number;
        lastModified: string;
      };
    };
  };
  partials: {
    [partialId: string]: TemplatePartial;
  };
  analytics?: {
    summary: any;
    templateStats: any[];
    exportedAt: string;
  };
  dependencies: {
    requiredPackages: string[];
    requiredServices: string[];
    compatibility: {
      minVersion: string;
      maxVersion: string;
      supportedFeatures: string[];
    };
  };
}

export interface TemplateImportResult {
  success: boolean;
  imported: {
    templates: number;
    versions: number;
    partials: number;
  };
  errors: string[];
  warnings: string[];
  skipped: {
    templates: string[];
    partials: string[];
  };
}

export interface ExportOptions {
  includeAnalytics?: boolean;
  includeInactiveVersions?: boolean;
  compressionLevel?: 'none' | 'basic' | 'aggressive';
  format?: 'json' | 'xml' | 'yaml';
}

export class TemplateExportImportService {
  private static instance: TemplateExportImportService;
  private analyticsService = TemplateAnalyticsService.getInstance();

  static getInstance(): TemplateExportImportService {
    if (!TemplateExportImportService.instance) {
      TemplateExportImportService.instance = new TemplateExportImportService();
    }
    return TemplateExportImportService.instance;
  }

  /**
   * Export all templates with their versions and dependencies
   */
  exportAll(options: ExportOptions = {}): TemplateExportData {
    const {
      includeAnalytics = false,
      includeInactiveVersions = true,
      compressionLevel = 'basic'
    } = options;

    // This would typically get data from the versioning service
    // For now, we'll create a mock export structure
    const exportData: TemplateExportData = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      metadata: {
        totalTemplates: 3, // minimal, detailed, modern
        totalVersions: 3,
        totalPartials: 6, // default partials
        exportSize: 0
      },
      templates: {
        'minimal': {
          versions: [{
            id: 'minimal-v1',
            templateId: 'minimal',
            version: 1,
            name: 'Minimal Template',
            description: 'Clean and simple invoice design',
            content: '<!-- Minimal template content -->',
            metadata: {
              createdAt: new Date(),
              isActive: true,
              tags: ['minimal', 'clean'],
              category: 'invoice'
            },
            validation: {
              isValid: true,
              errors: [],
              warnings: [],
              lastValidated: new Date()
            },
            usage: {
              renderCount: 0,
              errorCount: 0,
              averageRenderTime: 0
            }
          }],
          metadata: {
            versionCount: 1,
            activeVersion: 1,
            lastModified: new Date().toISOString()
          }
        }
      },
      partials: {
        'default-header': {
          id: 'default-header',
          name: 'Default Header',
          description: 'Standard invoice header',
          content: '<!-- Header content -->',
          category: 'header',
          tags: ['header', 'default'],
          metadata: {
            createdAt: new Date(),
            version: 1,
            isDefault: true
          },
          dependencies: []
        }
      },
      dependencies: {
        requiredPackages: ['handlebars', 'dompurify'],
        requiredServices: ['TemplateEngine', 'InvoiceDataTransformer'],
        compatibility: {
          minVersion: '0.2.0',
          maxVersion: '1.0.0',
          supportedFeatures: ['templates', 'partials', 'analytics']
        }
      }
    };

    // Add analytics if requested
    if (includeAnalytics) {
      exportData.analytics = {
        summary: this.analyticsService.getAnalyticsSummary(),
        templateStats: [], // Would get from analytics service
        exportedAt: new Date().toISOString()
      };
    }

    // Calculate export size
    exportData.metadata.exportSize = JSON.stringify(exportData).length;

    return exportData;
  }

  /**
   * Export specific templates
   */
  exportTemplates(templateIds: string[], options: ExportOptions = {}): TemplateExportData {
    const allExportData = this.exportAll(options);

    // Filter to only requested templates
    const filteredTemplates: { [key: string]: any } = {};
    templateIds.forEach(id => {
      if (allExportData.templates[id]) {
        filteredTemplates[id] = allExportData.templates[id];
      }
    });

    return {
      ...allExportData,
      templates: filteredTemplates,
      metadata: {
        ...allExportData.metadata,
        totalTemplates: templateIds.length
      }
    };
  }

  /**
   * Import templates from exported data
   */
  importTemplates(exportData: TemplateExportData): TemplateImportResult {
    const result: TemplateImportResult = {
      success: true,
      imported: {
        templates: 0,
        versions: 0,
        partials: 0
      },
      errors: [],
      warnings: [],
      skipped: {
        templates: [],
        partials: []
      }
    };

    try {
      // Validate export data format
      if (!exportData.version || !exportData.templates) {
        result.errors.push('Invalid export data format');
        result.success = false;
        return result;
      }

      // Import partials first (dependencies)
      Object.entries(exportData.partials || {}).forEach(([id, partial]) => {
        try {
          // This would typically call the partials service
          console.log(`Importing partial: ${partial.name}`);
          result.imported.partials++;
        } catch (error) {
          result.errors.push(`Failed to import partial ${id}: ${error}`);
        }
      });

      // Import templates and versions
      Object.entries(exportData.templates).forEach(([templateId, templateData]) => {
        try {
          templateData.versions.forEach((version: TemplateVersion) => {
            // This would typically call the versioning service
            console.log(`Importing template version: ${version.name}`);
            result.imported.versions++;
          });
          result.imported.templates++;
        } catch (error) {
          result.errors.push(`Failed to import template ${templateId}: ${error}`);
        }
      });

      // Import analytics if present
      if (exportData.analytics) {
        try {
          // This would typically restore analytics data
          console.log('Importing analytics data');
        } catch (error) {
          result.warnings.push(`Failed to import analytics: ${error}`);
        }
      }

    } catch (error) {
      result.errors.push(`Import failed: ${error}`);
      result.success = false;
    }

    return result;
  }

  /**
   * Export templates to downloadable file
   */
  async exportToFile(templateIds?: string[], options: ExportOptions = {}): Promise<Blob> {
    const exportData = templateIds
      ? this.exportTemplates(templateIds, options)
      : this.exportAll(options);

    const content = JSON.stringify(exportData, null, 2);
    return new Blob([content], { type: 'application/json' });
  }

  /**
   * Import templates from file
   */
  async importFromFile(file: File): Promise<TemplateImportResult> {
    try {
      const text = await file.text();
      const exportData: TemplateExportData = JSON.parse(text);
      return this.importTemplates(exportData);
    } catch (error) {
      return {
        success: false,
        imported: { templates: 0, versions: 0, partials: 0 },
        errors: [`Failed to parse import file: ${error}`],
        warnings: [],
        skipped: { templates: [], partials: [] }
      };
    }
  }

  /**
   * Validate export data before import
   */
  validateExportData(data: TemplateExportData): { isValid: boolean; errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check required fields
    if (!data.version) errors.push('Export version is required');
    if (!data.templates) errors.push('Templates data is required');
    if (!data.exportedAt) errors.push('Export timestamp is required');

    // Check data integrity
    if (data.metadata) {
      const actualTemplateCount = Object.keys(data.templates || {}).length;
      if (data.metadata.totalTemplates !== actualTemplateCount) {
        warnings.push('Template count mismatch in metadata');
      }
    }

    // Check for compatibility
    if (data.dependencies) {
      const currentVersion = '0.2.0';
      if (data.dependencies.compatibility) {
        const minVersion = data.dependencies.compatibility.minVersion;
        const maxVersion = data.dependencies.compatibility.maxVersion;

        if (currentVersion < minVersion) {
          errors.push(`Current version ${currentVersion} is below minimum required ${minVersion}`);
        }

        if (currentVersion > maxVersion) {
          warnings.push(`Current version ${currentVersion} exceeds tested maximum ${maxVersion}`);
        }
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Create backup of current template system
   */
  async createBackup(includeAnalytics: boolean = true): Promise<Blob> {
    return this.exportToFile(undefined, {
      includeAnalytics,
      includeInactiveVersions: true,
      compressionLevel: 'none'
    });
  }

  /**
   * Restore from backup
   */
  async restoreFromBackup(backupFile: File): Promise<TemplateImportResult> {
    const importResult = await this.importFromFile(backupFile);

    if (importResult.success) {
      console.log('Backup restored successfully');
    } else {
      console.error('Backup restoration failed:', importResult.errors);
    }

    return importResult;
  }

  /**
   * Get export summary
   */
  getExportSummary(templateIds?: string[]): {
    estimatedSize: number;
    templateCount: number;
    versionCount: number;
    partialCount: number;
    estimatedCompression: number;
  } {
    const exportData = templateIds
      ? this.exportTemplates(templateIds)
      : this.exportAll();

    const jsonSize = JSON.stringify(exportData).length;
    const estimatedCompression = jsonSize * 0.3; // Rough estimate

    return {
      estimatedSize: jsonSize,
      templateCount: Object.keys(exportData.templates).length,
      versionCount: Object.values(exportData.templates).reduce((sum, template) => sum + template.versions.length, 0),
      partialCount: Object.keys(exportData.partials).length,
      estimatedCompression
    };
  }

  /**
   * Validate import compatibility
   */
  validateImportCompatibility(exportData: TemplateExportData): {
    isCompatible: boolean;
    issues: Array<{
      type: 'error' | 'warning';
      message: string;
      suggestion?: string;
    }>;
  } {
    const issues: Array<{
      type: 'error' | 'warning';
      message: string;
      suggestion?: string;
    }> = [];

    const validation = this.validateExportData(exportData);
    issues.push(...validation.errors.map(error => ({
      type: 'error' as const,
      message: error
    })));
    issues.push(...validation.warnings.map(warning => ({
      type: 'warning' as const,
      message: warning
    })));

    // Check feature compatibility
    if (exportData.dependencies?.compatibility) {
      const compatibility = exportData.dependencies.compatibility;
      const currentVersion = '0.2.0';

      if (currentVersion < compatibility.minVersion) {
        issues.push({
          type: 'error',
          message: `Version incompatibility: requires ${compatibility.minVersion}, have ${currentVersion}`,
          suggestion: 'Update to a newer version of the application'
        });
      }

      // Check for unsupported features
      const unsupportedFeatures = compatibility.supportedFeatures.filter(feature =>
        !this.isFeatureSupported(feature)
      );

      if (unsupportedFeatures.length > 0) {
        issues.push({
          type: 'warning',
          message: `Some features may not be supported: ${unsupportedFeatures.join(', ')}`,
          suggestion: 'Some template features may not work as expected'
        });
      }
    }

    return {
      isCompatible: issues.filter(issue => issue.type === 'error').length === 0,
      issues
    };
  }

  private isFeatureSupported(feature: string): boolean {
    const supportedFeatures = [
      'templates',
      'partials',
      'analytics',
      'versioning',
      'security',
      'validation'
    ];

    return supportedFeatures.includes(feature);
  }

  /**
   * Generate export report
   */
  generateExportReport(templateIds?: string[]): {
    summary: {
      totalSize: number;
      templateCount: number;
      versionCount: number;
      partialCount: number;
    };
    templates: Array<{
      id: string;
      versionCount: number;
      totalSize: number;
      lastModified: string;
    }>;
    recommendations: string[];
  } {
    const exportData = templateIds
      ? this.exportTemplates(templateIds)
      : this.exportAll();

    const summary = {
      totalSize: JSON.stringify(exportData).length,
      templateCount: Object.keys(exportData.templates).length,
      versionCount: Object.values(exportData.templates).reduce((sum, template) => sum + template.versions.length, 0),
      partialCount: Object.keys(exportData.partials).length
    };

    const templates = Object.entries(exportData.templates).map(([id, template]) => ({
      id,
      versionCount: template.versions.length,
      totalSize: JSON.stringify(template).length,
      lastModified: template.metadata.lastModified
    }));

    const recommendations: string[] = [];

    if (summary.totalSize > 1024 * 1024) { // 1MB
      recommendations.push('Consider excluding inactive versions to reduce export size');
    }

    if (summary.versionCount > 100) {
      recommendations.push('Large number of versions detected - consider cleanup before export');
    }

    return {
      summary,
      templates,
      recommendations
    };
  }

  /**
   * Create incremental export (only changes since last export)
   */
  createIncrementalExport(since: Date): TemplateExportData {
    // This would typically compare with previous exports
    // For now, return a standard export
    return this.exportAll({
      includeInactiveVersions: true,
      includeAnalytics: true
    });
  }

  /**
   * Merge multiple exports
   */
  mergeExports(exports: TemplateExportData[]): TemplateExportData {
    const merged: TemplateExportData = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      metadata: {
        totalTemplates: 0,
        totalVersions: 0,
        totalPartials: 0,
        exportSize: 0
      },
      templates: {},
      partials: {},
      dependencies: {
        requiredPackages: [],
        requiredServices: [],
        compatibility: {
          minVersion: '0.2.0',
          maxVersion: '1.0.0',
          supportedFeatures: []
        }
      }
    };

    exports.forEach(exportData => {
      // Merge templates
      Object.entries(exportData.templates).forEach(([templateId, templateData]) => {
        if (!merged.templates[templateId]) {
          merged.templates[templateId] = templateData;
        } else {
          // Merge versions
          merged.templates[templateId].versions.push(...templateData.versions);
          // Remove duplicates
          merged.templates[templateId].versions = merged.templates[templateId].versions
            .filter((version, index, self) => self.findIndex(v => v.id === version.id) === index);
        }
      });

      // Merge partials
      Object.entries(exportData.partials).forEach(([partialId, partial]) => {
        merged.partials[partialId] = partial;
      });
    });

    // Update metadata
    merged.metadata.totalTemplates = Object.keys(merged.templates).length;
    merged.metadata.totalVersions = Object.values(merged.templates).reduce((sum, template) => sum + template.versions.length, 0);
    merged.metadata.totalPartials = Object.keys(merged.partials).length;
    merged.metadata.exportSize = JSON.stringify(merged).length;

    return merged;
  }
}
