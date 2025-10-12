"use client";

import { useState } from "react";
import { PageWrapper } from "@/components/shared/page-wrapper";
import { CustomerTable } from "@/components/customers/customer-table";
import { AddCustomerDialog } from "@/components/customers/add-customer-dialog";
import { EditCustomerDialog } from "@/components/customers/edit-customer-dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { mockData, Customer } from "@/lib/data";
import { Plus } from "lucide-react";

export default function CustomersPage() {
  const { addToast } = useToast();
  const [customers, setCustomers] = useState<Customer[]>(mockData.customers);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  // Generate unique IDs using crypto.randomUUID if available, fallback to timestamp + random
  const generateId = (): string => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return `c${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  };

  const handleAddCustomer = async (customerData: Omit<Customer, 'id' | 'createdAt' | 'totalSpent'>) => {
    const newCustomer: Customer = {
      ...customerData,
      id: generateId(),
      createdAt: new Date(),
      totalSpent: 0,
    };

    setCustomers(prev => [...prev, newCustomer]);

    addToast({
      type: 'success',
      title: 'Customer Added',
      description: `${customerData.name} has been added successfully!`
    });
  };

  const handleEditCustomer = (customer: Customer) => {
    setEditingCustomer(customer);
  };

  const handleUpdateCustomer = async (updatedCustomer: Customer) => {
    setCustomers(prev => prev.map(c => c.id === updatedCustomer.id ? updatedCustomer : c));

    addToast({
      type: 'success',
      title: 'Customer Updated',
      description: `${updatedCustomer.name} has been updated successfully!`
    });
  };

  const handleDeleteCustomer = (customerId: string) => {
    const customer = customers.find(c => c.id === customerId);
    setCustomers(prev => prev.filter(c => c.id !== customerId));

    addToast({
      type: 'success',
      title: 'Customer Deleted',
      description: `${customer?.name || 'Customer'} has been removed successfully!`
    });
  };

  return (
    <PageWrapper>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold tracking-tight font-headline md:text-3xl">Customers</h2>
        <Button size="sm" onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Customer
        </Button>
      </div>
      <CustomerTable
        data={customers}
        onEditCustomer={handleEditCustomer}
        onDeleteCustomer={handleDeleteCustomer}
      />
      <AddCustomerDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAddCustomer={handleAddCustomer}
      />
      <EditCustomerDialog
        open={!!editingCustomer}
        onOpenChange={(open: boolean) => !open && setEditingCustomer(null)}
        onEditCustomer={handleUpdateCustomer}
        customer={editingCustomer}
      />
    </PageWrapper>
  );
}
