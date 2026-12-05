import React, { useState, useEffect } from 'react'
import { Service } from '../../types/invoice'
import { Modal } from '../common/Modal'

interface ServiceModalProps {
  isOpen: boolean
  onClose: () => void
  service?: Service | null
  onSave: (serviceData: Omit<Service, 'id'>) => void
}

export const ServiceModal: React.FC<ServiceModalProps> = ({
  isOpen,
  onClose,
  service,
  onSave,
}) => {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [defaultPrice, setDefaultPrice] = useState<number>(50000)
  const [defaultTax, setDefaultTax] = useState<number>(5)
  const [unit, setUnit] = useState<Service['unit']>('project')

  useEffect(() => {
    if (service) {
      setName(service.name)
      setDescription(service.description)
      setDefaultPrice(service.defaultPrice)
      setDefaultTax(service.defaultTax)
      setUnit(service.unit)
    } else {
      setName('')
      setDescription('')
      setDefaultPrice(50000)
      setDefaultTax(5)
      setUnit('project')
    }
  }, [service, isOpen])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    onSave({
      name: name.trim(),
      description: description.trim(),
      defaultPrice: Number(defaultPrice) || 0,
      defaultTax: Number(defaultTax) || 0,
      unit,
    })
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={service ? 'Edit Service' : 'Add New Service'}
      subtitle="Configure reusable software offerings for fast invoice population"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div>
          <label className="block text-zinc-700 dark:text-zinc-200 font-medium mb-1">
            Service Title *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Website Development"
            className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-zinc-950 dark:text-white focus:ring-2 focus:ring-brand-primary"
          />
        </div>

        <div>
          <label className="block text-zinc-700 dark:text-zinc-200 font-medium mb-1">
            Description &amp; Deliverables Scope
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. High-performance corporate website with Next.js, headless CMS, and SEO..."
            className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-zinc-950 dark:text-white focus:ring-2 focus:ring-brand-primary"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-zinc-700 dark:text-zinc-200 font-medium mb-1">
              Default Price (৳)
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={defaultPrice || ''}
              onChange={(e) => setDefaultPrice(parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-zinc-950 dark:text-white focus:ring-2 focus:ring-brand-primary font-mono"
            />
          </div>

          <div>
            <label className="block text-zinc-700 dark:text-zinc-200 font-medium mb-1">
              Default Tax %
            </label>
            <input
              type="number"
              min="0"
              max="100"
              step="any"
              value={defaultTax || ''}
              onChange={(e) => setDefaultTax(parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-zinc-950 dark:text-white focus:ring-2 focus:ring-brand-primary font-mono"
            />
          </div>

          <div>
            <label className="block text-zinc-700 dark:text-zinc-200 font-medium mb-1">
              Billing Unit
            </label>
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value as Service['unit'])}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-zinc-950 dark:text-white focus:ring-2 focus:ring-brand-primary"
            >
              <option value="project">Per Project</option>
              <option value="hour">Per Hour</option>
              <option value="month">Per Month</option>
              <option value="fixed">Fixed Rate</option>
              <option value="page">Per Page</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t border-zinc-100 dark:border-[#3b111a]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-zinc-600 dark:text-[#a69096] hover:bg-zinc-100 dark:hover:bg-[#220810] rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-brand-primary hover:bg-brand-hover text-white font-medium rounded-lg shadow-sm transition-colors"
          >
            {service ? 'Update Service' : 'Save Service'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
