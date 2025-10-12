export interface TemplateUsageStats {
  templateId: string;
  totalRenders: number;
  successfulRenders: number;
  failedRenders: number;
  averageRenderTime: number;
  lastUsed: Date;
  errorRate: number;
  popularityScore: number;
}

export interface TemplatePerformanceMetrics {
  templateId: string;
  renderTimePercentiles: {
    p50: number; // 50th percentile
    p90: number; // 90th percentile
    p95: number; // 95th percentile
    p99: number; // 99th percentile
  };
  memoryUsage?: number;
  cacheHitRate: number;
  errorPatterns: Array<{
    errorType: string;
    count: number;
    lastOccurrence: Date;
  }>;
}

export interface AnalyticsConfig {
  enableTracking: boolean;
  retentionDays: number;
  sampleRate: number; // 0-1, percentage of events to track
  enablePerformanceMonitoring: boolean;
}

export class TemplateAnalyticsService {
  private static instance: TemplateAnalyticsService;
  private usageStats = new Map<string, TemplateUsageStats>();
  private performanceData = new Map<string, number[]>();
  private errorLogs = new Map<string, Array<{ error: string; timestamp: Date; context?: any }>>();
  private config: Required<AnalyticsConfig>;

  private constructor(config: AnalyticsConfig) {
    this.config = {
      enableTracking: config.enableTracking ?? true,
      retentionDays: config.retentionDays ?? 30,
      sampleRate: config.sampleRate ?? 1.0,
      enablePerformanceMonitoring: config.enablePerformanceMonitoring ?? true
    };

    // Set up periodic cleanup
    this.setupPeriodicCleanup();
  }

  static getInstance(config?: AnalyticsConfig): TemplateAnalyticsService {
    if (!TemplateAnalyticsService.instance) {
      TemplateAnalyticsService.instance = new TemplateAnalyticsService(config || {
        enableTracking: true,
        retentionDays: 30,
        sampleRate: 1.0,
        enablePerformanceMonitoring: true
      });
    }
    return TemplateAnalyticsService.instance;
  }

  /**
   * Record template render event
   */
  recordRender(
    templateId: string,
    renderTime: number,
    success: boolean,
    error?: string,
    context?: any
  ): void {
    if (!this.config.enableTracking) return;

    // Apply sampling rate
    if (Math.random() > this.config.sampleRate) return;

    const now = new Date();

    // Update usage statistics
    const currentStats = this.usageStats.get(templateId) || {
      templateId,
      totalRenders: 0,
      successfulRenders: 0,
      failedRenders: 0,
      averageRenderTime: 0,
      lastUsed: now,
      errorRate: 0,
      popularityScore: 0
    };

    currentStats.totalRenders++;
    currentStats.lastUsed = now;

    if (success) {
      currentStats.successfulRenders++;
    } else {
      currentStats.failedRenders++;
      // Log error if provided
      if (error) {
        this.logError(templateId, error, context);
      }
    }

    // Update average render time
    const totalRenders = currentStats.totalRenders;
    const currentAvg = currentStats.averageRenderTime;
    currentStats.averageRenderTime = ((currentAvg * (totalRenders - 1)) + renderTime) / totalRenders;

    // Calculate error rate
    currentStats.errorRate = currentStats.totalRenders > 0
      ? currentStats.failedRenders / currentStats.totalRenders
      : 0;

    // Calculate popularity score (combination of usage frequency and recency)
    const daysSinceEpoch = Math.floor(now.getTime() / (1000 * 60 * 60 * 24));
    const daysSinceLastUse = Math.floor((now.getTime() - currentStats.lastUsed.getTime()) / (1000 * 60 * 60 * 24));
    currentStats.popularityScore = (currentStats.totalRenders * 0.7) + (Math.max(0, 30 - daysSinceLastUse) * 0.3);

    this.usageStats.set(templateId, currentStats);

    // Record performance data if enabled
    if (this.config.enablePerformanceMonitoring) {
      this.recordPerformanceData(templateId, renderTime);
    }
  }

  private recordPerformanceData(templateId: string, renderTime: number): void {
    const performanceData = this.performanceData.get(templateId) || [];
    performanceData.push(renderTime);

    // Keep only last 1000 data points for memory efficiency
    if (performanceData.length > 1000) {
      performanceData.splice(0, performanceData.length - 1000);
    }

    this.performanceData.set(templateId, performanceData);
  }

  private logError(templateId: string, error: string, context?: any): void {
    const errorLogs = this.errorLogs.get(templateId) || [];
    errorLogs.push({
      error,
      timestamp: new Date(),
      context
    });

    // Keep only last 100 errors per template
    if (errorLogs.length > 100) {
      errorLogs.splice(0, errorLogs.length - 100);
    }

    this.errorLogs.set(templateId, errorLogs);
  }

