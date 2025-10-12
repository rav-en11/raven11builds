"use client";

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
import { Customer } from "@/lib/data";
import { Mail, Phone, MapPin, Edit, Trash2, Plus } from "lucide-react";
import { EmptyState } from "@/components/shared/loading-states";

interface CustomerTableProps {
  data: Customer[];
  isLoading?: boolean;
  onEditCustomer?: (customer: Customer) => void;
  onDeleteCustomer?: (customerId: string) => void;
}

export function CustomerTable({ data, isLoading = false, onEditCustomer, onDeleteCustomer }: CustomerTableProps) {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center py-8">
            <div className="animate-pulse text-muted-foreground">Loading customers...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (data.length === 0) {
    return (
      <EmptyState
        title="No customers found"
        description="Start by adding your first customer to track sales and relationships."
        action={
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Customer
          </Button>
        }
      />
    );
  }
  return (
    <>
      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {data.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <EmptyState
                title="No customers found"
                description="Start by adding your first customer to track sales and relationships."
                action={
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Customer
                  </Button>
                }
              />
            </CardContent>
          </Card>
        ) : (
          data.map((customer) => (
            <Card key={customer.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="font-medium text-lg">{customer.name}</div>
                    <div className="flex items-center text-sm text-muted-foreground mt-1">
                      <Mail className="mr-1 h-3 w-3" />
                      {customer.email}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-green-600">
                      Tk {customer.totalSpent.toLocaleString()}
                    </div>
                    <div className="text-xs text-muted-foreground">Total Spent</div>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm">
                    <Phone className="mr-2 h-4 w-4 text-muted-foreground" />
                    <span>{customer.phone || 'No phone'}</span>
                  </div>
                  <div className="flex items-center text-sm">
                    <MapPin className="mr-2 h-4 w-4 text-muted-foreground" />
                    <span>{customer.address.city}, {customer.address.state}</span>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEditCustomer?.(customer)}
                    className="flex-1 mobile-btn-sm"
                  >
                    <Edit className="mobile-icon-sm mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onDeleteCustomer?.(customer.id)}
                    className="flex-1 mobile-btn-sm"
                  >
                    <Trash2 className="mobile-icon-sm mr-1" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Desktop Table View */}
      <Card className="hidden md:block">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Total Spent</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{customer.name}</div>
                        <div className="flex items-center text-sm text-muted-foreground mt-1">
                          <Mail className="mr-1 h-3 w-3" />
                          {customer.email}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center text-sm">
                        <Phone className="mr-1 h-3 w-3" />
                        {customer.phone}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center text-sm">
                        <MapPin className="mr-1 h-3 w-3" />
                        {customer.address.city}, {customer.address.state}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">
                        Tk {customer.totalSpent.toLocaleString()}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onEditCustomer?.(customer)}
                          className="mobile-btn-sm md:h-9 md:w-9"
                        >
                          <Edit className="mobile-icon-sm md:h-4 md:w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onDeleteCustomer?.(customer.id)}
                          className="mobile-btn-sm md:h-9 md:w-9"
                        >
                          <Trash2 className="mobile-icon-sm md:h-4 md:w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
