import { InvoiceData, InvoiceTemplate } from './types';

export const minimalTemplate: InvoiceTemplate = {
  id: 'minimal',
  name: 'Minimal',
  description: 'Clean and simple invoice design',
  render: (data: InvoiceData) => {
    const { order, customer, subtotal, tax, discount } = data;

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Invoice #${order.id}</title>
          <style>
            @media print {
              body { margin: 0; font-family: Arial, sans-serif; font-size: 12px; }
              .invoice-container { max-width: 800px; margin: 0 auto; padding: 20px; }
              .header { text-align: center; margin-bottom: 30px; }
              .company-info { margin-bottom: 20px; }
              .customer-info { margin-bottom: 20px; }
              .invoice-title { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
              .invoice-details { margin-bottom: 20px; }
              .items-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
              .items-table th, .items-table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              .items-table th { background-color: #f5f5f5; font-weight: bold; }
              .summary { margin-top: 20px; }
              .summary-row { display: flex; justify-content: space-between; margin-bottom: 5px; }
              .total { font-weight: bold; font-size: 14px; }
              .footer { margin-top: 40px; text-align: center; font-size: 10px; color: #666; }
            }
          </style>
        </head>
        <body>
          <div class="invoice-container">
            <div class="header">
              <div class="company-info">
                <h1 class="invoice-title">INVOICE</h1>
                <p><strong>Leaf.io</strong></p>
                <p>123 Business Ave, City, State 12345</p>
                <p>Phone: (555) 123-4567 | Email: info@leaf.io</p>
              </div>
            </div>

            <div class="invoice-details">
              <p><strong>Invoice #:</strong> ${order.id}</p>
              <p><strong>Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
              <p><strong>Status:</strong> ${order.status}</p>
            </div>

            ${customer ? `
              <div class="customer-info">
                <h3>Bill To:</h3>
                <p><strong>${customer.name}</strong></p>
                <p>${customer.email}</p>
                <p>${customer.phone}</p>
                <p>${customer.address.street}, ${customer.address.city}, ${customer.address.state} ${customer.address.zipCode}</p>
              </div>
            ` : ''}

            <table class="items-table">
              <thead>
                <tr>
                  <th>Qty</th>
                  <th>Description</th>
                  <th>Unit Price</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                ${order.items.map(item => `
                  <tr>
                    <td>${item.quantity}</td>
                    <td>${item.productName}</td>
                    <td>$${item.price.toFixed(2)}</td>
                    <td>$${(item.price * item.quantity).toFixed(2)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>

            <div class="summary">
              <div class="summary-row">
                <span>Subtotal:</span>
                <span>$${subtotal.toFixed(2)}</span>
              </div>
              <div class="summary-row">
                <span>Tax:</span>
                <span>$${tax.toFixed(2)}</span>
              </div>
              <div class="summary-row">
                <span>Discount:</span>
                <span>$${discount.toFixed(2)}</span>
              </div>
              <div class="summary-row total">
                <span>TOTAL:</span>
                <span>$${order.total.toFixed(2)}</span>
              </div>
            </div>

            <div class="footer">
              <p>Thank you for your business!</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }
};