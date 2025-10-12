export interface ParsedTemplateField {
  id: string;
  name: string;
  type: 'text' | 'number' | 'date' | 'currency' | 'boolean' | 'textarea' | 'select';
  placeholder: string;
  required: boolean;
  defaultValue?: any;
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
    options?: string[]; // For select fields
  };
  position: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  style?: {
    fontSize?: number;
    fontFamily?: string;
    color?: string;
    backgroundColor?: string;
  };
}

export interface ParsedTemplate {
  id: string;
  name: string;
  description: string;
  version: string;
  fields: ParsedTemplateField[];
  layout: {
    width: number;
    height: number;
    orientation: 'portrait' | 'landscape';
    margins: {
      top: number;
      right: number;
      bottom: number;
      left: number;
    };
  };
  styles: {
    fontFamily: string;
    fontSize: number;
    primaryColor: string;
    secondaryColor: string;
  };
  metadata: {
    author?: string;
    createdAt: Date;
    lastModified: Date;
    tags: string[];
    category: string;
  };
  sections: {
    header?: any;
    body?: any;
    footer?: any;
  };
}

export interface ParseResult {
  success: boolean;
  template?: ParsedTemplate;
  errors: string[];
  warnings: string[];
}

export class HtmlTemplateParser {
  private static instance: HtmlTemplateParser;

  static getInstance(): HtmlTemplateParser {
    if (!HtmlTemplateParser.instance) {
      HtmlTemplateParser.instance = new HtmlTemplateParser();
    }
    return HtmlTemplateParser.instance;
  }

  /**
   * Parse HTML template file and extract structure
   */
  async parseHtmlTemplate(file: File): Promise<ParseResult> {
    try {
      const text = await file.text();
      return this.parseHtmlContent(file.name, text);
    } catch (error) {
      return {
        success: false,
        errors: [`Failed to read file: ${error}`],
        warnings: []
      };
    }
  }

