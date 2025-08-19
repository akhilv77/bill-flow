'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { generateQRCode, generateProductQRData } from '@/lib/qr'
import { formatMoney } from '@/lib/money'
import { Printer, Download } from 'lucide-react'
import { toast } from 'sonner'

type Product = {
  id: string
  name: string
  qrCode: string
  price: number
  gstRate: number
}

interface QRGeneratorGridProps {
  products: Product[]
}

interface ProductWithQR extends Product {
  qrCodeImage: string
}

export function QRGeneratorGrid({ products }: QRGeneratorGridProps) {
  const [productsWithQR, setProductsWithQR] = useState<ProductWithQR[]>([])
  const [isGenerating, setIsGenerating] = useState(false)

  useEffect(() => {
    generateAllQRCodes()
  }, [products])

  const generateAllQRCodes = async () => {
    setIsGenerating(true)
    try {
      const productsWithQRCodes = await Promise.all(
        products.map(async (product) => {
          const qrData = generateProductQRData(product.qrCode)
          const qrCodeImage = await generateQRCode(qrData)
          return {
            ...product,
            qrCodeImage,
          }
        })
      )
      setProductsWithQR(productsWithQRCodes)
    } catch (error) {
      console.error('Error generating QR codes:', error)
      toast.error('Failed to generate QR codes')
    } finally {
      setIsGenerating(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  if (isGenerating) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Generating QR codes...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end gap-2 print:hidden">
        <Button onClick={handlePrint}>
          <Printer className="h-4 w-4 mr-2" />
          Print QR Codes
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 print:grid-cols-4">
        {productsWithQR.map((product) => (
          <Card key={product.id} className="print:break-inside-avoid">
            <CardContent className="p-4 text-center space-y-2">
              <div className="aspect-square bg-white p-2 rounded border">
                <img 
                  src={product.qrCodeImage} 
                  alt={`QR Code for ${product.name}`}
                  className="w-full h-full object-contain"
                />
              </div>
              
              <div className="space-y-1">
                <h3 className="font-medium text-sm line-clamp-2">
                  {product.name}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {formatMoney(Math.round(product.price * 100))}
                </p>
                <p className="text-xs text-muted-foreground">
                  GST: {product.gstRate}%
                </p>
                <p className="text-xs font-mono bg-muted px-2 py-1 rounded">
                  {product.qrCode}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {productsWithQR.length === 0 && (
        <div className="text-center py-16">
          <p className="text-muted-foreground">No products found</p>
        </div>
      )}

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          
          .print\\:grid-cols-4,
          .print\\:grid-cols-4 * {
            visibility: visible;
          }
          
          .print\\:break-inside-avoid {
            break-inside: avoid;
            page-break-inside: avoid;
          }
          
          .print\\:hidden {
            display: none !important;
          }
          
          @page {
            margin: 0.5in;
            size: A4;
          }
        }
      `}</style>
    </div>
  )
}