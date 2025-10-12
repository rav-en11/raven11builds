# API & Backend Integration Documentation

## Overview

Leaf.io uses a hybrid backend approach combining Next.js Server Actions (primary) with API routes (legacy support) and Supabase for database operations, authentication, and real-time features.

## Architecture Overview

### Backend Stack
- **Next.js 15**: App Router with Server Actions
- **Supabase**: PostgreSQL database with real-time capabilities
- **TypeScript**: Full type safety across the stack
- **Zod**: Schema validation and type inference
- **Server Actions**: Primary data mutation method
- **Server Components**: Data fetching and rendering

## Database Integration

### 1. Supabase Configuration

#### Environment Setup
```typescript
// src/lib/supabase/client.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

#### Server-Side Client
```typescript
// src/lib/supabase/server.ts
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';

export function createClient() {
  const cookieStore = cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          cookieStore.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          cookieStore.set({ name, value: '', ...options });
        },
      },
    }
  );
}
```

### 2. Database Schema

#### Core Tables
```sql
-- Products table
CREATE TABLE products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  category VARCHAR(100) NOT NULL,
  warranty VARCHAR(255),
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Customers table
CREATE TABLE customers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(50),
  address JSONB,
  total_spent DECIMAL(12,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders table
CREATE TABLE orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  status VARCHAR(50) DEFAULT 'pending',
  total DECIMAL(12,2) NOT NULL,
  billing_address TEXT,
  shipping_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Order items table
CREATE TABLE order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL,
  price DECIMAL(10,2) NOT NULL
);

