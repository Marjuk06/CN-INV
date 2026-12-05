import React, { ReactNode } from 'react'
import { Plus } from 'lucide-react'

interface EmptyStateProps {
  icon: ReactNode
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center rounded-2xl border-2 border-dashed border-zinc-200 dark:border-[#3b111a] bg-white/50 dark:bg-[#15060b]/50">
      <div className="w-12 h-12 rounded-2xl bg-brand-light dark:bg-rose-950/50 border border-rose-100 dark:border-rose-900/50 flex items-center justify-center text-brand-primary dark:text-rose-400 mb-4 shadow-sm">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-zinc-950 dark:text-white mb-1">{title}</h3>
      <p className="text-xs text-zinc-500 dark:text-[#a69096] max-w-sm mb-6 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-2 px-4 py-2 bg-brand-primary hover:bg-brand-hover text-white text-xs font-semibold rounded-lg shadow-sm shadow-brand-glow transition-all hover:shadow"
        >
          <Plus className="w-4 h-4" />
          <span>{actionLabel}</span>
        </button>
      )}
    </div>
  )
}
