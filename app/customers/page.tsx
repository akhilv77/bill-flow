import { getCustomers } from '@/app/actions/customers'
import { CustomersTable } from './components/customers-table'
import { NewCustomerDialog } from './components/new-customer-dialog'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'

export default async function CustomersPage() {
  const customers = await getCustomers()

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Customer Management</h1>
        <NewCustomerDialog>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Customer
          </Button>
        </NewCustomerDialog>
      </div>

      <CustomersTable customers={customers} />
    </div>
  )
}