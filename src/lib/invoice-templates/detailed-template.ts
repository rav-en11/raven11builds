import { InvoiceData, InvoiceTemplate } from './types';

export const detailedTemplate: InvoiceTemplate = {
  id: 'detailed',
  name: 'Detailed',
  description: 'Comprehensive invoice with detailed styling and layout',
  render: (data: InvoiceData) => {
    const { order, customer, subtotal, tax, discount } = data;

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Invoice #${order.id}</title>
          <style>
            @media print {
              body {
                margin: 0;
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                font-size: 11px;
                line-height: 1.4;
              }
              .invoice-container {
                max-width: 800px;
                margin: 0 auto;
                padding: 20px;
                background: white;
              }
              .header {
                display: flex;
                justify-content: space-between;
                align-items: start;
                margin-bottom: 30px;
                padding-bottom: 20px;
                border-bottom: 2px solid #333;
              }
              .company-section {
                flex: 1;
              }
              .invoice-title {
                font-size: 28px;
                font-weight: bold;
                margin-bottom: 5px;
                color: #333;
              }
              .company-name {
                font-size: 16px;
                font-weight: bold;
                margin-bottom: 3px;
              }
              .company-details {
                font-size: 11px;
                color: #666;
              }
              .invoice-section {
                text-align: right;
              }
              .invoice-number {
                font-size: 18px;
                font-weight: bold;
                margin-bottom: 5px;
              }
              .invoice-date {
                font-size: 11px;
                color: #666;
              }
              .details-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 20px;
                margin-bottom: 30px;
              }
              .detail-section {
                padding: 15px;
                background: #f9f9f9;
                border-radius: 5px;
              }
              .detail-title {
                font-size: 12px;
                font-weight: bold;
                margin-bottom: 8px;
                color: #333;
                text-transform: uppercase;
              }
              .customer-info p {
                margin: 3px 0;
                font-size: 11px;
              }
              .items-section {
                margin-bottom: 30px;
              }
              .items-title {
                font-size: 14px;
                font-weight: bold;
                margin-bottom: 15px;
                color: #333;
              }
              .items-table {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 20px;
                box-shadow: 0 1px 3px rgba(0,0,0,0.1);
              }
              .items-table th {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 12px 8px;
                text-align: left;
                font-size: 11px;
                font-weight: bold;
                text-transform: uppercase;
              }
              .items-table td {
                padding: 10px 8px;
                border-bottom: 1px solid #eee;
                font-size: 11px;
              }
              .items-table tr:nth-child(even) {
                background-color: #f8f9fa;
              }
              .summary-section {
                background: #f8f9fa;
                padding: 20px;
                border-radius: 5px;
                margin-top: 20px;
              }
              .summary-row {
                display: flex;
                justify-content: space-between;
                margin-bottom: 8px;
                font-size: 11px;
              }
              .summary-row.total {
                font-weight: bold;
                font-size: 13px;
                border-top: 2px solid #333;
                padding-top: 10px;
                margin-top: 10px;
              }
              .status-badge {
                display: inline-block;
                padding: 4px 12px;
                background-color: #28a745;
                color: white;
                border-radius: 15px;
                font-size: 10px;
                text-transform: uppercase;
                font-weight: bold;
              }
              .footer {
                margin-top: 40px;
                text-align: center;
                font-size: 10px;
                color: #666;
                border-top: 1px solid #eee;
                padding-top: 20px;
              }
              .notes {
                margin-top: 20px;
                font-size: 10px;
                color: #666;
                font-style: italic;
              }
            }
          </style>
        </head>
        <body>
          <div class="invoice-container">
            <div class="header">
              <div class="company-section">
                <div class="invoice-title">Invoice</div>
                <div class="company-name">Leaf.io</div>
                <div class="company-details">
                  123 Business Avenue<br>
                  Tech City, TC 12345<br>
                  Phone: (555) 123-4567<br>
                  Email: info@leaf.io
                </div>
              </div>
              <div class="invoice-section">
                <div class="invoice-number">${order.id}</div>
                <div class="invoice-date">Date: ${new Date(order.createdAt).toLocaleDateString()}</div>
                <div class="invoice-date">Status: <span class="status-badge">${order.status}</span></div>
              </div>
            </div>

            <div class="details-grid">
              ${customer ? `
                <div class="detail-section">
                  <div class="detail-title">Bill To</div>
                  <div class="customer-info">
                    <p><strong>${customer.name}</strong></p>
                    <p>${customer.email}</p>
                    <p>${customer.phone}</p>
                    <p>${customer.address.street}</p>
                    <p>${customer.address.city}, ${customer.address.state} ${customer.address.zipCode}</p>
                  </div>
                </div>
              ` : ''}

              <div class="detail-section">
                <div class="detail-title">Ship To</div>
                <div>${order.shippingAddress}</div>
              </div>
            </div>

            <div class="items-section">
              <div class="items-title">Order Items</div>
              <table class="items-table">
                <thead>
                  <tr>
                    <th style="width: 8%;">Qty</th>
                    <th style="width: 45%;">Description</th>
                    <th style="width: 20%;">Unit Price</th>
                    <th style="width: 27%;">Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${order.items.map(item => `
                    <tr>
                      <td>${item.quantity}</td>
                      <td>
                        <strong>${item.productName}</strong><br>
                        <small style="color: #666;">${item.productDescription}</small>
                      </td>
                      <td>$${item.price.toFixed(2)}</td>
                      <td><strong>$${(item.price * item.quantity).toFixed(2)}</strong></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <div class="summary-section">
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
                <span>Total Amount:</span>
                <span>$${order.total.toFixed(2)}</span>
              </div>
            </div>

            <div class="notes">
              Payment is due within 30 days. Thank you for your business!
            </div>

            <div class="footer">
              <p>This invoice was generated electronically and is valid without signature.</p>
              <p>Generated on ${new Date().toLocaleString()}</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }
};