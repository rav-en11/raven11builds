export interface TemplateVersion {
  id: string;
  templateId: string;
  version: number;
  name: string;
  description?: string;
  content: string;
  metadata: {
    createdAt: Date;
    createdBy?: string;
    isActive: boolean;
    tags?: string[];
    category?: string;
  };
  validation: {
    isValid: boolean;
    errors: string[];
    warnings: string[];
    lastValidated: Date;
  };
  usage: {
    renderCount: number;
    lastUsed?: Date;
    errorCount: number;
    averageRenderTime: number;
  };
}

export interface TemplateVersioningConfig {
  maxVersionsPerTemplate?: number;
  enableAutoCleanup?: boolean;
  retentionDays?: number;
}

export class TemplateVersioningService {
  private static instance: TemplateVersioningService;
  private versions = new Map<string, TemplateVersion[]>();
  private config: Required<TemplateVersioningConfig>;

  private constructor(config: TemplateVersioningConfig = {}) {
    this.config = {
      maxVersionsPerTemplate: 50,
      enableAutoCleanup: true,
      retentionDays: 90,
      ...config
    };
  }

  static getInstance(config?: TemplateVersioningConfig): TemplateVersioningService {
    if (!TemplateVersioningService.instance) {
      TemplateVersioningService.instance = new TemplateVersioningService(config);
    }
    return TemplateVersioningService.instance;
  }

  /**
   * Create a new version of a template
   */
  createVersion(
    templateId: string,
    content: string,
    name: string,
    description?: string,
    createdBy?: string,
    tags?: string[]
  ): TemplateVersion {
    const existingVersions = this.versions.get(templateId) || [];
    const nextVersion = this.getNextVersionNumber(templateId);

    const newVersion: TemplateVersion = {
      id: `${templateId}-v${nextVersion}`,
      templateId,
      version: nextVersion,
      name,
      description,
      content,
      metadata: {
        createdAt: new Date(),
        createdBy,
        isActive: true,
        tags,
        category: this.inferCategoryFromContent(content)
      },
      validation: {
        isValid: false,
        errors: [],
        warnings: [],
        lastValidated: new Date()
      },
      usage: {
        renderCount: 0,
        errorCount: 0,
        averageRenderTime: 0
      }
    };

    // Add to versions
    existingVersions.push(newVersion);

    // Sort by version number (newest first)
    existingVersions.sort((a, b) => b.version - a.version);

    // Limit versions if configured
    if (existingVersions.length > this.config.maxVersionsPerTemplate) {
      existingVersions.splice(this.config.maxVersionsPerTemplate);
    }

    this.versions.set(templateId, existingVersions);

    return newVersion;
  }

  /**
   * Get all versions of a template
   */
  getVersions(templateId: string): TemplateVersion[] {
    return this.versions.get(templateId) || [];
  }

  /**
   * Get a specific version of a template
   */
  getVersion(templateId: string, version: number): TemplateVersion | undefined {
    const versions = this.getVersions(templateId);
    return versions.find(v => v.version === version);
  }

  /**
   * Get the active version of a template
   */
  getActiveVersion(templateId: string): TemplateVersion | undefined {
    const versions = this.getVersions(templateId);
    return versions.find(v => v.metadata.isActive);
  }

  /**
   * Set a specific version as active
   */
  setActiveVersion(templateId: string, version: number): boolean {
    const versions = this.getVersions(templateId);
    let found = false;

    versions.forEach(v => {
      if (v.version === version) {
        v.metadata.isActive = true;
        found = true;
      } else {
        v.metadata.isActive = false;
      }
    });

    return found;
  }

  /**
   * Update version metadata
   */
  updateVersion(
    templateId: string,
    version: number,
    updates: Partial<Pick<TemplateVersion, 'name' | 'description' | 'metadata'>>
  ): boolean {
    const versionObj = this.getVersion(templateId, version);
    if (!versionObj) return false;

    Object.assign(versionObj, updates);
    return true;
  }

