import { Order, Customer, mockData } from '@/lib/data';
import { INVOICE_TEMPLATES, InvoiceData, InvoiceTemplate, PrintSettings } from '@/lib/invoice-templates';
import { TemplateEngine } from '@/lib/template-engine';
import { InvoiceDataTransformer, TemplateInvoiceData } from '@/lib/services/invoice-data-transformer';
import { SampleDataGenerator } from '@/lib/sample-data-generator';
import { TemplateAnalyticsService } from '@/lib/template-analytics';


export class InvoiceService {
  private static instance: InvoiceService;
  private printSettings: PrintSettings = {
    selectedTemplate: 'modern',
    companyName: 'Leaf.io',
    companyAddress: '123 Business Ave, City, State 12345',
    companyPhone: '(555) 123-4567',
    companyEmail: 'info@leaf.io',
  };
  private templateEngine = TemplateEngine.getInstance();
  private dataTransformer = InvoiceDataTransformer.getInstance();
  private sampleDataGenerator = SampleDataGenerator.getInstance();
  private analyticsService = TemplateAnalyticsService.getInstance();

  static getInstance(): InvoiceService {
    if (!InvoiceService.instance) {
      InvoiceService.instance = new InvoiceService();
    }
    return InvoiceService.instance;
  }

  // Transform order data for invoice templates
  private transformOrderData(order: Order, customer: Customer | null, currency?: string): InvoiceData {
    const orderItems = order.items.map(item => {
      // Find the actual product from mock data
      const product = mockData.products.find(p => p.id === item.productId);
      
      // Use actual product data if found, otherwise use fallback
      if (product) {
        return {
          productName: product.name,
          productDescription: product.description,
          quantity: item.quantity,
          price: product.price, // Use current product price instead of order item price
        };
      } else {
        // Fallback to mock data structure if product not found
        return {
          productName: `Product ${item.productId}`,
          productDescription: `Description for product ${item.productId}`,
          quantity: item.quantity,
          price: item.price, // Keep order item price as fallback
        };
      }
    });

    const subtotal = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    return {
      order: {
        id: order.id,
        createdAt: order.createdAt.toISOString(),
        status: order.status,
        total: order.total,
        billingAddress: order.billingAddress,
        shippingAddress: order.shippingAddress,
        items: orderItems,
      },
      customer: customer ? {
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
      } : null,
      subtotal,
      tax: 0,
      discount: 0,
      currency: currency || 'BDT',
    };
  }

  // Get available templates
  getAvailableTemplates(): InvoiceTemplate[] {
    return INVOICE_TEMPLATES;
  }

  // Get template by ID
  getTemplate(templateId: string): InvoiceTemplate | undefined {
    return INVOICE_TEMPLATES.find(template => template.id === templateId);
  }

  // Generate invoice HTML using specified template
  generateInvoice(order: Order, customer: Customer | null, templateId?: string, currency?: string): string {
    const template = templateId
      ? this.getTemplate(templateId)
      : this.getTemplate(this.printSettings.selectedTemplate);

    if (!template) {
      throw new Error(`Template ${templateId || this.printSettings.selectedTemplate} not found`);
    }

    const invoiceData = this.transformOrderData(order, customer, currency);
    return template.render(invoiceData);
  }

  // Enhanced template-based invoice generation
  generateTemplateInvoice(order: Order, customer: Customer | null, templateId?: string): string {
    try {
      const startTime = Date.now();

      // Get template
      const template = templateId
        ? this.getTemplate(templateId)
        : this.getTemplate(this.printSettings.selectedTemplate);

      if (!template) {
        throw new Error(`Template ${templateId || this.printSettings.selectedTemplate} not found`);
      }

      // Transform data using new transformer
      const transformedData = this.dataTransformer.transformOrderData(order, customer);

      // Render with template engine
      const renderedHtml = this.templateEngine.renderTemplate(
        templateId || this.printSettings.selectedTemplate,
        template.render(transformedData as any),
        transformedData as any,
        { currency: transformedData.metadata.currency }
      );

      const renderTime = Date.now() - startTime;

      // Record analytics
      this.analyticsService.recordRender(
        templateId || this.printSettings.selectedTemplate,
        renderTime,
        true
      );

      return renderedHtml;
    } catch (error) {
      // Record error in analytics
      if (templateId || this.printSettings.selectedTemplate) {
        this.analyticsService.recordRender(
          templateId || this.printSettings.selectedTemplate,
          0,
          false,
          error instanceof Error ? error.message : 'Unknown error'
        );
      }
      throw error;
    }
  }

  // Generate invoice with sample data for preview
  generatePreviewInvoice(templateId?: string): string {
    const sampleData = this.sampleDataGenerator.generateSampleInvoiceData();
    const template = templateId
      ? this.getTemplate(templateId)
      : this.getTemplate(this.printSettings.selectedTemplate);

    if (!template) {
      throw new Error(`Template ${templateId || this.printSettings.selectedTemplate} not found`);
    }

    return this.templateEngine.renderTemplate(
      templateId || this.printSettings.selectedTemplate,
      template.render(sampleData as any),
      sampleData as any,
      { currency: sampleData.metadata.currency }
    );
  }

