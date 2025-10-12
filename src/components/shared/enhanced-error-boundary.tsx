"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";

interface EnhancedErrorBoundaryState {
  error: Error | null;
}

interface EnhancedErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error: Error; resetError: () => void }>;
}

export class EnhancedErrorBoundary extends React.Component<
  EnhancedErrorBoundaryProps,
  EnhancedErrorBoundaryState
> {
  constructor(props: EnhancedErrorBoundaryProps) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error): EnhancedErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  resetError = () => {
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      if (this.props.fallback) {
        const FallbackComponent = this.props.fallback;
        return <FallbackComponent error={this.state.error} resetError={this.resetError} />;
      }

      return (
        <div className="p-4 border border-destructive rounded-md bg-destructive/5">
          <h3 className="font-semibold text-destructive">Something went wrong</h3>
          <p className="text-sm text-muted-foreground mt-1">{this.state.error.message}</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-2"
            onClick={this.resetError}
          >
            Try again
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}

// Functional component wrapper for easier usage
export function EnhancedErrorBoundaryWrapper({ children }: { children: React.ReactNode }) {
  return (
    <EnhancedErrorBoundary>
      {children}
    </EnhancedErrorBoundary>
  );
}