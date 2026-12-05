import React from 'react'
import { NavTab } from './Sidebar'
import { LayoutDashboard, FileText, Plus, Users, Settings } from 'lucide-react'

interface MobileBottomNavProps {
  currentTab: NavTab
  onNavigate: (tab: NavTab) => void
  onCreateInvoice: () => void
  invoiceCount: number
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentTab,
  onNavigate,
  onCreateInvoice,
  invoiceCount,
}) => {
  return (
    <nav
      aria-label="Mobile navigation"
      className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#15060b]/95 backdrop-blur-xl border-t border-zinc-200/80 dark:border-[#3b111a] px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(0,0,0,0.08)]"
    >
      <div className="grid grid-cols-5 items-center max-w-md mx-auto">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl text-[10px] font-semibold transition-colors ${
            currentTab === 'dashboard'
              ? 'text-brand-primary dark:text-rose-300'
              : 'text-zinc-500 dark:text-[#a69096]'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('invoices')}
          className={`relative flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl text-[10px] font-semibold transition-colors ${
            currentTab === 'invoices'
              ? 'text-brand-primary dark:text-rose-300'
              : 'text-zinc-500 dark:text-[#a69096]'
          }`}
        >
          <div className="relative">
            <FileText className="w-5 h-5" />
            {invoiceCount > 0 && (
              <span className="absolute -top-1 -right-2 px-1 min-w-[14px] h-3.5 rounded-full bg-brand-primary text-white text-[9px] font-mono flex items-center justify-center">
                {invoiceCount}
              </span>
            )}
          </div>
          <span>Invoices</span>
        </button>

        {/* Center Create FAB */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={onCreateInvoice}
            aria-label="Create new invoice"
            className="w-11 h-11 -mt-5 rounded-2xl bg-brand-primary hover:bg-brand-hover text-white flex items-center justify-center shadow-lg shadow-brand-glow ring-4 ring-white dark:ring-[#0d0406] transition-transform active:scale-95"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('customers')}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl text-[10px] font-semibold transition-colors ${
            currentTab === 'customers'
              ? 'text-brand-primary dark:text-rose-300'
              : 'text-zinc-500 dark:text-[#a69096]'
          }`}
        >
          <Users className="w-5 h-5" />
          <span>Clients</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl text-[10px] font-semibold transition-colors ${
            currentTab === 'settings'
              ? 'text-brand-primary dark:text-rose-300'
              : 'text-zinc-500 dark:text-[#a69096]'
          }`}
        >
          <Settings className="w-5 h-5" />
          <span>Settings</span>
        </button>
      </div>
    </nav>
  )
}
