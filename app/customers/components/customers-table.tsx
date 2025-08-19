'use client'

import { ColumnDef } from '@tanstack/react-table'
import { DataTable } from '@/components/ui/data-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { format } from 'date-fns'
import { Edit, Eye } from 'lucide-react'

type Customer = {
  id: string
  name: string
  email: string | null
  phone: string | null
  address: string | null
  createdAt: Date
  _count: {
    orders: number
  }
}

interface CustomersTableProps {
  customers: Customer[]
}

export function CustomersTable({ customers }: CustomersTableProps) {
  const columns: ColumnDef<Customer>[] = [
    {
      accessorKey: 'name',
      header: 'Customer Name',
      cell: ({ row }) => {
        const customer = row.original
        return (
          <div>
            <div className="font-medium">{customer.name}</div>
            {customer.email && (
              <div className="text-sm text-muted-foreground">
                {customer.email}
              </div>
            )}
          </div>
        )
      },
    },
    {
      accessorKey: 'phone',
      header: 'Contact',
      cell: ({ row }) => {
        const customer = row.original
        return (
          <div className="space-y-1">
            {customer.phone && (
              <div className="font-medium">{customer.phone}</div>
            )}
            {customer.address && (
              <div className="text-sm text-muted-foreground">
                {customer.address}
              </div>
            )}
          </div>
        )
      },
    },
    {
      accessorKey: '_count.orders',
      header: 'Orders',
      cell: ({ row }) => {
        const orderCount = row.original._count.orders
        return (
          <Badge variant={orderCount > 0 ? 'default' : 'secondary'}>
            {orderCount} orders
          </Badge>
        )
      },
    },
    {
      accessorKey: 'createdAt',
      header: 'Joined',
      cell: ({ row }) => {
        const date = row.original.createdAt
        return format(new Date(date), 'MMM dd, yyyy')
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const customer = row.original
        
        return (
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Eye className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm">
              <Edit className="h-4 w-4" />
            </Button>
          </div>
        )
      },
    },
  ]

  return (
    <DataTable 
      columns={columns} 
      data={customers}
      searchKey="name"
      searchPlaceholder="Search customers..."
    />
  )
}