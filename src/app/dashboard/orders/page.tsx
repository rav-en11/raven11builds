"use client";

import { useState } from "react";
import { PageWrapper } from "@/components/shared/page-wrapper";
import { OrdersTable } from "@/components/orders/orders-table";
import { NewOrderDialog } from "@/components/orders/new-order-dialog";
import { Button } from "@/components/ui/button";
import { mockData, Order } from "@/lib/data";
import { Plus } from "lucide-react";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>(mockData.orders);
  const [isNewOrderDialogOpen, setIsNewOrderDialogOpen] = useState(false);

  const handleAddOrder = (orderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newOrder: Order = {
      ...orderData,
      id: `o${Date.now()}`, // Simple ID generation
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setOrders(prev => [newOrder, ...prev]); // Add to beginning for newest first
  };

  const handleStatusChange = (orderId: string, newStatus: Order['status']) => {
    setOrders(prev => prev.map(order =>
      order.id === orderId ? { ...order, status: newStatus } : order
    ));
  };

  return (
    <PageWrapper>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold tracking-tight font-headline md:text-3xl">Orders</h2>
        <Button size="sm" onClick={() => setIsNewOrderDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Order
        </Button>
      </div>

      <OrdersTable
        data={orders}
        onStatusChange={handleStatusChange}
      />

      <NewOrderDialog
        open={isNewOrderDialogOpen}
        onOpenChange={setIsNewOrderDialogOpen}
        onAddOrder={handleAddOrder}
      />
    </PageWrapper>
  );
}
