import React from 'react'
import { Invoice } from '../../types/invoice'
import { formatCurrency } from '../../services/currency'
import { BellRing, CalendarClock, Mail, ArrowRight } from 'lucide-react'

interface DueRemindersCardProps {
  invoices: Invoice[]
  onSelectInvoice: (invoice: Invoice) => void
  onSendReminder: (invoice: Invoice) => void
}

export const DueRemindersCard: React.FC<DueRemindersCardProps> = ({
  invoices,
  onSelectInvoice,
  onSendReminder,
}) => {
  const todayStr = new Date().toISOString().split('T')[0]

  const dueInvoices = invoices
    .filter(
      (inv) =>
        inv.status !== 'Paid' &&
        inv.status !== 'Cancelled' &&
        inv.remainingBalance > 0
    )
    .map((inv) => {
      const nextMilestone = inv.milestones?.find((m) => m.status === 'Pending')
      const effectiveDueDate = nextMilestone?.dueDate || inv.dueDate
      const effectiveAmount = nextMilestone?.amount || inv.remainingBalance
      const isOverdue = effectiveDueDate < todayStr
      return {
        invoice: inv,
        dueDate: effectiveDueDate,
        amount: effectiveAmount,
        milestoneTitle: nextMilestone?.title,
        isOverdue,
      }
    })
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5)

  if (dueInvoices.length === 0) return null

  return (
    <div className="p-5 bg-white/80 dark:bg-[#15060b]/90 backdrop-blur-lg rounded-2xl border border-amber-200/80 dark:border-amber-900/40 space-y-4 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <BellRing className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-zinc-950 dark:text-white">
              Upcoming &amp; Overdue Dues
            </h3>
            <p className="text-[11px] text-zinc-500 dark:text-[#a69096]">
              Track partial payments &amp; send 1-click reminders
            </p>
          </div>
        </div>
        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
          {dueInvoices.length} Pending
        </span>
      </div>

      <div className="divide-y divide-zinc-100 dark:divide-[#3b111a]">
        {dueInvoices.map(({ invoice, dueDate, amount, milestoneTitle, isOverdue }) => (
          <div
            key={invoice.id}
            className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs"
          >
            <button
              type="button"
              onClick={() => onSelectInvoice(invoice)}
              className="text-left group flex-1 min-w-[180px]"
            >
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-zinc-950 dark:text-white group-hover:text-brand-primary transition-colors">
                  {invoice.invoiceNumber}
                </span>
                <span className="text-zinc-500 dark:text-[#a69096] truncate">
                  — {invoice.customerSnapshot.name || 'Client'}
                </span>
                {milestoneTitle && (
                  <span className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-[#1a060c] text-[10px] text-zinc-600 dark:text-[#a69096]">
                    {milestoneTitle}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-0.5 text-[11px]">
                <span
                  className={`inline-flex items-center gap-1 font-medium ${
                    isOverdue
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  <CalendarClock className="w-3 h-3" />
                  {isOverdue ? `Overdue (${dueDate})` : `Due ${dueDate}`}
                </span>
                <span className="font-mono font-bold text-zinc-900 dark:text-white">
                  • {formatCurrency(amount, invoice.currency)}
                </span>
              </div>
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onSendReminder(invoice)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-brand-primary hover:bg-brand-hover text-white text-[11px] font-semibold transition-colors"
              >
                <Mail className="w-3 h-3" />
                <span>Send Reminder</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectInvoice(invoice)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-800 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#220810]"
                aria-label="Open invoice"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
