import { getProducts } from '@/app/actions/products'
import { QRGeneratorGrid } from './components/qr-generator-grid'

export default async function QRGeneratorPage() {
  const products = await getProducts()

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">QR Code Generator</h1>
          <p className="text-muted-foreground">
            Generate and print QR codes for all your products
          </p>
        </div>
      </div>

      <QRGeneratorGrid products={products} />
    </div>
  )
}