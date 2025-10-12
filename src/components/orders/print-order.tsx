"use client";

import { Order, mockData } from "@/lib/data";
import { formatCurrency, formatDate } from "@/lib/utils";

interface PrintOrderProps {
  order: Order;
}

export function PrintOrder({ order }: PrintOrderProps) {
  const customer = mockData.customers.find(c => c.id === order.customerId) || null;
  
  const orderItems = order.items.map(item => {
    const product = mockData.products.find(p => p.id === item.productId);
    return {
      ...item,
      productName: product?.name || 'Unknown Product',
      productDescription: product?.description || ''
    };
  });
  
  const subtotal = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className="print-container">
      <div className="print-header">
        <h1>Order Details</h1>
        <p>Order #{order.id} • Created on {formatDate(order.createdAt)}</p>
      </div>
      
      <div className="print-section">
        <h2>Customer Information</h2>
        {customer ? (
          <div className="print-info">
            <p><strong>Name:</strong> {customer.name}</p>
            <p><strong>Email:</strong> {customer.email}</p>
            <p><strong>Phone:</strong> {customer.phone}</p>
            <p><strong>Address:</strong> {customer.address.street}, {customer.address.city}, {customer.address.state} {customer.address.zipCode}</p>
          </div>
        ) : (
          <p>Customer information not available</p>
        )}
      </div>
      
      <div className="print-section">
        <h2>Order Items</h2>
        <table className="print-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Description</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {orderItems.map((item, index) => (
              <tr key={index}>
                <td>{item.productName}</td>
                <td>{item.productDescription}</td>
                <td>{item.quantity}</td>
                <td>{formatCurrency(item.price)}</td>
                <td>{formatCurrency(item.price * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="print-section">
        <h2>Order Summary</h2>
        <div className="print-summary">
          <p><strong>Subtotal:</strong> {formatCurrency(subtotal)}</p>
          <p><strong>Tax:</strong> {formatCurrency(0)}</p>
          <p><strong>Discount:</strong> {formatCurrency(0)}</p>
          <p><strong>Total:</strong> {formatCurrency(order.total)}</p>
        </div>
      </div>
      
      <div className="print-section">
        <h2>Order Status</h2>
        <p><span className="status-badge">{order.status}</span></p>
      </div>
      
      <div className="print-section">
        <h2>Addresses</h2>
        <div className="print-addresses">
          <div>
            <h3>Billing Address</h3>
            <p>{order.billingAddress}</p>
          </div>
          <div>
            <h3>Shipping Address</h3>
            <p>{order.shippingAddress}</p>
          </div>
        </div>
      </div>
    </div>
  );
}