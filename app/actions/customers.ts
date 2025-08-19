'use server'

import { db } from '@/lib/db'
import { customerSchema, type CustomerInput } from '@/lib/validations'
import { revalidatePath } from 'next/cache'

export async function createCustomer(input: CustomerInput) {
  try {
    const validated = customerSchema.parse(input)
    
    const customer = await db.customer.create({
      data: {
        name: validated.name,
        email: validated.email || null,
        phone: validated.phone,
        address: validated.address,
      },
    })

    revalidatePath('/customers')
    
    return { success: true, customer }
  } catch (error) {
    console.error('Error creating customer:', error)
    return { success: false, error: 'Failed to create customer' }
  }
}

export async function updateCustomer(id: string, input: CustomerInput) {
  try {
    const validated = customerSchema.parse(input)
    
    const customer = await db.customer.update({
      where: { id },
      data: {
        name: validated.name,
        email: validated.email || null,
        phone: validated.phone,
        address: validated.address,
      },
    })

    revalidatePath('/customers')
    
    return { success: true, customer }
  } catch (error) {
    console.error('Error updating customer:', error)
    return { success: false, error: 'Failed to update customer' }
  }
}

export async function getCustomers() {
  try {
    const customers = await db.customer.findMany({
      include: {
        orders: {
          take: 5,
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: {
            orders: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return customers
  } catch (error) {
    console.error('Error fetching customers:', error)
    return []
  }
}

export async function getCustomer(id: string) {
  try {
    const customer = await db.customer.findUnique({
      where: { id },
      include: {
        orders: {
          include: {
            orderItems: {
              include: {
                product: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    })

    return customer
  } catch (error) {
    console.error('Error fetching customer:', error)
    return null
  }
}