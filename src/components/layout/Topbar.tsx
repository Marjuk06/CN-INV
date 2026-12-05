import React from 'react'
import { useTheme } from '../../context/ThemeContext'
import { NavTab } from './Sidebar'
import { Menu, Sun, Moon, Plus } from 'lucide-react'

interface TopbarProps {
  currentTab: NavTab
  onOpenMobileMenu: () => void
  onCreateInvoice: () => void
}

export const Topbar: React.FC<TopbarProps> = ({
  currentTab,
  onOpenMobileMenu,
  onCreateInvoice,
}) => {
  const { theme, toggleTheme } = useTheme()

  const titles: Record<NavTab, { title: string; subtitle: string }> = {
    dashboard: { title: 'Dashboard', subtitle: 'Overview & metrics' },
    invoices: { title: 'Invoices', subtitle: 'Invoice management' },
    customers: { title: 'Customers', subtitle: 'Client profiles' },
    services: { title: 'Services Catalog', subtitle: 'Development offerings' },
    mail: { title: 'Client Mail', subtitle: 'Domain, hosting & live updates' },
    templates: { title: 'Invoice Templates', subtitle: 'A4 design gallery' },
    settings: { title: 'Settings', subtitle: 'System preferences' },
  }

  const { title, subtitle } = titles[currentTab] || { title: 'Workspace', subtitle: '' }

  return (
    <header className="no-print h-16 bg-white/80 dark:bg-[#15060b]/85 backdrop-blur-xl border-b border-zinc-200/70 dark:border-[#3b111a] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 text-zinc-500 hover:text-zinc-800 dark:hover:text-[#fcf8f9] rounded-lg hover:bg-zinc-100 dark:hover:bg-[#220810]"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h2 className="text-sm sm:text-base font-bold text-zinc-950 dark:text-white leading-tight">
            {title}
          </h2>
          <p className="text-[11px] text-zinc-400 hidden sm:block leading-none mt-0.5">
            {subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 text-zinc-500 hover:text-zinc-800 dark:hover:text-slate-200 rounded-xl hover:bg-zinc-100 dark:hover:bg-[#220810] transition-colors"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? (
            <Moon className="w-4 h-4 text-brand-primary" />
          ) : (
            <Sun className="w-4 h-4 text-amber-500" />
          )}
        </button>

        <button
          type="button"
          onClick={onCreateInvoice}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-brand-primary hover:bg-brand-hover text-white text-xs font-semibold rounded-xl shadow-sm shadow-brand-glow transition-all hover:shadow"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">New Invoice</span>
        </button>
      </div>
    </header>
  )
}
