"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EnhancedDropdown } from "@/components/ui/unified-dropdown";
import { Order, mockData } from "@/lib/data";
import { ShoppingCart, Eye, FileText } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { ViewOrderDialog } from "@/components/orders/view-order-dialog";
import { invoiceService } from "@/lib/services/invoice.service";
import { useSystemSettings } from "@/lib/system-settings";

interface OrdersTableProps {
  data: Order[];
  onStatusChange?: (orderId: string, newStatus: Order['status']) => void;
}

const ORDER_STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending', color: 'text-gray-800' },
  { value: 'processing', label: 'Processing', color: 'text-yellow-800' },
  { value: 'shipped', label: 'Shipped', color: 'text-blue-800' },
  { value: 'delivered', label: 'Delivered', color: 'text-green-800' },
  { value: 'cancelled', label: 'Cancelled', color: 'text-red-800' },
] as const;


export function OrdersTable({ data, onStatusChange }: OrdersTableProps) {
  const { addToast } = useToast();
  const { settings } = useSystemSettings();
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

  const handleStatusChange = (orderId: string, newStatus: Order['status']) => {
    if (onStatusChange) {
      onStatusChange(orderId, newStatus);
      addToast({
        type: 'success',
        title: 'Status Updated',
        description: `Order status changed to ${newStatus}`
      });
    }
  };

  const handleViewOrder = (order: Order) => {
    setViewingOrder(order);
    setIsViewDialogOpen(true);
  };

  const handlePrintOrder = (order: Order) => {
    try {
      // Get customer details
      const customer = mockData.customers.find(c => c.id === order.customerId);

      // Use the new invoice service to print
      invoiceService.printInvoice(order, customer || null);

      // Show success message
      addToast({
        type: 'success',
        title: 'Print Dialog Opened',
        description: 'Invoice has been prepared for printing'
      });
    } catch (error) {
      console.error('Error printing order:', error);
      addToast({
        type: 'error',
        title: 'Print Error',
        description: error instanceof Error ? error.message : 'An error occurred while printing'
      });
    }
  };

  return (
    <>
      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {data.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              No orders found
            </CardContent>
          </Card>
        ) : (
          data.map((order) => {
            const customer = mockData.customers.find(c => c.id === order.customerId);
            return (
              <Card key={order.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center">
                      <ShoppingCart className="mr-2 h-4 w-4" />
                      <span className="font-medium">#{order.id}</span>
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-md border capitalize ${
                      order.status === 'delivered' ? 'bg-green-100 text-green-800 border-green-200' :
                      order.status === 'shipped' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                      order.status === 'processing' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                      order.status === 'cancelled' ? 'bg-red-100 text-red-800 border-red-200' :
                      'bg-orange-100 text-orange-800 border-orange-200'
                    }`}>
                      {order.status}
                    </span>
                  </div>

                  <div className="space-y-2 mb-3">
                    <div>
                      <div className="font-medium">{customer?.name || 'Unknown'}</div>
                      <div className="text-sm text-muted-foreground">{customer?.email}</div>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>{order.items.length} item{order.items.length !== 1 ? 's' : ''}</span>
                      <span className="font-medium">{formatCurrency(order.total, settings.currency)}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewOrder(order)}
                      className="flex-1 mobile-btn-sm"
                    >
                      <Eye className="mobile-icon-sm mr-1" />
                      View
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePrintOrder(order)}
                      className="flex-1 mobile-btn-sm"
                    >
                      <FileText className="mobile-icon-sm mr-1" />
                      Print
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Desktop Table View */}
      <Card className="hidden md:block">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
              {data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    No orders found
                  </TableCell>
                </TableRow>
              ) : (
                data.map((order) => {
                  const customer = mockData.customers.find(c => c.id === order.customerId);
                  return (
                    <TableRow key={order.id}>
                      <TableCell>
                        <div className="flex items-center">
                          <ShoppingCart className="mr-2 h-4 w-4" />
                          <span className="font-medium">#{order.id}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{customer?.name || 'Unknown'}</div>
                          <div className="text-sm text-muted-foreground">
                            {customer?.email}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">
                          {formatCurrency(order.total, settings.currency)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`text-sm capitalize ${
                          order.status === 'delivered' ? 'text-green-600' :
                          order.status === 'shipped' ? 'text-blue-600' :
                          order.status === 'processing' ? 'text-yellow-600' :
                          order.status === 'cancelled' ? 'text-red-600' :
                          'text-orange-600'
                        }`}>
                          {order.status}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {formatDate(order.createdAt)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewOrder(order)}
                            className="mobile-btn-sm md:h-9 md:w-9"
                          >
                            <Eye className="mobile-icon-sm md:h-4 md:w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handlePrintOrder(order)}
                            className="mobile-btn-sm md:h-9 md:w-9"
                          >
                            <FileText className="mobile-icon-sm md:h-4 md:w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
          </div>
        </CardContent>
      </Card>
      <ViewOrderDialog 
        open={isViewDialogOpen} 
        onOpenChange={setIsViewDialogOpen} 
        order={viewingOrder} 
      />
    </>
  );
}
