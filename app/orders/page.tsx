import { getOrders } from '@/app/actions/orders'
import { OrdersTable } from './components/orders-table'

export default async function OrdersPage() {
  const orders = await getOrders()

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Orders</h1>
      </div>

      <OrdersTable orders={orders} />
    </div>
  )
}