'use client'

import { forwardRef } from 'react'
import { Input } from '@/components/ui/input'
import { formatMoneyWithoutSymbol, parseMoneyInput } from '@/lib/money'

interface MoneyInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  value?: number // value in cents
  onChange?: (value: number) => void // receives value in cents
}

export const MoneyInput = forwardRef<HTMLInputElement, MoneyInputProps>(
  ({ value, onChange, ...props }, ref) => {
    const displayValue = value ? formatMoneyWithoutSymbol(value) : ''

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value
      const cents = parseMoneyInput(inputValue)
      onChange?.(cents)
    }

    return (
      <div className="relative">
        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
          ₹
        </span>
        <Input
          {...props}
          ref={ref}
          value={displayValue}
          onChange={handleChange}
          className="pl-8"
          placeholder="0.00"
        />
      </div>
    )
  }
)

MoneyInput.displayName = 'MoneyInput'