  /**
   * Delete a specific version
   */
  deleteVersion(templateId: string, version: number): boolean {
    const versions = this.getVersions(templateId);
    const index = versions.findIndex(v => v.version === version);

    if (index === -1) return false;

    // Don't allow deleting the active version
    if (versions[index].metadata.isActive) {
      throw new Error('Cannot delete active version. Set another version as active first.');
    }

    versions.splice(index, 1);
    this.versions.set(templateId, versions);
    return true;
  }

  /**
   * Record template usage
   */
  recordUsage(templateId: string, version: number, renderTime: number, success: boolean): void {
    const versionObj = this.getVersion(templateId, version);
    if (!versionObj) return;

    versionObj.usage.renderCount++;
    versionObj.usage.lastUsed = new Date();

    if (!success) {
      versionObj.usage.errorCount++;
    }

    // Update average render time
    const currentAvg = versionObj.usage.averageRenderTime;
    const totalRenders = versionObj.usage.renderCount;
    versionObj.usage.averageRenderTime = ((currentAvg * (totalRenders - 1)) + renderTime) / totalRenders;
  }

  /**
   * Validate a template version
   */
  validateVersion(templateId: string, version: number): { isValid: boolean; errors: string[]; warnings: string[] } {
    const versionObj = this.getVersion(templateId, version);
    if (!versionObj) {
      return { isValid: false, errors: ['Version not found'], warnings: [] };
    }

    // Basic validation
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check for required placeholders
    const requiredPlaceholders = ['order.id', 'customer.name', 'company.name'];
    requiredPlaceholders.forEach(placeholder => {
      if (!versionObj.content.includes(`{{${placeholder}}}`)) {
        warnings.push(`Missing recommended placeholder: ${placeholder}`);
      }
    });

    // Check for unmatched braces
    const openBraces = (versionObj.content.match(/\{\{/g) || []).length;
    const closeBraces = (versionObj.content.match(/\}\}/g) || []).length;

    if (openBraces !== closeBraces) {
      errors.push('Unmatched template braces');
    }

    // Check for potentially unsafe content
    const dangerousPatterns = [
      /<script\b/i,
      /javascript:/i,
      /on\w+\s*=/i,
      /<iframe\b/i,
      /<object\b/i,
      /<embed\b/i
    ];

    const hasUnsafeContent = dangerousPatterns.some(pattern => pattern.test(versionObj.content));
    if (hasUnsafeContent) {
      errors.push('Template contains potentially unsafe content');
    }

    // Update validation results
    versionObj.validation = {
      isValid: errors.length === 0,
      errors,
      warnings,
      lastValidated: new Date()
    };

    return { isValid: errors.length === 0, errors, warnings };
  }

  /**
   * Get template statistics
   */
  getTemplateStats(templateId: string): {
    totalVersions: number;
    activeVersion?: number;
    mostUsedVersion?: number;
    averageRenderTime: number;
    totalRenders: number;
    errorRate: number;
  } {
    const versions = this.getVersions(templateId);

    if (versions.length === 0) {
      return {
        totalVersions: 0,
        averageRenderTime: 0,
        totalRenders: 0,
        errorRate: 0
      };
    }

    const activeVersion = versions.find(v => v.metadata.isActive);
    const totalRenders = versions.reduce((sum, v) => sum + v.usage.renderCount, 0);
    const totalErrors = versions.reduce((sum, v) => sum + v.usage.errorCount, 0);
    const averageRenderTime = versions.reduce((sum, v) => sum + (v.usage.averageRenderTime * v.usage.renderCount), 0) / totalRenders || 0;

    // Find most used version
    const mostUsedVersion = versions.reduce((prev, current) =>
      current.usage.renderCount > prev.usage.renderCount ? current : prev
    );

    return {
      totalVersions: versions.length,
      activeVersion: activeVersion?.version,
      mostUsedVersion: mostUsedVersion.version,
      averageRenderTime,
      totalRenders,
      errorRate: totalRenders > 0 ? totalErrors / totalRenders : 0
    };
  }

