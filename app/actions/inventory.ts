'use server'

import { db } from '@/lib/db'
import { inventoryMovementSchema, type InventoryMovementInput } from '@/lib/validations'
import { revalidatePath } from 'next/cache'

export async function createInventoryMovement(input: InventoryMovementInput) {
  try {
    const validated = inventoryMovementSchema.parse(input)
    
    const result = await db.$transaction(async (tx) => {
      const movement = await tx.inventoryMovement.create({
        data: {
          productId: validated.productId,
          type: validated.type,
          quantity: validated.quantity,
          reason: validated.reason,
          reference: validated.reference,
        },
      })

      // Update product stock
      const stockChange = validated.type === 'OUT' 
        ? -validated.quantity 
        : validated.quantity

      await tx.product.update({
        where: { id: validated.productId },
        data: {
          stock: {
            increment: stockChange,
          },
        },
      })

      return movement
    })

    revalidatePath('/inventory')
    revalidatePath('/dashboard')
    
    return { success: true, movement: result }
  } catch (error) {
    console.error('Error creating inventory movement:', error)
    return { success: false, error: 'Failed to create inventory movement' }
  }
}

export async function getInventoryMovements() {
  try {
    const movements = await db.inventoryMovement.findMany({
      include: {
        product: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    return movements
  } catch (error) {
    console.error('Error fetching inventory movements:', error)
    return []
  }
}

export async function getProductMovements(productId: string) {
  try {
    const movements = await db.inventoryMovement.findMany({
      where: { productId },
      include: {
        product: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    return movements
  } catch (error) {
    console.error('Error fetching product movements:', error)
    return []
  }
}