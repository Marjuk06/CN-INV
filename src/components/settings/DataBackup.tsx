import React, { useRef, useState } from 'react'
import { useInvoice } from '../../context/InvoiceContext'
import { useToast } from '../../context/ToastContext'
import { storageService } from '../../services/storage'
import { ConfirmDialog } from '../common/ConfirmDialog'
import { Download, Upload, RefreshCw, Database, AlertTriangle, ShieldCheck } from 'lucide-react'

export const DataBackup: React.FC = () => {
  const { resetDemoData, importBackupData } = useInvoice()
  const { success, error } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false)

  const handleExport = () => {
    try {
      const backup = storageService.exportBackup()
      const json = JSON.stringify(backup, null, 2)
      const blob = new Blob([json], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      const dateStr = new Date().toISOString().split('T')[0]
      a.href = url
      a.download = `MarjukAmin-Invoice-Backup-${dateStr}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      success('Backup exported successfully!')
    } catch (err) {
      console.error(err)
      error('Failed to export backup data.')
    }
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string)
        importBackupData(parsed)
      } catch (err) {
        console.error(err)
        error('Invalid JSON file format.')
      }
    }
    reader.readAsText(file)
    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="bg-white dark:bg-[#15060b] rounded-2xl border border-zinc-200 dark:border-[#3b111a] p-6 space-y-6 shadow-xs">
      <div>
        <h3 className="text-base font-bold text-zinc-950 dark:text-white">
          Data Management &amp; Portability
        </h3>
        <p className="text-xs text-zinc-500 dark:text-[#a69096] mt-0.5">
          Local-first offline backup, restore, and demo data synchronization
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Export Card */}
        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-[#3b111a] bg-zinc-50/60 dark:bg-[#1a060c] space-y-3 flex flex-col justify-between">
          <div className="space-y-1.5">
            <div className="w-8 h-8 rounded-xl bg-brand-light dark:bg-brand-light text-brand-primary dark:text-rose-400 flex items-center justify-center">
              <Download className="w-4 h-4" />
            </div>
            <h4 className="text-sm font-bold text-zinc-950 dark:text-white">
              Export System Backup
            </h4>
            <p className="text-xs text-zinc-500 dark:text-[#a69096] leading-relaxed">
              Download all invoices, client records, service templates, and company preferences as a standalone JSON file.
            </p>
          </div>

          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center justify-center gap-2 w-full py-2.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-brand-primary dark:hover:bg-brand-hover text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export Backup (JSON)</span>
          </button>
        </div>

        {/* Import Card */}
        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-[#3b111a] bg-zinc-50/60 dark:bg-[#1a060c] space-y-3 flex flex-col justify-between">
          <div className="space-y-1.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Upload className="w-4 h-4" />
            </div>
            <h4 className="text-sm font-bold text-zinc-950 dark:text-white">
              Restore System Backup
            </h4>
            <p className="text-xs text-zinc-500 dark:text-[#a69096] leading-relaxed">
              Import and restore data from a previously generated Marjuk Amin Invoice backup file.
            </p>
          </div>

          <div>
            <input
              type="file"
              ref={fileInputRef}
              accept=".json,application/json"
              onChange={handleImport}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 bg-zinc-100 dark:bg-[#1a060c] hover:bg-zinc-200 dark:hover:bg-[#2a0b13] text-zinc-800 dark:text-[#fcf8f9] text-xs font-semibold rounded-xl transition-colors border border-zinc-200 dark:border-[#4b1622]"
            >
              <Upload className="w-4 h-4" />
              <span>Import &amp; Restore</span>
            </button>
          </div>
        </div>
      </div>

      {/* Danger Zone: Reset to Demo */}
      <div className="p-5 rounded-2xl border border-rose-200 dark:border-rose-900/40 bg-rose-50/40 dark:bg-rose-950/20 space-y-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400 shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-rose-900 dark:text-rose-200">
              Reset to Default Workspace Data
            </h4>
            <p className="text-xs text-rose-700 dark:text-rose-300 leading-relaxed">
              Resets all invoices, customers, and services back to the initial Marjuk Amin default configuration.
            </p>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={() => setIsResetConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        onConfirm={() => {
          resetDemoData()
          setIsResetConfirmOpen(false)
        }}
        title="Reset to Sample Demo Data?"
        message="This will overwrite current local changes with the default Marjuk Amin workspace configuration. Proceed?"
        confirmText="Reset to Demo"
        variant="danger"
      />
    </div>
  )
}