-- Dues table
CREATE TABLE dues (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  amount DECIMAL(12,2) NOT NULL,
  due_date DATE NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Indexes for Performance
```sql
-- Performance indexes
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_stock ON products(stock);
CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);
CREATE INDEX idx_dues_customer_id ON dues(customer_id);
CREATE INDEX idx_dues_status ON dues(status);
CREATE INDEX idx_dues_due_date ON dues(due_date);
```

#### Row Level Security (RLS)
```sql
-- Enable RLS
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE dues ENABLE ROW LEVEL SECURITY;

-- Products policies
CREATE POLICY "Anyone can view products" ON products FOR SELECT USING (true);
CREATE POLICY "Authenticated users can modify products" ON products FOR ALL USING (auth.role() = 'authenticated');

-- Customer policies
CREATE POLICY "Users can view customers" ON customers FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Users can modify customers" ON customers FOR ALL USING (auth.role() = 'authenticated');

-- Order policies
CREATE POLICY "Users can view orders" ON orders FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Users can modify orders" ON orders FOR ALL USING (auth.role() = 'authenticated');
```

## Service Layer Architecture

### 1. Base Service Pattern

```typescript
// src/lib/services/base.service.ts
export abstract class BaseService<T, CreateT, UpdateT> {
  protected tableName: string;
  
  constructor(tableName: string) {
    this.tableName = tableName;
  }

  async findAll(): Promise<T[]> {
    const { data, error } = await supabase
      .from(this.tableName)
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw new Error(error.message);
    return data;
  }

  async findById(id: string): Promise<T | null> {
    const { data, error } = await supabase
      .from(this.tableName)
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) return null;
    return data;
  }

  async create(item: CreateT): Promise<T> {
    const { data, error } = await supabase
      .from(this.tableName)
      .insert(item)
      .select()
      .single();
    
    if (error) throw new Error(error.message);
    return data;
  }

  async update(id: string, updates: UpdateT): Promise<T> {
    const { data, error } = await supabase
      .from(this.tableName)
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw new Error(error.message);
    return data;
  }

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from(this.tableName)
      .delete()
      .eq('id', id);
    
    if (error) throw new Error(error.message);
  }
}
```

### 2. Product Service

```typescript
// src/lib/services/product.service.ts
import { BaseService } from './base.service';
import { Product, CreateProductDTO, UpdateProductDTO } from '@/lib/types';

export class ProductService extends BaseService<Product, CreateProductDTO, UpdateProductDTO> {
  constructor() {
    super('products');
  }

  async findByCategory(category: string): Promise<Product[]> {
    const { data, error } = await supabase
      .from(this.tableName)
      .select('*')
      .eq('category', category)
      .order('name');
    
    if (error) throw new Error(error.message);
    return data;
  }

  async findLowStock(threshold: number = 10): Promise<Product[]> {
    const { data, error } = await supabase
      .from(this.tableName)
      .select('*')
      .lte('stock', threshold)
      .order('stock');
    
    if (error) throw new Error(error.message);
    return data;
  }

  async updateStock(productId: string, quantity: number): Promise<void> {
    const { error } = await supabase
      .from(this.tableName)
      .update({ 
        stock: quantity,
        updated_at: new Date().toISOString()
      })
      .eq('id', productId);
    
    if (error) throw new Error(error.message);
  }

  async search(query: string): Promise<Product[]> {
    const { data, error } = await supabase
      .from(this.tableName)
      .select('*')
      .or(`name.ilike.%${query}%,description.ilike.%${query}%,category.ilike.%${query}%`)
      .order('name');
    
    if (error) throw new Error(error.message);
    return data;
  }
}

export const productService = new ProductService();
```

### 3. Order Service

```typescript
// src/lib/services/order.service.ts
import { BaseService } from './base.service';
import { Order, CreateOrderDTO, UpdateOrderDTO, OrderWithItems } from '@/lib/types';

export class OrderService extends BaseService<Order, CreateOrderDTO, UpdateOrderDTO> {
  constructor() {
    super('orders');
  }

  async findWithItems(orderId: string): Promise<OrderWithItems | null> {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        customer:customers(*),
        order_items(
          *,
          product:products(*)
        )
      `)
      .eq('id', orderId)
      .single();
    
    if (error) return null;
    return data;
  }

  async findByCustomer(customerId: string): Promise<Order[]> {
    const { data, error } = await supabase
      .from(this.tableName)
      .select('*')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false });
    
    if (error) throw new Error(error.message);
    return data;
  }

  async findByStatus(status: string): Promise<Order[]> {
    const { data, error } = await supabase
      .from(this.tableName)
      .select('*')
      .eq('status', status)
      .order('created_at', { ascending: false });
    
    if (error) throw new Error(error.message);
    return data;
  }

  async createWithItems(orderData: CreateOrderDTO, items: CreateOrderItemDTO[]): Promise<Order> {
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert(orderData)
      .select()
      .single();
    
    if (orderError) throw new Error(orderError.message);

    const orderItems = items.map(item => ({
      ...item,
      order_id: order.id
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems);
    
    if (itemsError) throw new Error(itemsError.message);

    return order;
  }

  async updateStatus(orderId: string, status: string): Promise<Order> {
    const { data, error } = await supabase
      .from(this.tableName)
      .update({ 
        status,
        updated_at: new Date().toISOString()
      })
      .eq('id', orderId)
      .select()
      .single();
    
    if (error) throw new Error(error.message);
    return data;
  }
}

export const orderService = new OrderService();
```

## Server Actions

### 1. Product Actions

```typescript
// src/app/actions/products.ts
'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { productService } from '@/lib/services/product.service';

const CreateProductSchema = z.object({
  name: z.string().min(1, 'Product name is required').max(255),
  description: z.string().optional(),
  price: z.number().positive('Price must be positive'),
  stock: z.number().int().min(0, 'Stock cannot be negative'),
  category: z.string().min(1, 'Category is required'),
  warranty: z.string().optional(),
});

export async function createProduct(formData: FormData) {
  const validatedFields = CreateProductSchema.safeParse({
    name: formData.get('name'),
    description: formData.get('description'),
    price: Number(formData.get('price')),
    stock: Number(formData.get('stock')),
    category: formData.get('category'),
    warranty: formData.get('warranty'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    await productService.create(validatedFields.data);
  } catch (error) {
    return {
      message: 'Database Error: Failed to create product.',
    };
  }

  revalidatePath('/dashboard/inventory');
  redirect('/dashboard/inventory');
}

export async function updateProduct(id: string, formData: FormData) {
  const validatedFields = CreateProductSchema.safeParse({
    name: formData.get('name'),
    description: formData.get('description'),
    price: Number(formData.get('price')),
    stock: Number(formData.get('stock')),
    category: formData.get('category'),
    warranty: formData.get('warranty'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    await productService.update(id, validatedFields.data);
  } catch (error) {
    return {
      message: 'Database Error: Failed to update product.',
    };
  }

  revalidatePath('/dashboard/inventory');
  redirect('/dashboard/inventory');
}

export async function deleteProduct(id: string) {
  try {
    await productService.delete(id);
    revalidatePath('/dashboard/inventory');
    return { message: 'Product deleted successfully.' };
  } catch (error) {
    return { message: 'Database Error: Failed to delete product.' };
  }
}
```

### 2. Order Actions

```typescript
// src/app/actions/orders.ts
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { orderService } from '@/lib/services/order.service';
import { productService } from '@/lib/services/product.service';

const CreateOrderSchema = z.object({
  customerId: z.string().min(1, 'Customer is required'),
  items: z.array(z.object({
    productId: z.string().min(1),
    quantity: z.number().positive(),
    price: z.number().positive(),
  })).min(1, 'At least one item is required'),
  billingAddress: z.string().min(1, 'Billing address is required'),
  shippingAddress: z.string().min(1, 'Shipping address is required'),
});

export async function createOrder(data: z.infer<typeof CreateOrderSchema>) {
  const validatedFields = CreateOrderSchema.safeParse(data);

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { customerId, items, billingAddress, shippingAddress } = validatedFields.data;
  const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  try {
    // Check stock availability
    for (const item of items) {
      const product = await productService.findById(item.productId);
      if (!product || product.stock < item.quantity) {
        return {
          message: `Insufficient stock for product ${product?.name || 'Unknown'}`,
        };
      }
    }

    // Create order
    const order = await orderService.createWithItems(
      {
        customer_id: customerId,
        total,
        billing_address: billingAddress,
        shipping_address: shippingAddress,
        status: 'pending',
      },
      items
    );

    // Update product stock
    for (const item of items) {
      const product = await productService.findById(item.productId);
      if (product) {
        await productService.updateStock(item.productId, product.stock - item.quantity);
      }
    }

    revalidatePath('/dashboard/orders');
    return { success: true, orderId: order.id };
  } catch (error) {
    return {
      message: 'Database Error: Failed to create order.',
    };
  }
}

export async function updateOrderStatus(orderId: string, status: string) {
  try {
    await orderService.updateStatus(orderId, status);
    revalidatePath('/dashboard/orders');
    return { success: true };
  } catch (error) {
    return {
      message: 'Database Error: Failed to update order status.',
    };
  }
}
```

## API Routes (Legacy Support)

### 1. Product API Routes

```typescript
// src/app/api/products/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { productService } from '@/lib/services/product.service';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');

    let products;
    
    if (category) {
      products = await productService.findByCategory(category);
    } else if (search) {
      products = await productService.search(search);
    } else {
      products = await productService.findAll();
    }

    return NextResponse.json(products);
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const product = await productService.create(body);
    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 400 }
    );
  }
}
```

### 2. Analytics API Routes

```typescript
// src/app/api/analytics/dashboard/route.ts
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = createClient();

    // Get dashboard metrics
    const [
      { count: totalProducts },
      { count: totalCustomers },
      { count: totalOrders },
      { data: recentOrders },
      { data: lowStockProducts }
    ] = await Promise.all([
      supabase.from('products').select('*', { count: 'exact', head: true }),
      supabase.from('customers').select('*', { count: 'exact', head: true }),
      supabase.from('orders').select('*', { count: 'exact', head: true }),
      supabase
        .from('orders')
        .select('*, customers(name)')
        .order('created_at', { ascending: false })
        .limit(5),
      supabase
        .from('products')
        .select('*')
        .lte('stock', 10)
        .order('stock')
        .limit(5)
    ]);

    const dashboardData = {
      metrics: {
        totalProducts,
        totalCustomers,
        totalOrders,
      },
      recentOrders,
      lowStockProducts,
    };

    return NextResponse.json(dashboardData);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data' },
      { status: 500 }
    );
  }
}
```

## Real-time Features

### 1. Real-time Subscriptions

```typescript
// src/hooks/useRealtimeOrders.ts
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { Order } from '@/lib/types';

