import React, { useState } from 'react'
import { Sidebar, NavTab } from './Sidebar'
import { Topbar } from './Topbar'
import { MobileBottomNav } from './MobileBottomNav'
import { useInvoice } from '../../context/InvoiceContext'

interface AppShellProps {
  currentTab: NavTab
  onNavigate: (tab: NavTab) => void
  onCreateInvoice: () => void
  children: React.ReactNode
}

export const AppShell: React.FC<AppShellProps> = ({
  currentTab,
  onNavigate,
  onCreateInvoice,
  children,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { invoices } = useInvoice()

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#fcfafa] dark:bg-[#0d0406] text-zinc-900 dark:text-[#fcf8f9] transition-colors duration-200 print:!bg-white print:!bg-none print:!text-black">
      {/* Sidebar */}
      <div className="print:hidden"><Sidebar
        currentTab={currentTab}
        onNavigate={onNavigate}
        onCreateInvoice={onCreateInvoice}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      /></div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden print:h-auto print:overflow-visible">
        <div className="print:hidden shrink-0">
          <Topbar
            currentTab={currentTab}
            onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
            onCreateInvoice={onCreateInvoice}
          />
        </div>

        <main className="flex-1 overflow-y-auto p-4 pb-24 sm:p-6 sm:pb-24 lg:p-8 lg:pb-8 max-w-7xl w-full mx-auto print:overflow-visible print:p-0 print:max-w-none print:w-full">
          {children}
        </main>

        <MobileBottomNav
          currentTab={currentTab}
          onNavigate={onNavigate}
          onCreateInvoice={onCreateInvoice}
          invoiceCount={invoices.length}
        />
      </div>
    </div>
  )
}