  // Print invoice using custom template
  printInvoice(order: Order, customer: Customer | null, templateId?: string, currency?: string): void {
    const invoiceHtml = this.generateInvoice(order, customer, templateId, currency);

    // Create a hidden iframe for printing
    const iframeId = 'print-invoice-iframe';
    let iframe = document.getElementById(iframeId) as HTMLIFrameElement;
    
    // Note: iframe cleanup is now handled by container removal above
    
    // Create new iframe
    iframe = document.createElement('iframe');
    iframe.id = iframeId;
    iframe.style.position = 'absolute';
    iframe.style.left = '-1000px';
    iframe.style.top = '-1000px';
    iframe.style.width = '1px';
    iframe.style.height = '1px';
    iframe.style.border = 'none';
    document.body.appendChild(iframe);

    try {
      const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
      if (!iframeDoc) {
        throw new Error('Unable to access iframe document');
      }

      // Write the invoice content
      iframeDoc.open();
      iframeDoc.write(invoiceHtml);
      iframeDoc.close();

      // Use both onload event and setTimeout as fallback
      const printIframe = () => {
        try {
          if (iframe.contentWindow) {
            iframe.contentWindow.focus();
            iframe.contentWindow.print();
          }
        } catch (error) {
          console.error('Error printing invoice:', error);
          throw new Error('An error occurred while printing. Please try again.');
        }
      };

      // Try to print when iframe loads
      iframe.onload = printIframe;

      // Fallback: try to print after a short delay
      setTimeout(printIframe, 500);

      // Clean up iframe after printing (with delay to ensure print dialog appears)
      setTimeout(() => {
        const existingIframe = document.getElementById(iframeId);
        if (existingIframe) {
          document.body.removeChild(existingIframe);
        }
      }, 3000);
    } catch (error) {
      // Clean up iframe on error
      const existingIframe = document.getElementById(iframeId);
      if (existingIframe) {
        document.body.removeChild(existingIframe);
      }
      throw error;
    }
  }

  // Update print settings
  updatePrintSettings(settings: Partial<PrintSettings>): void {
    this.printSettings = { ...this.printSettings, ...settings };
    // In a real app, you'd save this to localStorage or a database
    localStorage.setItem('leaf-invoice-settings', JSON.stringify(this.printSettings));
  }

  // Load print settings
  loadPrintSettings(): PrintSettings {
    try {
      const saved = localStorage.getItem('leaf-invoice-settings');
      if (saved) {
        this.printSettings = { ...this.printSettings, ...JSON.parse(saved) };
      }
    } catch (error) {
      console.warn('Failed to load print settings:', error);
    }
    return this.printSettings;
  }

  // Get current print settings
  getPrintSettings(): PrintSettings {
    return this.printSettings;
  }

  // Preview invoice in a new window (for testing)
  previewInvoice(order: Order, customer: Customer | null, templateId?: string, currency?: string): void {
    const invoiceHtml = this.generateInvoice(order, customer, templateId, currency);

    // Remove existing preview container if it exists
    const existingContainer = document.getElementById('preview-container');
    if (existingContainer && existingContainer.parentNode) {
      existingContainer.parentNode.removeChild(existingContainer);
    }

    // Create a visible iframe for preview
    const iframeId = 'preview-invoice-iframe';
    let iframe = document.getElementById(iframeId) as HTMLIFrameElement;
    
    // Create new iframe with visible dimensions
    iframe = document.createElement('iframe');
    iframe.id = iframeId;
    iframe.style.position = 'fixed';
    iframe.style.left = '50%';
    iframe.style.top = '50%';
    iframe.style.transform = 'translate(-50%, -50%)';
    iframe.style.width = '800px';
    iframe.style.height = '600px';
    iframe.style.border = '1px solid #ccc';
    iframe.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
    iframe.style.zIndex = '10000';
    
    // Add a close button to the iframe
    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '&times;';
    closeBtn.style.position = 'absolute';
    closeBtn.style.top = '10px';
    closeBtn.style.right = '10px';
    closeBtn.style.background = '#ff4444';
    closeBtn.style.color = 'white';
    closeBtn.style.border = 'none';
    closeBtn.style.borderRadius = '50%';
    closeBtn.style.width = '30px';
    closeBtn.style.height = '30px';
    closeBtn.style.cursor = 'pointer';
    closeBtn.style.fontSize = '20px';
    closeBtn.style.zIndex = '10001';
    closeBtn.onclick = () => {
      if (container && container.parentNode) {
        container.parentNode.removeChild(container);
      }
    };
    
    // Append close button to iframe container
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.left = '0';
    container.style.top = '0';
    container.style.width = '100%';
    container.style.height = '100%';
    container.style.zIndex = '9999';
    container.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
    container.id = 'preview-container';
    
    // Close preview when clicking outside the iframe
    container.onclick = (e) => {
      if (e.target === container) {
        if (container && container.parentNode) {
          container.parentNode.removeChild(container);
        }
      }
    };
    
    container.appendChild(iframe);
    container.appendChild(closeBtn);
    document.body.appendChild(container);
    
    // Remove the direct append of iframe since it's now in container
    // iframe.style.backgroundColor = 'white';
    // document.body.appendChild(iframe);

    try {
      const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
      if (!iframeDoc) {
        throw new Error('Unable to access iframe document');
      }

      // Write the invoice content
      iframeDoc.open();
      iframeDoc.write(invoiceHtml);
      iframeDoc.close();

      // Focus the iframe for better user experience
      setTimeout(() => {
        if (iframe.contentWindow) {
          iframe.contentWindow.focus();
        }
      }, 500);
    } catch (error) {
      // Clean up iframe on error
      const existingIframe = document.getElementById(iframeId);
      if (existingIframe) {
        document.body.removeChild(existingIframe);
      }
      throw error;
    }
  }
}

// Export singleton instance
export const invoiceService = InvoiceService.getInstance();
