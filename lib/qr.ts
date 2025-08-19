import QRCode from 'qrcode'

export async function generateQRCode(data: string): Promise<string> {
  try {
    const qrDataURL = await QRCode.toDataURL(data, {
      width: 200,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    })
    return qrDataURL
  } catch (error) {
    console.error('Error generating QR code:', error)
    throw new Error('Failed to generate QR code')
  }
}

export function generateProductQRData(productId: string): string {
  return JSON.stringify({
    type: 'product',
    id: productId,
    timestamp: Date.now(),
  })
}

export function parseProductQRData(qrData: string): { productId: string } | null {
  try {
    const data = JSON.parse(qrData)
    if (data.type === 'product' && data.id) {
      return { productId: data.id }
    }
    return null
  } catch (error) {
    console.error('Error parsing QR data:', error)
    return null
  }
}