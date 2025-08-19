'use client'

import { useState } from 'react'
import { EditProductDialog } from './edit-product-dialog'
import { AddVariantDialog } from './add-variant-dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { MoreHorizontal, Edit, Trash2, Plus } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { deleteProduct, deleteProductVariant } from '@/app/actions/products'
import { toast } from 'sonner'
import { centsToRupees } from '@/lib/money'

type Product = {
  id: string
  name: string
  description: string | null
  category: string | null
  brand: string | null
  isActive: boolean
  createdAt: Date
  updatedAt: Date
  variants: ProductVariant[]
}

type ProductVariant = {
  id: string
  sku: string
  barcode: string | null
  qrCode: string | null
  size: string
  color: string
  price: number
  costPrice: number | null
  gstRate: number
  stock: number
  minStock: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

interface ProductsTableProps {
  products: Product[]
}

export function ProductsTable({ products }: ProductsTableProps) {
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

  const handleDeleteProduct = async (productId: string) => {
    try {
      const result = await deleteProduct(productId)
      if (result.success) {
        toast.success('Product deleted successfully')
        // Refresh the page or update the products list
        window.location.reload()
      } else {
        toast.error(result.error || 'Failed to delete product')
      }
    } catch (error) {
      toast.error('An unexpected error occurred')
    }
  }

  const handleDeleteVariant = async (variantId: string) => {
    try {
      const result = await deleteProductVariant(variantId)
      if (result.success) {
        toast.success('Product variant deleted successfully')
        // Refresh the page or update the products list
        window.location.reload()
      } else {
        toast.error(result.error || 'Failed to delete product variant')
      }
    } catch (error) {
      toast.error('An unexpected error occurred')
    }
  }

  const getStockStatus = (stock: number, minStock: number) => {
    if (stock === 0) return { status: 'out-of-stock', label: 'Out of Stock', color: 'destructive' }
    if (stock <= minStock) return { status: 'low-stock', label: 'Low Stock', color: 'warning' }
    return { status: 'in-stock', label: 'In Stock', color: 'default' }
  }

  return (
    <div className="space-y-4">
      {products.map((product) => (
        <div key={product.id} className="border rounded-lg p-4">
          {/* Product Header */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">{product.name}</h3>
              <div className="flex gap-2 mt-1">
                {product.category && (
                  <Badge variant="secondary">{product.category}</Badge>
                )}
                {product.brand && (
                  <Badge variant="outline">{product.brand}</Badge>
                )}
              </div>
              {product.description && (
                <p className="text-sm text-muted-foreground mt-1">{product.description}</p>
              )}
            </div>
            <div className="flex gap-2">
              <AddVariantDialog productId={product.id} productName={product.name}>
                <Button variant="outline" size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Variant
                </Button>
              </AddVariantDialog>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setEditingProduct(product)
                  setIsEditDialogOpen(true)
                }}
              >
                <Edit className="h-4 w-4 mr-2" />
                Edit Product
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={() => handleDeleteProduct(product.id)}
                    className="text-red-600"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Product
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Variants Table */}
          {product.variants.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Size</TableHead>
                  <TableHead>Color</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {product.variants.map((variant) => {
                  const stockStatus = getStockStatus(variant.stock, variant.minStock)
                  return (
                    <TableRow key={variant.id}>
                      <TableCell>{variant.size}</TableCell>
                      <TableCell>{variant.color}</TableCell>
                      <TableCell>₹{variant.price}</TableCell>
                      <TableCell>
                        <span className={stockStatus.status === 'out-of-stock' ? 'text-red-600' : ''}>
                          {variant.stock}
                        </span>
                        {variant.stock <= variant.minStock && (
                          <span className="text-xs text-muted-foreground ml-1">
                            (min: {variant.minStock})
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={stockStatus.color as any}>{stockStatus.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteVariant(variant.id)}
                            className="text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>No variants added yet.</p>
              <p className="text-sm">Add variants to start managing inventory.</p>
            </div>
          )}
        </div>
      ))}

      {/* Edit Product Dialog */}
      {editingProduct && (
        <EditProductDialog
          product={editingProduct}
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
        />
      )}


    </div>
  )
}