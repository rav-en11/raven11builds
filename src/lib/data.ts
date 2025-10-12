// Mock data for the Leaf.io Retail Shop Manager
// Note: These interfaces match the legacy format for backward compatibility
// The actual database schema uses different field names (e.g., stock_quantity, category_id)
// Use the data adapter for proper conversion between formats

export interface Product {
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

export interface Customer {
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

export interface OrderItem {
  productId: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  customerId: string;
  items: OrderItem[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  billingAddress: string;
  shippingAddress: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Due {
  id: string;
  customerId: string;
  orderId: string;
  amount: number;
  dueDate: Date;
  status: 'pending' | 'overdue' | 'paid';
  description: string;
}

// Generate mock products
const products: Product[] = [
  {
    id: 'p1',
    name: 'iPhone 15 Pro',
    description: 'Latest iPhone with advanced camera system',
    price: 120000,
    stock: 25,
    category: 'Electronics',
    warranty: '1 Year Apple Warranty',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: 'p2',
    name: 'Samsung Galaxy S24',
    description: 'Premium Android smartphone with AI features',
    price: 95000,
    stock: 18,
    category: 'Electronics',
    warranty: '1 Year Samsung Warranty',
    createdAt: new Date('2024-01-16'),
    updatedAt: new Date('2024-01-16'),
  },
  {
    id: 'p3',
    name: 'MacBook Air M3',
    description: '13-inch laptop with M3 chip',
    price: 135000,
    stock: 8,
    category: 'Computers',
    warranty: '1 Year Apple Warranty',
    createdAt: new Date('2024-01-17'),
    updatedAt: new Date('2024-01-17'),
  },
  {
    id: 'p4',
    name: 'AirPods Pro',
    description: 'Wireless earbuds with noise cancellation',
    price: 28000,
    stock: 45,
    category: 'Electronics',
    warranty: '1 Year Apple Warranty',
    createdAt: new Date('2024-01-18'),
    updatedAt: new Date('2024-01-18'),
  },
  {
    id: 'p5',
    name: 'Dell XPS 13',
    description: 'Ultra-portable laptop with Intel processor',
    price: 98000,
    stock: 12,
    category: 'Computers',
    warranty: '2 Year Dell Warranty',
    createdAt: new Date('2024-01-19'),
    updatedAt: new Date('2024-01-19'),
  },
  {
    id: 'p6',
    name: 'iPad Air',
    description: '10.9-inch tablet with A14 Bionic chip',
    price: 65000,
    stock: 22,
    category: 'Electronics',
    warranty: '1 Year Apple Warranty',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date('2024-01-20'),
  },
  {
    id: 'p7',
    name: 'Sony WH-1000XM5',
    description: 'Premium noise-canceling headphones',
    price: 35000,
    stock: 15,
    category: 'Electronics',
    warranty: '1 Year Sony Warranty',
    createdAt: new Date('2024-01-21'),
    updatedAt: new Date('2024-01-21'),
  },
  {
    id: 'p8',
    name: 'Mechanical Keyboard',
    description: 'RGB backlit mechanical gaming keyboard',
    price: 8500,
    stock: 5,
    category: 'Accessories',
    warranty: '6 Months Warranty',
    createdAt: new Date('2024-01-22'),
    updatedAt: new Date('2024-01-22'),
  },
];

// Generate mock customers
const customers: Customer[] = [
  {
    id: 'c1',
    name: 'John Smith',
    email: 'john@example.com',
    phone: '+880 1234-567890',
    address: {
      street: '123 Main St',
      city: 'Dhaka',
      state: 'Dhaka Division',
      zipCode: '1000',
      country: 'Bangladesh',
    },
    createdAt: new Date('2024-01-10'),
    totalSpent: 155000,
  },
  {
    id: 'c2',
    name: 'Sarah Johnson',
    email: 'sarah@example.com',
    phone: '+880 1234-567891',
    address: {
      street: '456 Oak Ave',
      city: 'Chittagong',
      state: 'Chittagong Division',
      zipCode: '4000',
      country: 'Bangladesh',
    },
    createdAt: new Date('2024-01-12'),
    totalSpent: 98000,
  },
  {
    id: 'c3',
    name: 'Michael Davis',
    email: 'michael@example.com',
    phone: '+880 1234-567892',
    address: {
      street: '789 Pine St',
      city: 'Sylhet',
      state: 'Sylhet Division',
      zipCode: '3100',
      country: 'Bangladesh',
    },
    createdAt: new Date('2024-01-14'),
    totalSpent: 235000,
  },
  {
    id: 'c4',
    name: 'Emily Brown',
    email: 'emily@example.com',
    phone: '+880 1234-567893',
    address: {
      street: '321 Elm St',
      city: 'Khulna',
      state: 'Khulna Division',
      zipCode: '9000',
      country: 'Bangladesh',
    },
    createdAt: new Date('2024-01-16'),
    totalSpent: 67000,
  },
  {
    id: 'c5',
    name: 'David Wilson',
    email: 'david@example.com',
    phone: '+880 1234-567894',
    address: {
      street: '654 Maple Ave',
      city: 'Rajshahi',
      state: 'Rajshahi Division',
      zipCode: '6000',
      country: 'Bangladesh',
    },
    createdAt: new Date('2024-01-18'),
    totalSpent: 142000,
  },
];

// Generate mock orders
const orders: Order[] = [
  {
    id: 'o1',
    customerId: 'c1',
    items: [
      { productId: 'p1', quantity: 1, price: 120000 },
      { productId: 'p4', quantity: 1, price: 28000 },
    ],
    total: 148000,
    status: 'delivered',
    billingAddress: '123 Main St, Dhaka 1000',
    shippingAddress: '123 Main St, Dhaka 1000',
    createdAt: new Date('2024-01-25'),
    updatedAt: new Date('2024-01-28'),
  },
  {
    id: 'o2',
    customerId: 'c2',
    items: [
      { productId: 'p2', quantity: 1, price: 95000 },
    ],
    total: 95000,
    status: 'delivered',
    billingAddress: '456 Oak Ave, Chittagong 4000',
    shippingAddress: '456 Oak Ave, Chittagong 4000',
    createdAt: new Date('2024-01-26'),
    updatedAt: new Date('2024-01-29'),
  },
  {
    id: 'o3',
    customerId: 'c3',
    items: [
      { productId: 'p3', quantity: 1, price: 135000 },
      { productId: 'p6', quantity: 1, price: 65000 },
      { productId: 'p7', quantity: 1, price: 35000 },
    ],
    total: 235000,
    status: 'shipped',
    billingAddress: '789 Pine St, Sylhet 3100',
    shippingAddress: '789 Pine St, Sylhet 3100',
    createdAt: new Date('2024-01-27'),
    updatedAt: new Date('2024-01-30'),
  },
  {
    id: 'o4',
    customerId: 'c4',
    items: [
      { productId: 'p6', quantity: 1, price: 65000 },
    ],
    total: 65000,
    status: 'processing',
    billingAddress: '321 Elm St, Khulna 9000',
    shippingAddress: '321 Elm St, Khulna 9000',
    createdAt: new Date('2024-01-28'),
    updatedAt: new Date('2024-01-30'),
  },
  {
    id: 'o5',
    customerId: 'c5',
    items: [
      { productId: 'p5', quantity: 1, price: 98000 },
      { productId: 'p8', quantity: 2, price: 8500 },
    ],
    total: 115000,
    status: 'pending',
    billingAddress: '654 Maple Ave, Rajshahi 6000',
    shippingAddress: '654 Maple Ave, Rajshahi 6000',
    createdAt: new Date('2024-01-29'),
    updatedAt: new Date('2024-01-29'),
  },
];

// Generate mock dues
const dues: Due[] = [
  {
    id: 'd1',
    customerId: 'c1',
    orderId: 'o1',
    amount: 7000,
    dueDate: new Date('2024-02-15'),
    status: 'pending',
    description: 'Remaining balance for iPhone 15 Pro order',
  },
  {
    id: 'd2',
    customerId: 'c4',
    orderId: 'o4',
    amount: 2000,
    dueDate: new Date('2024-02-10'),
    status: 'overdue',
    description: 'Processing fee for iPad Air',
  },
  {
    id: 'd3',
    customerId: 'c5',
    orderId: 'o5',
    amount: 27000,
    dueDate: new Date('2024-02-20'),
    status: 'pending',
    description: 'Partial payment pending for Dell XPS 13',
  },
];

export const mockData = {
  products,
  customers,
  orders,
  dues,
};