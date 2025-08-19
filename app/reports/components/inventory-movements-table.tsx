'use client'

import { ColumnDef } from '@tanstack/react-table'
import { DataTable } from '@/components/ui/data-table'
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'
import { ArrowDown, ArrowUp, RotateCcw } from 'lucide-react'

type InventoryMovement = {
  id: string
  type: 'IN' | 'OUT' | 'ADJUSTMENT'
  quantity: number
  reason: string | null
  reference: string | null
  createdAt: Date
  product: {
    id: string
    name: string
    price: number
  }
}

interface InventoryMovementsTableProps {
  movements: InventoryMovement[]
}

export function InventoryMovementsTable({ movements }: InventoryMovementsTableProps) {
  const columns: ColumnDef<InventoryMovement>[] = [
    {
      accessorKey: 'product',
      header: 'Product',
      cell: ({ row }) => {
        const movement = row.original
        return (
          <div className="font-medium">{movement.product.name}</div>
        )
      },
    },
    {
      accessorKey: 'type',
      header: 'Type',
      cell: ({ row }) => {
        const type = row.original.type
        const typeConfig = {
          IN: { 
            label: 'Stock In', 
            color: 'bg-green-100 text-green-800',
            icon: ArrowUp
          },
          OUT: { 
            label: 'Stock Out', 
            color: 'bg-red-100 text-red-800',
            icon: ArrowDown
          },
          ADJUSTMENT: { 
            label: 'Adjustment', 
            color: 'bg-blue-100 text-blue-800',
            icon: RotateCcw
          },
        }
        
        const config = typeConfig[type]
        const Icon = config.icon
        
        return (
          <Badge className={`${config.color} flex items-center gap-1 w-fit`}>
            <Icon className="h-3 w-3" />
            {config.label}
          </Badge>
        )
      },
    },
    {
      accessorKey: 'quantity',
      header: 'Quantity',
      cell: ({ row }) => {
        const movement = row.original
        const isNegative = movement.type === 'OUT' || 
          (movement.type === 'ADJUSTMENT' && movement.quantity < 0)
        
        return (
          <div className={`font-medium ${
            isNegative ? 'text-red-600' : 'text-green-600'
          }`}>
            {isNegative ? '-' : '+'}{Math.abs(movement.quantity)}
          </div>
        )
      },
    },
    {
      accessorKey: 'reason',
      header: 'Reason',
      cell: ({ row }) => {
        const movement = row.original
        return (
          <div>
            <div className="font-medium">
              {movement.reason || 'No reason specified'}
            </div>
            {movement.reference && (
              <div className="text-sm text-muted-foreground font-mono">
                Ref: {movement.reference}
              </div>
            )}
          </div>
        )
      },
    },
    {
      accessorKey: 'createdAt',
      header: 'Date & Time',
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
      data={movements}
      searchKey="product"
      searchPlaceholder="Search by product name..."
    />
  )
}