  /**
   * Cleanup old versions based on retention policy
   */
  cleanupOldVersions(): { removedVersions: string[]; errors: string[] } {
    const removedVersions: string[] = [];
    const errors: string[] = [];

    if (!this.config.enableAutoCleanup) {
      return { removedVersions, errors };
    }

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - this.config.retentionDays);

    this.versions.forEach((versions, templateId) => {
      const versionsToRemove = versions.filter(v =>
        !v.metadata.isActive &&
        v.metadata.createdAt < cutoffDate &&
        v.usage.renderCount === 0
      );

      versionsToRemove.forEach(version => {
        try {
          this.deleteVersion(templateId, version.version);
          removedVersions.push(version.id);
        } catch (error) {
          errors.push(`Failed to remove version ${version.id}: ${error}`);
        }
      });
    });

    return { removedVersions, errors };
  }

  /**
   * Export template with all versions
   */
  exportTemplate(templateId: string): {
    templateId: string;
    versions: TemplateVersion[];
    exportedAt: Date;
    exportedBy?: string;
  } | null {
    const versions = this.getVersions(templateId);
    if (versions.length === 0) return null;

    return {
      templateId,
      versions,
      exportedAt: new Date()
    };
  }

  /**
   * Import template with versions
   */
  importTemplate(
    templateId: string,
    exportedData: { templateId: string; versions: TemplateVersion[]; exportedAt: Date }
  ): { imported: number; errors: string[] } {
    const errors: string[] = [];
    let imported = 0;

    // Validate template ID matches
    if (exportedData.templateId !== templateId) {
      errors.push('Template ID mismatch in import data');
      return { imported, errors };
    }

    // Import each version
    exportedData.versions.forEach(version => {
      try {
        // Check if version already exists
        const existingVersion = this.getVersion(templateId, version.version);
        if (existingVersion) {
          // Update existing version
          Object.assign(existingVersion, version);
        } else {
          // Add new version
          const versions = this.getVersions(templateId);
          versions.push(version);
          this.versions.set(templateId, versions);
        }
        imported++;
      } catch (error) {
        errors.push(`Failed to import version ${version.version}: ${error}`);
      }
    });

    return { imported, errors };
  }

  private getNextVersionNumber(templateId: string): number {
    const versions = this.getVersions(templateId);
    if (versions.length === 0) return 1;

    return Math.max(...versions.map(v => v.version)) + 1;
  }

  private inferCategoryFromContent(content: string): string {
    if (content.includes('invoice') || content.includes('Invoice')) {
      return 'invoice';
    }
    if (content.includes('receipt') || content.includes('Receipt')) {
      return 'receipt';
    }
    if (content.includes('quote') || content.includes('Quote')) {
      return 'quote';
    }
    return 'general';
  }

  /**
   * Get all templates with their stats
   */
  getAllTemplates(): Array<{
    templateId: string;
    versionCount: number;
    activeVersion?: number;
    lastModified: Date;
    category?: string;
  }> {
    const templates: Array<{
      templateId: string;
      versionCount: number;
      activeVersion?: number;
      lastModified: Date;
      category?: string;
    }> = [];

    this.versions.forEach((versions, templateId) => {
      const activeVersion = versions.find(v => v.metadata.isActive);
      const lastModified = new Date(Math.max(...versions.map(v => v.metadata.createdAt.getTime())));

      templates.push({
        templateId,
        versionCount: versions.length,
        activeVersion: activeVersion?.version,
        lastModified,
        category: activeVersion?.metadata.category
      });
    });

    return templates.sort((a, b) => b.lastModified.getTime() - a.lastModified.getTime());
  }

  /**
   * Search templates by tags or content
   */
  searchTemplates(query: string): TemplateVersion[] {
    const results: TemplateVersion[] = [];
    const searchTerm = query.toLowerCase();

    this.versions.forEach(versions => {
      versions.forEach(version => {
        // Search in name, description, tags
        const searchableText = [
          version.name,
          version.description || '',
          ...(version.metadata.tags || [])
        ].join(' ').toLowerCase();

        if (searchableText.includes(searchTerm)) {
          results.push(version);
        }
      });
    });

    return results;
  }
}
