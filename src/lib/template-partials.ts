export interface TemplatePartial {
  id: string;
  name: string;
  description: string;
  content: string;
  category: 'header' | 'footer' | 'table' | 'style' | 'layout' | 'component';
  tags: string[];
  metadata: {
    createdAt: Date;
    createdBy?: string;
    version: number;
    isDefault: boolean;
  };
  dependencies: string[]; // IDs of other partials this depends on
}

export interface PartialRegistry {
  [key: string]: TemplatePartial;
}

export class TemplatePartialsService {
  private static instance: TemplatePartialsService;
  private partials: PartialRegistry = {};
  private defaultPartials: PartialRegistry = {};

  private constructor() {
    this.initializeDefaultPartials();
  }

  static getInstance(): TemplatePartialsService {
    if (!TemplatePartialsService.instance) {
      TemplatePartialsService.instance = new TemplatePartialsService();
    }
    return TemplatePartialsService.instance;
  }

  private initializeDefaultPartials(): void {
    // Default header partial
    this.registerPartial({
      id: 'default-header',
      name: 'Default Header',
      description: 'Standard invoice header with company information',
      content: `
        <div class="invoice-header">
          <div class="company-info">
            <h1 class="company-name">{{company.name}}</h1>
            <p class="company-address">{{company.address}}</p>
            <p class="company-contact">
              Phone: {{company.phone}} |
              Email: {{company.email}}
              {{#if company.website}}| Website: {{company.website}}{{/if}}
            </p>
          </div>
          <div class="invoice-info">
            <h2>INVOICE</h2>
            <p><strong>Invoice #:</strong> {{order.number}}</p>
            <p><strong>Date:</strong> {{formatDate order.date}}</p>
            <p><strong>Status:</strong> {{order.status}}</p>
          </div>
        </div>
      `,
      category: 'header',
      tags: ['header', 'company', 'invoice'],
      metadata: {
        createdAt: new Date(),
        version: 1,
        isDefault: true
      },
      dependencies: []
    });

    // Default customer info partial
    this.registerPartial({
      id: 'default-customer-info',
      name: 'Customer Information',
      description: 'Standard customer billing information section',
      content: `
        {{#if customer}}
        <div class="customer-section">
          <h3>Bill To:</h3>
          <div class="customer-info">
            <p><strong>{{customer.name}}</strong></p>
            {{#if customer.email}}<p>{{customer.email}}</p>{{/if}}
            {{#if customer.phone}}<p>{{customer.phone}}</p>{{/if}}
            <p>{{customer.address.street}}</p>
            <p>{{customer.address.city}}, {{customer.address.state}} {{customer.address.zipCode}}</p>
            <p>{{customer.address.country}}</p>
          </div>
        </div>
        {{/if}}
      `,
      category: 'component',
      tags: ['customer', 'billing', 'info'],
      metadata: {
        createdAt: new Date(),
        version: 1,
        isDefault: true
      },
      dependencies: []
    });

    // Default items table partial
    this.registerPartial({
      id: 'default-items-table',
      name: 'Items Table',
      description: 'Standard table for displaying order items',
      content: `
        <div class="items-section">
          <h3>Order Items</h3>
          <table class="items-table">
            <thead>
              <tr>
                <th>Qty</th>
                <th>Description</th>
                <th>Unit Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {{#each order.items}}
              <tr>
                <td>{{quantity}}</td>
                <td>
                  <strong>{{productName}}</strong>
                  {{#if productDescription}}<br><small>{{productDescription}}</small>{{/if}}
                  {{#if category}}<br><span class="category">Category: {{category}}</span>{{/if}}
                  {{#if warranty}}<br><span class="warranty">Warranty: {{warranty}}</span>{{/if}}
                </td>
                <td>{{formatCurrency price}}</td>
                <td><strong>{{formatCurrency total}}</strong></td>
              </tr>
              {{/each}}
            </tbody>
          </table>
        </div>
      `,
      category: 'table',
      tags: ['items', 'table', 'products'],
      metadata: {
        createdAt: new Date(),
        version: 1,
        isDefault: true
      },
      dependencies: []
    });

    // Default summary partial
    this.registerPartial({
      id: 'default-summary',
      name: 'Order Summary',
      description: 'Standard order summary with totals',
      content: `
        <div class="summary-section">
          <div class="summary-row">
            <span>Subtotal:</span>
            <span>{{formatCurrency order.subtotal}}</span>
          </div>
          {{#if order.tax}}
          <div class="summary-row">
            <span>Tax:</span>
            <span>{{formatCurrency order.tax}}</span>
          </div>
          {{/if}}
          {{#if order.discount}}
          <div class="summary-row">
            <span>Discount:</span>
            <span>-{{formatCurrency order.discount}}</span>
          </div>
          {{/if}}
          <div class="summary-row total">
            <span><strong>TOTAL:</strong></span>
            <span><strong>{{formatCurrency order.total}}</strong></span>
          </div>
        </div>
      `,
      category: 'component',
      tags: ['summary', 'totals', 'calculation'],
      metadata: {
        createdAt: new Date(),
        version: 1,
        isDefault: true
      },
      dependencies: []
    });

    // Default footer partial
    this.registerPartial({
      id: 'default-footer',
      name: 'Default Footer',
      description: 'Standard invoice footer with company information',
      content: `
        <div class="invoice-footer">
          <div class="footer-section">
            <h4>{{company.name}}</h4>
            <p>{{company.address}}</p>
            <p>Phone: {{company.phone}} | Email: {{company.email}}</p>
            {{#if company.website}}<p>Website: {{company.website}}</p>{{/if}}
          </div>
          <div class="footer-section">
            <p><strong>Payment Terms:</strong> Net 30 days</p>
            <p><strong>Due Date:</strong> {{formatDate order.dueDate}}</p>
            <p class="thank-you">Thank you for your business!</p>
          </div>
          <div class="footer-section metadata">
            <p><small>Generated on {{formatDate metadata.generatedAt}}</small></p>
            <p><small>Template Version: {{metadata.templateVersion}}</small></p>
          </div>
        </div>
      `,
      category: 'footer',
      tags: ['footer', 'company', 'metadata'],
      metadata: {
        createdAt: new Date(),
        version: 1,
        isDefault: true
      },
      dependencies: []
    });

    // Default CSS styles partial
    this.registerPartial({
      id: 'default-styles',
      name: 'Default Styles',
      description: 'Standard CSS styles for invoice templates',
      content: `
        <style>
          .invoice-container {
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            font-size: 11px;
            line-height: 1.4;
            color: #333;
          }
          .invoice-header {
            display: flex;
            justify-content: space-between;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 2px solid #eee;
          }
          .company-name {
            font-size: 24px;
            font-weight: bold;
            margin-bottom: 5px;
          }
          .items-table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
          }
          .items-table th, .items-table td {
            border: 1px solid #ddd;
            padding: 8px;
            text-align: left;
          }
          .items-table th {
            background-color: #f5f5f5;
            font-weight: bold;
          }
          .summary-section {
            background-color: #f9f9f9;
            padding: 15px;
            border-radius: 5px;
            margin-top: 20px;
          }
          .summary-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 5px;
          }
          .summary-row.total {
            border-top: 2px solid #333;
            padding-top: 10px;
            font-weight: bold;
            font-size: 14px;
          }
          .text-right { text-align: right; }
          .text-center { text-align: center; }
          .text-left { text-align: left; }
          .category { font-size: 10px; color: #666; }
          .warranty { font-size: 10px; color: #666; }
          .thank-you { font-style: italic; margin-top: 10px; }
        </style>
      `,
      category: 'style',
      tags: ['css', 'styles', 'layout'],
      metadata: {
        createdAt: new Date(),
        version: 1,
        isDefault: true
      },
      dependencies: []
    });
  }

