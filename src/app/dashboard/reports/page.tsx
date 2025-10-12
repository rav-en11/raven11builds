"use client";

import { useState } from "react";
import { PageWrapper } from "@/components/shared/page-wrapper";
import { OrdersTable } from "@/components/orders/orders-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { mockData, Order } from "@/lib/data";
import { formatCurrency } from "@/lib/utils";
import { useSystemSettings } from "@/lib/system-settings";

export default function ReportsPage() {
  const { settings } = useSystemSettings();
  const [orders, setOrders] = useState(mockData.orders);

  const handleStatusChange = (orderId: string, newStatus: string) => {
    setOrders(prevOrders =>
      prevOrders.map(order =>
        order.id === orderId ? { ...order, status: newStatus as Order['status'] } : order
      )
    );
  };

  const handleExportReport = () => {
    // Create a CSV export of the report data
    const csvContent = [
      ['Order ID', 'Customer', 'Items', 'Total', 'Status', 'Date'],
      ...orders.map(order => {
        const customer = mockData.customers.find(c => c.id === order.customerId);
        return [
          order.id,
          customer?.name || 'Unknown',
          order.items.length,
          order.total,
          order.status,
          order.createdAt.toISOString().split('T')[0]
        ];
      })
    ]
    .map(row => row.join(','))
    .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `sales-report-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <PageWrapper>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold tracking-tight font-headline md:text-3xl">Sales Reports</h2>
        <Button onClick={handleExportReport} variant="outline" size="sm">
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>
      
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Sales</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(orders.reduce((sum, order) => sum + order.total, 0), settings.currency)}
            </div>
            <p className="text-xs text-muted-foreground">Current month total</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{orders.length}</div>
            <p className="text-xs text-muted-foreground">Orders this month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Order Value</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {orders.length > 0
                ? formatCurrency(Math.round(orders.reduce((sum, order) => sum + order.total, 0) / orders.length), settings.currency)
                : formatCurrency(0, settings.currency)}
            </div>
            <p className="text-xs text-muted-foreground">Per order average</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Dues</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(mockData.dues.filter(d => d.status === 'pending').reduce((sum, due) => sum + due.amount, 0), settings.currency)}
            </div>
            <p className="text-xs text-muted-foreground">Outstanding amount</p>
          </CardContent>
        </Card>
      </div>

      <OrdersTable data={orders} onStatusChange={handleStatusChange} />
    </PageWrapper>
  );
}
