import React from 'react'
import { CurrencyCode, InvoiceItem, Service } from '../../types/invoice'
import { formatCurrency } from '../../services/currency'
import { Trash2, Sparkles } from 'lucide-react'

interface InvoiceItemRowProps {
  item: InvoiceItem
  index: number
  currency: CurrencyCode
  availableServices: Service[]
  onChange: (updatedItem: InvoiceItem) => void
  onRemove: () => void
}

export const InvoiceItemRow: React.FC<InvoiceItemRowProps> = ({
  item,
  index,
  currency,
  availableServices,
  onChange,
  onRemove,
}) => {
  const handleFieldChange = (field: keyof InvoiceItem, value: unknown) => {
    const updated = { ...item, [field]: value }

    const qty = Number(field === 'quantity' ? value : updated.quantity) || 0
    const price = Number(field === 'unitPrice' ? value : updated.unitPrice) || 0
    const base = qty * price

    let disc = 0
    const discType = field === 'discountType' ? value : updated.discountType
    const discVal = Number(field === 'discountValue' ? value : updated.discountValue) || 0

    if (discType === 'percentage') {
      disc = (base * discVal) / 100
    } else {
      disc = discVal
    }

    updated.amount = Math.max(0, base - disc)
    onChange(updated)
  }

  const handleSelectService = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const serviceId = e.target.value
    if (!serviceId) return

    const srv = availableServices.find((s) => s.id === serviceId)
    if (!srv) return

    const base = item.quantity * srv.defaultPrice
    let disc = 0
    if (item.discountType === 'percentage') {
      disc = (base * item.discountValue) / 100
    } else {
      disc = item.discountValue
    }

    onChange({
      ...item,
      description: `${srv.name}${srv.description ? ` — ${srv.description}` : ''}`,
      unitPrice: srv.defaultPrice,
      taxPercentage: srv.defaultTax,
      amount: Math.max(0, base - disc),
    })
  }

  return (
    <div className="p-3 sm:p-4 bg-white dark:bg-[#15060b] rounded-xl border border-zinc-200 dark:border-[#3b111a] space-y-3 transition-all hover:border-zinc-300 dark:hover:border-[#5a1c2a]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono font-bold text-zinc-400">
          #{String(index + 1).padStart(2, '0')}
        </span>

        {availableServices.length > 0 && (
          <div className="flex items-center gap-1.5 ml-auto">
            <Sparkles className="w-3.5 h-3.5 text-brand-primary" />
            <select
              value=""
              onChange={handleSelectService}
              className="text-[11px] py-1 px-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-md text-zinc-600 dark:text-zinc-200 focus:ring-1 focus:ring-brand-primary cursor-pointer"
            >
              <option value="">Insert from Service Catalog...</option>
              {availableServices.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({formatCurrency(s.defaultPrice, currency)})
                </option>
              ))}
            </select>
          </div>
        )}

        <button
          type="button"
          onClick={onRemove}
          className="text-zinc-400 hover:text-rose-500 p-1 rounded-md transition-colors"
          title="Remove item"
          aria-label="Remove item"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div>
        <label className="block text-[11px] font-medium text-zinc-500 dark:text-[#a69096] mb-1">
          Item / Service Description
        </label>
        <textarea
          rows={2}
          value={item.description}
          onChange={(e) => handleFieldChange('description', e.target.value)}
          placeholder="e.g. Full-stack React & Next.js web application with PostgreSQL database..."
          required
          className="w-full px-3 py-1.5 text-xs bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-zinc-950 dark:text-white focus:ring-2 focus:ring-brand-primary"
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 items-end">
        <div>
          <label className="block text-[11px] font-medium text-zinc-500 dark:text-[#a69096] mb-1">
            Qty
          </label>
          <input
            type="number"
            min="0.01"
            step="any"
            value={item.quantity || ''}
            onChange={(e) => handleFieldChange('quantity', parseFloat(e.target.value) || 0)}
            className="w-full px-2.5 py-1.5 text-xs font-mono bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-zinc-950 dark:text-white focus:ring-2 focus:ring-brand-primary text-center"
          />
        </div>

        <div>
          <label className="block text-[11px] font-medium text-zinc-500 dark:text-[#a69096] mb-1">
            Price ({currency})
          </label>
          <input
            type="number"
            min="0"
            step="any"
            value={item.unitPrice || ''}
            onChange={(e) => handleFieldChange('unitPrice', parseFloat(e.target.value) || 0)}
            className="w-full px-2.5 py-1.5 text-xs font-mono bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-zinc-950 dark:text-white focus:ring-2 focus:ring-brand-primary text-right"
          />
        </div>

        <div>
          <label className="block text-[11px] font-medium text-zinc-500 dark:text-[#a69096] mb-1">
            Discount
          </label>
          <div className="flex">
            <input
              type="number"
              min="0"
              step="any"
              value={item.discountValue || ''}
              onChange={(e) => handleFieldChange('discountValue', parseFloat(e.target.value) || 0)}
              className="w-full min-w-0 px-2 py-1.5 text-xs font-mono bg-zinc-50 dark:bg-[#1a060c] border border-r-0 border-zinc-200 dark:border-[#4b1622] rounded-l-lg text-zinc-950 dark:text-white focus:ring-2 focus:ring-brand-primary text-right"
            />
            <select
              value={item.discountType}
              onChange={(e) => handleFieldChange('discountType', e.target.value as 'percentage' | 'fixed')}
              className="px-1.5 py-1.5 text-[10px] font-medium bg-zinc-100 dark:bg-[#2a0b13] border border-zinc-200 dark:border-[#4b1622] rounded-r-lg text-zinc-700 dark:text-zinc-200"
            >
              <option value="percentage">%</option>
              <option value="fixed">{currency}</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-zinc-500 dark:text-[#a69096] mb-1">
            Tax %
          </label>
          <input
            type="number"
            min="0"
            max="100"
            step="any"
            value={item.taxPercentage || ''}
            onChange={(e) => handleFieldChange('taxPercentage', parseFloat(e.target.value) || 0)}
            className="w-full px-2.5 py-1.5 text-xs font-mono bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-zinc-950 dark:text-white focus:ring-2 focus:ring-brand-primary text-center"
          />
        </div>

        <div className="col-span-2 sm:col-span-1">
          <label className="block text-[11px] font-medium text-zinc-500 dark:text-[#a69096] mb-1 text-right">
            Amount
          </label>
          <div className="px-2.5 py-1.5 text-xs font-mono font-bold text-zinc-950 dark:text-white bg-zinc-100 dark:bg-[#1a060c] rounded-lg text-right truncate">
            {formatCurrency(item.amount, currency)}
          </div>
        </div>
      </div>
    </div>
  )
}
