import { z } from 'zod'

export const productSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  description: z.string().optional(),
  category: z.string().optional(),
  brand: z.string().optional(),
})

export const productVariantSchema = z.object({
  productId: z.string().min(1, 'Product is required'),
  sku: z.string().optional(),
  barcode: z.string().optional(),
  qrCode: z.string().optional(),
  size: z.string().min(1, 'Size is required'),
  color: z.string().min(1, 'Color is required'),
  price: z.number().min(0, 'Price must be non-negative'),
  costPrice: z.number().min(0, 'Cost price must be non-negative').optional(),
  gstRate: z.number().min(0).max(100, 'GST rate must be between 0 and 100'),
  stock: z.number().min(0, 'Stock must be non-negative'),
  minStock: z.number().min(0, 'Minimum stock must be non-negative'),
})

export const customerSchema = z.object({
  name: z.string().min(1, 'Customer name is required'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().optional(),
  address: z.string().optional(),
})

export const orderItemSchema = z.object({
  productId: z.string().min(1, 'Product is required'),
  variantId: z.string().min(1, 'Product variant is required'),
  quantity: z.number().min(1, 'Quantity must be at least 1'),
})

export const orderSchema = z.object({
  customerId: z.string().optional(),
  customerName: z.string().optional(),
  items: z.array(orderItemSchema).min(1, 'At least one item is required'),
  discount: z.number().min(0, 'Discount must be non-negative').optional(),
  otherTaxRate: z.number().min(0).max(100, 'Tax rate must be between 0 and 100').optional(),
})

export const inventoryMovementSchema = z.object({
  variantId: z.string().min(1, 'Product variant is required'),
  type: z.enum(['IN', 'OUT', 'ADJUSTMENT']),
  quantity: z.number().min(1, 'Quantity must be positive'),
  reason: z.string().optional(),
  reference: z.string().optional(),
})

export type ProductInput = z.infer<typeof productSchema>
export type ProductVariantInput = z.infer<typeof productVariantSchema>
export type CustomerInput = z.infer<typeof customerSchema>
export type OrderInput = z.infer<typeof orderSchema>
export type InventoryMovementInput = z.infer<typeof inventoryMovementSchema>