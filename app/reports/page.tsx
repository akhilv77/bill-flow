import { getUnsoldProducts } from '@/app/actions/products'
import { getInventoryMovements } from '@/app/actions/inventory'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { UnsoldProductsTable } from './components/unsold-products-table'
import { InventoryMovementsTable } from './components/inventory-movements-table'

export default async function ReportsPage() {
  const [unsoldProducts, inventoryMovements] = await Promise.all([
    getUnsoldProducts(),
    getInventoryMovements(),
  ])

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Reports</h1>
      </div>

      <Tabs defaultValue="unsold" className="space-y-6">
        <TabsList>
          <TabsTrigger value="unsold">Unsold Products</TabsTrigger>
          <TabsTrigger value="movements">Inventory Movements</TabsTrigger>
        </TabsList>

        <TabsContent value="unsold">
          <Card>
            <CardHeader>
              <CardTitle>Unsold Products Report</CardTitle>
              <p className="text-sm text-muted-foreground">
                Products that have never been sold since creation
              </p>
            </CardHeader>
            <CardContent>
              <UnsoldProductsTable products={unsoldProducts} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="movements">
          <Card>
            <CardHeader>
              <CardTitle>Inventory Movements</CardTitle>
              <p className="text-sm text-muted-foreground">
                Track all stock movements including sales and restocking
              </p>
            </CardHeader>
            <CardContent>
              <InventoryMovementsTable movements={inventoryMovements} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}