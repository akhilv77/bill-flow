'use client'

import { ColumnDef } from '@tanstack/react-table'
import { DataTable } from '@/components/ui/data-table'
import { Badge } from '@/components/ui/badge'
import { formatMoney } from '@/lib/money'
import { format } from 'date-fns'

type Product = {
  id: string
  name: string
  description: string | null
  price: number
  costPrice: number | null
  gstRate: number
  stock: number
  category: string | null
  createdAt: Date
}

interface UnsoldProductsTableProps {
  products: Product[]
}

export function UnsoldProductsTable({ products }: UnsoldProductsTableProps) {
  const columns: ColumnDef<Product>[] = [
    {
      accessorKey: 'name',
      header: 'Product Name',
      cell: ({ row }) => {
        const product = row.original
        return (
          <div className="space-y-1">
            <div className="font-medium">{product.name}</div>
            {product.description && (
              <div className="text-sm text-muted-foreground">
                {product.description}
              </div>
            )}
            {product.category && (
              <Badge variant="secondary" className="text-xs">
                {product.category}
              </Badge>
            )}
          </div>
        )
      },
    },
    {
      accessorKey: 'price',
      header: 'Price',
      cell: ({ row }) => {
        const product = row.original
        return (
          <div className="space-y-1">
            <div className="font-medium">
              {formatMoney(Math.round(product.price * 100))}
            </div>
            {product.costPrice && (
              <div className="text-sm text-muted-foreground">
                Cost: {formatMoney(Math.round(product.costPrice * 100))}
              </div>
            )}
          </div>
        )
      },
    },
    {
      accessorKey: 'gstRate',
      header: 'GST',
      cell: ({ row }) => `${row.original.gstRate}%`,
    },
    {
      accessorKey: 'stock',
      header: 'Current Stock',
      cell: ({ row }) => (
        <div className="font-medium">{row.original.stock}</div>
      ),
    },
    {
      accessorKey: 'createdAt',
      header: 'Added On',
      cell: ({ row }) => {
        const date = row.original.createdAt
        return format(new Date(date), 'MMM dd, yyyy')
      },
    },
  ]

  return (
    <DataTable 
      columns={columns} 
      data={products}
      searchKey="name"
      searchPlaceholder="Search unsold products..."
    />
  )
}