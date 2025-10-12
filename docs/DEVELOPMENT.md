# Development Guide

## Overview

This guide covers development workflows, best practices, coding standards, and tools for building and maintaining the Leaf.io retail management system.

## Development Environment Setup

### 1. Prerequisites

```bash
# Node.js (v18 or higher)
node --version  # Should be v18.0.0 or higher
npm --version   # Should be 9.0.0 or higher

# Git for version control
git --version

# Recommended: VS Code with extensions
code --version
```

### 2. Required VS Code Extensions

```json
{
  "recommendations": [
    "bradlc.vscode-tailwindcss",
    "ms-vscode.vscode-typescript-next",
    "esbenp.prettier-vscode",
    "ms-vscode.vscode-eslint",
    "formulahendry.auto-rename-tag",
    "christian-kohler.path-intellisense",
    "ms-vscode.vscode-json"
  ]
}
```

### 3. Project Setup

```bash
# Clone the repository
git clone <repository-url>
cd leaf_io_dev

# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Edit environment variables
nano .env.local

# Start development server
npm run dev
```

### 4. Environment Configuration

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NEXTAUTH_SECRET=your_secret_key
NEXTAUTH_URL=http://localhost:9002
```

## Development Workflow

### 1. Git Workflow

#### Branch Strategy
```bash
main            # Production-ready code
develop         # Integration branch
feature/*       # New features
hotfix/*        # Critical fixes
release/*       # Release preparation
```

#### Feature Development
```bash
# Create feature branch
git checkout develop
git pull origin develop
git checkout -b feature/add-inventory-management

# Make changes and commit
git add .
git commit -m "feat: add inventory management module"

# Push and create PR
git push origin feature/add-inventory-management
# Create Pull Request on GitHub
```

#### Commit Message Convention
```bash
# Format: type(scope): description

feat(inventory): add product search functionality
fix(orders): resolve order total calculation bug
docs(api): update API documentation
style(ui): improve button styling consistency
refactor(services): optimize database queries
test(components): add unit tests for ProductCard
chore(deps): update dependencies
```

### 2. Development Scripts

```bash
# Development
npm run dev              # Start dev server (port 9002)
npm run dev:debug        # Start with debugging enabled
npm run dev:https        # Start with HTTPS (if configured)

# Building
npm run build           # Production build
npm run build:analyze   # Build with bundle analysis
npm run start           # Start production server

# Code Quality
npm run lint            # Run ESLint
npm run lint:fix        # Fix ESLint issues
npm run type-check      # TypeScript checking
npm run format          # Format with Prettier

# Testing
npm run test            # Run all tests
npm run test:watch      # Run tests in watch mode
npm run test:coverage   # Generate coverage report
npm run test:e2e        # Run end-to-end tests

# Database
npm run db:generate     # Generate types from database
npm run db:migrate      # Run migrations
npm run db:seed         # Seed database
npm run db:reset        # Reset database
```

## Coding Standards

### 1. TypeScript Guidelines

#### Type Definitions
```typescript
// Use interfaces for object shapes
interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  createdAt: Date;
}

// Use types for unions and computed types
type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered';
type ProductWithStock = Product & { inStock: boolean };

// Use generics for reusable components
interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}
```

#### Function Typing
```typescript
// Explicit return types for public functions
export async function getProducts(): Promise<Product[]> {
  // Implementation
}

// Use type guards
function isProduct(value: unknown): value is Product {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    'name' in value
  );
}

// Utility types
type CreateProductDTO = Omit<Product, 'id' | 'createdAt' | 'updatedAt'>;
type UpdateProductDTO = Partial<CreateProductDTO>;
```

### 2. React/Next.js Guidelines

#### Component Structure
```typescript
// Component file structure
import { useState, useEffect } from 'react';
import { ComponentProps } from './types';
import { utilityFunction } from './utils';
import styles from './Component.module.css';

interface ComponentProps {
  // Props interface
}

export function Component({ prop1, prop2 }: ComponentProps) {
  // Hooks (in order: state, context, refs, effects)
  const [state, setState] = useState();
  const ref = useRef();
  
  useEffect(() => {
    // Side effects
  }, []);

  // Event handlers
  const handleClick = () => {
    // Handler implementation
  };

  // Early returns
  if (!data) return <Loading />;

  // Main render
  return (
    <div>
      {/* JSX */}
    </div>
  );
}
```

#### Server Components vs Client Components
```typescript
// Server Component (default)
export default async function ProductsPage() {
  const products = await getProducts(); // Server-side data fetching
  
  return (
    <div>
      <ProductList products={products} />
    </div>
  );
}

