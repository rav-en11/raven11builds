/**
 * Browser-compatible template engine for invoice generation
 * Uses native JavaScript string replacement for maximum compatibility
 */

export interface TemplateEngineConfig {
  enableCaching?: boolean;
  cacheSize?: number;
  enableSecurity?: boolean;
  allowedTags?: string[];
  allowedAttributes?: string[];
}

export interface TemplateRenderOptions {
  sanitize?: boolean;
  escapeHtml?: boolean;
  currency?: string;
  dateFormat?: 'short' | 'long' | 'relative';
}

export interface TemplateRenderResult {
  output: string;
  metadata: {
    renderTime: number;
    templateSize: number;
    hasUnsafeContent: boolean;
  };
}

export class TemplateEngine {
  private static instance: TemplateEngine;
  private templateCache = new Map<string, string>();
  private config: Required<TemplateEngineConfig>;

  private constructor(config: TemplateEngineConfig = {}) {
    this.config = {
      enableCaching: true,
      cacheSize: 50,
      enableSecurity: true,
      allowedTags: ['div', 'span', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'strong', 'b', 'em', 'i', 'u', 'br', 'hr'],
      allowedAttributes: ['class', 'id', 'style', 'colspan', 'rowspan'],
      ...config
    };
  }

  static getInstance(config?: TemplateEngineConfig): TemplateEngine {
    if (!TemplateEngine.instance) {
      TemplateEngine.instance = new TemplateEngine(config);
    }
    return TemplateEngine.instance;
  }

  /**
   * Render template with data using simple string replacement
   */
  renderTemplate(
    templateName: string,
    templateSource: string,
    data: any,
    options: TemplateRenderOptions = {}
  ): string {
    const startTime = Date.now();

    try {
      // Security check - scan for dangerous content
      const hasUnsafeContent = this.scanForUnsafeContent(templateSource);

      let result = templateSource;

      // Apply data transformations
      result = this.applyDataTransformations(result, data, options);

      // Apply security sanitization if enabled
      if (options.sanitize !== false && this.config.enableSecurity) {
        result = this.sanitizeOutput(result);
      }

      const renderTime = Date.now() - startTime;

      return result;
    } catch (error) {
      throw new Error(`Template rendering failed for ${templateName}: ${error}`);
    }
  }

  private applyDataTransformations(template: string, data: any, options: TemplateRenderOptions): string {
    let result = template;

    // Flatten nested data for easier access
    const flatData = this.flattenObject(data);

    // Replace all {{variable}} patterns
    result = result.replace(/\{\{(\w+)\}\}/g, (match, key) => {
      return flatData[key] !== undefined ? String(flatData[key]) : match;
    });

    // Apply helper functions
    result = this.applyHelpers(result, data, options);

    return result;
  }

  private flattenObject(obj: any, prefix = ''): Record<string, any> {
    const flattened: Record<string, any> = {};

    Object.keys(obj).forEach(key => {
      const newKey = prefix ? `${prefix}.${key}` : key;

      if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
        Object.assign(flattened, this.flattenObject(obj[key], newKey));
      } else {
        flattened[newKey] = obj[key];
      }
    });

