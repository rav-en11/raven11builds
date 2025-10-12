"use client";

import { useState, useEffect } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EnhancedDropdown } from "@/components/ui/unified-dropdown";
import { useToast } from "@/components/ui/toast";
import { Spinner } from "@/components/ui/spinner";
import { FormError } from "@/components/ui/form-error";
import { CreateProductSchema } from "@/lib/validations";
import { Product } from "@/lib/data";
import { getCategories } from "@/lib/categories";
import { getWarrantyOptions } from "@/lib/warranties";
import { X } from "lucide-react";

interface EditProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEditProduct: (product: Product) => void;
  product: Product | null;
  isLoading?: boolean;
}

export function EditProductDialog({
  open,
  onOpenChange,
  onEditProduct,
  product,
  isLoading = false
}: EditProductDialogProps) {
  const { addToast } = useToast();
  const availableCategories = getCategories();
  const warrantyOptions = getWarrantyOptions();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    category: "",
    warranty: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Populate form when product changes
  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        description: product.description,
        price: product.price.toString(),
        stock: product.stock.toString(),
        category: product.category,
        warranty: product.warranty,
      });
    }
  }, [product]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;

    setIsSubmitting(true);
    setErrors({});

    try {
      // Validate form with Zod
      const validatedData = CreateProductSchema.parse({
        name: formData.name,
        description: formData.description || undefined,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        category: formData.category,
        warranty: formData.warranty || undefined,
      });

      // Update product
      const updatedProduct: Product = {
        ...product,
        name: validatedData.name,
        description: validatedData.description ?? "",
        price: validatedData.price,
        stock: validatedData.stock,
        category: validatedData.category,
        warranty: validatedData.warranty ?? "No warranty",
        updatedAt: new Date(),
      };

      onEditProduct(updatedProduct);
      onOpenChange(false);

      addToast({
        type: 'success',
        title: 'Product Updated',
        description: `${updatedProduct.name} has been updated successfully.`
      });
    } catch (error: unknown) {
      if (error instanceof z.ZodError) {
        // Handle Zod validation errors
        const fieldErrors: Record<string, string> = {};
        error.issues.forEach((issue: z.ZodIssue) => {
          if (issue.path[0]) {
            fieldErrors[issue.path[0] as string] = issue.message;
          }
        });
        setErrors(fieldErrors);
      } else {
        addToast({
          type: 'error',
          title: 'Error',
          description: 'Failed to update product. Please check your input and try again.'
        });
        console.error('Error updating product:', error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (!open || !product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-0">
      <Card className="w-full max-w-md mx-4 border-black card-no-outline" data-dialog-content>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Edit Product</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Update the product information below.
          </p>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-name">Product Name *</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="Enter product name"
                  className="bg-gray-50"
                  required
                />
                <FormError error={errors.name} />
              </div>

              <div>
                <Label htmlFor="edit-category">Category *</Label>
                <EnhancedDropdown
                  options={availableCategories.map(cat => ({ value: cat, label: cat }))}
                  value={formData.category}
                  onChange={(value) => handleInputChange("category", value)}
                  placeholder="Select a category"
                />
              </div>

              <div>
                <Label htmlFor="edit-description">Description</Label>
                <textarea
                  id="edit-description"
                  className="flex min-h-[80px] w-full rounded-md border px-3 py-2 text-sm bg-gray-50 focus:outline-none"
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  placeholder="Enter product description"
                  rows={3}
                />
                <FormError error={errors.description} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-price">Price (Tk) *</Label>
                  <Input
                    id="edit-price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => handleInputChange("price", e.target.value)}
                    placeholder="0.00"
                    className="bg-gray-50"
                    required
                  />
                  <FormError error={errors.price} />
                </div>

                <div>
                  <Label htmlFor="edit-stock">Stock Quantity *</Label>
                  <Input
                    id="edit-stock"
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={(e) => handleInputChange("stock", e.target.value)}
                    placeholder="0"
                    className="bg-gray-50"
                    required
                  />
                  <FormError error={errors.stock} />
                </div>
              </div>

              <div>
                <Label htmlFor="edit-warranty">Warranty</Label>
                <EnhancedDropdown
                  options={warrantyOptions.map(w => ({ value: w.value, label: w.label }))}
                  value={formData.warranty}
                  onChange={(value) => handleInputChange("warranty", value)}
                  placeholder="Select warranty"
                />
                <FormError error={errors.warranty} />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting || isLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting || isLoading}
              >
                {(isSubmitting || isLoading) ? (
                  <>
                    <Spinner className="mr-2 h-4 w-4" />
                    Updating...
                  </>
                ) : "Update Product"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}