  /**
   * Register a new partial
   */
  registerPartial(partial: TemplatePartial): void {
    this.partials[partial.id] = partial;
  }

  /**
   * Get a partial by ID
   */
  getPartial(id: string): TemplatePartial | undefined {
    return this.partials[id];
  }

  /**
   * Get all partials
   */
  getAllPartials(): TemplatePartial[] {
    return Object.values(this.partials);
  }

  /**
   * Get partials by category
   */
  getPartialsByCategory(category: TemplatePartial['category']): TemplatePartial[] {
    return Object.values(this.partials).filter(partial => partial.category === category);
  }

  /**
   * Get partials by tags
   */
  getPartialsByTags(tags: string[]): TemplatePartial[] {
    return Object.values(this.partials).filter(partial =>
      tags.some(tag => partial.tags.includes(tag))
    );
  }

  /**
   * Update a partial
   */
  updatePartial(id: string, updates: Partial<TemplatePartial>): boolean {
    const partial = this.partials[id];
    if (!partial) return false;

    Object.assign(partial, updates);
    partial.metadata.version++;
    return true;
  }

  /**
   * Delete a partial
   */
  deletePartial(id: string): boolean {
    if (this.partials[id]?.metadata.isDefault) {
      throw new Error('Cannot delete default partials');
    }

    // Check if other partials depend on this one
    const dependents = Object.values(this.partials).filter(p =>
      p.dependencies.includes(id)
    );

    if (dependents.length > 0) {
      throw new Error(`Cannot delete partial. It is used by: ${dependents.map(p => p.name).join(', ')}`);
    }

    delete this.partials[id];
    return true;
  }

  /**
   * Get default partials for a category
   */
  getDefaultPartials(category?: TemplatePartial['category']): PartialRegistry {
    if (category) {
      const categoryPartials: PartialRegistry = {};
      Object.entries(this.partials).forEach(([id, partial]) => {
        if (partial.category === category && partial.metadata.isDefault) {
          categoryPartials[id] = partial;
        }
      });
      return categoryPartials;
    }

    const defaultPartials: PartialRegistry = {};
    Object.entries(this.partials).forEach(([id, partial]) => {
      if (partial.metadata.isDefault) {
        defaultPartials[id] = partial;
      }
    });
    return defaultPartials;
  }