// Client Component (when needed)
'use client';

export function InteractiveComponent() {
  const [state, setState] = useState();
  
  return (
    <button onClick={() => setState(!state)}>
      Toggle
    </button>
  );
}
```

#### Custom Hooks
```typescript
// Custom hook naming and structure
export function useProductManagement() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createProduct = async (data: CreateProductDTO) => {
    setLoading(true);
    try {
      const product = await productService.create(data);
      setProducts(prev => [product, ...prev]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return {
    products,
    loading,
    error,
    createProduct,
  };
}
```

### 3. Styling Guidelines

#### Tailwind CSS Best Practices
```typescript
// Use utility classes with consistent patterns
const styles = {
  container: "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8",
  card: "rounded-lg border bg-card text-card-foreground shadow-sm",
  button: "inline-flex items-center justify-center rounded-md text-sm font-medium",
  input: "flex h-10 w-full rounded-md border px-3 py-2 bg-gray-50",
};

// Use cn utility for conditional classes
import { cn } from '@/lib/utils';

<button 
  className={cn(
    "base-button-classes",
    variant === 'primary' && "bg-primary text-primary-foreground",
    disabled && "opacity-50 cursor-not-allowed"
  )}
>
  Button
</button>
```

#### Component Styling Patterns
```typescript
// Consistent form field styling
const formFieldStyles = "bg-gray-50 focus:outline-none";

// Dropdown styling standards
const dropdownStyles = {
  button: "flex h-10 w-full items-center justify-between rounded-md border px-3 py-2 text-sm bg-gray-50",
  menu: "absolute top-full left-0 right-0 z-50 mt-2 rounded-lg border border-black bg-background shadow-2xl",
  item: "flex w-full items-center px-4 py-3 text-sm hover:bg-gray-50 focus:outline-none"
};
```

### 4. File Organization

#### Directory Structure
```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Route groups
│   ├── dashboard/         # Dashboard routes
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx          # Home page
├── components/            # React components
│   ├── ui/               # Base UI components
│   ├── [module]/         # Module-specific components
│   └── shared/           # Shared components
├── lib/                  # Utilities and services
│   ├── services/         # Business logic
│   ├── utils.ts         # Utility functions
│   ├── constants.ts     # App constants
│   └── types.ts         # Type definitions
└── hooks/               # Custom React hooks
```

#### File Naming Conventions
```bash
# Components: PascalCase
ProductCard.tsx
AddProductDialog.tsx
SearchableDropdown.tsx

# Utilities: camelCase
utils.ts
dataAdapter.ts
validationSchemas.ts

# Constants: SCREAMING_SNAKE_CASE
API_ENDPOINTS.ts
DEFAULT_VALUES.ts

# Types: PascalCase with .types.ts suffix
Product.types.ts
Api.types.ts
```

## Testing Strategy

### 1. Testing Pyramid

```
    E2E Tests (Playwright)
         /\
        /  \
   Integration Tests
      /        \
     /          \
    Unit Tests (Jest)
```

### 2. Unit Testing

#### Component Testing
```typescript
// __tests__/components/ProductCard.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { ProductCard } from '@/components/inventory/ProductCard';

const mockProduct = {
  id: '1',
  name: 'Test Product',
  price: 100,
  stock: 50,
  category: 'Electronics'
};

describe('ProductCard', () => {
  it('renders product information correctly', () => {
    render(<ProductCard product={mockProduct} />);
    
    expect(screen.getByText('Test Product')).toBeInTheDocument();
    expect(screen.getByText('Tk 100')).toBeInTheDocument();
    expect(screen.getByText('50')).toBeInTheDocument();
  });

  it('calls onEdit when edit button is clicked', () => {
    const onEdit = jest.fn();
    render(<ProductCard product={mockProduct} onEdit={onEdit} />);
    
    fireEvent.click(screen.getByText('Edit'));
    expect(onEdit).toHaveBeenCalledWith(mockProduct);
  });

  it('shows low stock warning when stock is low', () => {
    const lowStockProduct = { ...mockProduct, stock: 3 };
    render(<ProductCard product={lowStockProduct} />);
    
    expect(screen.getByText('Low Stock')).toBeInTheDocument();
  });
});
```

#### Service Testing
```typescript
// __tests__/services/productService.test.ts
import { productService } from '@/lib/services/product.service';
import { supabase } from '@/lib/supabase/client';

jest.mock('@/lib/supabase/client');

describe('ProductService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a product successfully', async () => {
    const mockProduct = { name: 'Test', price: 100, stock: 50 };
    const createdProduct = { id: '1', ...mockProduct };
    
    (supabase.from as jest.Mock).mockReturnValue({
      insert: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({ data: createdProduct, error: null })
        })
      })
    });

    const result = await productService.create(mockProduct);
    expect(result).toEqual(createdProduct);
  });
});
```

### 3. Integration Testing

```typescript
// __tests__/api/products.test.ts
import { GET, POST } from '@/app/api/products/route';
import { NextRequest } from 'next/server';

