'use server'

import { db } from '@/lib/db'
import { productSchema, productVariantSchema, type ProductInput, type ProductVariantInput } from '@/lib/validations'
import { generateQRCode, generateProductQRData } from '@/lib/qr'
import { rupeesToCents, centsToRupees } from '@/lib/money'
import { revalidatePath } from 'next/cache'
import { nanoid } from 'nanoid'

// Create a new product (without variants)
export async function createProduct(input: ProductInput) {
  try {
    const validated = productSchema.parse(input)
    
    const product = await db.product.create({
      data: {
        name: validated.name,
        description: validated.description,
        category: validated.category,
        brand: validated.brand,
      },
    })

    revalidatePath('/inventory')
    revalidatePath('/dashboard')
    
    return { success: true, product }
  } catch (error) {
    console.error('Error creating product:', error)
    return { success: false, error: 'Failed to create product' }
  }
}

// Create a product variant
export async function createProductVariant(input: ProductVariantInput) {
  try {
    const validated = productVariantSchema.parse(input)
    
    // Generate QR code if not provided
    const qrCode = validated.qrCode || nanoid(12)
    
    // Generate a simple SKU if not provided (using size and color)
    const sku = validated.sku || `${validated.size}-${validated.color}-${nanoid(4)}`
    
    const variant = await db.productVariant.create({
      data: {
        productId: validated.productId,
        sku,
        barcode: validated.barcode,
        qrCode,
        size: validated.size,
        color: validated.color,
        price: rupeesToCents(validated.price),
        costPrice: validated.costPrice ? rupeesToCents(validated.costPrice) : null,
        gstRate: validated.gstRate,
        stock: validated.stock,
        minStock: validated.minStock,
      },
      include: {
        product: true,
      },
    })

    // Create initial inventory movement if stock > 0
    if (validated.stock > 0) {
      await db.inventoryMovement.create({
        data: {
          variantId: variant.id,
          type: 'IN',
          quantity: validated.stock,
          reason: 'Initial stock',
        },
      })
    }

    revalidatePath('/inventory')
    revalidatePath('/dashboard')
    
    return { success: true, variant }
  } catch (error) {
    console.error('Error creating product variant:', error)
    return { success: false, error: 'Failed to create product variant' }
  }
}

// Update a product
export async function updateProduct(id: string, input: ProductInput) {
  try {
    const validated = productSchema.parse(input)
    
    const product = await db.product.update({
      where: { id },
      data: {
        name: validated.name,
        description: validated.description,
        category: validated.category,
        brand: validated.brand,
      },
    })

    revalidatePath('/inventory')
    revalidatePath('/dashboard')
    
    return { success: true, product }
  } catch (error) {
    console.error('Error updating product:', error)
    return { success: false, error: 'Failed to update product' }
  }
}

// Update a product variant
export async function updateProductVariant(id: string, input: ProductVariantInput) {
  try {
    const validated = productVariantSchema.parse(input)
    
    const currentVariant = await db.productVariant.findUnique({
      where: { id },
      select: { stock: true },
    })

    if (!currentVariant) {
      return { success: false, error: 'Product variant not found' }
    }

    // Generate a simple SKU if not provided (using size and color)
    const sku = validated.sku || `${validated.size}-${validated.color}-${nanoid(4)}`

    const variant = await db.productVariant.update({
      where: { id },
      data: {
        sku,
        barcode: validated.barcode,
        qrCode: validated.qrCode,
        size: validated.size,
        color: validated.color,
        price: rupeesToCents(validated.price),
        costPrice: validated.costPrice ? rupeesToCents(validated.costPrice) : null,
        gstRate: validated.gstRate,
        stock: validated.stock,
        minStock: validated.minStock,
      },
      include: {
        product: true,
      },
    })

    // Create inventory movement if stock changed
    const stockDifference = validated.stock - currentVariant.stock
    if (stockDifference !== 0) {
      await db.inventoryMovement.create({
        data: {
          variantId: id,
          type: stockDifference > 0 ? 'IN' : 'OUT',
          quantity: Math.abs(stockDifference),
          reason: 'Stock adjustment',
        },
      })
    }

    revalidatePath('/inventory')
    revalidatePath('/dashboard')
    
    return { success: true, variant }
  } catch (error) {
    console.error('Error updating product variant:', error)
    return { success: false, error: 'Failed to update product variant' }
  }
}

// Delete a product (soft delete)
export async function deleteProduct(id: string) {
  try {
    await db.product.update({
      where: { id },
      data: { isActive: false },
    })

    revalidatePath('/inventory')
    revalidatePath('/dashboard')
    
    return { success: true }
  } catch (error) {
    console.error('Error deleting product:', error)
    return { success: false, error: 'Failed to delete product' }
  }
}

// Delete a product variant (soft delete)
export async function deleteProductVariant(id: string) {
  try {
    await db.productVariant.update({
      where: { id },
      data: { isActive: false },
    })

    revalidatePath('/inventory')
    revalidatePath('/dashboard')
    
    return { success: true }
  } catch (error) {
    console.error('Error deleting product variant:', error)
    return { success: false, error: 'Failed to delete product variant' }
  }
}

// Get all products with their variants
export async function getProducts() {
  try {
    const products = await db.product.findMany({
      where: { isActive: true },
      include: {
        variants: {
          where: { isActive: true },
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return products.map(product => ({
      ...product,
      variants: product.variants.map(variant => ({
        ...variant,
        price: centsToRupees(variant.price),
        costPrice: variant.costPrice ? centsToRupees(variant.costPrice) : null,
      })),
    }))
  } catch (error) {
    console.error('Error fetching products:', error)
    return []
  }
}

// Get product by QR code
export async function getProductByQR(qrCode: string) {
  try {
    const variant = await db.productVariant.findUnique({
      where: { qrCode, isActive: true },
      include: {
        product: true,
      },
    })

    if (!variant) return null

    return {
      ...variant,
      price: centsToRupees(variant.price),
      costPrice: variant.costPrice ? centsToRupees(variant.costPrice) : null,
    }
  } catch (error) {
    console.error('Error fetching product by QR:', error)
    return null
  }
}

// Get low stock variants
export async function getLowStockVariants() {
  try {
    const variants = await db.productVariant.findMany({
      where: {
        isActive: true,
        stock: {
          lte: db.productVariant.fields.minStock,
        },
      },
      include: {
        product: true,
      },
      orderBy: { stock: 'asc' },
    })

    return variants.map(variant => ({
      ...variant,
      price: centsToRupees(variant.price),
      costPrice: variant.costPrice ? centsToRupees(variant.costPrice) : null,
    }))
  } catch (error) {
    console.error('Error fetching low stock variants:', error)
    return []
  }
}

// Get unsold variants
export async function getUnsoldVariants() {
  try {
    const variants = await db.productVariant.findMany({
      where: {
        isActive: true,
        orderItems: {
          none: {},
        },
      },
      include: {
        product: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    return variants.map(variant => ({
      ...variant,
      price: centsToRupees(variant.price),
      costPrice: variant.costPrice ? centsToRupees(variant.costPrice) : null,
    }))
  } catch (error) {
    console.error('Error fetching unsold variants:', error)
    return []
  }
}