export function useRealtimeOrders() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    // Initial data fetch
    const fetchOrders = async () => {
      const { data } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (data) setOrders(data);
    };

    fetchOrders();

    // Subscribe to real-time changes
    const subscription = supabase
      .channel('orders')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'orders' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setOrders(prev => [payload.new as Order, ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            setOrders(prev => prev.map(order => 
              order.id === payload.new.id ? payload.new as Order : order
            ));
          } else if (payload.eventType === 'DELETE') {
            setOrders(prev => prev.filter(order => order.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return orders;
}
```

### 2. Live Notifications

```typescript
// src/hooks/useLiveNotifications.ts
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';

interface Notification {
  id: string;
  type: 'order' | 'stock' | 'payment';
  message: string;
  timestamp: Date;
}

export function useLiveNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    const subscription = supabase
      .channel('notifications')
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders' },
        (payload) => {
          const notification: Notification = {
            id: payload.new.id,
            type: 'order',
            message: `New order received from customer`,
            timestamp: new Date()
          };
          setNotifications(prev => [notification, ...prev.slice(0, 9)]);
        }
      )
      .on('postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'products' },
        (payload) => {
          if (payload.new.stock <= 5) {
            const notification: Notification = {
              id: `stock-${payload.new.id}`,
              type: 'stock',
              message: `Low stock alert: ${payload.new.name}`,
              timestamp: new Date()
            };
            setNotifications(prev => [notification, ...prev.slice(0, 9)]);
          }
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const clearNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return { notifications, clearNotification };
}
```

## Error Handling & Validation

### 1. Error Types

```typescript
// src/lib/errors.ts
export class AppError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code?: string
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class ValidationError extends AppError {
  constructor(message: string, public field?: string) {
    super(message, 400, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(`${resource} not found`, 404, 'NOT_FOUND');
    this.name = 'NotFoundError';
  }
}

export class DatabaseError extends AppError {
  constructor(message: string) {
    super(message, 500, 'DATABASE_ERROR');
    this.name = 'DatabaseError';
  }
}
```

### 2. Global Error Handler

```typescript
// src/lib/errorHandler.ts
import { AppError } from './errors';

export function handleError(error: unknown): { message: string; status: number } {
  if (error instanceof AppError) {
    return {
      message: error.message,
      status: error.statusCode
    };
  }

  if (error instanceof Error) {
    console.error('Unexpected error:', error);
    return {
      message: 'An unexpected error occurred',
      status: 500
    };
  }

  return {
    message: 'An unknown error occurred',
    status: 500
  };
}
```

### 3. Validation Schemas

```typescript
// src/lib/validations.ts
import { z } from 'zod';

export const ProductSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  description: z.string().optional(),
  price: z.number().positive('Price must be positive'),
  stock: z.number().int().min(0, 'Stock cannot be negative'),
  category: z.string().min(1, 'Category is required'),
  warranty: z.string().optional(),
});

export const CustomerSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  address: z.object({
    street: z.string().min(1, 'Street is required'),
    city: z.string().min(1, 'City is required'),
    state: z.string().min(1, 'State is required'),
    zipCode: z.string().min(1, 'Zip code is required'),
    country: z.string().min(1, 'Country is required'),
  }),
});

export const OrderSchema = z.object({
  customerId: z.string().uuid('Invalid customer ID'),
  items: z.array(z.object({
    productId: z.string().uuid('Invalid product ID'),
    quantity: z.number().positive('Quantity must be positive'),
    price: z.number().positive('Price must be positive'),
  })).min(1, 'At least one item is required'),
  billingAddress: z.string().min(1, 'Billing address is required'),
  shippingAddress: z.string().min(1, 'Shipping address is required'),
});
```

This comprehensive API documentation provides a complete guide for backend integration, database management, and real-time features in the Leaf.io retail management system.