  /**
   * Get usage statistics for a template
   */
  getTemplateStats(templateId: string): TemplateUsageStats | null {
    return this.usageStats.get(templateId) || null;
  }

  /**
   * Get performance metrics for a template
   */
  getPerformanceMetrics(templateId: string): TemplatePerformanceMetrics | null {
    const performanceData = this.performanceData.get(templateId);
    if (!performanceData || performanceData.length === 0) {
      return null;
    }

    // Calculate percentiles
    const sortedData = [...performanceData].sort((a, b) => a - b);
    const p50Index = Math.floor(sortedData.length * 0.5);
    const p90Index = Math.floor(sortedData.length * 0.9);
    const p95Index = Math.floor(sortedData.length * 0.95);
    const p99Index = Math.floor(sortedData.length * 0.99);

    // Get error patterns
    const errorLogs = this.errorLogs.get(templateId) || [];
    const errorPatterns = this.analyzeErrorPatterns(errorLogs);

    return {
      templateId,
      renderTimePercentiles: {
        p50: sortedData[p50Index] || 0,
        p90: sortedData[p90Index] || 0,
        p95: sortedData[p95Index] || 0,
        p99: sortedData[p99Index] || 0
      },
      cacheHitRate: this.calculateCacheHitRate(templateId),
      errorPatterns
    };
  }

  private analyzeErrorPatterns(errorLogs: Array<{ error: string; timestamp: Date; context?: any }>): Array<{
    errorType: string;
    count: number;
    lastOccurrence: Date;
  }> {
    const errorGroups = new Map<string, Array<{ error: string; timestamp: Date; context?: any }>>();

    errorLogs.forEach(log => {
      const errorType = this.categorizeError(log.error);
      if (!errorGroups.has(errorType)) {
        errorGroups.set(errorType, []);
      }
      errorGroups.get(errorType)!.push(log);
    });

    return Array.from(errorGroups.entries()).map(([errorType, logs]) => ({
      errorType,
      count: logs.length,
      lastOccurrence: logs.reduce((latest, log) =>
        log.timestamp > latest ? log.timestamp : latest, logs[0]?.timestamp || new Date()
      )
    }));
  }

  private categorizeError(error: string): string {
    if (error.includes('template not found')) return 'TEMPLATE_NOT_FOUND';
    if (error.includes('syntax')) return 'SYNTAX_ERROR';
    if (error.includes('security')) return 'SECURITY_ERROR';
    if (error.includes('data')) return 'DATA_ERROR';
    if (error.includes('render')) return 'RENDER_ERROR';
    return 'UNKNOWN_ERROR';
  }

  private calculateCacheHitRate(templateId: string): number {
    // This would typically track cache hits vs misses
    // For now, return a mock value based on usage patterns
    const stats = this.usageStats.get(templateId);
    if (!stats) return 0;

    // Higher usage typically means higher cache hit rate
    return Math.min(0.95, 0.5 + (stats.totalRenders / 1000));
  }

  /**
   * Get analytics summary for all templates
   */
  getAnalyticsSummary(): {
    totalTemplates: number;
    totalRenders: number;
    averageErrorRate: number;
    topPerformingTemplates: string[];
    mostProblematicTemplates: string[];
    recentActivity: Array<{
      templateId: string;
      timestamp: Date;
      event: string;
    }>;
  } {
    const allStats = Array.from(this.usageStats.values());
    const totalRenders = allStats.reduce((sum, stat) => sum + stat.totalRenders, 0);
    const averageErrorRate = allStats.length > 0
      ? allStats.reduce((sum, stat) => sum + stat.errorRate, 0) / allStats.length
      : 0;

    // Sort by popularity score
    const sortedByPerformance = allStats
      .sort((a, b) => b.popularityScore - a.popularityScore)
      .slice(0, 5)
      .map(stat => stat.templateId);

    // Sort by error rate
    const sortedByErrors = allStats
      .sort((a, b) => b.errorRate - a.errorRate)
      .slice(0, 5)
      .map(stat => stat.templateId);

    // Get recent activity (mock data for now)
    const recentActivity = allStats
      .filter(stat => stat.lastUsed)
      .sort((a, b) => (b.lastUsed?.getTime() || 0) - (a.lastUsed?.getTime() || 0))
      .slice(0, 10)
      .map(stat => ({
        templateId: stat.templateId,
        timestamp: stat.lastUsed!,
        event: 'render'
      }));

    return {
      totalTemplates: allStats.length,
      totalRenders,
      averageErrorRate,
      topPerformingTemplates: sortedByPerformance,
      mostProblematicTemplates: sortedByErrors,
      recentActivity
    };
  }

