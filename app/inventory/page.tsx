import { getProducts } from '@/app/actions/products'
import { ProductsTable } from './components/products-table'
import { NewProductDialog } from './components/new-product-dialog'
import { Button } from '@/components/ui/button'
import { Plus, QrCode } from 'lucide-react'
import Link from 'next/link'

export default async function InventoryPage() {
  const products = await getProducts()

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Inventory Management</h1>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/inventory/qr-generator">
              <QrCode className="h-4 w-4 mr-2" />
              Generate QR Codes
            </Link>
          </Button>
          <NewProductDialog>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Product
            </Button>
          </NewProductDialog>
        </div>
      </div>

      <ProductsTable products={products} />
    </div>
  )
}