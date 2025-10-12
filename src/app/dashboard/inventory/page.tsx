"use client";

import { useState } from "react";
import { PageWrapper } from "@/components/shared/page-wrapper";
import { InventoryTable } from "@/components/inventory/inventory-table";
import { AddProductDialog } from "@/components/inventory/add-product-dialog";
import { EditProductDialog } from "@/components/inventory/edit-product-dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { mockData, Product } from "@/lib/data";
import { Plus } from "lucide-react";

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>(mockData.products);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { addToast } = useToast();

  // Generate unique IDs using crypto.randomUUID if available, fallback to timestamp + random
  const generateId = (): string => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return `p${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  };

  const handleAddProduct = async (productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    // Optimistic update - add product immediately for better UX
    const optimisticProduct: Product = {
      ...productData,
      id: generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setProducts(prev => [...prev, optimisticProduct]);
    setIsLoading(true);

    try {
      // Simulate async operation (replace with actual API call)
      await new Promise(resolve => setTimeout(resolve, 1000));

      addToast({
        type: 'success',
        title: 'Product Added',
        description: `${productData.name} has been added to inventory successfully.`
      });
    } catch {
      // Revert optimistic update on error
      setProducts(prev => prev.filter(p => p.id !== optimisticProduct.id));
      addToast({
        type: 'error',
        title: 'Error',
        description: 'Failed to add product. Please try again.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
  };

  const handleUpdateProduct = async (updatedProduct: Product) => {
    setIsLoading(true);
    try {
      // Simulate async operation
      await new Promise(resolve => setTimeout(resolve, 500));

      setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
      addToast({
        type: 'success',
        title: 'Product Updated',
        description: `${updatedProduct.name} has been updated successfully.`
      });
    } catch {
      addToast({
        type: 'error',
        title: 'Error',
        description: 'Failed to update product. Please try again.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteProduct = (productId: string) => {
    const product = products.find(p => p.id === productId);
    setProducts(prev => prev.filter(p => p.id !== productId));
    addToast({
      type: 'success',
      title: 'Product Deleted',
      description: `${product?.name || 'Product'} has been removed from inventory.`
    });
  };

  return (
    <PageWrapper>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold tracking-tight font-headline md:text-3xl">Inventory</h2>
        <Button size="sm" onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </Button>
      </div>
      <InventoryTable 
        data={products} 
        onEditProduct={handleEditProduct}
        onDeleteProduct={handleDeleteProduct}
      />
      <AddProductDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAddProduct={handleAddProduct}
        isLoading={isLoading}
      />
      <EditProductDialog
        open={!!editingProduct}
        onOpenChange={(open) => !open && setEditingProduct(null)}
        onEditProduct={handleUpdateProduct}
        product={editingProduct}
        isLoading={isLoading}
      />
    </PageWrapper>
  );
}
