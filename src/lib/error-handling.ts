// Centralized error handling utilities for consistent error management

export interface ErrorOptions {
  showToast?: boolean;
  toastTitle?: string;
  logError?: boolean;
  fallbackMessage?: string;
}

export class AppError extends Error {
  constructor(
    message: string,
    public code?: string,
    public statusCode?: number
  ) {
    super(message);
    this.name = 'AppError';
  }
}

/**
 * Centralized error handler for consistent error processing
 * Note: This function should be used within components that have access to useToast
 */
export function createErrorHandler(addToast: (toast: any) => void) {
  return function handleError(
    error: unknown,
    options: ErrorOptions = {}
  ): void {
    const {
      showToast = true,
      toastTitle = 'Error',
      logError = true,
      fallbackMessage = 'An unexpected error occurred'
    } = options;

    // Extract error message
    let message = fallbackMessage;
    if (error instanceof Error) {
      message = error.message;
    } else if (typeof error === 'string') {
      message = error;
    }

    // Log error if requested
    if (logError) {
      console.error('Error handled:', error);
    }

    // Show toast notification if requested
    if (showToast) {
      addToast({
        type: 'error',
        title: toastTitle,
        description: message
      });
    }
  };
}

/**
 * Async error wrapper for consistent async error handling
 */
export async function withErrorHandling<T>(
  operation: () => Promise<T>,
  options: ErrorOptions = {}
): Promise<T | null> {
  try {
    return await operation();
  } catch (error) {
    // For async operations, we need to handle errors differently
    // This is a simplified version - in practice, you'd want to pass the addToast function
    console.error('Async error:', error);
    return null;
  }
}

/**
 * Zod validation error handler
 */
export function handleValidationError(error: any): string[] {
  if (error?.issues && Array.isArray(error.issues)) {
    return error.issues.map((issue: any) => issue.message || 'Validation error');
  }
  return ['Invalid input data'];
}

/**
 * Network error handler
 */
export function handleNetworkError(error: any): string {
  if (error?.status === 404) {
    return 'Resource not found';
  }
  if (error?.status === 403) {
    return 'Access denied';
  }
  if (error?.status === 500) {
    return 'Server error. Please try again later.';
  }
  if (error?.code === 'NETWORK_ERROR') {
    return 'Network connection failed. Please check your internet connection.';
  }
  return 'Network error occurred. Please try again.';
}