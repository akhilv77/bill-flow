'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { orderSchema, type OrderInput } from '@/lib/validations'
import { createOrder } from '@/app/actions/orders'
import { getProductByQR } from '@/app/actions/products'
import { calculateItemTotal, calculateOrderTotals } from '@/lib/tax'
import { formatMoney, rupeesToCents } from '@/lib/money'
import { toast } from 'sonner'
import { parseProductQRData } from '@/lib/qr'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { QRScanner } from '@/components/qr-scanner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Trash2, Plus, QrCode, ShoppingCart } from 'lucide-react'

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

interface CheckoutItem extends Product {
  quantity: number
}

interface CheckoutFormProps {
  products: Product[]
}

export function CheckoutForm({ products }: CheckoutFormProps) {
  const [items, setItems] = useState<CheckoutItem[]>([])
  const [customerName, setCustomerName] = useState('')
  const [discount, setDiscount] = useState(0)
  const [otherTaxRate, setOtherTaxRate] = useState(0)
  const [isLoading, setIsLoading] = useState(false)

  const handleQRScan = async (qrData: string) => {
    try {
      const parsed = parseProductQRData(qrData)
      if (!parsed) {
        toast.error('Invalid QR code format')
        return
      }

      const product = await getProductByQR(parsed.productId)
      if (!product) {
        toast.error('Product not found')
        return
      }

      addItem(product)
      toast.success(`Added ${product.name} to cart`)
    } catch (error) {
      toast.error('Error scanning QR code')
    }
  }

  const handleManualAdd = (productId: string) => {
    const product = products.find(p => p.id === productId)
    if (product) {
      addItem(product)
    }
  }

  const addItem = (product: Product) => {
    setItems(current => {
      const existing = current.find(item => item.id === product.id)
      if (existing) {
        if (existing.quantity >= product.stock) {
          toast.error('Insufficient stock')
          return current
        }
        return current.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      } else {
        if (product.stock <= 0) {
          toast.error('Product out of stock')
          return current
        }
        return [...current, { ...product, quantity: 1 }]
      }
    })
  }

  const updateQuantity = (productId: string, quantity: number) => {
    const product = products.find(p => p.id === productId)
    if (!product) return

    if (quantity > product.stock) {
      toast.error('Insufficient stock')
      return
    }

    setItems(current =>
      current.map(item =>
        item.id === productId
          ? { ...item, quantity }
          : item
      )
    )
  }

  const removeItem = (productId: string) => {
    setItems(current => current.filter(item => item.id !== productId))
  }

  const calculateTotals = () => {
    const orderItems = items.map(item => ({
      quantity: item.quantity,
      priceInCents: rupeesToCents(item.price),
      gstRate: item.gstRate,
    }))

    return calculateOrderTotals(
      orderItems,
      rupeesToCents(discount),
      otherTaxRate
    )
  }

  const totals = calculateTotals()

  const handleCheckout = async () => {
    if (items.length === 0) {
      toast.error('Please add items to cart')
      return
    }

    setIsLoading(true)
    try {
      const orderData: OrderInput = {
        customerName: customerName || undefined,
        items: items.map(item => ({
          productId: item.id,
          quantity: item.quantity,
        })),
        discount,
        otherTaxRate,
      }

      const result = await createOrder(orderData)
      if (result.success) {
        toast.success('Order created successfully!')
        setItems([])
        setCustomerName('')
        setDiscount(0)
        setOtherTaxRate(0)
      } else {
        toast.error(result.error || 'Failed to create order')
      }
    } catch (error) {
      toast.error('An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      {/* Left Column - Product Selection */}
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Add Products</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="manual" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="manual">Manual Selection</TabsTrigger>
                <TabsTrigger value="qr">QR Scanner</TabsTrigger>
              </TabsList>
              
              <TabsContent value="manual" className="space-y-4">
                <div className="flex gap-2">
                  <Select onValueChange={handleManualAdd}>
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Select a product..." />
                    </SelectTrigger>
                    <SelectContent>
                      {products.map(product => (
                        <SelectItem key={product.id} value={product.id}>
                          <div className="flex items-center justify-between w-full">
                            <span>{product.name}</span>
                            <span className="text-sm text-muted-foreground ml-2">
                              {formatMoney(rupeesToCents(product.price))} | Stock: {product.stock}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </TabsContent>
              
              <TabsContent value="qr">
                <QRScanner onScan={handleQRScan} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Cart Items */}
        {items.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Cart Items ({items.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {items.map(item => {
                  const itemCalc = calculateItemTotal(
                    item.quantity,
                    rupeesToCents(item.price),
                    item.gstRate
                  )
                  
                  return (
                    <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <h3 className="font-medium">{item.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary">{item.gstRate}% GST</Badge>
                          <span className="text-sm text-muted-foreground">
                            {formatMoney(rupeesToCents(item.price))} each
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min="1"
                          max={item.stock}
                          value={item.quantity}
                          onChange={(e) => updateQuantity(item.id, parseInt(e.target.value) || 1)}
                          className="w-20"
                        />
                        <span className="font-medium min-w-[80px] text-right">
                          {formatMoney(itemCalc.total)}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeItem(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Right Column - Order Summary */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Customer Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="customerName">Customer Name (Optional)</Label>
              <Input
                id="customerName"
                placeholder="Walk-in Customer"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>{formatMoney(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>GST:</span>
                <span>{formatMoney(totals.gstAmount)}</span>
              </div>
              
              {/* Discount Input */}
              <div className="flex justify-between items-center">
                <Label htmlFor="discount">Discount:</Label>
                <Input
                  id="discount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={discount}
                  onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                  className="w-24 text-right"
                  placeholder="0.00"
                />
              </div>
              
              {/* Other Taxes Input */}
              <div className="flex justify-between items-center">
                <Label htmlFor="otherTax">Other Tax (%):</Label>
                <Input
                  id="otherTax"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={otherTaxRate}
                  onChange={(e) => setOtherTaxRate(parseFloat(e.target.value) || 0)}
                  className="w-24 text-right"
                  placeholder="0"
                />
              </div>
              
              {totals.otherTaxes > 0 && (
                <div className="flex justify-between">
                  <span>Other Taxes:</span>
                  <span>{formatMoney(totals.otherTaxes)}</span>
                </div>
              )}
            </div>

            <Separator />
            
            <div className="flex justify-between font-bold text-lg">
              <span>Total:</span>
              <span>{formatMoney(totals.total)}</span>
            </div>

            <Button
              onClick={handleCheckout}
              disabled={items.length === 0 || isLoading}
              className="w-full"
              size="lg"
            >
              <ShoppingCart className="h-4 w-4 mr-2" />
              {isLoading ? 'Processing...' : 'Complete Order'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}