  /**
   * Get templates with performance issues
   */
  getProblematicTemplates(threshold: number = 0.1): Array<{
    templateId: string;
    errorRate: number;
    averageRenderTime: number;
    lastUsed: Date;
    issues: string[];
  }> {
    return Array.from(this.usageStats.entries())
      .filter(([_, stats]) => stats.errorRate > threshold)
      .map(([templateId, stats]) => {
        const issues: string[] = [];

        if (stats.errorRate > 0.2) issues.push('High error rate');
        if (stats.averageRenderTime > 1000) issues.push('Slow render time');
        if (stats.lastUsed && (Date.now() - stats.lastUsed.getTime()) > 7 * 24 * 60 * 60 * 1000) {
          issues.push('Not used recently');
        }

        return {
          templateId,
          errorRate: stats.errorRate,
          averageRenderTime: stats.averageRenderTime,
          lastUsed: stats.lastUsed,
          issues
        };
      })
      .sort((a, b) => b.errorRate - a.errorRate);
  }

  /**
   * Export analytics data for reporting
   */
  exportAnalyticsData(): {
    summary: ReturnType<TemplateAnalyticsService['getAnalyticsSummary']>;
    templateStats: TemplateUsageStats[];
    performanceMetrics: TemplatePerformanceMetrics[];
    exportedAt: Date;
  } {
    const summary = this.getAnalyticsSummary();
    const templateStats = Array.from(this.usageStats.values());
    const performanceMetrics = Array.from(this.performanceData.keys())
      .map(templateId => this.getPerformanceMetrics(templateId))
      .filter((metrics): metrics is TemplatePerformanceMetrics => metrics !== null);

    return {
      summary,
      templateStats,
      performanceMetrics,
      exportedAt: new Date()
    };
  }

  /**
   * Clear old analytics data based on retention policy
   */
  cleanupOldData(): {
    removedStats: number;
    removedPerformanceData: number;
    removedErrorLogs: number;
  } {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - this.config.retentionDays);

    let removedStats = 0;
    let removedPerformanceData = 0;
    let removedErrorLogs = 0;

    // Clean up usage stats
    for (const [templateId, stats] of this.usageStats.entries()) {
      if (stats.lastUsed && stats.lastUsed < cutoffDate && stats.totalRenders === 0) {
        this.usageStats.delete(templateId);
        removedStats++;
      }
    }

    // Clean up performance data
    for (const [templateId, data] of this.performanceData.entries()) {
      if (data.length === 0) {
        this.performanceData.delete(templateId);
        removedPerformanceData++;
      }
    }

    // Clean up error logs
    for (const [templateId, logs] of this.errorLogs.entries()) {
      const recentLogs = logs.filter(log => log.timestamp >= cutoffDate);
      if (recentLogs.length === 0) {
        this.errorLogs.delete(templateId);
        removedErrorLogs++;
      } else {
        this.errorLogs.set(templateId, recentLogs);
      }
    }

    return {
      removedStats,
      removedPerformanceData,
      removedErrorLogs
    };
  }

  private setupPeriodicCleanup(): void {
    // Clean up old data every 24 hours
    setInterval(() => {
      this.cleanupOldData();
    }, 24 * 60 * 60 * 1000);
  }

  /**
   * Get real-time analytics for monitoring
   */
  getRealTimeMetrics(): {
    activeTemplates: number;
    rendersPerMinute: number;
    averageResponseTime: number;
    errorRate: number;
  } {
    // This would typically track real-time metrics
    // For now, return calculated values based on historical data
    const allStats = Array.from(this.usageStats.values());
    const totalRenders = allStats.reduce((sum, stat) => sum + stat.totalRenders, 0);
    const averageRenderTime = allStats.reduce((sum, stat) => sum + stat.averageRenderTime, 0) / allStats.length || 0;
    const totalErrors = allStats.reduce((sum, stat) => sum + stat.failedRenders, 0);
    const overallErrorRate = totalRenders > 0 ? totalErrors / totalRenders : 0;

    return {
      activeTemplates: allStats.length,
      rendersPerMinute: totalRenders / (this.config.retentionDays * 24 * 60), // Rough estimate
      averageResponseTime: averageRenderTime,
      errorRate: overallErrorRate
    };
  }

  /**
   * Reset all analytics data
   */
  reset(): void {
    this.usageStats.clear();
    this.performanceData.clear();
    this.errorLogs.clear();
  }

  /**
   * Get configuration
   */
  getConfig(): Required<AnalyticsConfig> {
    return { ...this.config };
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<AnalyticsConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }
}
