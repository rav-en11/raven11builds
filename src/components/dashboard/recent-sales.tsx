"use client";

import { mockData } from "@/lib/data";

export function RecentSales() {
  const { orders, customers } = mockData;
  
  // Get recent orders with customer info
  const recentSales = orders
    .slice(0, 5)
    .map(order => {
      const customer = customers.find(c => c.id === order.customerId);
      return {
        ...order,
        customerName: customer?.name || 'Unknown Customer',
        customerEmail: customer?.email || 'Unknown Email',
      };
    });

  return (
    <div className="space-y-8">
      {recentSales.map((sale) => (
        <div key={sale.id} className="flex items-center">
          <div className="space-y-1 flex-1">
            <p className="text-sm font-medium leading-none">
              {sale.customerName}
            </p>
            <p className="text-sm text-muted-foreground">
              {sale.customerEmail}
            </p>
          </div>
          <div className="font-medium">
            +Tk{sale.total.toLocaleString()}
          </div>
        </div>
      ))}
    </div>
  );
}