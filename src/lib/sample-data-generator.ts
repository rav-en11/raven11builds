import { Order, Customer, Product } from '@/lib/data';
import { TemplateInvoiceData } from '@/lib/services/invoice-data-transformer';

export interface SampleDataConfig {
  includeMultipleOrders?: boolean;
  orderCount?: number;
  includeEdgeCases?: boolean;
  locale?: string;
  currency?: string;
}

export class SampleDataGenerator {
  private static instance: SampleDataGenerator;

  static getInstance(): SampleDataGenerator {
    if (!SampleDataGenerator.instance) {
      SampleDataGenerator.instance = new SampleDataGenerator();
    }
    return SampleDataGenerator.instance;
  }

  /**
   * Generate comprehensive sample invoice data
   */
  generateSampleInvoiceData(config: SampleDataConfig = {}): TemplateInvoiceData {
    const {
      includeMultipleOrders = false,
      orderCount = 3,
      includeEdgeCases = true,
      locale = 'en-BD',
      currency = 'BDT'
    } = config;

    // Generate sample customer
    const customer = this.generateSampleCustomer(locale);

    // Generate sample order
    const order = this.generateSampleOrder(customer.id, currency, includeEdgeCases);

    return {
      order: {
        id: order.id,
        number: order.id,
        date: order.createdAt.toISOString(),
        createdAt: order.createdAt.toISOString(),
        status: order.status,
        total: order.total,
        subtotal: order.total * 0.9, // Assuming 10% tax
        tax: order.total * 0.1,
        discount: 0,
        billingAddress: order.billingAddress,
        shippingAddress: order.shippingAddress,
        items: order.items.map(item => ({
          id: item.productId,
          name: `Product ${item.productId}`,
          productName: `Product ${item.productId}`,
          productDescription: `Sample product description for ${item.productId}`,
          quantity: item.quantity,
          price: item.price,
          total: item.price * item.quantity,
          category: 'Electronics',
          warranty: '1 Year Warranty'
        }))
      },
      customer: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
        totalSpent: customer.totalSpent,
        orderCount: 5 // Sample order count
      },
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
        language: locale
      }
    };
  }

  /**
   * Generate multiple sample invoices for batch processing
   */
  generateMultipleSampleInvoices(count: number = 3, config: SampleDataConfig = {}): TemplateInvoiceData[] {
    const invoices: TemplateInvoiceData[] = [];

    for (let i = 0; i < count; i++) {
      const invoiceData = this.generateSampleInvoiceData({
        ...config,
        includeMultipleOrders: true
      });

      // Modify each invoice to be unique
      invoiceData.order.id = `SAMPLE-${String(i + 1).padStart(3, '0')}`;
      invoiceData.order.number = invoiceData.order.id;

      invoices.push(invoiceData);
    }

    return invoices;
  }

  /**
   * Generate sample customer with realistic data
   */
  private generateSampleCustomer(locale: string): Customer {
    const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Chris', 'Lisa', 'Mark', 'Anna'];
    const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'];
    const cities = ['Dhaka', 'Chittagong', 'Sylhet', 'Khulna', 'Rajshahi', 'Barisal', 'Rangpur', 'Mymensingh'];

    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const city = cities[Math.floor(Math.random() * cities.length)];

    return {
      id: `sample-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: `${firstName} ${lastName}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`,
      phone: '+880 ' + Math.floor(Math.random() * 900000000 + 100000000),
      address: {
        street: `${Math.floor(Math.random() * 999) + 1} Sample Street`,
        city,
        state: 'Dhaka Division',
        zipCode: '1000',
        country: 'Bangladesh'
      },
      createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000), // Random date within last year
      totalSpent: Math.floor(Math.random() * 500000) + 50000 // Between 50k and 550k
    };
  }

  /**
   * Generate sample order with realistic items
   */
  private generateSampleOrder(customerId: string, currency: string, includeEdgeCases: boolean): Order {
    const productCount = Math.floor(Math.random() * 3) + 1; // 1-3 products
    const items = [];

    // Sample products with different price ranges
    const sampleProducts = [
      { id: 'p1', name: 'iPhone 15 Pro', price: 120000, category: 'Electronics' },
      { id: 'p2', name: 'Samsung Galaxy S24', price: 95000, category: 'Electronics' },
      { id: 'p3', name: 'MacBook Air M3', price: 135000, category: 'Computers' },
      { id: 'p4', name: 'AirPods Pro', price: 28000, category: 'Electronics' },
      { id: 'p5', name: 'Dell XPS 13', price: 98000, category: 'Computers' },
      { id: 'p6', name: 'iPad Air', price: 65000, category: 'Electronics' },
      { id: 'p7', name: 'Sony WH-1000XM5', price: 35000, category: 'Electronics' },
      { id: 'p8', name: 'Mechanical Keyboard', price: 8500, category: 'Accessories' }
    ];

    for (let i = 0; i < productCount; i++) {
      const product = sampleProducts[Math.floor(Math.random() * sampleProducts.length)];
      const quantity = Math.floor(Math.random() * 3) + 1; // 1-3 quantity

      items.push({
        productId: product.id,
        quantity,
        price: product.price
      });
    }

    const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Add edge cases if requested
    if (includeEdgeCases && Math.random() > 0.7) {
      // Add discount
      const discount = Math.floor(total * 0.1); // 10% discount
      items.push({
        productId: 'DISCOUNT',
        quantity: 1,
        price: -discount
      });
    }

    return {
      id: `sample-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      customerId,
      items,
      total,
      status: ['pending', 'processing', 'shipped', 'delivered'][Math.floor(Math.random() * 4)] as Order['status'],
      billingAddress: '123 Sample Street, Sample City, SC 12345',
      shippingAddress: '123 Sample Street, Sample City, SC 12345',
      createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000), // Random date within last 30 days
      updatedAt: new Date()
    };
  }

  /**
   * Generate minimal sample data for quick previews
   */
  generateMinimalSampleData(): TemplateInvoiceData {
    return {
      order: {
        id: 'SAMPLE-001',
        number: 'SAMPLE-001',
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        status: 'pending',
        total: 150000,
        subtotal: 135000,
        tax: 15000,
        discount: 0,
        billingAddress: '123 Sample Street, Sample City, SC 12345',
        shippingAddress: '123 Sample Street, Sample City, SC 12345',
        items: [
          {
            id: 'p1',
            name: 'Sample Product',
            productName: 'Sample Product',
            productDescription: 'This is a sample product description',
            quantity: 1,
            price: 150000,
            total: 150000,
            category: 'Electronics',
            warranty: '1 Year Warranty'
          }
        ]
      },
      customer: {
        id: 'c1',
        name: 'Sample Customer',
        email: 'customer@example.com',
        phone: '+880 1234-567890',
        address: {
          street: '123 Sample Street',
          city: 'Sample City',
          state: 'Sample State',
          zipCode: '12345',
          country: 'Bangladesh'
        },
        totalSpent: 150000,
        orderCount: 1
      },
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
        currency: 'BDT',
        language: 'en'
      }
    };
  }

  /**
   * Generate edge case scenarios for testing
   */
  generateEdgeCaseData(): TemplateInvoiceData[] {
    const edgeCases = [
      this.generateEmptyOrderData(),
      this.generateLargeOrderData(),
      this.generateInternationalOrderData(),
      this.generateDiscountOrderData(),
      this.generateNoCustomerOrderData()
    ];

    return edgeCases;
  }

  private generateEmptyOrderData(): TemplateInvoiceData {
    return {
      order: {
        id: 'EMPTY-001',
        number: 'EMPTY-001',
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        status: 'pending',
        total: 0,
        subtotal: 0,
        tax: 0,
        discount: 0,
        billingAddress: '',
        shippingAddress: '',
        items: []
      },
      customer: null,
      company: {
        name: 'Leaf.io',
        address: '123 Business Avenue, Tech City, TC 12345',
        phone: '(555) 123-4567',
        email: 'info@leaf.io'
      },
      metadata: {
        generatedAt: new Date().toISOString(),
        templateVersion: '1.0.0',
        currency: 'BDT',
        language: 'en'
      }
    };
  }

  private generateLargeOrderData(): TemplateInvoiceData {
    const items = [];
    for (let i = 1; i <= 10; i++) {
      items.push({
        id: `p${i}`,
        name: `Product ${i}`,
        productName: `Product ${i}`,
        productDescription: `Description for product ${i}`,
        quantity: Math.floor(Math.random() * 5) + 1,
        price: Math.floor(Math.random() * 50000) + 10000,
        total: 0, // Will be calculated
        category: 'Electronics',
        warranty: '1 Year Warranty'
      });
    }

    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    return {
      order: {
        id: 'LARGE-001',
        number: 'LARGE-001',
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        status: 'processing',
        total: subtotal * 1.1, // 10% tax
        subtotal,
        tax: subtotal * 0.1,
        discount: 0,
        billingAddress: '123 Large Order Street, Big City, BC 12345',
        shippingAddress: '123 Large Order Street, Big City, BC 12345',
        items: items.map(item => ({ ...item, total: item.price * item.quantity }))
      },
      customer: {
        id: 'c-large',
        name: 'Large Order Customer',
        email: 'large@example.com',
        phone: '+880 9876-543210',
        address: {
          street: '123 Large Order Street',
          city: 'Big City',
          state: 'Large State',
          zipCode: '12345',
          country: 'Bangladesh'
        },
        totalSpent: 2000000,
        orderCount: 15
      },
      company: {
        name: 'Leaf.io',
        address: '123 Business Avenue, Tech City, TC 12345',
        phone: '(555) 123-4567',
        email: 'info@leaf.io'
      },
      metadata: {
        generatedAt: new Date().toISOString(),
        templateVersion: '1.0.0',
        currency: 'BDT',
        language: 'en'
      }
    };
  }

  private generateInternationalOrderData(): TemplateInvoiceData {
    return {
      order: {
        id: 'INTL-001',
        number: 'INTL-001',
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        status: 'shipped',
        total: 500,
        subtotal: 450,
        tax: 50,
        discount: 25,
        billingAddress: '123 International Street, New York, NY 10001, USA',
        shippingAddress: '456 Shipping Avenue, London, UK',
        items: [
          {
            id: 'p-intl',
            name: 'International Product',
            productName: 'International Product',
            productDescription: 'Product for international shipping',
            quantity: 1,
            price: 500,
            total: 500,
            category: 'International',
            warranty: 'International Warranty'
          }
        ]
      },
      customer: {
        id: 'c-intl',
        name: 'International Customer',
        email: 'intl@example.com',
        phone: '+1 555-123-4567',
        address: {
          street: '123 International Street',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'USA'
        },
        totalSpent: 500,
        orderCount: 1
      },
      company: {
        name: 'Leaf.io',
        address: '123 Business Avenue, Tech City, TC 12345',
        phone: '(555) 123-4567',
        email: 'info@leaf.io'
      },
      metadata: {
        generatedAt: new Date().toISOString(),
        templateVersion: '1.0.0',
        currency: 'USD',
        language: 'en'
      }
    };
  }

  private generateDiscountOrderData(): TemplateInvoiceData {
    const originalTotal = 1000;
    const discount = 200;

    return {
      order: {
        id: 'DISC-001',
        number: 'DISC-001',
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        status: 'pending',
        total: originalTotal - discount,
        subtotal: originalTotal,
        tax: 0,
        discount,
        billingAddress: '123 Discount Street, Sale City, SC 12345',
        shippingAddress: '123 Discount Street, Sale City, SC 12345',
        items: [
          {
            id: 'p-discount',
            name: 'Discounted Product',
            productName: 'Discounted Product',
            productDescription: 'Product with discount applied',
            quantity: 1,
            price: originalTotal,
            total: originalTotal,
            category: 'Sale',
            warranty: 'Standard Warranty'
          }
        ]
      },
      customer: {
        id: 'c-discount',
        name: 'Discount Customer',
        email: 'discount@example.com',
        phone: '+880 5555-5555',
        address: {
          street: '123 Discount Street',
          city: 'Sale City',
          state: 'Discount State',
          zipCode: '12345',
          country: 'Bangladesh'
        },
        totalSpent: 800,
        orderCount: 3
      },
      company: {
        name: 'Leaf.io',
        address: '123 Business Avenue, Tech City, TC 12345',
        phone: '(555) 123-4567',
        email: 'info@leaf.io'
      },
      metadata: {
        generatedAt: new Date().toISOString(),
        templateVersion: '1.0.0',
        currency: 'BDT',
        language: 'en'
      }
    };
  }

  private generateNoCustomerOrderData(): TemplateInvoiceData {
    return {
      order: {
        id: 'NOCUST-001',
        number: 'NOCUST-001',
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        status: 'pending',
        total: 75000,
        subtotal: 67500,
        tax: 7500,
        discount: 0,
        billingAddress: 'Walk-in Customer',
        shippingAddress: 'Walk-in Customer',
        items: [
          {
            id: 'p-walkin',
            name: 'Walk-in Purchase',
            productName: 'Walk-in Purchase',
            productDescription: 'Product purchased by walk-in customer',
            quantity: 1,
            price: 75000,
            total: 75000,
            category: 'General',
            warranty: 'Standard Warranty'
          }
        ]
      },
      customer: null, // No customer for walk-in purchases
      company: {
        name: 'Leaf.io',
        address: '123 Business Avenue, Tech City, TC 12345',
        phone: '(555) 123-4567',
        email: 'info@leaf.io'
      },
      metadata: {
        generatedAt: new Date().toISOString(),
        templateVersion: '1.0.0',
        currency: 'BDT',
        language: 'en'
      }
    };
  }
}
