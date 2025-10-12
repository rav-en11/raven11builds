# System Architecture Documentation

## Overview

Leaf.io is built using a modern, scalable architecture that follows Next.js 15 best practices with the App Router pattern. The system is designed for maintainability, performance, and scalability.

## Architecture Patterns

### 1. Frontend Architecture

#### Component-Based Architecture
```
src/components/
├── ui/                 # Base UI components (Radix UI based)
├── shared/            # Reusable business components
├── [module]/          # Module-specific components
│   ├── [module]-list.tsx
│   ├── [module]-form.tsx
│   ├── [module]-dialog.tsx
│   └── [module]-card.tsx
└── app-sidebar.tsx    # Global navigation
```

#### State Management Strategy
- **Local State**: React hooks (useState, useReducer) for component-level state
- **Server State**: Next.js Server Actions + Server Components for data fetching
- **Global State**: React Context for cross-component state (authentication, theme)
- **URL State**: Next.js router for navigation and filtering state

#### Data Flow Pattern
```mermaid
graph TB
    A[User Interaction] --> B[Client Component]
    B --> C[Server Action]
    C --> D[Database Service]
    D --> E[Supabase Client]
    E --> F[PostgreSQL Database]
    F --> E
    E --> D
    D --> C
    C --> G[Server Component]
    G --> H[Rendered UI]
```

### 2. Backend Architecture

#### Server-Side Architecture
- **Server Actions**: Primary method for data mutations
- **Server Components**: Data fetching and initial rendering
- **API Routes**: Legacy support and external API integration
- **Middleware**: Authentication and request processing

#### Service Layer Pattern
```typescript
// Service layer structure
src/lib/services/
├── base.service.ts        # Base service with common methods
├── product.service.ts     # Product-related operations
├── customer.service.ts    # Customer management
├── order.service.ts       # Order processing
└── analytics.service.ts   # Business intelligence
```

#### Data Access Layer
```typescript
// Data adapter pattern
src/lib/adapters/
├── data-adapter.ts        # Abstract data access interface
├── supabase-adapter.ts    # Supabase implementation
└── mock-adapter.ts        # Development/testing adapter
```

### 3. Database Architecture

#### Schema Design
- **Normalized Structure**: Reduces data redundancy
- **Foreign Key Constraints**: Ensures data integrity
- **Indexes**: Optimized for query performance
- **Row Level Security**: Supabase RLS for data protection

#### Key Tables and Relationships
```sql
-- Core entity relationships
customers ||--o{ orders : "places"
orders ||--o{ order_items : "contains"
products ||--o{ order_items : "included_in"
customers ||--o{ dues : "owes"
orders ||--o| dues : "generates"
```

## Design Patterns

### 1. Component Design Patterns

#### Compound Component Pattern
```typescript
// Dialog compound component
<Dialog>
  <Dialog.Trigger>Open</Dialog.Trigger>
  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>Title</Dialog.Title>
    </Dialog.Header>
    <Dialog.Body>Content</Dialog.Body>
    <Dialog.Footer>Actions</Dialog.Footer>
  </Dialog.Content>
</Dialog>
```

#### Render Props Pattern
```typescript
// Data fetching with render props
<DataLoader
  query={getProducts}
  render={({ data, loading, error }) => (
    <ProductList 
      products={data} 
      loading={loading} 
      error={error} 
    />
  )}
/>
```

#### Higher-Order Component Pattern
```typescript
// Authentication wrapper
const withAuth = (Component) => {
  return function AuthenticatedComponent(props) {
    const { user } = useAuth();
    if (!user) return <LoginForm />;
    return <Component {...props} />;
  };
};
```

### 2. Data Management Patterns

#### Repository Pattern
```typescript
interface ProductRepository {
  findAll(): Promise<Product[]>;
  findById(id: string): Promise<Product | null>;
  create(product: CreateProductDTO): Promise<Product>;
  update(id: string, product: UpdateProductDTO): Promise<Product>;
  delete(id: string): Promise<void>;
}
```

#### Command Query Responsibility Segregation (CQRS)
```typescript
// Commands (mutations)
class CreateProductCommand {
  constructor(private productService: ProductService) {}
  async execute(data: CreateProductDTO): Promise<Product> {
    return this.productService.create(data);
  }
}

// Queries (read operations)
class GetProductsQuery {
  constructor(private productService: ProductService) {}
  async execute(filters?: ProductFilters): Promise<Product[]> {
    return this.productService.findAll(filters);
  }
}
```

### 3. Error Handling Patterns

#### Error Boundary Pattern
```typescript
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <ErrorFallback />;
    }
    return this.props.children;
  }
}
```

#### Result Pattern
```typescript
type Result<T, E = Error> = {
  success: true;
  data: T;
} | {
  success: false;
  error: E;
};

async function safeApiCall<T>(
  operation: () => Promise<T>
): Promise<Result<T>> {
  try {
    const data = await operation();
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error as Error };
  }
}
```

## Security Architecture

### 1. Authentication & Authorization

#### JWT-based Authentication
- **Access Tokens**: Short-lived tokens for API access
- **Refresh Tokens**: Long-lived tokens for token renewal
- **Session Management**: Secure session handling with httpOnly cookies