    return flattened;
  }

  private applyHelpers(template: string, data: any, options: TemplateRenderOptions): string {
    let result = template;

    // Currency helper: {{formatCurrency:amount}}
    result = result.replace(/\{\{formatCurrency:([^}]+)\}\}/g, (match, amount) => {
      const numAmount = parseFloat(amount);
      if (isNaN(numAmount)) return match;

      const currency = options.currency || 'BDT';
      const symbols: Record<string, string> = {
        BDT: '৳',
        USD: '$',
        EUR: '€',
        GBP: '£',
        INR: '₹'
      };
      const symbol = symbols[currency] || '৳';
      return `${symbol}${numAmount.toLocaleString()}`;
    });

    // Date helper: {{formatDate:date}}
    result = result.replace(/\{\{formatDate:([^}]+)\}\}/g, (match, dateValue) => {
      try {
        const date = new Date(dateValue);
        if (isNaN(date.getTime())) return match;

        const format = options.dateFormat || 'short';

        if (format === 'relative') {
          const now = new Date();
          const diffInMs = now.getTime() - date.getTime();
          const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

          if (diffInDays === 0) return 'Today';
          if (diffInDays === 1) return 'Yesterday';
          if (diffInDays < 7) return `${diffInDays} days ago`;
          if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
          if (diffInDays < 365) return `${Math.floor(diffInDays / 30)} months ago`;
          return `${Math.floor(diffInDays / 365)} years ago`;
        }

        return date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: format === 'long' ? 'long' : 'short',
          day: 'numeric'
        });
      } catch {
        return match;
      }
    });

    // Number helper: {{formatNumber:value,decimals}}
    result = result.replace(/\{\{formatNumber:([^,]+),([^}]+)\}\}/g, (match, value, decimals) => {
      const numValue = parseFloat(value);
      const numDecimals = parseInt(decimals);
      if (isNaN(numValue) || isNaN(numDecimals)) return match;
      return numValue.toFixed(numDecimals);
    });

    // Conditional helper: {{#ifEquals value1 value2}}content{{/ifEquals}}
    result = result.replace(/\{\{#ifEquals:([^}]+)\}\}([\s\S]*?)\{\{\/ifEquals\}\}/g, (match, condition, content) => {
      try {
        const [value1, value2] = condition.split(',').map((v: string) => v.trim());
        if (value1 === value2) {
          return content;
        }
        return '';
      } catch {
        return match;
      }
    });

    // Math helpers
    result = result.replace(/\{\{add:([^,]+),([^}]+)\}\}/g, (match, a, b) => {
      const numA = parseFloat(a);
      const numB = parseFloat(b);
      return isNaN(numA) || isNaN(numB) ? match : String(numA + numB);
    });

    result = result.replace(/\{\{multiply:([^,]+),([^}]+)\}\}/g, (match, a, b) => {
      const numA = parseFloat(a);
      const numB = parseFloat(b);
      return isNaN(numA) || isNaN(numB) ? match : String(numA * numB);
    });

    return result;
  }

  private scanForUnsafeContent(templateSource: string): boolean {
    const dangerousPatterns = [
      /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi,
      /<iframe\b/gi,
      /<object\b/gi,
      /<embed\b/gi,
      /<form\b/gi,
      /<input\b/gi
    ];

    return dangerousPatterns.some(pattern => pattern.test(templateSource));
  }

  private sanitizeOutput(output: string): string {
    if (!this.config.enableSecurity) {
      return output;
    }

    // Simple sanitization - remove dangerous tags and attributes
    let sanitized = output;

    // Remove script tags
    sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');

    // Remove event handlers
    sanitized = sanitized.replace(/\s*on\w+\s*=\s*["'][^"']*["']/gi, '');

    // Remove dangerous tags
    const dangerousTags = ['iframe', 'object', 'embed', 'form', 'input'];
    dangerousTags.forEach(tag => {
      const regex = new RegExp(`<${tag}\\b[^>]*>.*?</${tag}>`, 'gi');
      sanitized = sanitized.replace(regex, '');
    });

    return sanitized;
  }

  /**
   * Validate template for syntax and security issues
   */
  validateTemplate(templateSource: string): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Check for unsafe content
    if (this.scanForUnsafeContent(templateSource)) {
      errors.push('Template contains potentially unsafe content');
    }

    // Check for unmatched braces
    const openBraces = (templateSource.match(/\{\{/g) || []).length;
    const closeBraces = (templateSource.match(/\}\}/g) || []).length;

    if (openBraces !== closeBraces) {
      errors.push('Unmatched template braces');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Cache rendered templates for performance
   */
  cacheTemplate(templateName: string, renderedOutput: string): void {
    if (this.templateCache.size >= this.config.cacheSize) {
      // Remove oldest entry
      const firstKey = this.templateCache.keys().next().value;
      if (firstKey) {
        this.templateCache.delete(firstKey);
      }
    }
    this.templateCache.set(templateName, renderedOutput);
  }

  /**
   * Get cached template
   */
  getCachedTemplate(templateName: string): string | undefined {
    return this.templateCache.get(templateName);
  }

  /**
   * Clear template cache
   */
  clearCache(): void {
    this.templateCache.clear();
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number; maxSize: number } {
    return {
      size: this.templateCache.size,
      maxSize: this.config.cacheSize
    };
  }
}
