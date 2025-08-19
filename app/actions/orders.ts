'use server'

import { db } from '@/lib/db'
import { orderSchema, type OrderInput } from '@/lib/validations'
import { calculateItemTotal, calculateOrderTotals } from '@/lib/tax'
import { rupeesToCents, centsToRupees } from '@/lib/money'
import { revalidatePath } from 'next/cache'
import { nanoid } from 'nanoid'

export async function createOrder(input: OrderInput) {
  try {
    const validated = orderSchema.parse(input)
    
    // Start a transaction
    const result = await db.$transaction(async (tx) => {
      // Fetch products with current stock
      const products = await tx.product.findMany({
        where: {
          id: { in: validated.items.map(item => item.productId) },
          isActive: true,
        },
      })

      if (products.length !== validated.items.length) {
        throw new Error('Some products not found or inactive')
      }

      // Check stock availability
      for (const item of validated.items) {
        const product = products.find(p => p.id === item.productId)
        if (!product || product.stock < item.quantity) {
          throw new Error(`Insufficient stock for ${product?.name || 'product'}`)
        }
      }

      // Calculate totals
      const orderItems = validated.items.map(item => {
        const product = products.find(p => p.id === item.productId)!
        const itemCalc = calculateItemTotal(item.quantity, product.price, product.gstRate)
        
        return {
          productId: item.productId,
          quantity: item.quantity,
          price: product.price,
          gstRate: product.gstRate,
          gstAmount: itemCalc.gstAmount,
          total: itemCalc.total,
        }
      })

      const discountInCents = validated.discount ? rupeesToCents(validated.discount) : 0
      const otherTaxRate = validated.otherTaxRate || 0
      
      const totals = calculateOrderTotals(
        orderItems.map(item => ({
          quantity: item.quantity,
          priceInCents: item.price,
          gstRate: item.gstRate,
        })),
        discountInCents,
        otherTaxRate
      )

      // Create order
      const order = await tx.order.create({
        data: {
          orderNumber: `ORD-${nanoid(8)}`,
          customerId: validated.customerId,
          customerName: validated.customerName,
          subtotal: totals.subtotal,
          gstAmount: totals.gstAmount,
          otherTaxes: totals.otherTaxes,
          discount: discountInCents,
          totalAmount: totals.total,
          status: 'COMPLETED',
          orderItems: {
            create: orderItems,
          },
        },
        include: {
          orderItems: {
            include: {
              product: true,
            },
          },
        },
      })

      // Update stock and create inventory movements
      for (const item of validated.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        })

        await tx.inventoryMovement.create({
          data: {
            productId: item.productId,
            type: 'OUT',
            quantity: item.quantity,
            reason: 'Sale',
            reference: order.id,
          },
        })
      }

      return order
    })

    revalidatePath('/dashboard')
    revalidatePath('/inventory')
    revalidatePath('/orders')
    
    return { success: true, order: result }
  } catch (error) {
    console.error('Error creating order:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to create order' 
    }
  }
}

export async function getOrders() {
  try {
    const orders = await db.order.findMany({
      include: {
        customer: true,
        orderItems: {
          include: {
            product: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return orders.map(order => ({
      ...order,
      subtotal: centsToRupees(order.subtotal),
      gstAmount: centsToRupees(order.gstAmount),
      otherTaxes: centsToRupees(order.otherTaxes),
      discount: centsToRupees(order.discount),
      totalAmount: centsToRupees(order.totalAmount),
      orderItems: order.orderItems.map(item => ({
        ...item,
        price: centsToRupees(item.price),
        gstAmount: centsToRupees(item.gstAmount),
        total: centsToRupees(item.total),
      })),
    }))
  } catch (error) {
    console.error('Error fetching orders:', error)
    return []
  }
}

export async function getDashboardStats() {
  try {
    const [
      totalOrders,
      totalRevenue,
      lowStockCount,
      unsoldCount,
    ] = await Promise.all([
      db.order.count({
        where: { status: 'COMPLETED' },
      }),
      db.order.aggregate({
        where: { status: 'COMPLETED' },
        _sum: { totalAmount: true },
      }),
      db.productVariant.count({
        where: {
          isActive: true,
          stock: {
            lte: db.productVariant.fields.minStock,
          },
        },
      }),
      db.productVariant.count({
        where: {
          isActive: true,
          orderItems: {
            none: {},
          },
        },
      }),
    ])

    return {
      totalOrders,
      totalRevenue: centsToRupees(totalRevenue._sum.totalAmount || 0),
      lowStockCount,
      unsoldCount,
    }
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return {
      totalOrders: 0,
      totalRevenue: 0,
      lowStockCount: 0,
      unsoldCount: 0,
    }
  }
}

export async function getRecentOrders() {
  try {
    const orders = await db.order.findMany({
      take: 10,
      include: {
        customer: true,
        orderItems: {
          include: {
            product: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return orders.map(order => ({
      ...order,
      subtotal: centsToRupees(order.subtotal),
      gstAmount: centsToRupees(order.gstAmount),
      otherTaxes: centsToRupees(order.otherTaxes),
      discount: centsToRupees(order.discount),
      totalAmount: centsToRupees(order.totalAmount),
    }))
  } catch (error) {
    console.error('Error fetching recent orders:', error)
    return []
  }
}