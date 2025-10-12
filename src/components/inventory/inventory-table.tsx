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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Product } from "@/lib/data";
import { Package, Edit, Trash2 } from "lucide-react";

interface InventoryTableProps {
  data: Product[];
  onEditProduct?: (product: Product) => void;
  onDeleteProduct?: (productId: string) => void;
}

export function InventoryTable({ data, onEditProduct, onDeleteProduct }: InventoryTableProps) {
  const handleEdit = (product: Product) => {
    if (onEditProduct) {
      onEditProduct(product);
    }
  };

  const handleDelete = (product: Product) => {
    if (onDeleteProduct) {
      onDeleteProduct(product.id);
    }
  };
  return (
    <>
      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {data.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              No products found in inventory
            </CardContent>
          </Card>
        ) : (
          data.map((product) => (
            <Card key={product.id}>
              <CardContent className="p-4">
                <div className="mb-3">
                  <div className="font-medium text-lg">{product.name}</div>
                  {product.description && (
                    <div className="text-sm text-muted-foreground mt-1">
                      {product.description}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="space-y-1">
                    <div className="text-xs text-muted-foreground uppercase tracking-wide">Category</div>
                    <div className="font-normal">{product.category}</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs text-muted-foreground uppercase tracking-wide">Stock</div>
                    <div className={`font-medium ${product.stock < 5 ? 'text-red-600' : 'text-green-600'}`}>
                      {product.stock} units
                    </div>
                  </div>
                </div>

                <div className="space-y-1 mb-4">
                  <div className="text-xs text-muted-foreground uppercase tracking-wide">Price</div>
                  <div className="font-medium text-black dark:text-white">
                    Tk {product.price.toLocaleString()}
                  </div>
                </div>

                <div className="space-y-1 mb-4">
                  <div className="text-xs text-muted-foreground uppercase tracking-wide">Warranty</div>
                  <div className="text-sm">{product.warranty || 'No warranty'}</div>
                </div>

                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(product)}
                    className="flex-1 mobile-btn-sm"
                  >
                    <Edit className="mobile-icon-sm mr-1" />
                    Edit
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 mobile-btn-sm"
                      >
                        <Trash2 className="mobile-icon-sm mr-1" />
                        Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Product</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete &ldquo;{product.name}&rdquo;? This action cannot be undone and will permanently remove the product from your inventory.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(product)}
                          className="bg-black hover:bg-black/90 text-white"
                        >
                          Delete Product
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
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
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Warranty</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      No products found in inventory
                    </TableCell>
                  </TableRow>
                ) : (
                  data.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell>
                        <div className="flex items-center">
                          <Package className="mr-2 h-4 w-4" />
                          <div>
                            <div className="font-medium">{product.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {product.description}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{product.category}</TableCell>
                      <TableCell>
                        <div className="font-medium">
                          Tk {product.price.toLocaleString()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <span className="font-medium text-black">
                            {product.stock} units
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{product.warranty}</div>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(product)}
                            aria-label={`Edit ${product.name}`}
                            className="mobile-btn-sm md:h-9 md:w-9"
                          >
                            <Edit className="mobile-icon-sm md:h-4 md:w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                className="mobile-btn-sm md:h-9 md:w-9"
                              >
                                <Trash2 className="mobile-icon-sm md:h-4 md:w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Product</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete &ldquo;{product.name}&rdquo;? This action cannot be undone and will permanently remove the product from your inventory.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(product)}
                                  className="bg-black hover:bg-black/90 text-white"
                                >
                                  Delete Product
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}