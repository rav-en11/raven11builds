import { z } from 'zod';

// Product validation schema
export const CreateProductSchema = z.object({
  name: z
    .string()
    .min(1, "Please enter a product name")
    .max(255, "Product name is too long (maximum 255 characters)"),
  description: z
    .string()
    .max(1000, "Description is too long (maximum 1000 characters)")
    .optional()
    .nullable(),
  price: z
    .number()
    .min(0.01, "Please enter a valid price greater than 0")
    .max(9999999.99, "Price is too high (maximum 9,999,999.99)"),
  stock: z
    .number()
    .int("Stock quantity must be a whole number")
    .min(0, "Stock quantity cannot be negative")
    .max(999999, "Stock quantity is too high (maximum 999,999)"),
  category: z
    .string()
    .min(1, "Please select a category")
    .max(100, "Category name is too long (maximum 100 characters)"),
  warranty: z
    .string()
    .max(255, "Warranty information is too long (maximum 255 characters)")
    .optional()
    .nullable(),
});

// Update product schema (partial)
export const UpdateProductSchema = CreateProductSchema.partial();

// Customer validation schema
export const CreateCustomerSchema = z.object({
  name: z
    .string()
    .min(1, "Customer name is required")
    .max(255, "Customer name must be less than 255 characters"),
  email: z
    .string()
    .email("Please enter a valid email address")
    .max(255, "Email is too long"),
  phone: z
    .string()
    .max(50, "Phone number is too long")
    .optional(),
  address: z.object({
    street: z
      .string()
      .min(1, "Street address is required")
      .max(255, "Street address is too long"),
    city: z
      .string()
      .min(1, "City is required")
      .max(100, "City name is too long"),
    state: z
      .string()
      .min(1, "State is required")
      .max(100, "State name is too long"),
    zipCode: z
      .string()
      .min(1, "Zip code is required")
      .max(20, "Zip code is too long"),
    country: z
      .string()
      .min(1, "Country is required")
      .max(100, "Country name is too long"),
  }),
});

// Order validation schema
export const CreateOrderSchema = z.object({
  customerId: z
    .string()
    .min(1, "Customer is required"),
  items: z
    .array(z.object({
      productId: z.string().min(1, "Product is required"),
      quantity: z
        .number()
        .int()
        .positive("Quantity must be at least 1")
        .max(999999, "Quantity is too high"),
      price: z
        .number()
        .positive("Price must be positive")
        .max(9999999.99, "Price is too high"),
    }))
    .min(1, "At least one product is required"),
  billingAddress: z
    .string()
    .min(1, "Billing address is required")
    .max(500, "Billing address is too long"),
  shippingAddress: z
    .string()
    .min(1, "Shipping address is required")
    .max(500, "Shipping address is too long"),
});

// Update order schema (partial)
export const UpdateOrderSchema = CreateOrderSchema.partial();

// Export types
export type CreateProductFormData = z.infer<typeof CreateProductSchema>;
export type UpdateProductFormData = z.infer<typeof UpdateProductSchema>;
export type CreateCustomerFormData = z.infer<typeof CreateCustomerSchema>;
export type CreateOrderFormData = z.infer<typeof CreateOrderSchema>;