  /**
   * Create a complete template using partials
   */
  createTemplateFromPartials(
    name: string,
    partials: {
      header?: string;
      customer?: string;
      items?: string;
      summary?: string;
      footer?: string;
      styles?: string;
    }
  ): string {
    const selectedPartials: PartialRegistry = {};

    // Get the requested partials
    if (partials.header) {
      const headerPartial = this.getPartial(partials.header);
      if (headerPartial) selectedPartials[partials.header] = headerPartial;
    }

    if (partials.customer) {
      const customerPartial = this.getPartial(partials.customer);
      if (customerPartial) selectedPartials[partials.customer] = customerPartial;
    }

    if (partials.items) {
      const itemsPartial = this.getPartial(partials.items);
      if (itemsPartial) selectedPartials[partials.items] = itemsPartial;
    }

    if (partials.summary) {
      const summaryPartial = this.getPartial(partials.summary);
      if (summaryPartial) selectedPartials[partials.summary] = summaryPartial;
    }

    if (partials.footer) {
      const footerPartial = this.getPartial(partials.footer);
      if (footerPartial) selectedPartials[partials.footer] = footerPartial;
    }

    if (partials.styles) {
      const stylesPartial = this.getPartial(partials.styles);
      if (stylesPartial) selectedPartials[partials.styles] = stylesPartial;
    }

    // Build the complete template
    let template = '';

    // Add styles first
    const stylesPartial = selectedPartials[partials.styles || 'default-styles'];
    if (stylesPartial) {
      template += stylesPartial.content + '\n';
    }

    // Add header
    const headerPartial = selectedPartials[partials.header || 'default-header'];
    if (headerPartial) {
      template += headerPartial.content + '\n';
    }

    // Add customer info
    const customerPartial = selectedPartials[partials.customer || 'default-customer-info'];
    if (customerPartial) {
      template += customerPartial.content + '\n';
    }

    // Add items table
    const itemsPartial = selectedPartials[partials.items || 'default-items-table'];
    if (itemsPartial) {
      template += itemsPartial.content + '\n';
    }

    // Add summary
    const summaryPartial = selectedPartials[partials.summary || 'default-summary'];
    if (summaryPartial) {
      template += summaryPartial.content + '\n';
    }

    // Add footer
    const footerPartial = selectedPartials[partials.footer || 'default-footer'];
    if (footerPartial) {
      template += footerPartial.content + '\n';
    }

    return template;
  }

  /**
   * Validate partial dependencies
   */
  validatePartialDependencies(partialId: string): { isValid: boolean; missing: string[] } {
    const partial = this.partials[partialId];
    if (!partial) {
      return { isValid: false, missing: [partialId] };
    }

    const missing = partial.dependencies.filter(depId => !this.partials[depId]);

    return {
      isValid: missing.length === 0,
      missing
    };
  }

  /**
   * Get partial usage statistics
   */
  getPartialUsageStats(): Array<{
    partial: TemplatePartial;
    usageCount: number;
    lastUsed?: Date;
  }> {
    // This would typically track usage across template renders
    // For now, return basic stats
    return Object.values(this.partials).map(partial => ({
      partial,
      usageCount: partial.metadata.isDefault ? 100 : 0, // Mock data
      lastUsed: partial.metadata.isDefault ? new Date() : undefined
    }));
  }

  /**
   * Search partials by name, description, or tags
   */
  searchPartials(query: string): TemplatePartial[] {
    const searchTerm = query.toLowerCase();
    return Object.values(this.partials).filter(partial => {
      return (
        partial.name.toLowerCase().includes(searchTerm) ||
        partial.description.toLowerCase().includes(searchTerm) ||
        partial.tags.some(tag => tag.toLowerCase().includes(searchTerm))
      );
    });
  }

  /**
   * Export partials for backup or sharing
   */
  exportPartials(partialIds?: string[]): PartialRegistry {
    if (partialIds) {
      const exportData: PartialRegistry = {};
      partialIds.forEach(id => {
        if (this.partials[id]) {
          exportData[id] = this.partials[id];
        }
      });
      return exportData;
    }
    return { ...this.partials };
  }

  /**
   * Import partials from backup
   */
  importPartials(partialsData: PartialRegistry): { imported: number; errors: string[] } {
    const errors: string[] = [];
    let imported = 0;

    Object.entries(partialsData).forEach(([id, partial]) => {
      try {
        // Validate partial structure
        if (!partial.id || !partial.name || !partial.content) {
          errors.push(`Invalid partial structure for ${id}`);
          return;
        }

        // Check for conflicts with default partials
        if (this.partials[id]?.metadata.isDefault) {
          errors.push(`Cannot overwrite default partial: ${id}`);
          return;
        }

        this.registerPartial(partial);
        imported++;
      } catch (error) {
        errors.push(`Failed to import partial ${id}: ${error}`);
      }
    });

    return { imported, errors };
  }
}
