import { Order, Customer, mockData } from '@/lib/data';
import { TemplateEngine } from '@/lib/template-engine';

export interface TemplateInvoiceData {
  order: {
    id: string;
    number: string;
    date: string;
    createdAt: string;
    status: string;
    total: number;
    subtotal: number;
    tax: number;
    discount: number;
    billingAddress: string;
    shippingAddress: string;
    items: Array<{
      id: string;
      name: string;
      productName: string;
      productDescription: string;
      quantity: number;
      price: number;
      total: number;
      category?: string;
      warranty?: string;
    }>;
  };
  customer: {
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
    totalSpent: number;
    orderCount: number;
  } | null;
  company: {
    name: string;
    address: string;
    phone: string;
    email: string;
    website?: string;
  };
  metadata: {
    generatedAt: string;
    templateVersion: string;
    currency: string;
    language: string;
  };
}

export class InvoiceDataTransformer {
  private static instance: InvoiceDataTransformer;
  private templateEngine: TemplateEngine;

  private constructor() {
    this.templateEngine = TemplateEngine.getInstance();
  }

  static getInstance(): InvoiceDataTransformer {
    if (!InvoiceDataTransformer.instance) {
      InvoiceDataTransformer.instance = new InvoiceDataTransformer();
    }
    return InvoiceDataTransformer.instance;
  }

  /**
   * Transform internal Order and Customer data to template-friendly format
   */
  transformOrderData(
    order: Order,
    customer: Customer | null,
    currency: string = 'BDT'
  ): TemplateInvoiceData {
    // Transform order items with product details
    const transformedItems = order.items.map(item => {
      const product = mockData.products.find(p => p.id === item.productId);

      return {
        id: item.productId,
        name: product?.name || `Product ${item.productId}`,
        productName: product?.name || `Product ${item.productId}`,
        productDescription: product?.description || `Description for product ${item.productId}`,
        quantity: item.quantity,
        price: product?.price || item.price,
        total: (product?.price || item.price) * item.quantity,
        category: product?.category,
        warranty: product?.warranty
      };
    });

    // Calculate totals
    const subtotal = transformedItems.reduce((sum, item) => sum + item.total, 0);
    const tax = 0; // Can be calculated based on business rules
    const discount = 0; // Can be applied based on customer or order rules

    // Get customer order history
    const customerOrders = customer ? mockData.orders.filter(o => o.customerId === customer.id) : [];
    const customerOrderCount = customerOrders.length;
    const customerTotalSpent = customerOrders.reduce((sum, o) => sum + o.total, 0);

    return {
      order: {
        id: order.id,
        number: order.id,
        date: order.createdAt.toISOString(),
        createdAt: order.createdAt.toISOString(),
        status: order.status,
        total: order.total,
        subtotal,
        tax,
        discount,
        billingAddress: order.billingAddress,
        shippingAddress: order.shippingAddress,
        items: transformedItems
      },
      customer: customer ? {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
        totalSpent: customerTotalSpent,
        orderCount: customerOrderCount
      } : null,
      company: {
        name: 'Leaf.io',
        address: '123 Business Avenue, Tech City, TC 12345',
        phone: '(555) 123-4567',
        email: 'info@leaf.io',
        website: 'https://leaf.io'
      },
      metadata: {
        generatedAt: new Date().toISOString(),
        templateVersion: '1.0.0',
        currency,
        language: 'en'
      }
    };
  }

  /**
   * Transform multiple orders for batch processing
   */
  transformMultipleOrders(
    orders: Order[],
    customers: Customer[],
    currency: string = 'BDT'
  ): TemplateInvoiceData[] {
    return orders.map(order => {
      const customer = customers.find(c => c.id === order.customerId) || null;
      return this.transformOrderData(order, customer, currency);
    });
  }

