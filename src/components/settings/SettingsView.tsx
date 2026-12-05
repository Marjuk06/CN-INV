import React, { useState } from 'react'
import { CompanyProfile } from './CompanyProfile'
import { PaymentMethods } from './PaymentMethods'
import { InvoiceDefaults } from './InvoiceDefaults'
import { EmailSettings } from './EmailSettings'
import { DataBackup } from './DataBackup'
import { Building2, CreditCard, Sliders, Mail, Database } from 'lucide-react'

type SettingsTab = 'company' | 'payment' | 'defaults' | 'email' | 'data'

export const SettingsView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('company')

  const tabs: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { id: 'company', label: 'Company Profile', icon: <Building2 className="w-4 h-4" /> },
    { id: 'payment', label: 'Payment Methods', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'defaults', label: 'Invoice Defaults', icon: <Sliders className="w-4 h-4" /> },
    { id: 'email', label: 'Email Delivery', icon: <Mail className="w-4 h-4" /> },
    { id: 'data', label: 'Data & Backup', icon: <Database className="w-4 h-4" /> },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-zinc-950 dark:text-white">
          Workspace Settings
        </h1>
        <p className="text-xs text-zinc-500 dark:text-[#a69096] mt-0.5">
          Configure business credentials, payment details, billing rules, and data portability
        </p>
      </div>

      {/* Tabs navigation */}
      <div className="flex gap-2 overflow-x-auto pb-1 border-b border-zinc-200 dark:border-[#3b111a]">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all border-b-2 whitespace-nowrap ${
              activeTab === tab.id
                ? 'border-brand-primary text-brand-primary dark:text-rose-400 bg-brand-light/50 dark:bg-rose-950/30'
                : 'border-transparent text-zinc-600 dark:text-[#a69096] hover:text-zinc-950 dark:hover:text-[#fcf8f9] hover:bg-zinc-100 dark:hover:bg-[#220810]'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div>
        {activeTab === 'company' && <CompanyProfile />}
        {activeTab === 'payment' && <PaymentMethods />}
        {activeTab === 'defaults' && <InvoiceDefaults />}
        {activeTab === 'email' && <EmailSettings />}
        {activeTab === 'data' && <DataBackup />}
      </div>
    </div>
  )
}
