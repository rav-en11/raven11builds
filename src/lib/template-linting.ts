export interface LintingRule {
  id: string;
  name: string;
  description: string;
  severity: 'error' | 'warning' | 'info';
  category: 'syntax' | 'security' | 'performance' | 'accessibility' | 'best-practice';
  validator: (template: string, data?: any) => LintingResult;
}

export interface LintingResult {
  isValid: boolean;
  message: string;
  line?: number;
  column?: number;
  suggestion?: string;
}

export interface TemplateLintingReport {
  templateId: string;
  overallScore: number; // 0-100
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  results: LintingResult[];
  summary: {
    errors: number;
    warnings: number;
    info: number;
  };
  metadata: {
    lintedAt: Date;
    templateSize: number;
    lintingTime: number;
  };
}

export class TemplateLinter {
  private static instance: TemplateLinter;
  private rules: LintingRule[] = [];

  private constructor() {
    this.initializeRules();
  }

  static getInstance(): TemplateLinter {
    if (!TemplateLinter.instance) {
      TemplateLinter.instance = new TemplateLinter();
    }
    return TemplateLinter.instance;
  }

  private initializeRules(): void {
    // Syntax validation rules
    this.addRule({
      id: 'unmatched-braces',
      name: 'Unmatched Template Braces',
      description: 'Checks for unmatched {{ and }} braces in templates',
      severity: 'error',
      category: 'syntax',
      validator: (template: string) => {
        const openBraces = (template.match(/\{\{/g) || []).length;
        const closeBraces = (template.match(/\}\}/g) || []).length;

        if (openBraces !== closeBraces) {
          return {
            isValid: false,
            message: `Unmatched braces: ${openBraces} opening, ${closeBraces} closing`,
            suggestion: 'Ensure all {{ have matching }}'
          };
        }

        return { isValid: true, message: 'All braces are properly matched' };
      }
    });

    // Security rules
    this.addRule({
      id: 'script-injection',
      name: 'Script Injection Prevention',
      description: 'Detects potentially dangerous script content',
      severity: 'error',
      category: 'security',
      validator: (template: string) => {
        const dangerousPatterns = [
          /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
          /javascript:/gi,
          /on\w+\s*=/gi,
          /<iframe\b/gi,
          /<object\b/gi,
          /<embed\b/gi
        ];

        const hasDangerousContent = dangerousPatterns.some(pattern => pattern.test(template));

        if (hasDangerousContent) {
          return {
            isValid: false,
            message: 'Template contains potentially dangerous content',
            suggestion: 'Remove script tags, event handlers, and embedded content'
          };
        }

        return { isValid: true, message: 'No dangerous content detected' };
      }
    });

    // Performance rules
    this.addRule({
      id: 'template-size',
      name: 'Template Size Check',
      description: 'Warns about overly large templates that may impact performance',
      severity: 'warning',
      category: 'performance',
      validator: (template: string) => {
        const sizeKB = template.length / 1024;

        if (sizeKB > 50) {
          return {
            isValid: false,
            message: `Template is very large (${sizeKB.toFixed(1)}KB)`,
            suggestion: 'Consider breaking large templates into smaller partials'
          };
        }

        if (sizeKB > 10) {
          return {
            isValid: false,
            message: `Template is large (${sizeKB.toFixed(1)}KB)`,
            suggestion: 'Consider optimizing template size for better performance'
          };
        }

        return { isValid: true, message: `Template size is optimal (${sizeKB.toFixed(1)}KB)` };
      }
    });

    // Best practice rules
    this.addRule({
      id: 'required-placeholders',
      name: 'Required Placeholders Check',
      description: 'Ensures essential placeholders are present',
      severity: 'warning',
      category: 'best-practice',
      validator: (template: string) => {
        const requiredPlaceholders = [
          'order.id',
          'customer.name',
          'company.name'
        ];

        const missing = requiredPlaceholders.filter(placeholder =>
          !template.includes(`{{${placeholder}}}`)
        );

        if (missing.length > 0) {
          return {
            isValid: false,
            message: `Missing recommended placeholders: ${missing.join(', ')}`,
            suggestion: 'Consider adding these placeholders for better template functionality'
          };
        }

        return { isValid: true, message: 'All recommended placeholders are present' };
      }
    });

    // Accessibility rules
    this.addRule({
      id: 'table-accessibility',
      name: 'Table Accessibility Check',
      description: 'Ensures tables have proper accessibility attributes',
      severity: 'warning',
      category: 'accessibility',
      validator: (template: string) => {
        const tableRegex = /<table\b[^>]*>/gi;
        const tables = template.match(tableRegex) || [];

        for (const table of tables) {
          if (!table.includes('role=') && !table.includes('aria-label')) {
            return {
              isValid: false,
              message: 'Table missing accessibility attributes',
              suggestion: 'Add role="table" or aria-label to table elements'
            };
          }
        }

        return { isValid: true, message: 'Tables have proper accessibility attributes' };
      }
    });

    // Code quality rules
    this.addRule({
      id: 'nested-conditionals',
      name: 'Nested Conditionals Check',
      description: 'Warns about deeply nested conditional statements',
      severity: 'info',
      category: 'best-practice',
      validator: (template: string) => {
        const nestedConditionals = template.match(/\{\{#\w+[\s\S]*?\{\{#\w+/g) || [];

        if (nestedConditionals.length > 2) {
          return {
            isValid: false,
            message: `Found ${nestedConditionals.length} nested conditionals`,
            suggestion: 'Consider simplifying nested conditional logic'
          };
        }

        return { isValid: true, message: 'Conditional nesting is reasonable' };
      }
    });
  }

  private addRule(rule: LintingRule): void {
    this.rules.push(rule);
  }

  /**
   * Lint a template and return comprehensive report
   */
  lintTemplate(templateId: string, templateContent: string): TemplateLintingReport {
    const startTime = Date.now();
    const results: LintingResult[] = [];

    // Run all rules
    this.rules.forEach(rule => {
      try {
        const result = rule.validator(templateContent);
        results.push({
          ...result,
          line: this.estimateLineNumber(templateContent, result.message),
          column: this.estimateColumnNumber(templateContent, result.message)
        });
      } catch (error) {
        results.push({
          isValid: false,
          message: `Rule ${rule.id} failed: ${error}`,
          suggestion: 'Check rule implementation'
        });
      }
    });

    const lintingTime = Date.now() - startTime;

    // Calculate summary
    const summary = {
      errors: results.filter(r => !r.isValid && this.getRuleById(r.message)?.severity === 'error').length,
      warnings: results.filter(r => !r.isValid && this.getRuleById(r.message)?.severity === 'warning').length,
      info: results.filter(r => !r.isValid && this.getRuleById(r.message)?.severity === 'info').length
    };

    // Calculate overall score
    const maxScore = this.rules.length * 10;
    const penalty = results.filter(r => !r.isValid).length * 2;
    const overallScore = Math.max(0, maxScore - penalty);

    // Determine grade
    let grade: TemplateLintingReport['grade'];
    if (overallScore >= 90) grade = 'A';
    else if (overallScore >= 80) grade = 'B';
    else if (overallScore >= 70) grade = 'C';
    else if (overallScore >= 60) grade = 'D';
    else grade = 'F';

    return {
      templateId,
      overallScore,
      grade,
      results,
      summary,
      metadata: {
        lintedAt: new Date(),
        templateSize: templateContent.length,
        lintingTime
      }
    };
  }

  private getRuleById(message: string): LintingRule | undefined {
    // This is a simplified approach - in practice, you'd track which rule generated each result
    return this.rules[0]; // Placeholder
  }

  private estimateLineNumber(template: string, errorMessage: string): number {
    // Simple line estimation based on error content
    // In a real implementation, you'd parse the template more carefully
    return 1;
  }

  private estimateColumnNumber(template: string, errorMessage: string): number {
    // Simple column estimation
    return 1;
  }

  /**
   * Get all available linting rules
   */
  getRules(): LintingRule[] {
    return [...this.rules];
  }

  /**
   * Add a custom linting rule
   */
  addCustomRule(rule: LintingRule): void {
    this.rules.push(rule);
  }

  /**
   * Remove a linting rule
   */
  removeRule(ruleId: string): boolean {
    const index = this.rules.findIndex(rule => rule.id === ruleId);
    if (index === -1) return false;

    this.rules.splice(index, 1);
    return true;
  }

  /**
   * Get rules by category
   */
  getRulesByCategory(category: LintingRule['category']): LintingRule[] {
    return this.rules.filter(rule => rule.category === category);
  }

  /**
   * Get rules by severity
   */
  getRulesBySeverity(severity: LintingRule['severity']): LintingRule[] {
    return this.rules.filter(rule => rule.severity === severity);
  }

  /**
   * Generate improvement suggestions based on linting results
   */
  generateSuggestions(report: TemplateLintingReport): string[] {
    const suggestions: string[] = [];

    report.results.forEach(result => {
      if (!result.isValid && result.suggestion) {
        suggestions.push(result.suggestion);
      }
    });

    // Add general suggestions based on score
    if (report.overallScore < 70) {
      suggestions.push('Consider breaking large templates into smaller, reusable partials');
    }

    if (report.summary.errors > 0) {
      suggestions.push('Fix all error-level issues before using template in production');
    }

    if (report.metadata.templateSize > 50000) {
      suggestions.push('Template is quite large - consider optimization for better performance');
    }

    return suggestions;
  }

  /**
   * Compare two template versions and highlight differences
   */
  compareTemplates(template1: string, template2: string): {
    differences: Array<{
      type: 'addition' | 'deletion' | 'modification';
      line: number;
      content: string;
    }>;
    similarity: number; // 0-1 scale
  } {
    const differences: Array<{
      type: 'addition' | 'deletion' | 'modification';
      line: number;
      content: string;
    }> = [];

    // Simple comparison - in practice, you'd use a diff algorithm
    const lines1 = template1.split('\n');
    const lines2 = template2.split('\n');

    const maxLines = Math.max(lines1.length, lines2.length);
    const similarity = 1 - (Math.abs(lines1.length - lines2.length) / maxLines);

    return {
      differences,
      similarity
    };
  }

  /**
   * Auto-fix common template issues
   */
  autoFix(template: string): { fixed: string; fixes: string[] } {
    let fixed = template;
    const fixes: string[] = [];

    // Fix common issues
    const commonFixes = [
      {
        pattern: /\{\{\s*(\w+)\s*\}\}/g,
        replacement: '{{$1}}',
        description: 'Normalize whitespace in placeholders'
      },
      {
        pattern: /\{\{#\w+[\s\S]*?\}\}/g,
        replacement: (match: string) => match.trim(),
        description: 'Trim whitespace in conditionals'
      }
    ];

    commonFixes.forEach(fix => {
      const original = fixed;
      if (typeof fix.replacement === 'string') {
        fixed = fixed.replace(fix.pattern, fix.replacement);
      } else {
        fixed = fixed.replace(fix.pattern, fix.replacement);
      }

      if (fixed !== original) {
        fixes.push(fix.description);
      }
    });

    return { fixed, fixes };
  }

  /**
   * Generate template quality report
   */
  generateQualityReport(templateId: string, templateContent: string): {
    quality: 'excellent' | 'good' | 'fair' | 'poor';
    score: number;
    recommendations: string[];
    strengths: string[];
    weaknesses: string[];
  } {
    const report = this.lintTemplate(templateId, templateContent);
    const recommendations = this.generateSuggestions(report);
    const strengths: string[] = [];
    const weaknesses: string[] = [];

    // Analyze results
    if (report.summary.errors === 0) {
      strengths.push('No critical errors found');
    } else {
      weaknesses.push(`${report.summary.errors} errors need attention`);
    }

    if (report.metadata.templateSize < 10000) {
      strengths.push('Optimal template size for performance');
    } else if (report.metadata.templateSize > 50000) {
      weaknesses.push('Large template size may impact performance');
    }

    if (report.overallScore >= 90) {
      return {
        quality: 'excellent',
        score: report.overallScore,
        recommendations,
        strengths,
        weaknesses
      };
    } else if (report.overallScore >= 80) {
      return {
        quality: 'good',
        score: report.overallScore,
        recommendations,
        strengths,
        weaknesses
      };
    } else if (report.overallScore >= 70) {
      return {
        quality: 'fair',
        score: report.overallScore,
        recommendations,
        strengths,
        weaknesses
      };
    } else {
      return {
        quality: 'poor',
        score: report.overallScore,
        recommendations,
        strengths,
        weaknesses
      };
    }
  }
}
