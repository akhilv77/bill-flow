import { getProducts } from '@/app/actions/products'
import { ProductsTable } from './components/products-table'
import { NewProductDialog } from './components/new-product-dialog'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'

export default async function InventoryPage() {
  const products = await getProducts()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventory Management</h1>
          <p className="text-muted-foreground">
            Create products and add variants (sizes, colors, etc.) with individual pricing and stock levels.
          </p>
        </div>
        <NewProductDialog>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </Button>
        </NewProductDialog>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-12">
          <div className="mx-auto w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-4">
            <Plus className="h-12 w-12 text-muted-foreground" />
          </div>
          <h3 className="text-md font-semibold mb-2">No products yet</h3>
          <p className="text-muted-foreground mb-4 text-sm">
            Get started by adding your first product and its variants.
          </p>
          <NewProductDialog>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Product
            </Button>
          </NewProductDialog>
        </div>
      ) : (
        <ProductsTable products={products} />
      )}
    </div>
  )
}