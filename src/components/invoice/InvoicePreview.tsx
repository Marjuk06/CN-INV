import React, { useState } from 'react'
import { Invoice, InvoiceTemplateId } from '../../types/invoice'
import { ModernTemplate } from '../templates/ModernTemplate'
import { ClassicTemplate } from '../templates/ClassicTemplate'
import { MinimalTemplate } from '../templates/MinimalTemplate'
import { CorporateTemplate } from '../templates/CorporateTemplate'
import { DarkAccentTemplate } from '../templates/DarkAccentTemplate'
import { ZoomIn, ZoomOut, RotateCcw, Palette } from 'lucide-react'

interface InvoicePreviewProps {
  invoice: Invoice
  onTemplateChange?: (templateId: InvoiceTemplateId) => void
  showTemplatePicker?: boolean
}

export const InvoicePreview: React.FC<InvoicePreviewProps> = ({
  invoice,
  onTemplateChange,
  showTemplatePicker = true,
}) => {
  const [zoom, setZoom] = useState<number>(100)

  const templateMap: Record<InvoiceTemplateId, React.ReactElement> = {
    modern: <ModernTemplate invoice={invoice} />,
    classic: <ClassicTemplate invoice={invoice} />,
    minimal: <MinimalTemplate invoice={invoice} />,
    corporate: <CorporateTemplate invoice={invoice} />,
    'dark-accent': <DarkAccentTemplate invoice={invoice} />,
  }

  const templates: { id: InvoiceTemplateId; label: string }[] = [
    { id: 'modern', label: 'Modern (Default)' },
    { id: 'classic', label: 'Classic' },
    { id: 'minimal', label: 'Minimal' },
    { id: 'corporate', label: 'Corporate' },
    { id: 'dark-accent', label: 'Dark Accent' },
  ]

  const currentTemplate = templateMap[invoice.templateId] || templateMap.modern

  return (
    <div className="flex flex-col h-full">
      {/* Controls Bar (Hidden during print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 p-3 bg-white dark:bg-[#15060b] border-b border-zinc-200 dark:border-[#3b111a] rounded-t-2xl">
        {showTemplatePicker && onTemplateChange && (
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-zinc-400" />
            <span className="text-xs font-medium text-zinc-600 dark:text-zinc-200">Theme:</span>
            <div className="flex gap-1 overflow-x-auto max-w-full">
              {templates.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onTemplateChange(t.id)}
                  className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-all ${
                    invoice.templateId === t.id
                      ? 'bg-brand-light dark:bg-rose-950/80 text-brand-hover dark:text-rose-300 border border-rose-300 dark:border-brand-hover shadow-xs'
                      : 'text-zinc-600 dark:text-[#a69096] hover:bg-zinc-100 dark:hover:bg-[#220810] border border-transparent'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Zoom Controls */}
        <div className="flex items-center gap-1.5 ml-auto text-xs text-zinc-500 dark:text-[#a69096]">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(50, z - 10))}
            className="p-1 rounded-md hover:bg-zinc-100 dark:hover:bg-[#220810] transition-colors"
            title="Zoom Out"
            aria-label="Zoom out preview"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="font-mono min-w-[40px] text-center text-[11px]">{zoom}%</span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(150, z + 10))}
            className="p-1 rounded-md hover:bg-zinc-100 dark:hover:bg-[#220810] transition-colors"
            title="Zoom In"
            aria-label="Zoom in preview"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          {zoom !== 100 && (
            <button
              type="button"
              onClick={() => setZoom(100)}
              className="p-1 rounded-md hover:bg-zinc-100 dark:hover:bg-[#220810] transition-colors"
              title="Reset Zoom"
              aria-label="Reset zoom"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Invoice Canvas Container */}
      <div className="flex-1 overflow-auto bg-zinc-100/70 dark:bg-[#0d0406]/80 p-4 sm:p-8 flex justify-center items-start print:p-0 print:!bg-transparent print:overflow-visible print:!border-none">
        <div
          style={{
            transform: `scale(${zoom / 100})`,
            transformOrigin: 'top center',
            transition: 'transform 0.15s ease-out',
          }}
          className="w-full max-w-[794px] transition-all print:!transform-none print:max-w-none print:w-full print:!border-none"
        >
          {/* Print Root Target */}
          <div
            id="invoice-print-area"
            className="print-page bg-white shadow-xl rounded-sm overflow-hidden border border-zinc-200/80 print:!border-none print:!shadow-none print:!m-0 print:!p-0 print:!rounded-none"
          >
            {currentTemplate}
          </div>
        </div>
      </div>
    </div>
  )
}