  /**
   * Create summary data for reports
   */
  createSummaryData(
    orders: Order[],
    customers: Customer[],
    dateRange?: { start: Date; end: Date }
  ): any {
    const filteredOrders = dateRange
      ? orders.filter(order => {
          const orderDate = new Date(order.createdAt);
          return orderDate >= dateRange.start && orderDate <= dateRange.end;
        })
      : orders;

    const totalRevenue = filteredOrders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = filteredOrders.length;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    return {
      summary: {
        totalRevenue,
        totalOrders,
        averageOrderValue,
        dateRange: dateRange ? {
          start: dateRange.start.toISOString(),
          end: dateRange.end.toISOString()
        } : null
      },
      orders: filteredOrders.map(order => this.transformOrderData(order, customers.find(c => c.id === order.customerId) || null)),
      customers: customers.map(customer => ({
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        totalSpent: customer.totalSpent,
        orderCount: orders.filter(o => o.customerId === customer.id).length
      }))
    };
  }

  /**
   * Validate transformed data against template requirements
   */
  validateTemplateData(data: TemplateInvoiceData): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validate order data
    if (!data.order.id) errors.push('Order ID is required');
    if (!data.order.items || data.order.items.length === 0) {
      errors.push('Order must have at least one item');
    }

    // Validate items
    data.order.items.forEach((item, index) => {
      if (!item.productName) errors.push(`Item ${index + 1}: Product name is required`);
      if (item.quantity <= 0) errors.push(`Item ${index + 1}: Quantity must be greater than 0`);
      if (item.price < 0) errors.push(`Item ${index + 1}: Price cannot be negative`);
    });

    // Validate customer data if present
    if (data.customer) {
      if (!data.customer.name) errors.push('Customer name is required');
      if (!data.customer.email && !data.customer.phone) {
        errors.push('Customer must have either email or phone');
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Prepare data for specific template types
   */
  prepareForTemplate(templateType: 'minimal' | 'detailed' | 'modern', data: TemplateInvoiceData): any {
    const baseData = { ...data };

    switch (templateType) {
      case 'minimal':
        // Minimal templates only need essential data
        return {
          order: {
            id: baseData.order.id,
            number: baseData.order.number,
            date: baseData.order.date,
            total: baseData.order.total,
            items: baseData.order.items.map(item => ({
              name: item.productName,
              quantity: item.quantity,
              price: item.price,
              total: item.total
            }))
          },
          customer: baseData.customer ? {
            name: baseData.customer.name,
            email: baseData.customer.email
          } : null,
          company: baseData.company
        };

      case 'detailed':
        // Detailed templates need comprehensive data
        return baseData;

      case 'modern':
        // Modern templates need styled data
        return {
          ...baseData,
          styling: {
            primaryColor: '#667eea',
            secondaryColor: '#764ba2',
            fontFamily: 'Inter, sans-serif'
          }
        };

      default:
        return baseData;
    }
  }

  /**
   * Generate template test data for development
   */
  generateTestData(overrides: Partial<TemplateInvoiceData> = {}): TemplateInvoiceData {
    const testOrder: Order = {
      id: 'TEST-001',
      customerId: 'c1',
      items: [
        {
          productId: 'p1',
          quantity: 2,
          price: 120000
        },
        {
          productId: 'p4',
          quantity: 1,
          price: 28000
        }
      ],
      total: 268000,
      status: 'pending',
      billingAddress: '123 Test Street, Test City, TC 12345',
      shippingAddress: '123 Test Street, Test City, TC 12345',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const testCustomer: Customer = {
      id: 'c1',
      name: 'Test Customer',
      email: 'test@example.com',
      phone: '+880 1234-567890',
      address: {
        street: '123 Test Street',
        city: 'Test City',
        state: 'Test State',
        zipCode: '12345',
        country: 'Bangladesh'
      },
      createdAt: new Date(),
      totalSpent: 268000
    };

    const transformedData = this.transformOrderData(testOrder, testCustomer);

    return {
      ...transformedData,
      ...overrides
    };
  }
}
