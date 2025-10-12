"use client";

import { useMemo } from "react";
import { EnhancedDropdown } from "@/components/ui/unified-dropdown";
import { Customer } from "@/lib/data";
import { cn } from "@/lib/utils";

interface CustomerSearchProps {
  customers: Customer[];
  value?: Customer | null;
  onChange: (customer: Customer | null) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export function CustomerSearch({
  customers,
  value,
  onChange,
  placeholder = "Search customers...",
  className,
  disabled = false,
}: CustomerSearchProps) {

  // Convert customers to dropdown options
  const customerOptions = useMemo(() => {
    return customers.map(customer => ({
      value: customer.id.toString(),
      label: `${customer.name} (${customer.email})`,
      customerData: customer,
    }));
  }, [customers]);

  const handleSelect = (customerId: string) => {
    const selectedCustomer = customers.find(c => c.id.toString() === customerId);
    onChange(selectedCustomer || null);
  };


  return (
    <EnhancedDropdown
      options={customerOptions}
      value={value?.id.toString()}
      onChange={handleSelect}
      placeholder={placeholder}
      className={className}
    />
  );
}
