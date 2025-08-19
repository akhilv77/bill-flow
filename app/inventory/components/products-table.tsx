'use client'

import { useState } from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { DataTable } from '@/components/ui/data-table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatMoney } from '@/lib/money'
import { Edit, Trash2, QrCode, AlertTriangle } from 'lucide-react'
import { EditProductDialog } from './edit-product-dialog'
import { deleteProduct } from '@/app/actions/products'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

type Product = {
  id: string
  name: string
  description: string | null
  barcode: string | null
  qrCode: string
  price: number
  costPrice: number | null
  gstRate: number
  stock: number
  minStock: number
  category: string | null
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

interface ProductsTableProps {
  products: Product[]
}

export function ProductsTable({ products }: ProductsTableProps) {
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)

  const handleDelete = async (id: string) => {
    const result = await deleteProduct(id)
    if (result.success) {
      toast.success('Product deleted successfully')
    } else {
      toast.error(result.error || 'Failed to delete product')
    }
  }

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
            <div className="font-medium">{formatMoney(Math.round(product.price * 100))}</div>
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
      header: 'Stock',
      cell: ({ row }) => {
        const product = row.original
        const isLowStock = product.stock <= product.minStock
        
        return (
          <div className="flex items-center gap-2">
            {isLowStock && <AlertTriangle className="h-4 w-4 text-orange-500" />}
            <span className={isLowStock ? 'text-orange-500 font-medium' : ''}>
              {product.stock}
            </span>
            <span className="text-sm text-muted-foreground">
              (min: {product.minStock})
            </span>
          </div>
        )
      },
    },
    {
      accessorKey: 'barcode',
      header: 'Codes',
      cell: ({ row }) => {
        const product = row.original
        return (
          <div className="space-y-1">
            {product.barcode && (
              <div className="text-sm">Barcode: {product.barcode}</div>
            )}
            <div className="flex items-center gap-1">
              <QrCode className="h-3 w-3" />
              <span className="text-xs font-mono">{product.qrCode}</span>
            </div>
          </div>
        )
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const product = row.original
        
        return (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditingProduct(product)}
            >
              <Edit className="h-4 w-4" />
            </Button>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Product</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete "{product.name}"? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => handleDelete(product.id)}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )
      },
    },
  ]

  return (
    <div>
      <DataTable 
        columns={columns} 
        data={products}
        searchKey="name"
        searchPlaceholder="Search products..."
      />
      
      {editingProduct && (
        <EditProductDialog
          product={editingProduct}
          open={!!editingProduct}
          onOpenChange={(open) => !open && setEditingProduct(null)}
        />
      )}
    </div>
  )
}