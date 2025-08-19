import { CheckoutForm } from './components/checkout-form'
import { getProducts } from '@/app/actions/products'

export default async function CheckoutPage() {
  const products = await getProducts()

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Checkout</h1>
      </div>

      <CheckoutForm products={products} />
    </div>
  )
}