  /**
   * Parse HTML content string
   */
  parseHtmlContent(fileName: string, htmlContent: string): ParseResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    try {
      // Basic validation
      if (!htmlContent || htmlContent.trim().length === 0) {
        errors.push('Template content is empty');
        return { success: false, errors, warnings };
      }

      // Extract template metadata
      const metadata = this.extractMetadata(htmlContent);

      // Extract placeholders
      const placeholders = this.extractPlaceholders(htmlContent);

      // Extract layout information
      const layout = this.extractLayout(htmlContent);

      // Extract styles
      const styles = this.extractStyles(htmlContent);

      // Extract sections
      const sections = this.extractSections(htmlContent);

      // Create field definitions from placeholders
      const fields = this.createFieldDefinitions(placeholders);

      const template: ParsedTemplate = {
        id: this.generateTemplateId(fileName),
        name: this.extractName(htmlContent) || this.generateNameFromFile(fileName),
        description: this.extractDescription(htmlContent) || 'Custom invoice template',
        version: this.extractVersion(htmlContent) || '1.0.0',
        fields,
        layout,
        styles,
        metadata,
        sections
      };

      // Validate the parsed template
      const validation = this.validateParsedTemplate(template);
      errors.push(...validation.errors);
      warnings.push(...validation.warnings);

      if (errors.length > 0) {
        return { success: false, errors, warnings };
      }

      return {
        success: true,
        template,
        errors: [],
        warnings
      };

    } catch (error) {
      return {
        success: false,
        errors: [`Parsing failed: ${error}`],
        warnings
      };
    }
  }

  private extractMetadata(htmlContent: string): ParsedTemplate['metadata'] {
    const metaTags = htmlContent.match(/<meta[^>]*>/gi) || [];
    let author = '';
    let description = '';
    let version = '1.0.0';
    const tags: string[] = [];

    metaTags.forEach(meta => {
      if (meta.includes('name="author"')) {
        const match = meta.match(/content="([^"]*)"/);
        if (match) author = match[1];
      }
      if (meta.includes('name="description"')) {
        const match = meta.match(/content="([^"]*)"/);
        if (match) description = match[1];
      }
      if (meta.includes('name="version"')) {
        const match = meta.match(/content="([^"]*)"/);
        if (match) version = match[1];
      }
      if (meta.includes('name="tags"')) {
        const match = meta.match(/content="([^"]*)"/);
        if (match) tags.push(...match[1].split(',').map(t => t.trim()));
      }
    });

    return {
      author,
      createdAt: new Date(),
      lastModified: new Date(),
      tags,
      category: this.inferCategory(description)
    };
  }

  private extractPlaceholders(htmlContent: string): Array<{
    name: string;
    position: { x: number; y: number };
    element: string;
  }> {
    const placeholders: Array<{
      name: string;
      position: { x: number; y: number };
      element: string;
    }> = [];

    // Find all placeholder patterns
    const patterns = [
      /\{\{(\w+)\}\}/g, // {{variable}}
      /\{\{formatCurrency:(\w+)\}\}/g, // {{formatCurrency:variable}}
      /\{\{formatDate:(\w+)\}\}/g, // {{formatDate:variable}}
      /\{\{formatNumber:(\w+),([^}]+)\}\}/g, // {{formatNumber:variable,decimals}}
      /\{\{#ifEquals:([^}]+)\}\}/g, // {{#ifEquals:value1,value2}}
    ];

    patterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(htmlContent)) !== null) {
        const placeholderName = match[1] || match[2] || 'unknown';
        const position = this.estimatePosition(htmlContent, match.index);

        placeholders.push({
          name: placeholderName,
          position,
          element: match[0]
        });
      }
    });

    return placeholders;
  }

  private extractLayout(htmlContent: string): ParsedTemplate['layout'] {
    // Look for CSS width/height or page size indicators
    const widthMatch = htmlContent.match(/width:\s*([^;]+);?/i) ||
                      htmlContent.match(/@page[^}]*size:\s*([^;\s]+)/i);
    const heightMatch = htmlContent.match(/height:\s*([^;]+);?/i);

    const width = this.parseDimension(widthMatch?.[1] || '210mm'); // A4 width
    const height = this.parseDimension(heightMatch?.[1] || '297mm'); // A4 height

    return {
      width,
      height,
      orientation: width > height ? 'landscape' : 'portrait',
      margins: {
        top: 20,
        right: 15,
        bottom: 20,
        left: 15
      }
    };
  }

  private extractStyles(htmlContent: string): ParsedTemplate['styles'] {
    // Extract CSS custom properties or default styles
    const rootStyles = htmlContent.match(/:root\s*{([^}]*)}/i);
    let primaryColor = '#667eea';
    let secondaryColor = '#764ba2';
    let fontFamily = 'Arial, sans-serif';
    let fontSize = 11;

    if (rootStyles) {
      const styles = rootStyles[1];
      const primaryMatch = styles.match(/--primary:\s*([^;]+);?/i);
      const secondaryMatch = styles.match(/--secondary:\s*([^;]+);?/i);
      const fontMatch = styles.match(/--font-family:\s*([^;]+);?/i);
      const sizeMatch = styles.match(/--font-size:\s*([^;]+);?/i);

      if (primaryMatch) primaryColor = primaryMatch[1];
      if (secondaryMatch) secondaryColor = secondaryMatch[1];
      if (fontMatch) fontFamily = fontMatch[1];
      if (sizeMatch) fontSize = parseInt(sizeMatch[1]);
    }

    return {
      fontFamily,
      fontSize,
      primaryColor,
      secondaryColor
    };
  }

  private extractSections(htmlContent: string): ParsedTemplate['sections'] {
    const sections: ParsedTemplate['sections'] = {};

    // Extract header section
    const headerMatch = htmlContent.match(/<header[^>]*>([\s\S]*?)<\/header>/i);
    if (headerMatch) {
      sections.header = {
        content: headerMatch[1],
        height: this.estimateSectionHeight(headerMatch[1])
      };
    }

    // Extract footer section
    const footerMatch = htmlContent.match(/<footer[^>]*>([\s\S]*?)<\/footer>/i);
    if (footerMatch) {
      sections.footer = {
        content: footerMatch[1],
        height: this.estimateSectionHeight(footerMatch[1])
      };
    }

    // Extract main content (everything else)
    const bodyContent = htmlContent
      .replace(/<header[^>]*>[\s\S]*?<\/header>/gi, '')
      .replace(/<footer[^>]*>[\s\S]*?<\/footer>/gi, '')
      .replace(/<head[^>]*>[\s\S]*?<\/head>/gi, '')
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .trim();

    if (bodyContent) {
      sections.body = {
        content: bodyContent,
        height: this.estimateSectionHeight(bodyContent)
      };
    }

    return sections;
  }

  private createFieldDefinitions(placeholders: Array<{
    name: string;
    position: { x: number; y: number };
    element: string;
  }>): ParsedTemplateField[] {
    const fields: ParsedTemplateField[] = [];

    placeholders.forEach((placeholder, index) => {
      const field = this.inferFieldDefinition(placeholder, index);
      fields.push(field);
    });

    return fields;
  }

  private inferFieldDefinition(
    placeholder: { name: string; position: { x: number; y: number }; element: string },
    index: number
  ): ParsedTemplateField {
    const { name, position, element } = placeholder;

    // Infer field type based on name patterns
    let type: ParsedTemplateField['type'] = 'text';
    let validation: ParsedTemplateField['validation'];

    if (name.includes('amount') || name.includes('price') || name.includes('total')) {
      type = 'currency';
    } else if (name.includes('date') || name.includes('created') || name.includes('updated')) {
      type = 'date';
    } else if (name.includes('quantity') || name.includes('count')) {
      type = 'number';
      validation = { min: 0 };
    } else if (name.includes('email')) {
      type = 'text';
      validation = { pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$' };
    } else if (name.includes('phone')) {
      type = 'text';
      validation = { pattern: '^[+]?[0-9\\s\\-()]{10,}$' };
    } else if (name.includes('status')) {
      type = 'select';
      validation = {
        options: ['pending', 'processing', 'shipped', 'delivered', 'cancelled']
      };
    } else if (element.includes('textarea') || name.includes('description') || name.includes('notes')) {
      type = 'textarea';
    }

    // Infer if field is required
    const required = this.inferRequired(name, element);

    return {
      id: `field_${index}_${name}`,
      name: this.formatFieldName(name),
      type,
      placeholder: `Enter ${this.formatFieldName(name)}`,
      required,
      defaultValue: this.inferDefaultValue(name, type),
      validation,
      position: {
        x: position.x,
        y: position.y,
        width: this.inferWidth(element),
        height: this.inferHeight(element)
      },
      style: this.inferStyle(element)
    };
  }

  private extractName(htmlContent: string): string | null {
    // Look for title tag
    const titleMatch = htmlContent.match(/<title[^>]*>([^<]*)<\/title>/i);
    if (titleMatch) return titleMatch[1].trim();

    // Look for h1 with class="template-name"
    const h1Match = htmlContent.match(/<h1[^>]class="[^"]*template-name[^"]*"[^>]*>([^<]*)<\/h1>/i);
    if (h1Match) return h1Match[1].trim();

    return null;
  }

  private extractDescription(htmlContent: string): string | null {
    // Look for meta description
    const metaMatch = htmlContent.match(/<meta[^>]name="description"[^>]content="([^"]*)"[^>]*>/i);
    if (metaMatch) return metaMatch[1];

    // Look for div with class="template-description"
    const divMatch = htmlContent.match(/<div[^>]class="[^"]*template-description[^"]*"[^>]*>([^<]*)<\/div>/i);
    if (divMatch) return divMatch[1].trim();

    return null;
  }

  private extractVersion(htmlContent: string): string | null {
    // Look for meta version
    const metaMatch = htmlContent.match(/<meta[^>]name="version"[^>]content="([^"]*)"[^>]*>/i);
    if (metaMatch) return metaMatch[1];

    return null;
  }

  private generateTemplateId(fileName: string): string {
    const baseName = fileName.replace(/\.[^/.]+$/, ''); // Remove extension
    const timestamp = Date.now();
    return `template_${baseName}_${timestamp}`;
  }

  private generateNameFromFile(fileName: string): string {
    return fileName
      .replace(/\.[^/.]+$/, '') // Remove extension
      .replace(/[_-]/g, ' ') // Replace underscores and hyphens with spaces
      .replace(/\b\w/g, l => l.toUpperCase()); // Title case
  }

  private estimatePosition(htmlContent: string, matchIndex: number): { x: number; y: number } {
    // Simple estimation based on character position
    // In a real implementation, you'd parse the DOM structure
    const lines = htmlContent.substring(0, matchIndex).split('\n');
    const y = lines.length;
    const x = lines[lines.length - 1]?.length || 0;

    return { x, y };
  }

  private parseDimension(dimension: string): number {
    // Parse CSS dimensions (mm, cm, in, px, etc.)
    const match = dimension.match(/^(\d+(?:\.\d+)?)\s*(mm|cm|in|px|pt|em|rem)?$/i);
    if (!match) return 210; // Default A4 width in mm

    const value = parseFloat(match[1]);
    const unit = match[2]?.toLowerCase();

    switch (unit) {
      case 'mm': return value;
      case 'cm': return value * 10;
      case 'in': return value * 25.4;
      case 'px': return value * 0.264583; // Approximate mm conversion
      case 'pt': return value * 0.352778; // Approximate mm conversion
      default: return value; // Assume mm
    }
  }

  private estimateSectionHeight(content: string): number {
    // Estimate height based on content length
    const lineCount = content.split('\n').length;
    return Math.max(50, lineCount * 5); // Minimum 50px, 5px per line
  }

  private inferCategory(description: string): string {
    const content = description.toLowerCase();

    if (content.includes('invoice')) return 'invoice';
    if (content.includes('receipt')) return 'receipt';
    if (content.includes('quote') || content.includes('quotation')) return 'quote';
    if (content.includes('report')) return 'report';
    if (content.includes('statement')) return 'statement';

    return 'general';
  }

  private inferRequired(fieldName: string, element: string): boolean {
    // Check for required indicators in field name or element
    const requiredIndicators = ['required', 'mandatory', 'must', 'total', 'amount', 'name'];
    return requiredIndicators.some(indicator =>
      fieldName.toLowerCase().includes(indicator) ||
      element.toLowerCase().includes(indicator)
    );
  }

  private inferDefaultValue(fieldName: string, type: ParsedTemplateField['type']): any {
    switch (type) {
      case 'currency':
        return 0;
      case 'number':
        return 0;
      case 'date':
        return new Date().toISOString();
      case 'boolean':
        return false;
      default:
        return '';
    }
  }

  private inferWidth(element: string): number {
    // Extract width from style attribute or estimate
    const styleMatch = element.match(/style="[^"]*width:\s*([^";]+)[^"]*"/i);
    if (styleMatch) {
      return this.parseDimension(styleMatch[1]);
    }

    // Default widths based on element type
    if (element.includes('input')) return 200;
    if (element.includes('textarea')) return 300;
    if (element.includes('table')) return 500;

    return 150; // Default width
  }

  private inferHeight(element: string): number {
    // Extract height from style attribute or estimate
    const styleMatch = element.match(/style="[^"]*height:\s*([^";]+)[^"]*"/i);
    if (styleMatch) {
      return this.parseDimension(styleMatch[1]);
    }

    // Default heights based on element type
    if (element.includes('textarea')) return 100;
    if (element.includes('table')) return 200;

    return 30; // Default height
  }

  private inferStyle(element: string): ParsedTemplateField['style'] {
    const style: ParsedTemplateField['style'] = {};

    // Extract font-size
    const fontSizeMatch = element.match(/font-size:\s*([^;]+);?/i);
    if (fontSizeMatch) {
      style.fontSize = this.parseDimension(fontSizeMatch[1]);
    }

    // Extract font-family
    const fontFamilyMatch = element.match(/font-family:\s*([^;]+);?/i);
    if (fontFamilyMatch) {
      style.fontFamily = fontFamilyMatch[1].replace(/['"]/g, '');
    }

    // Extract color
    const colorMatch = element.match(/color:\s*([^;]+);?/i);
    if (colorMatch) {
      style.color = colorMatch[1];
    }

    // Extract background-color
    const bgMatch = element.match(/background-color:\s*([^;]+);?/i);
    if (bgMatch) {
      style.backgroundColor = bgMatch[1];
    }

    return style;
  }

  private formatFieldName(name: string): string {
    return name
      .replace(/([A-Z])/g, ' $1') // Add space before capital letters
      .replace(/[_-]/g, ' ') // Replace underscores and hyphens with spaces
      .trim()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }

  private validateParsedTemplate(template: ParsedTemplate): { errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validate required fields
    if (!template.name) {
      errors.push('Template name is required');
    }

    if (template.fields.length === 0) {
      warnings.push('No fields detected in template');
    }

    // Validate field definitions
    template.fields.forEach(field => {
      if (!field.name) {
        errors.push('Field missing name');
      }

      if (field.required && !field.defaultValue) {
        warnings.push(`Required field '${field.name}' has no default value`);
      }
    });

    // Validate layout
    if (template.layout.width <= 0 || template.layout.height <= 0) {
      errors.push('Invalid layout dimensions');
    }

    return { errors, warnings };
  }

  /**
   * Extract template from HTML form data
   */
  async parseFromFormData(formData: FormData): Promise<ParseResult> {
    const file = formData.get('template') as File;
    if (!file) {
      return {
        success: false,
        errors: ['No template file provided'],
        warnings: []
      };
    }

    return this.parseHtmlTemplate(file);
  }

  /**
   * Get supported file types
   */
  getSupportedFileTypes(): string[] {
    return ['text/html', 'application/xhtml+xml'];
  }

  /**
   * Validate file before parsing
   */
  validateFile(file: File): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!this.getSupportedFileTypes().includes(file.type)) {
      errors.push(`Unsupported file type: ${file.type}. Supported types: ${this.getSupportedFileTypes().join(', ')}`);
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      errors.push('File size too large. Maximum size is 5MB');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}
