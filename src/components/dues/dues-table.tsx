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
import { Due, mockData } from "@/lib/data";

interface DuesTableProps {
  data: Due[];
  onMarkAsPaid?: (dueId: string) => void;
  onSendReminder?: (dueId: string) => void;
}

export function DuesTable({ data, onMarkAsPaid, onSendReminder }: DuesTableProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'text-green-600';
      case 'overdue': return 'text-red-600';
      case 'pending': return 'text-amber-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <>
      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {data.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              No dues found
            </CardContent>
          </Card>
        ) : (
          data.map((due) => {
            const customer = mockData.customers.find(c => c.id === due.customerId);
            const isOverdue = new Date(due.dueDate) < new Date() && due.status === 'pending';
            const status = isOverdue ? 'overdue' : due.status;

            return (
              <Card key={due.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <div className="font-medium text-lg">{customer?.name || 'Unknown'}</div>
                      <div className="text-sm text-muted-foreground">
                        Order #{due.orderId}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-red-600">
                        Tk {due.amount.toLocaleString()}
                      </div>
                      <div className="text-xs text-muted-foreground">Amount Due</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wide">Due Date</div>
                      <div className={`text-sm font-medium ${isOverdue ? 'text-red-600' : ''}`}>
                        {due.dueDate.toLocaleDateString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wide">Status</div>
                      <div className={`text-sm font-medium ${getStatusColor(status)}`}>
                        {isOverdue ? 'Overdue' : status.charAt(0).toUpperCase() + status.slice(1)}
                      </div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="text-xs text-muted-foreground uppercase tracking-wide">Description</div>
                    <div className="text-sm">{due.description}</div>
                  </div>

                  <div className="flex space-x-2">
                    {due.status !== 'paid' && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 border-green-600 text-green-600 hover:bg-green-600 hover:text-white"
                        onClick={() => onMarkAsPaid?.(due.id)}
                      >
                        Mark Paid
                      </Button>
                    )}
                    {(due.status === 'pending' || due.status === 'overdue') && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white"
                        onClick={() => onSendReminder?.(due.id)}
                      >
                        Send Reminder
                      </Button>
                    )}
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
                  <TableHead>Customer</TableHead>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      No dues found
                    </TableCell>
                  </TableRow>
                ) : (
                  data.map((due) => {
                    const customer = mockData.customers.find(c => c.id === due.customerId);
                    const isOverdue = new Date(due.dueDate) < new Date() && due.status === 'pending';

                    return (
                      <TableRow key={due.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{customer?.name || 'Unknown'}</div>
                            <div className="text-sm text-muted-foreground">
                              {customer?.email}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="font-medium">#{due.orderId}</span>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium text-red-600">
                            Tk {due.amount.toLocaleString()}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className={`text-sm ${isOverdue ? 'text-red-600 font-medium' : ''}`}>
                            {due.dueDate.toLocaleDateString()}
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className={`text-sm font-medium ${getStatusColor(isOverdue ? 'overdue' : due.status)}`}>
                            {isOverdue ? 'Overdue' : due.status.charAt(0).toUpperCase() + due.status.slice(1)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm text-muted-foreground max-w-xs truncate">
                            {due.description}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            {due.status !== 'paid' && (
                              <Button
                                variant="outline"
                                size="sm"
                                className="border-green-600 text-green-600 hover:bg-green-600 hover:text-white"
                                onClick={() => onMarkAsPaid?.(due.id)}
                              >
                                Mark Paid
                              </Button>
                            )}
                            {(due.status === 'pending' || due.status === 'overdue') && (
                              <Button
                                variant="outline"
                                size="sm"
                                className="border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white"
                                onClick={() => onSendReminder?.(due.id)}
                              >
                                Remind
                              </Button>
                            )}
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
    </>
  );
}
