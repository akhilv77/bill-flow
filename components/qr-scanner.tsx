'use client'

import { useEffect, useRef, useState } from 'react'
import QrScanner from 'qr-scanner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Camera, CameraOff } from 'lucide-react'

interface QRScannerProps {
  onScan: (data: string) => void
  className?: string
}

export function QRScanner({ onScan, className }: QRScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [scanner, setScanner] = useState<QrScanner | null>(null)
  const [isScanning, setIsScanning] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!videoRef.current) return

    const qrScanner = new QrScanner(
      videoRef.current,
      (result) => {
        onScan(result.data)
      },
      {
        highlightScanRegion: true,
        highlightCodeOutline: true,
      }
    )

    setScanner(qrScanner)

    return () => {
      qrScanner.destroy()
    }
  }, [onScan])

  const startScanning = async () => {
    if (!scanner) return
    
    try {
      setError(null)
      await scanner.start()
      setIsScanning(true)
    } catch (err) {
      setError('Camera access denied or not available')
      console.error('Scanner error:', err)
    }
  }

  const stopScanning = () => {
    if (scanner) {
      scanner.stop()
      setIsScanning(false)
    }
  }

  return (
    <Card className={`p-4 ${className}`}>
      <div className="space-y-4">
        <div className="aspect-square bg-muted rounded-lg overflow-hidden relative">
          <video
            ref={videoRef}
            className="w-full h-full object-cover"
            style={{ display: isScanning ? 'block' : 'none' }}
          />
          {!isScanning && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <Camera className="h-16 w-16 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">
                  Click start to begin scanning
                </p>
              </div>
            </div>
          )}
        </div>
        
        {error && (
          <div className="text-sm text-destructive bg-destructive/10 p-2 rounded">
            {error}
          </div>
        )}

        <div className="flex gap-2">
          {!isScanning ? (
            <Button onClick={startScanning} className="flex-1">
              <Camera className="h-4 w-4 mr-2" />
              Start Scanner
            </Button>
          ) : (
            <Button onClick={stopScanning} variant="outline" className="flex-1">
              <CameraOff className="h-4 w-4 mr-2" />
              Stop Scanner
            </Button>
          )}
        </div>
      </div>
    </Card>
  )
}