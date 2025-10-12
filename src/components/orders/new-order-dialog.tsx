"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EnhancedDropdown } from "@/components/ui/unified-dropdown";

import { useToast } from "@/components/ui/toast";
import { Spinner } from "@/components/ui/spinner";
import { Order, mockData, Customer } from "@/lib/data";
import { X, Check, Plus, Trash2, UserPlus } from "lucide-react";

interface NewOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddOrder: (order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

interface OrderFormData {
  customerId: string;
  items: Array<{
    productId: string;
    quantity: number;
    price: number;
  }>;
  billingAddress: string;
  shippingAddress: string;
}

export function NewOrderDialog({ open, onOpenChange, onAddOrder }: NewOrderDialogProps) {
  const { addToast } = useToast();
  const [formData, setFormData] = useState<OrderFormData>({
    customerId: "",
    items: [{ productId: "", quantity: 1, price: 0 }],
    billingAddress: "",
    shippingAddress: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [quickAddForm, setQuickAddForm] = useState({
    name: '',
    email: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
  });

  const customers = mockData.customers;
  const products = mockData.products;

  // Prepare customer options for the dropdown
  const customerOptions = customers.map(customer => ({
    value: customer.id,
    label: `${customer.name} (${customer.email})`,
    description: customer.phone,
  }));

  // Prepare product options for dropdowns
  const getProductOptions = () => {
    return products
      .filter(product => product.stock > 0)
      .map(product => ({
        value: product.id,
        label: product.name,
        description: `Tk ${product.price.toLocaleString()} • ${product.stock} in stock`,
      }));
  };

  const productOptions = getProductOptions();


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate form
      if (!formData.customerId || formData.items.length === 0 || formData.items.some(item => !item.productId || item.quantity <= 0)) {
        addToast({
          type: 'error',
          title: 'Validation Error',
          description: 'Please fill in all required fields and add at least one product'
        });
        return;
      }

      const total = formData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      
      const orderData = {
        customerId: formData.customerId,
        items: formData.items,
        total,
        status: 'pending' as const,
        billingAddress: formData.billingAddress,
        shippingAddress: formData.shippingAddress,
      };

      onAddOrder(orderData);
      
      // Reset form
      setFormData({
        customerId: "",
        items: [{ productId: "", quantity: 1, price: 0 }],
        billingAddress: "",
        shippingAddress: "",
      });
      
      onOpenChange(false);
      addToast({
        type: 'success',
        title: 'Success',
        description: 'Order created successfully!'
      });
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        description: `Error creating order: ${error}`
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCustomerChange = (customerId: string) => {
    const customer = customers.find(c => c.id === customerId);
    setFormData(prev => ({
      ...prev,
      customerId,
      billingAddress: customer ? `${customer.address.street}, ${customer.address.city}, ${customer.address.state} ${customer.address.zipCode}` : "",
      shippingAddress: customer ? `${customer.address.street}, ${customer.address.city}, ${customer.address.state} ${customer.address.zipCode}` : "",
    }));
  };

  const handleProductChange = (index: number, productId: string) => {
    const product = products.find(p => p.id === productId);
    const newItems = [...formData.items];
    newItems[index] = {
      ...newItems[index],
      productId,
      price: product ? product.price : 0,
    };
    setFormData(prev => ({ ...prev, items: newItems }));
  };

  const handleQuantityChange = (index: number, quantity: number) => {
    const newItems = [...formData.items];
    newItems[index].quantity = Math.max(1, quantity);
    setFormData(prev => ({ ...prev, items: newItems }));
  };

  const addProduct = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { productId: "", quantity: 1, price: 0 }]
    }));
  };

  const removeProduct = (index: number) => {
    if (formData.items.length > 1) {
      const newItems = formData.items.filter((_, i) => i !== index);
      setFormData(prev => ({ ...prev, items: newItems }));
    }
  };

  // Generate unique customer ID
  const generateCustomerId = (): string => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return `c${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  };

  // Handle quick add customer
  const handleQuickAddCustomer = () => {
    if (!quickAddForm.name.trim() || !quickAddForm.phone.trim()) {
      addToast({
        type: 'error',
        title: 'Validation Error',
        description: 'Please fill in at least name and phone number'
      });
      return;
    }

    // Check for duplicate phone number
    const existingCustomer = customers.find(c => c.phone === quickAddForm.phone.trim());
    if (existingCustomer) {
      addToast({
        type: 'error',
        title: 'Duplicate Customer',
        description: 'A customer with this phone number already exists'
      });
      return;
    }

    // Create new customer
    const newCustomer: Customer = {
      id: generateCustomerId(),
      name: quickAddForm.name.trim(),
      email: quickAddForm.email.trim() || '',
      phone: quickAddForm.phone.trim(),
      address: {
        street: quickAddForm.street.trim(),
        city: quickAddForm.city.trim() || 'Dhaka',
        state: quickAddForm.state.trim() || 'Dhaka Division',
        zipCode: quickAddForm.zipCode.trim() || '1000',
        country: 'Bangladesh',
      },
      createdAt: new Date(),
      totalSpent: 0,
    };

    // Add to customers array (in real app, this would be an API call)
    mockData.customers.push(newCustomer);

    // Select the new customer
    handleCustomerChange(newCustomer.id);

    // Reset quick add form
    setQuickAddForm({
      name: '',
      email: '',
      phone: '',
      street: '',
      city: '',
      state: '',
      zipCode: '',
    });
    setIsQuickAddOpen(false);

    addToast({
      type: 'success',
      title: 'Customer Added',
      description: `${newCustomer.name} has been added and selected for this order!`
    });
  };

  const selectedCustomer = customers.find(c => c.id === formData.customerId);
  const total = formData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-0">
      <Card className="w-full max-w-2xl mx-4 border-black card-no-outline max-h-[90vh] overflow-hidden" data-dialog-content>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Create New Order</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Create a new order for your customer. Fill in the details below.
          </p>
        </CardHeader>
        
        <CardContent className="overflow-auto">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Customer Selection */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="customer">Customer *</Label>
                {!isQuickAddOpen && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsQuickAddOpen(true)}
                    className="text-black"
                  >
                    <UserPlus className="h-3 w-3 mr-1" />
                    Quick Add Customer
                  </Button>
                )}
              </div>

              {isQuickAddOpen ? (
                /* Quick Add Customer Form */
                <Card className="border-gray-200 bg-gray-50/30">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-medium text-gray-900">Add New Customer</h4>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsQuickAddOpen(false)}
                        className="h-6 w-6 p-0 text-gray-600 hover:bg-gray-100 touch-target"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="quick-name" className="text-xs">Full Name *</Label>
                        <Input
                          id="quick-name"
                          value={quickAddForm.name}
                          onChange={(e) => setQuickAddForm(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="Enter customer name"
                          className="h-8 text-xs bg-white"
                          required
                        />
                      </div>

                      <div>
                        <Label htmlFor="quick-phone" className="text-xs">Phone Number *</Label>
                        <Input
                          id="quick-phone"
                          value={quickAddForm.phone}
                          onChange={(e) => setQuickAddForm(prev => ({ ...prev, phone: e.target.value }))}
                          placeholder="+880 1234-567890"
                          className="h-8 text-xs bg-white"
                          required
                        />
                      </div>

                      <div>
                        <Label htmlFor="quick-email" className="text-xs">Email (Optional)</Label>
                        <Input
                          id="quick-email"
                          type="email"
                          value={quickAddForm.email}
                          onChange={(e) => setQuickAddForm(prev => ({ ...prev, email: e.target.value }))}
                          placeholder="customer@example.com"
                          className="h-8 text-xs bg-white"
                        />
                      </div>

                      <div>
                        <Label htmlFor="quick-city" className="text-xs">City (Optional)</Label>
                        <Input
                          id="quick-city"
                          value={quickAddForm.city}
                          onChange={(e) => setQuickAddForm(prev => ({ ...prev, city: e.target.value }))}
                          placeholder="Dhaka"
                          className="h-8 text-xs bg-white"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end space-x-2 pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setIsQuickAddOpen(false)}
                        className="h-7 text-xs"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={handleQuickAddCustomer}
                        className="h-7 text-xs"
                      >
                        Add & Select
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                /* Customer Dropdown */
                <EnhancedDropdown
                  options={customerOptions}
                  value={formData.customerId}
                  onChange={handleCustomerChange}
                  placeholder="Select a customer"
                />
              )}
            </div>

            {/* Products Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Products *</Label>
                <Button type="button" variant="outline" size="sm" onClick={addProduct}>
                  <Plus className="h-3 w-3 mr-1" />
                  Add Product
                </Button>
              </div>
              
              {formData.items.map((item, index) => {
                 const selectedProduct = products.find(p => p.id === item.productId);

                 return (
                   <div key={index} className="grid grid-cols-12 gap-2 items-end p-3 border rounded-md">
                     {/* Product Selection */}
                     <div className="col-span-6">
                       <Label className="text-xs">Product</Label>
                       <EnhancedDropdown
                         options={productOptions}
                         value={item.productId}
                         onChange={(value) => handleProductChange(index, value)}
                         placeholder="Select product"
                       />
                     </div>
                    
                    {/* Quantity */}
                    <div className="col-span-2">
                      <Label className="text-xs">Qty</Label>
                      <Input
                        type="number"
                        min="1"
                        max={selectedProduct?.stock || 999}
                        value={item.quantity}
                        onChange={(e) => handleQuantityChange(index, parseInt(e.target.value) || 1)}
                        className="h-9 text-xs border bg-gray-50"
                      />
                    </div>
                    
                    {/* Price */}
                    <div className="col-span-3">
                      <Label className="text-xs">Total</Label>
                      <div className="h-9 px-2 py-1 border rounded text-xs bg-gray-50 flex items-center">
                        Tk {(item.price * item.quantity).toLocaleString()}
                      </div>
                    </div>
                    
                    {/* Remove Button */}
                    <div className="col-span-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removeProduct(index)}
                        disabled={formData.items.length === 1}
                        className="h-9 w-9 p-0 touch-target"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Addresses */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="billing">Billing Address</Label>
                <textarea
                  id="billing"
                  className="flex min-h-[60px] w-full rounded-md border px-3 py-2 text-sm bg-gray-50 focus:outline-none"
                  value={formData.billingAddress}
                  onChange={(e) => setFormData(prev => ({ ...prev, billingAddress: e.target.value }))}
                  placeholder="Enter billing address"
                  rows={3}
                />
              </div>
              
              <div>
                <Label htmlFor="shipping">Shipping Address</Label>
                <textarea
                  id="shipping"
                  className="flex min-h-[60px] w-full rounded-md border px-3 py-2 text-sm bg-gray-50 focus:outline-none"
                  value={formData.shippingAddress}
                  onChange={(e) => setFormData(prev => ({ ...prev, shippingAddress: e.target.value }))}
                  placeholder="Enter shipping address"
                  rows={3}
                />
              </div>
            </div>

            {/* Order Summary */}
            <div className="border-t pt-4">
              <div className="flex justify-between items-center">
                <span className="font-medium">Total Amount:</span>
                <span className="text-xl font-bold">Tk {total.toLocaleString()}</span>
              </div>
            </div>
            
            <div className="flex justify-end space-x-2 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Spinner className="mr-2 h-4 w-4" />
                    Creating...
                  </>
                ) : "Create Order"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
