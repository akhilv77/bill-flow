'use client'

import { ColumnDef } from '@tanstack/react-table'
import { DataTable } from '@/components/ui/data-table'
import { Badge } from '@/components/ui/badge'
import { formatMoney } from '@/lib/money'
import { format } from 'date-fns'

type Order = {
  id: string
  orderNumber: string
  customerId: string | null
  customerName: string | null
  subtotal: number
  gstAmount: number
  otherTaxes: number
  discount: number
  totalAmount: number
  status: 'PENDING' | 'COMPLETED' | 'CANCELLED' | 'REFUNDED'
  createdAt: Date
  updatedAt: Date
  customer: {
    id: string
    name: string
    email: string | null
    phone: string | null
  } | null
  orderItems: Array<{
    id: string
    quantity: number
    price: number
    gstAmount: number
    total: number
    product: {
      id: string
      name: string
      price: number
    }
  }>
}

interface OrdersTableProps {
  orders: Order[]
}

export function OrdersTable({ orders }: OrdersTableProps) {
  const columns: ColumnDef<Order>[] = [
    {
      accessorKey: 'orderNumber',
      header: 'Order #',
      cell: ({ row }) => (
        <div className="font-mono font-medium">
          {row.original.orderNumber}
        </div>
      ),
    },
    {
      accessorKey: 'customer',
      header: 'Customer',
      cell: ({ row }) => {
        const order = row.original
        const customerName = order.customerName || order.customer?.name || 'Walk-in Customer'
        return (
          <div>
            <div className="font-medium">{customerName}</div>
            {order.customer?.phone && (
              <div className="text-sm text-muted-foreground">
                {order.customer.phone}
              </div>
            )}
          </div>
        )
      },
    },
    {
      accessorKey: 'orderItems',
      header: 'Items',
      cell: ({ row }) => {
        const items = row.original.orderItems
        const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
        return (
          <div>
            <div className="font-medium">{totalItems} items</div>
            <div className="text-sm text-muted-foreground">
              {items.slice(0, 2).map(item => item.product.name).join(', ')}
              {items.length > 2 && `, +${items.length - 2} more`}
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: 'totalAmount',
      header: 'Total',
      cell: ({ row }) => {
        const order = row.original
        return (
          <div>
            <div className="font-medium">
              {formatMoney(Math.round(order.totalAmount * 100))}
            </div>
            <div className="text-sm text-muted-foreground">
              GST: {formatMoney(Math.round(order.gstAmount * 100))}
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.original.status
        const statusColors = {
          PENDING: 'bg-yellow-100 text-yellow-800',
          COMPLETED: 'bg-green-100 text-green-800',
          CANCELLED: 'bg-red-100 text-red-800',
          REFUNDED: 'bg-blue-100 text-blue-800',
        }
        
        return (
          <Badge className={statusColors[status]}>
            {status}
          </Badge>
        )
      },
    },
    {
      accessorKey: 'createdAt',
      header: 'Date',
      cell: ({ row }) => {
        const date = row.original.createdAt
        return (
          <div>
            <div className="font-medium">
              {format(new Date(date), 'MMM dd, yyyy')}
            </div>
            <div className="text-sm text-muted-foreground">
              {format(new Date(date), 'hh:mm a')}
            </div>
          </div>
        )
      },
    },
  ]

  return (
    <DataTable 
      columns={columns} 
      data={orders}
      searchKey="orderNumber"
      searchPlaceholder="Search orders..."
    />
  )
}