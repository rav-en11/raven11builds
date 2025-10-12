"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { X } from "lucide-react";
import { Order } from "@/lib/data";
import { formatCurrency, formatDate } from "@/lib/utils";
import { mockData } from "@/lib/data";

interface ViewOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: Order | null;
}

export function ViewOrderDialog({ open, onOpenChange, order }: ViewOrderDialogProps) {
  if (!open || !order) return null;

  // Get customer and product details
  const customer = mockData.customers.find(c => c.id === order.customerId) || null;
  const getOrderItemsWithDetails = () => {
    return order.items.map(item => {
      const product = mockData.products.find(p => p.id === item.productId);
      return {
        ...item,
        productName: product?.name || 'Unknown Product',
        productDescription: product?.description || ''
      };
    });
  };

  const orderItems = getOrderItemsWithDetails();
  const subtotal = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-0">
      <Card className="w-full max-w-2xl mx-4 border-black card-no-outline">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Order Details</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Order #{order.id} • Created on {formatDate(order.createdAt)}
          </p>
        </CardHeader>
        
        <CardContent>
          <div className="space-y-6">
            {/* Customer Information */}
            <div>
              <h3 className="text-lg font-semibold mb-3">Customer Information</h3>
              {customer ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Name</p>
                    <p className="font-medium">{customer.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">{customer.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Phone</p>
                    <p className="font-medium">{customer.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Address</p>
                    <p className="font-medium">
                      {customer.address.street}, {customer.address.city}, {customer.address.state} {customer.address.zipCode}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-muted-foreground">Customer information not available</p>
              )}
            </div>

            <Separator />

            {/* Order Items */}
            <div>
              <h3 className="text-lg font-semibold mb-3">Order Items</h3>
              <div className="space-y-3">
                {orderItems.map((item, index) => (
                  <div key={index} className="flex justify-between items-start">
                    <div>
                      <p className="font-medium">{item.productName}</p>
                      <p className="text-sm text-muted-foreground">{item.productDescription}</p>
                      <p className="text-sm">Qty: {item.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{formatCurrency(item.price)}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatCurrency(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Order Summary */}
            <div>
              <h3 className="text-lg font-semibold mb-3">Order Summary</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax</span>
                  <span>{formatCurrency(0)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Discount</span>
                  <span>{formatCurrency(0)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span>{formatCurrency(order.total)}</span>
                </div>
              </div>
            </div>

            {/* Order Status */}
            <div>
              <h3 className="text-lg font-semibold mb-3">Order Status</h3>
              <div className="flex items-center">
                <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-sm font-medium capitalize">
                  {order.status}
                </span>
              </div>
            </div>

            {/* Addresses */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-medium mb-2">Billing Address</h4>
                <p className="text-sm">{order.billingAddress}</p>
              </div>
              <div>
                <h4 className="font-medium mb-2">Shipping Address</h4>
                <p className="text-sm">{order.shippingAddress}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
