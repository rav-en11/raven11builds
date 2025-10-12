import { InvoiceData, InvoiceTemplate } from './types';

export const modernTemplate: InvoiceTemplate = {
  id: 'modern',
  name: 'Modern',
  description: 'Contemporary design with clean aesthetics',
  render: (data: InvoiceData) => {
    const { order, customer, subtotal, tax, discount, currency } = data;

    // Currency symbols mapping
    const currencySymbols: Record<string, string> = {
      'BDT': '৳',
      'USD': '$',
      'EUR': '€',
      'GBP': '£',
      'INR': '₹'
    };

    const currencySymbol = currencySymbols[currency] || currency;

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Invoice #${order.id}</title>
          <style>
            @media print {
              body {
                margin: 0;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                font-size: 11px;
                line-height: 1.5;
                color: #1a1a1a;
              }
              .invoice-container {
                max-width: 800px;
                margin: 0 auto;
                padding: 40px 30px;
                background: white;
                min-height: 100vh;
              }
              .header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 50px;
                padding-bottom: 30px;
                border-bottom: 3px solid #f0f0f0;
              }
              .brand {
                display: flex;
                align-items: center;
              }
              .brand-logo {
                width: 40px;
                height: 40px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                border-radius: 8px;
                margin-right: 15px;
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-weight: bold;
                font-size: 18px;
              }
              .brand-text h1 {
                margin: 0;
                font-size: 24px;
                font-weight: 700;
                color: #1a1a1a;
              }
              .brand-text p {
                margin: 2px 0 0 0;
                font-size: 10px;
                color: #666;
              }
              .invoice-meta {
                text-align: right;
              }
              .invoice-number {
                font-size: 20px;
                font-weight: 700;
                color: #667eea;
                margin-bottom: 5px;
              }
              .invoice-date {
                font-size: 10px;
                color: #666;
              }
              .status-badge {
                display: inline-block;
                padding: 4px 12px;
                background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
                color: white;
                border-radius: 20px;
                font-size: 9px;
                text-transform: uppercase;
                font-weight: 600;
                margin-top: 5px;
              }
              .content-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 40px;
                margin-bottom: 40px;
              }
              .info-card {
                background: #f8f9fa;
                padding: 25px;
                border-radius: 12px;
                border-left: 4px solid #667eea;
              }
              .info-title {
                font-size: 12px;
                font-weight: 700;
                color: #667eea;
                text-transform: uppercase;
                margin-bottom: 15px;
                letter-spacing: 0.5px;
              }
              .info-item {
                margin-bottom: 8px;
                font-size: 11px;
              }
              .info-label {
                font-weight: 600;
                color: #495057;
                display: inline-block;
                width: 80px;
              }
              .items-card {
                margin-bottom: 40px;
              }
              .items-header {
                font-size: 14px;
                font-weight: 700;
                margin-bottom: 20px;
                color: #1a1a1a;
                display: flex;
                align-items: center;
              }
              .items-header::before {
                content: '';
                width: 4px;
                height: 20px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                margin-right: 10px;
                border-radius: 2px;
              }
              .items-table {
                width: 100%;
                border-collapse: collapse;
                background: white;
                border-radius: 8px;
                overflow: hidden;
                box-shadow: 0 2px 10px rgba(0,0,0,0.05);
              }
              .items-table th {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 15px 12px;
                text-align: left;
                font-size: 10px;
                font-weight: 600;
                text-transform: uppercase;
                letter-spacing: 0.5px;
              }
              .items-table td {
                padding: 12px;
                border-bottom: 1px solid #f0f0f0;
                font-size: 10px;
              }
              .items-table tr:last-child td {
                border-bottom: none;
              }
              .product-name {
                font-weight: 600;
                color: #1a1a1a;
              }
              .product-description {
                color: #6c757d;
                font-size: 9px;
                margin-top: 2px;
              }
              .summary-card {
                background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
                padding: 25px;
                border-radius: 12px;
                margin-top: 30px;
              }
              .summary-row {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 8px 0;
                font-size: 11px;
              }
              .summary-row:not(.total) {
                color: #495057;
              }
              .summary-row.total {
                font-weight: 700;
                font-size: 16px;
                color: #1a1a1a;
                border-top: 2px solid #667eea;
                padding-top: 15px;
                margin-top: 10px;
              }
              .amount {
                font-weight: 600;
              }
              .footer {
                margin-top: 50px;
                text-align: center;
                padding-top: 30px;
                border-top: 1px solid #f0f0f0;
              }
              .thank-you {
                font-size: 12px;
                color: #495057;
                font-style: italic;
              }
              .generated-at {
                font-size: 9px;
                color: #adb5bd;
                margin-top: 10px;
              }
            }
          </style>
        </head>
        <body>
          <div class="invoice-container">
            <div class="header">
              <div class="brand">
                <div class="brand-logo">L</div>
                <div class="brand-text">
                  <h1>Leaf.io</h1>
                  <p>Modern Business Solutions</p>
                </div>
              </div>
              <div class="invoice-meta">
                <div class="invoice-number">#${order.id}</div>
                <div class="invoice-date">${new Date(order.createdAt).toLocaleDateString()}</div>
                <div class="status-badge">${order.status}</div>
              </div>
            </div>

            <div class="content-grid">
              ${customer ? `
                <div class="info-card">
                  <div class="info-title">Billed To</div>
                  <div class="info-item">
                    <span class="info-label">Name:</span>
                    <strong>${customer.name}</strong>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Email:</span>
                    ${customer.email}
                  </div>
                  <div class="info-item">
                    <span class="info-label">Phone:</span>
                    ${customer.phone}
                  </div>
                  <div class="info-item">
                    <span class="info-label">Address:</span>
                    ${customer.address.street}, ${customer.address.city}, ${customer.address.state} ${customer.address.zipCode}
                  </div>
                </div>
              ` : ''}

              <div class="info-card">
                <div class="info-title">Shipping Address</div>
                <div>${order.shippingAddress}</div>
              </div>
            </div>

            <div class="items-card">
              <div class="items-header">Order Details</div>
              <table class="items-table">
                <thead>
                  <tr>
                    <th style="width: 10%;">Qty</th>
                    <th style="width: 50%;">Item</th>
                    <th style="width: 20%;">Price</th>
                    <th style="width: 20%;">Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${order.items.map(item => `
                    <tr>
                      <td><strong>${item.quantity}</strong></td>
                      <td>
                        <div class="product-name">${item.productName}</div>
                        <div class="product-description">${item.productDescription}</div>
                      </td>
                      <td class="amount">${currencySymbol}${item.price.toFixed(2)}</td>
                      <td class="amount"><strong>${currencySymbol}${(item.price * item.quantity).toFixed(2)}</strong></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <div class="summary-card">
              <div class="summary-row">
                <span>Subtotal</span>
                <span class="amount">${currencySymbol}${subtotal.toFixed(2)}</span>
              </div>
              <div class="summary-row">
                <span>Tax</span>
                <span class="amount">${currencySymbol}${tax.toFixed(2)}</span>
              </div>
              <div class="summary-row">
                <span>Discount</span>
                <span class="amount">${currencySymbol}${discount.toFixed(2)}</span>
              </div>
              <div class="summary-row total">
                <span>Total</span>
                <span>${currencySymbol}${order.total.toFixed(2)}</span>
              </div>
            </div>

            <div class="footer">
              <div class="thank-you">Thank you for choosing Leaf.io!</div>
              <div class="generated-at">Generated on ${new Date().toLocaleString()}</div>
            </div>
          </div>
        </body>
      </html>
    `;
  }
};