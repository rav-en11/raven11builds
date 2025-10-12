export interface InvoiceData {
  order: {
    id: string;
    createdAt: string;
    status: string;
    total: number;
    billingAddress: string;
    shippingAddress: string;
    items: Array<{
      productName: string;
      productDescription: string;
      quantity: number;
      price: number;
    }>;
  };
  customer: {
    name: string;
    email: string;
    phone: string;
    address: {
      street: string;
      city: string;
      state: string;
      zipCode: string;
    };
  } | null;
  subtotal: number;
  tax: number;
  discount: number;
  currency: string;
}

export interface InvoiceTemplate {
  id: string;
  name: string;
  description: string;
  render: (data: InvoiceData) => string;
}

export interface PrintSettings {
  selectedTemplate: string;
  companyName: string;
  companyAddress: string;
  companyPhone: string;
  companyEmail: string;
  logoUrl?: string;
}