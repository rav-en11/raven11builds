// Custom error types for better error handling

export interface AppError {
  code: string;
  message: string;
  statusCode?: number;
  details?: Record<string, unknown>;
}

export class ValidationError extends Error {
  public code = 'VALIDATION_ERROR';
  public statusCode = 400;

  constructor(message: string, public details?: Record<string, unknown>) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class NetworkError extends Error {
  public code = 'NETWORK_ERROR';
  public statusCode = 500;

  constructor(message: string = 'Network request failed') {
    super(message);
    this.name = 'NetworkError';
  }
}

export class NotFoundError extends Error {
  public code = 'NOT_FOUND';
  public statusCode = 404;

  constructor(resource: string) {
    super(`${resource} not found`);
    this.name = 'NotFoundError';
  }
}

export class AuthenticationError extends Error {
  public code = 'AUTHENTICATION_ERROR';
  public statusCode = 401;

  constructor(message: string = 'Authentication required') {
    super(message);
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends Error {
  public code = 'AUTHORIZATION_ERROR';
  public statusCode = 403;

  constructor(message: string = 'Insufficient permissions') {
    super(message);
    this.name = 'AuthorizationError';
  }
}

// Type guard functions
export function isAppError(error: unknown): error is AppError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'message' in error
  );
}

export function isValidationError(error: unknown): error is ValidationError {
  return error instanceof ValidationError;
}

export function isNetworkError(error: unknown): error is NetworkError {
  return error instanceof NetworkError;
}

export function isNotFoundError(error: unknown): error is NotFoundError {
  return error instanceof NotFoundError;
}

export function isAuthenticationError(error: unknown): error is AuthenticationError {
  return error instanceof AuthenticationError;
}

export function isAuthorizationError(error: unknown): error is AuthorizationError {
  return error instanceof AuthorizationError;
}

// Error factory functions
export function createValidationError(message: string, details?: Record<string, unknown>): ValidationError {
  return new ValidationError(message, details);
}

export function createNetworkError(message?: string): NetworkError {
  return new NetworkError(message);
}

export function createNotFoundError(resource: string): NotFoundError {
  return new NotFoundError(resource);
}

export function createAuthenticationError(message?: string): AuthenticationError {
  return new AuthenticationError(message);
}

export function createAuthorizationError(message?: string): AuthorizationError {
  return new AuthorizationError(message);
}