'use server'

import { db } from '@/lib/db'
import { productSchema, type ProductInput } from '@/lib/validations'
import { generateQRCode, generateProductQRData } from '@/lib/qr'
import { rupeesToCents, centsToRupees } from '@/lib/money'
import { revalidatePath } from 'next/cache'
import { nanoid } from 'nanoid'

export async function createProduct(input: ProductInput) {
  try {
    const validated = productSchema.parse(input)
    
    const qrCode = nanoid(12) // Generate unique QR code
    const qrData = generateProductQRData(qrCode)
    
    const product = await db.product.create({
      data: {
        name: validated.name,
        description: validated.description,
        barcode: validated.barcode,
        qrCode,
        price: rupeesToCents(validated.price),
        costPrice: validated.costPrice ? rupeesToCents(validated.costPrice) : null,
        gstRate: validated.gstRate,
        stock: validated.stock,
        minStock: validated.minStock,
        category: validated.category,
      },
    })

    // Create initial inventory movement if stock > 0
    if (validated.stock > 0) {
      await db.inventoryMovement.create({
        data: {
          productId: product.id,
          type: 'IN',
          quantity: validated.stock,
          reason: 'Initial stock',
        },
      })
    }

    revalidatePath('/inventory')
    revalidatePath('/dashboard')
    
    return { success: true, product }
  } catch (error) {
    console.error('Error creating product:', error)
    return { success: false, error: 'Failed to create product' }
  }
}

export async function updateProduct(id: string, input: ProductInput) {
  try {
    const validated = productSchema.parse(input)
    
    const currentProduct = await db.product.findUnique({
      where: { id },
      select: { stock: true },
    })

    if (!currentProduct) {
      return { success: false, error: 'Product not found' }
    }

    const product = await db.product.update({
      where: { id },
      data: {
        name: validated.name,
        description: validated.description,
        barcode: validated.barcode,
        price: rupeesToCents(validated.price),
        costPrice: validated.costPrice ? rupeesToCents(validated.costPrice) : null,
        gstRate: validated.gstRate,
        stock: validated.stock,
        minStock: validated.minStock,
        category: validated.category,
      },
    })

    // Create inventory movement if stock changed
    const stockDifference = validated.stock - centsToRupees(currentProduct.stock)
    if (stockDifference !== 0) {
      await db.inventoryMovement.create({
        data: {
          productId: id,
          type: stockDifference > 0 ? 'IN' : 'OUT',
          quantity: Math.abs(stockDifference),
          reason: 'Stock adjustment',
        },
      })
    }

    revalidatePath('/inventory')
    revalidatePath('/dashboard')
    
    return { success: true, product }
  } catch (error) {
    console.error('Error updating product:', error)
    return { success: false, error: 'Failed to update product' }
  }
}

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

export async function getProducts() {
  try {
    const products = await db.product.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    })

    return products.map(product => ({
      ...product,
      price: centsToRupees(product.price),
      costPrice: product.costPrice ? centsToRupees(product.costPrice) : null,
    }))
  } catch (error) {
    console.error('Error fetching products:', error)
    return []
  }
}

export async function getProductByQR(qrCode: string) {
  try {
    const product = await db.product.findUnique({
      where: { qrCode, isActive: true },
    })

    if (!product) return null

    return {
      ...product,
      price: centsToRupees(product.price),
      costPrice: product.costPrice ? centsToRupees(product.costPrice) : null,
    }
  } catch (error) {
    console.error('Error fetching product by QR:', error)
    return null
  }
}

export async function getLowStockProducts() {
  try {
    const products = await db.product.findMany({
      where: {
        isActive: true,
        stock: {
          lte: db.product.fields.minStock,
        },
      },
      orderBy: { stock: 'asc' },
    })

    return products.map(product => ({
      ...product,
      price: centsToRupees(product.price),
      costPrice: product.costPrice ? centsToRupees(product.costPrice) : null,
    }))
  } catch (error) {
    console.error('Error fetching low stock products:', error)
    return []
  }
}

export async function getUnsoldProducts() {
  try {
    const products = await db.product.findMany({
      where: {
        isActive: true,
        orderItems: {
          none: {},
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return products.map(product => ({
      ...product,
      price: centsToRupees(product.price),
      costPrice: product.costPrice ? centsToRupees(product.costPrice) : null,
    }))
  } catch (error) {
    console.error('Error fetching unsold products:', error)
    return []
  }
}