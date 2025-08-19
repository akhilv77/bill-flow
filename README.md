# BillFlow CRM - Next.js 14 Billing & Inventory Management System

A complete production-ready billing and inventory CRM system built with Next.js 14, featuring QR code generation/scanning, real-time inventory tracking, and comprehensive financial management.

## Features

### 🏪 **Complete Inventory Management**
- Add, edit, and manage products with detailed information
- Track stock levels with low-stock alerts
- GST rate management per product
- Unique QR code generation for each product
- Category-based organization
- Cost price and selling price tracking

### 📱 **QR Code Integration**
- Generate QR codes for all products
- QR code scanner for quick product addition during checkout
- Printable QR code sheets for product labeling
- Unique QR identifiers for reliable scanning

### 🛒 **Advanced Billing System**
- Multiple ways to add products (manual selection or QR scanning)
- Real-time tax calculations (GST + additional taxes)
- Discount management
- Customer association (registered or walk-in)
- Complete order tracking with detailed line items

### 📊 **Comprehensive Dashboard**
- Total revenue and sales analytics
- Low stock alerts and notifications
- Unsold product tracking
- Recent orders overview
- Key performance indicators

### 👥 **Customer Management**
- Customer profiles with contact information
- Order history tracking
- Customer-specific analytics

### 📈 **Detailed Reports**
- Unsold products report
- Inventory movement tracking
- Sales analytics
- Stock level reports

### 💰 **Financial Features**
- Integer-based money handling (precision financial calculations)
- GST calculations and tracking
- Additional tax support
- Discount management
- Complete audit trail

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **UI**: shadcn/ui + Tailwind CSS
- **Forms**: React Hook Form + Zod validation
- **QR Codes**: qrcode + qr-scanner
- **Charts**: Recharts
- **State Management**: React Server Components + Server Actions

## Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL database
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd billflow-crm
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Update the `.env` file with your database connection string:
   ```
   DATABASE_URL="postgresql://username:password@localhost:5432/billflow_crm?schema=public"
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma client
   npx prisma generate
   
   # Run database migrations
   npx prisma db push
   
   # Optional: Seed the database
   npx prisma db seed
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
├── app/                          # Next.js App Router pages
│   ├── actions/                  # Server Actions
│   │   ├── products.ts           # Product CRUD operations
│   │   ├── orders.ts             # Order management
│   │   ├── customers.ts          # Customer management
│   │   └── inventory.ts          # Inventory movements
│   ├── dashboard/                # Dashboard page
│   ├── inventory/                # Inventory management
│   │   └── qr-generator/         # QR code generation
│   ├── checkout/                 # Billing/checkout system
│   ├── orders/                   # Order history
│   ├── customers/                # Customer management
│   └── reports/                  # Analytics and reports
├── components/                   # Reusable UI components
│   ├── ui/                       # shadcn/ui components
│   ├── nav-sidebar.tsx           # Navigation sidebar
│   ├── qr-scanner.tsx            # QR code scanner component
│   └── ...
├── lib/                          # Utility libraries
│   ├── db.ts                     # Database connection
│   ├── money.ts                  # Money handling utilities
│   ├── tax.ts                    # Tax calculation utilities
│   ├── qr.ts                     # QR code utilities
│   ├── validations.ts            # Zod schemas
│   └── utils.ts                  # General utilities
├── prisma/                       # Database schema and migrations
│   └── schema.prisma             # Prisma schema
└── ...
```

## Database Schema

### Core Tables

- **Products**: Product information, pricing, GST rates, stock levels
- **Orders**: Order headers with totals and customer information  
- **OrderItems**: Individual line items with quantities and calculations
- **Customers**: Customer profiles and contact information
- **InventoryMovements**: Stock movement tracking (IN/OUT/ADJUSTMENT)
- **TaxConfig**: Configurable tax rates

### Key Features

- Integer-based money storage (cents) for precision
- Row-level security ready
- Comprehensive audit trails
- Foreign key relationships for data integrity

## API Design

### Server Actions

All data operations use Next.js Server Actions for type-safe, server-side operations:

- `createProduct()`, `updateProduct()`, `deleteProduct()`
- `createOrder()`, `getOrders()`, `getDashboardStats()`
- `createCustomer()`, `getCustomers()`
- `createInventoryMovement()`, `getInventoryMovements()`

### Data Validation

All inputs are validated using Zod schemas:
- Type-safe form handling
- Server-side validation
- Consistent error handling

## Key Components

### QR Code System
- **Generation**: Unique QR codes for each product
- **Scanning**: Real-time QR code scanning for quick checkout
- **Printing**: Printable QR code sheets

### Money Handling
- Integer-based calculations (cents) to avoid floating-point errors
- Formatted display with proper currency symbols
- Tax calculations with precision

### Tax Management
- GST rate per product
- Additional tax support
- Automatic tax calculations
- Tax reporting and tracking

## Production Considerations

### Performance
- Server-side rendering with RSC
- Optimized database queries
- Lazy loading for large datasets

### Security
- Server Actions for secure data operations
- Input validation with Zod
- SQL injection prevention with Prisma

### Scalability
- Modular component architecture
- Efficient database schema
- Caching strategies ready for implementation

## License

This project is licensed under the MIT License - see the LICENSE file for details.