describe('/api/products', () => {
  it('returns products list', async () => {
    const request = new NextRequest('http://localhost:3000/api/products');
    const response = await GET(request);
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(Array.isArray(data)).toBe(true);
  });

  it('creates a new product', async () => {
    const productData = {
      name: 'Test Product',
      price: 100,
      stock: 50,
      category: 'Electronics'
    };
    
    const request = new NextRequest('http://localhost:3000/api/products', {
      method: 'POST',
      body: JSON.stringify(productData)
    });
    
    const response = await POST(request);
    const data = await response.json();
    
    expect(response.status).toBe(201);
    expect(data.name).toBe('Test Product');
  });
});
```

### 4. E2E Testing

```typescript
// e2e/product-management.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Product Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/dashboard/inventory');
  });

  test('should create a new product', async ({ page }) => {
    // Click add product button
    await page.click('[data-testid="add-product-button"]');
    
    // Fill form
    await page.fill('[data-testid="product-name"]', 'E2E Test Product');
    await page.fill('[data-testid="product-price"]', '299.99');
    await page.fill('[data-testid="product-stock"]', '25');
    await page.selectOption('[data-testid="product-category"]', 'Electronics');
    
    // Submit form
    await page.click('[data-testid="submit-button"]');
    
    // Verify product appears in list
    await expect(page.locator('text=E2E Test Product')).toBeVisible();
  });

  test('should search for products', async ({ page }) => {
    await page.fill('[data-testid="search-input"]', 'iPhone');
    await expect(page.locator('[data-testid="product-card"]')).toContainText('iPhone');
  });
});
```

## Performance Optimization

### 1. Code Splitting

```typescript
// Route-based code splitting (automatic with App Router)
// app/dashboard/inventory/page.tsx - automatically code split

// Component-based code splitting
import { lazy, Suspense } from 'react';

const HeavyComponent = lazy(() => import('./HeavyComponent'));

export function ParentComponent() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <HeavyComponent />
    </Suspense>
  );
}
```

### 2. Image Optimization

```typescript
// Use Next.js Image component
import Image from 'next/image';

