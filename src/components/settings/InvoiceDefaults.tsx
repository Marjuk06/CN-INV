import React, { useState, useEffect } from 'react'
import { CurrencyCode, InvoiceSettings, InvoiceTemplateId } from '../../types/invoice'
import { useInvoice } from '../../context/InvoiceContext'
import { Sliders, Hash, Percent, FileText, Save } from 'lucide-react'

export const InvoiceDefaults: React.FC = () => {
  const { settings, updateSettings } = useInvoice()
  const [localSettings, setLocalSettings] = useState<InvoiceSettings>(settings)
  const [isDirty, setIsDirty] = useState(false)

  useEffect(() => {
    setLocalSettings(settings)
    setIsDirty(false)
  }, [settings])

  const handleFieldChange = (field: keyof InvoiceSettings, value: unknown) => {
    setLocalSettings(prev => ({ ...prev, [field]: value }))
    setIsDirty(true)
  }

  const handleSave = () => {
    if (isDirty) {
      updateSettings(localSettings)
      setIsDirty(false)
    }
  }

  return (
    <div className="bg-white dark:bg-[#15060b] rounded-2xl border border-zinc-200 dark:border-[#3b111a] p-6 space-y-6 shadow-xs">
      <div>
        <h3 className="text-base font-bold text-zinc-950 dark:text-white">
          Invoice Defaults &amp; Preferences
        </h3>
        <p className="text-xs text-zinc-500 dark:text-[#a69096] mt-0.5">
          Pre-populate recurring terms, tax rates, currency, and numbering sequences
        </p>
      </div>

      {/* Numbering Sequence */}
      <div className="p-4 bg-zinc-50 dark:bg-[#1a060c] rounded-xl border border-zinc-200 dark:border-[#4b1622] space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-200 flex items-center gap-1.5">
          <Hash className="w-4 h-4 text-brand-primary" />
          Automatic Invoice Numbering
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block text-zinc-700 dark:text-zinc-200 font-medium mb-1">
              Prefix
            </label>
            <input
              type="text"
              value={localSettings.invoicePrefix}
              onChange={(e) => handleFieldChange('invoicePrefix', e.target.value.toUpperCase())}
              placeholder="INV"
              className="w-full px-3 py-2 bg-white dark:bg-[#15060b] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-zinc-950 dark:text-white focus:ring-2 focus:ring-brand-primary font-mono font-bold"
            />
          </div>

          <div>
            <label className="block text-zinc-700 dark:text-zinc-200 font-medium mb-1">
              Year Format
            </label>
            <select
              value={localSettings.yearFormat}
              onChange={(e) => handleFieldChange('yearFormat', e.target.value as 'YYYY' | 'YY')}
              className="w-full px-3 py-2 bg-white dark:bg-[#15060b] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-zinc-950 dark:text-white focus:ring-2 focus:ring-brand-primary font-mono"
            >
              <option value="YYYY">YYYY (e.g. 2026)</option>
              <option value="YY">YY (e.g. 26)</option>
            </select>
          </div>

          <div>
            <label className="block text-zinc-700 dark:text-zinc-200 font-medium mb-1">
              Next Sequence Number
            </label>
            <input
              type="number"
              min="1"
              value={localSettings.nextInvoiceNumber}
              onChange={(e) => handleFieldChange('nextInvoiceNumber', parseInt(e.target.value) || 1)}
              className="w-full px-3 py-2 bg-white dark:bg-[#15060b] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-zinc-950 dark:text-white focus:ring-2 focus:ring-brand-primary font-mono"
            />
          </div>
        </div>

        <div className="text-[11px] text-zinc-500 pt-1">
          Next generated invoice will be formatted as:{' '}
          <strong className="font-mono text-brand-primary dark:text-rose-400">
            {localSettings.invoicePrefix}-{localSettings.yearFormat === 'YY' ? '26' : '2026'}-
            {String(localSettings.nextInvoiceNumber).padStart(3, '0')}
          </strong>
        </div>
      </div>

      {/* Currency & Tax */}
      <div className="space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-200 flex items-center gap-1.5">
          <Percent className="w-4 h-4 text-brand-primary" />
          Currency &amp; Taxation
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block text-zinc-700 dark:text-zinc-200 font-medium mb-1">
              Default Currency
            </label>
            <select
              value={localSettings.defaultCurrency}
              onChange={(e) => handleFieldChange('defaultCurrency', e.target.value as CurrencyCode)}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-zinc-950 dark:text-white focus:ring-2 focus:ring-brand-primary font-semibold"
            >
              <option value="BDT">BDT (৳) — Bangladeshi Taka</option>
              <option value="USD">USD ($) — US Dollar</option>
              <option value="EUR">EUR (€) — Euro</option>
              <option value="GBP">GBP (£) — British Pound</option>
            </select>
          </div>

          <div>
            <label className="block text-zinc-700 dark:text-zinc-200 font-medium mb-1">
              Default Tax Label
            </label>
            <input
              type="text"
              value={localSettings.defaultTaxLabel}
              onChange={(e) => handleFieldChange('defaultTaxLabel', e.target.value)}
              placeholder="VAT"
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-zinc-950 dark:text-white focus:ring-2 focus:ring-brand-primary"
            />
          </div>

          <div>
            <label className="block text-zinc-700 dark:text-zinc-200 font-medium mb-1">
              Default Tax Rate %
            </label>
            <input
              type="number"
              min="0"
              max="100"
              step="any"
              value={localSettings.defaultTaxRate}
              onChange={(e) => handleFieldChange('defaultTaxRate', parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-zinc-950 dark:text-white focus:ring-2 focus:ring-brand-primary font-mono"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-zinc-700 dark:text-zinc-200 font-medium mb-1">
              Default Payment Terms
            </label>
            <input
              type="text"
              value={localSettings.defaultPaymentTerms}
              onChange={(e) => handleFieldChange('defaultPaymentTerms', e.target.value)}
              placeholder="Due within 7 days from invoice date"
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-zinc-950 dark:text-white focus:ring-2 focus:ring-brand-primary"
            />
          </div>

          <div>
            <label className="block text-zinc-700 dark:text-zinc-200 font-medium mb-1">
              Default Invoice Template
            </label>
            <select
              value={localSettings.defaultTemplate}
              onChange={(e) => handleFieldChange('defaultTemplate', e.target.value as InvoiceTemplateId)}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-zinc-950 dark:text-white focus:ring-2 focus:ring-brand-primary"
            >
              <option value="modern">Marjuk Modern (Default)</option>
              <option value="classic">Classic Executive</option>
              <option value="minimal">Clean Minimal</option>
              <option value="corporate">Corporate Studio</option>
              <option value="dark-accent">Burgundy Dark Accent</option>
            </select>
          </div>
        </div>
      </div>

      {/* Notes & Terms */}
      <div className="pt-4 border-t border-zinc-100 dark:border-[#3b111a] space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-200 flex items-center gap-1.5">
          <FileText className="w-4 h-4 text-brand-primary" />
          Standard Notes &amp; Legal Terms
        </h4>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block text-zinc-700 dark:text-zinc-200 font-medium mb-1">
              Default Customer Note
            </label>
            <textarea
              rows={2}
              value={localSettings.defaultNotes}
              onChange={(e) => handleFieldChange('defaultNotes', e.target.value)}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-zinc-950 dark:text-white focus:ring-2 focus:ring-brand-primary"
            />
          </div>

          <div>
            <label className="block text-zinc-700 dark:text-zinc-200 font-medium mb-1">
              Default Terms &amp; Conditions
            </label>
            <textarea
              rows={4}
              value={localSettings.defaultTerms}
              onChange={(e) => handleFieldChange('defaultTerms', e.target.value)}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-zinc-950 dark:text-white focus:ring-2 focus:ring-brand-primary"
            />
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-zinc-200 dark:border-[#3b111a] flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          disabled={!isDirty}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-brand-primary hover:bg-brand-hover disabled:bg-zinc-300 dark:disabled:bg-[#2a0b13] text-white text-sm font-bold rounded-xl shadow-xs transition-colors"
        >
          <Save className="w-4 h-4" />
          <span>Save Changes</span>
        </button>
      </div>
    </div>
  )
}

