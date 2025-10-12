// Data adapter to convert between database types and legacy interface
import type { Database } from '../supabase/database.types'

type DbCustomer = Database['public']['Tables']['customers']['Row']
type DbProduct = Database['public']['Tables']['products']['Row']
type DbOrder = Database['public']['Tables']['orders']['Row']
type DbDue = Database['public']['Tables']['dues']['Row']

// Legacy interfaces for backward compatibility
export interface LegacyCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  createdAt: Date;
  totalSpent: number;
}

export interface LegacyProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  warranty: string;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface LegacyOrderItem {
  productId: string;
  quantity: number;
  price: number;
}

export interface LegacyOrder {
  id: string;
  customerId: string;
  items: LegacyOrderItem[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  billingAddress: string;
  shippingAddress: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface LegacyDue {
  id: string;
  customerId: string;
  orderId: string;
  amount: number;
  dueDate: Date;
  status: 'pending' | 'overdue' | 'paid';
  description: string;
}

// Conversion functions
export function adaptCustomer(dbCustomer: DbCustomer): LegacyCustomer {
  const address = (dbCustomer.address as Record<string, string>) || {};
  return {
    id: dbCustomer.id,
    name: dbCustomer.name,
    email: dbCustomer.email || '',
    phone: dbCustomer.phone || '',
    address: {
      street: (address.street as string) || '',
      city: (address.city as string) || '',
      state: (address.state as string) || '',
      zipCode: (address.zipCode as string) || '',
      country: (address.country as string) || 'Bangladesh',
    },
    createdAt: new Date(dbCustomer.created_at),
    totalSpent: Number(dbCustomer.total_spent),
  };
}

export function adaptProduct(dbProduct: DbProduct, categoryName?: string): LegacyProduct {
  return {
    id: dbProduct.id,
    name: dbProduct.name,
    description: dbProduct.description || '',
    price: Number(dbProduct.price),
    stock: dbProduct.stock_quantity,
    category: categoryName || 'Unknown',
    warranty: dbProduct.warranty_period || 'No warranty',
    image: dbProduct.image_urls?.[0],
    createdAt: new Date(dbProduct.created_at),
    updatedAt: new Date(dbProduct.updated_at),
  };
}

export function adaptOrder(
  dbOrder: DbOrder, 
  orderItems: Record<string, unknown>[] = []
): LegacyOrder {
  const billingAddr = (dbOrder.billing_address as Record<string, string>) || {};
  const shippingAddr = (dbOrder.shipping_address as Record<string, string>) || {};
  
  return {
    id: dbOrder.id,
    customerId: dbOrder.customer_id || '',
    items: orderItems.map(item => ({
      productId: String(item.product_id || ''),
      quantity: Number(item.quantity || 0),
      price: Number(item.unit_price || 0),
    })),
    total: Number(dbOrder.total_amount),
    status: dbOrder.status,
    billingAddress: formatAddress(billingAddr),
    shippingAddress: formatAddress(shippingAddr),
    createdAt: new Date(dbOrder.created_at),
    updatedAt: new Date(dbOrder.updated_at),
  };
}

export function adaptDue(dbDue: DbDue): LegacyDue {
  return {
    id: dbDue.id,
    customerId: dbDue.customer_id,
    orderId: dbDue.order_id,
    amount: Number(dbDue.amount),
    dueDate: new Date(dbDue.due_date),
    status: dbDue.status,
    description: dbDue.description || '',
  };
}

function formatAddress(addr: Record<string, unknown>): string {
  if (!addr || typeof addr !== 'object') return '';
  return `${String(addr.street || '')}, ${String(addr.city || '')} ${String(addr.zipCode || '')}`.trim();
}

// Reverse conversion functions (for creating/updating)
export function customerToDb(customer: Partial<LegacyCustomer>) {
  return {
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    address: customer.address ? {
      street: customer.address.street,
      city: customer.address.city,
      state: customer.address.state,
      zipCode: customer.address.zipCode,
      country: customer.address.country,
    } : {},
  };
}

export function productToDb(product: Partial<LegacyProduct>) {
  return {
    name: product.name,
    description: product.description,
    price: product.price,
    stock_quantity: product.stock,
    warranty_period: product.warranty,
    image_urls: product.image ? [product.image] : [],
  };
}