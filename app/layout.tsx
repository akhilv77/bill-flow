import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { NavSidebar } from '@/components/nav-sidebar'
import { Toaster } from '@/components/ui/sonner'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'BillFlow CRM - Inventory & Billing System',
  description: 'Complete billing and inventory management system with QR code support',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="flex min-h-screen bg-gray-50">
          <NavSidebar />
          <main className="flex-1 p-8">
            {children}
          </main>
        </div>
        <Toaster />
      </body>
    </html>
  )
}