export function ProductImage({ src, alt }: { src: string; alt: string }) {
  return (
    <Image
      src={src}
      alt={alt}
      width={300}
      height={200}
      placeholder="blur"
      blurDataURL="data:image/jpeg;base64,..."
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
    />
  );
}
```

### 3. Bundle Analysis

```bash
# Analyze bundle size
npm run build:analyze

# Check for large dependencies
npx webpack-bundle-analyzer .next/static/chunks/*.js
```

### 4. Performance Monitoring

```typescript
// Web Vitals tracking
// app/layout.tsx
import { Analytics } from '@vercel/analytics/react';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}

// Custom performance monitoring
export function usePerformanceMonitoring() {
  useEffect(() => {
    // Monitor Core Web Vitals
    import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
      getCLS(console.log);
      getFID(console.log);
      getFCP(console.log);
      getLCP(console.log);
      getTTFB(console.log);
    });
  }, []);
}
```

## Debugging

### 1. Development Tools

```typescript
// React Developer Tools
// Install browser extension for component debugging

// Next.js debugging
// package.json
{
  "scripts": {
    "dev:debug": "NODE_OPTIONS='--inspect' next dev"
  }
}

// VS Code launch configuration
// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Next.js: debug server-side",
      "type": "node",
      "request": "attach",
      "port": 9229,
      "skipFiles": ["<node_internals>/**"]
    }
  ]
}
```

### 2. Error Boundaries

```typescript
// Global error boundary
'use client';

import { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('Error caught by boundary:', error, errorInfo);
    // Send to error reporting service
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || <div>Something went wrong.</div>;
    }

    return this.props.children;
  }
}
```

### 3. Logging

```typescript
// Structured logging
export class Logger {
  static info(message: string, meta?: any) {
    console.log(`[INFO] ${new Date().toISOString()} - ${message}`, meta);
  }

  static error(message: string, error?: Error, meta?: any) {
    console.error(`[ERROR] ${new Date().toISOString()} - ${message}`, {
      error: error?.message,
      stack: error?.stack,
      ...meta
    });
  }

  static warn(message: string, meta?: any) {
    console.warn(`[WARN] ${new Date().toISOString()} - ${message}`, meta);
  }
}

// Usage
Logger.info('Product created', { productId: '123' });
Logger.error('Failed to create product', error, { productData });
```

## Security Best Practices

### 1. Input Validation

```typescript
// Use Zod for validation
import { z } from 'zod';

const ProductSchema = z.object({
  name: z.string().min(1).max(255),
  price: z.number().positive(),
  stock: z.number().int().min(0),
});

export function validateProduct(data: unknown) {
  return ProductSchema.parse(data);
}
```

### 2. Authentication

```typescript
// Server Action with auth check
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export async function createProduct(formData: FormData) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    redirect('/login');
  }

  // Proceed with product creation
}
```

### 3. Environment Variables

```typescript
// Environment variable validation
const requiredEnvVars = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
] as const;

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
}
```

## Deployment Preparation

### 1. Pre-deployment Checklist

```bash
# Code quality checks
npm run lint
npm run type-check
npm run test

# Build verification
npm run build
npm run start

# Security audit
npm audit
npm run security-check

# Performance testing
npm run lighthouse
```

### 2. Environment Setup

```bash
# Production environment variables
NEXT_PUBLIC_SUPABASE_URL=production_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=production_key
NEXTAUTH_URL=https://yourdomain.com
NODE_ENV=production
```

### 3. Monitoring Setup

```typescript
// Error tracking setup
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
});

// Performance monitoring
import { Web Vitals } from 'web-vitals';

export function reportWebVitals(metric: any) {
  // Send to analytics service
  console.log(metric);
}
```

This development guide provides comprehensive guidelines for building, testing, and maintaining the Leaf.io retail management system following industry best practices.