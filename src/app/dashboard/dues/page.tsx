"use client";

import { useState } from "react";
import { PageWrapper } from "@/components/shared/page-wrapper";
import { DuesTable } from "@/components/dues/dues-table";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { mockData, Due } from "@/lib/data";
import { Download } from "lucide-react";

export default function DuesPage() {
  const { addToast } = useToast();
  const [dues, setDues] = useState<Due[]>(mockData.dues);

  const handleMarkAsPaid = (dueId: string) => {
    setDues(prev => prev.map(due =>
      due.id === dueId ? { ...due, status: 'paid' as const } : due
    ));

    const due = dues.find(d => d.id === dueId);
    addToast({
      type: 'success',
      title: 'Payment Recorded',
      description: `Payment of Tk ${due?.amount.toLocaleString()} marked as paid!`
    });
  };

  const handleSendReminder = (dueId: string) => {
    const due = dues.find(d => d.id === dueId);
    const customer = mockData.customers.find(c => c.id === due?.customerId);

    // Simulate sending reminder
    addToast({
      type: 'success',
      title: 'Reminder Sent',
      description: `Payment reminder sent to ${customer?.name || 'customer'} for Tk ${due?.amount.toLocaleString()}!`
    });
  };

  const handleExportDues = () => {
    const csvContent = [
      ['Customer', 'Order ID', 'Amount', 'Due Date', 'Status', 'Description'],
      ...dues.map(due => {
        const customer = mockData.customers.find(c => c.id === due.customerId);
        return [
          customer?.name || 'Unknown',
          due.orderId,
          due.amount,
          due.dueDate.toISOString().split('T')[0],
          due.status,
          due.description
        ];
      })
    ]
    .map(row => row.join(','))
    .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `outstanding-dues-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast({
      type: 'success',
      title: 'Export Successful',
      description: 'Outstanding dues exported successfully!'
    });
  };

  const totalOutstanding = dues
    .filter(due => due.status === 'pending' || due.status === 'overdue')
    .reduce((sum, due) => sum + due.amount, 0);

  return (
    <PageWrapper>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight font-headline md:text-3xl">Outstanding Dues</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Total Outstanding: <span className="font-medium text-red-600">Tk {totalOutstanding.toLocaleString()}</span>
          </p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" onClick={handleExportDues}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>
      <DuesTable
        data={dues}
        onMarkAsPaid={handleMarkAsPaid}
        onSendReminder={handleSendReminder}
      />
    </PageWrapper>
  );
}