#### Role-Based Access Control (RBAC)
```typescript
enum UserRole {
  ADMIN = 'admin',
  MANAGER = 'manager',
  EMPLOYEE = 'employee'
}

interface Permission {
  resource: string;
  action: 'create' | 'read' | 'update' | 'delete';
}

const rolePermissions: Record<UserRole, Permission[]> = {
  [UserRole.ADMIN]: [
    { resource: '*', action: '*' }
  ],
  [UserRole.MANAGER]: [
    { resource: 'products', action: 'create' },
    { resource: 'products', action: 'read' },
    { resource: 'orders', action: 'read' }
  ],
  [UserRole.EMPLOYEE]: [
    { resource: 'products', action: 'read' },
    { resource: 'orders', action: 'read' }
  ]
};
```

### 2. Data Security

#### Row Level Security (RLS)
```sql
-- Products policy
CREATE POLICY "Users can view products" ON products
FOR SELECT USING (true);

CREATE POLICY "Managers can modify products" ON products
FOR ALL USING (auth.jwt() ->> 'role' IN ('admin', 'manager'));

-- Orders policy  
CREATE POLICY "Users can view own orders" ON orders
FOR SELECT USING (
  auth.uid() = user_id OR 
  auth.jwt() ->> 'role' IN ('admin', 'manager')
);
```

#### Input Validation & Sanitization
```typescript
import { z } from 'zod';

const ProductSchema = z.object({
  name: z.string().min(1).max(100),
  price: z.number().positive(),
  stock: z.number().int().min(0),
  category: z.string().min(1)
});

function validateProduct(data: unknown): Product {
  return ProductSchema.parse(data);
}
```

## Performance Architecture

### 1. Rendering Optimization

#### Server-Side Rendering (SSR)
- **Static Generation**: Pre-built pages for better performance
- **Incremental Static Regeneration**: Dynamic content with static benefits
- **Streaming**: Progressive page loading with React 18

#### Client-Side Optimization
- **Code Splitting**: Route-based and component-based splitting
- **Lazy Loading**: Dynamic imports for non-critical components
- **Image Optimization**: Next.js Image component with WebP support

### 2. Caching Strategy

#### Multi-Level Caching
```typescript
// Cache hierarchy
1. Browser Cache (HTTP headers)
2. CDN Cache (Vercel Edge Network)
3. Application Cache (React Query/SWR)
4. Database Cache (Supabase connection pooling)
```

#### Cache Invalidation
```typescript
// Cache invalidation strategy
const invalidateCache = async (entityType: string, entityId?: string) => {
  // Invalidate related queries
  await queryClient.invalidateQueries(['products']);
  if (entityId) {
    await queryClient.invalidateQueries(['product', entityId]);
  }
  
  // Revalidate static pages
  await fetch('/api/revalidate', {
    method: 'POST',
    body: JSON.stringify({ path: `/products/${entityId}` })
  });
};
```

### 3. Database Optimization

#### Query Optimization
- **Indexed Queries**: Strategic database indexing
- **Query Batching**: Reduced database round trips
- **Connection Pooling**: Efficient database connections
- **Read Replicas**: Separate read/write operations

#### Data Fetching Strategies
```typescript
// Parallel data fetching
async function getDashboardData() {
  const [products, orders, customers, analytics] = await Promise.all([
    getProducts(),
    getRecentOrders(),
    getCustomerCount(),
    getAnalytics()
  ]);
  
  return { products, orders, customers, analytics };
}
```

## Scalability Considerations

### 1. Horizontal Scaling

#### Microservices Preparation
- **Service Isolation**: Clear service boundaries
- **API Versioning**: Backward compatibility
- **Event-Driven Architecture**: Loose coupling between services

#### Database Scaling
- **Read Replicas**: Distributed read operations
- **Database Sharding**: Horizontal partitioning strategies
- **Connection Pooling**: Efficient resource utilization

### 2. Vertical Scaling

#### Resource Optimization
- **Memory Management**: Efficient component lifecycle
- **CPU Optimization**: Algorithmic improvements
- **Bundle Size**: Minimized JavaScript payloads

### 3. Content Delivery

#### CDN Strategy
- **Static Asset Delivery**: Global edge caching
- **API Response Caching**: Geographic distribution
- **Image Optimization**: Format conversion and compression

## Monitoring & Observability

### 1. Application Monitoring

#### Error Tracking
```typescript
// Error reporting service
class ErrorReporter {
  static report(error: Error, context?: Record<string, any>) {
    // Send to monitoring service (Sentry, LogRocket, etc.)
    console.error('Application error:', error, context);
  }
}
```

#### Performance Monitoring
```typescript
// Performance metrics
const metrics = {
  pageLoadTime: performance.timing.loadEventEnd - performance.timing.navigationStart,
  firstContentfulPaint: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
  largestContentfulPaint: performance.getEntriesByName('largest-contentful-paint')[0]?.startTime
};
```

### 2. Business Metrics

#### Analytics Integration
- **User Behavior**: Google Analytics 4
- **Business KPIs**: Custom dashboard metrics
- **A/B Testing**: Feature flag-based experimentation

## Development & Deployment Architecture

### 1. Development Environment

#### Local Development Stack
- **Next.js Dev Server**: Hot reload with Turbopack
- **Local Database**: Supabase local development
- **Mock Services**: Development API mocking

### 2. CI/CD Pipeline

#### Build Process
```yaml
# GitHub Actions workflow
name: Build and Deploy
on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm run test
      - run: npm run build
      
  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3
      - uses: vercel/action@v1
```

### 3. Production Deployment

#### Infrastructure as Code
- **Vercel**: Frontend hosting with edge functions
- **Supabase**: Database and authentication
- **Cloudflare**: CDN and DNS management

This architecture provides a solid foundation for the Leaf.io retail management system, ensuring scalability, maintainability, and performance while following modern web development best practices.