import React, { useMemo, useState } from 'react'
import { Invoice } from '../../types/invoice'
import { Modal } from '../common/Modal'
import { formatCurrency } from '../../services/currency'
import { buildInvoiceEmailHtml, buildInvoiceEmailText } from '../../services/emailTemplate'
import { getEmailSettings, sendInvoiceEmail } from '../../services/emailService'
import { generateInvoicePDFBase64 } from '../../services/pdfGenerator'
import { useToast } from '../../context/ToastContext'
import { useInvoice } from '../../context/InvoiceContext'
import {
  Send,
  Eye,
  Mail,
  Paperclip,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Edit3,
  ExternalLink,
} from 'lucide-react'

interface EmailInvoiceModalProps {
  isOpen: boolean
  onClose: () => void
  invoice: Invoice
}

export const EmailInvoiceModal: React.FC<EmailInvoiceModalProps> = ({
  isOpen,
  onClose,
  invoice,
}) => {
  const { updateInvoice } = useInvoice()
  const { success, error } = useToast()
  const emailSettings = useMemo(() => getEmailSettings(), [])

  const customerName = invoice.customerSnapshot.name || 'Valued Client'
  const formattedAmount = formatCurrency(invoice.grandTotal, invoice.currency)
  const publicUrl = `${window.location.origin}${window.location.pathname}#/invoice/${invoice.id}`

  const [recipientEmail, setRecipientEmail] = useState(
    invoice.customerSnapshot.email || ''
  )
  const [subject, setSubject] = useState(
    `Invoice ${invoice.invoiceNumber} — ${invoice.companySnapshot.name || 'Marjuk Amin'} (${formattedAmount})`
  )
  const [introMessage, setIntroMessage] = useState(
    `Please find below the complete details for your invoice ${invoice.invoiceNumber}. Payment is due by ${invoice.dueDate}.`
  )
  const [attachPdf, setAttachPdf] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)
  const [sentSuccess, setSentSuccess] = useState(false)
  const [mobileTab, setMobileTab] = useState<'compose' | 'preview'>('compose')

  const emailHtml = useMemo(
    () => buildInvoiceEmailHtml(invoice, introMessage, publicUrl),
    [invoice, introMessage, publicUrl]
  )

  const emailText = useMemo(
    () => buildInvoiceEmailText(invoice, introMessage, publicUrl),
    [invoice, introMessage, publicUrl]
  )

  const handleSend = async () => {
    const trimmedTo = recipientEmail.trim()
    if (!trimmedTo || !trimmedTo.includes('@')) {
      error('Please enter a valid customer email address.')
      return
    }

    setIsSending(true)
    setSendError(null)

    try {
      let pdfBase64: string | undefined
      if (attachPdf && document.getElementById('invoice-print-area')) {
        try {
          pdfBase64 = await generateInvoicePDFBase64('invoice-print-area')
        } catch (pdfErr) {
          console.warn('Could not attach PDF, sending HTML email only:', pdfErr)
        }
      }

      const result = await sendInvoiceEmail(
        {
          to: trimmedTo,
          fromName: emailSettings.senderName || invoice.companySnapshot.name || 'Marjuk Amin',
          fromEmail: emailSettings.senderEmail || 'contact@marjukamin.com',
          replyTo: emailSettings.replyTo || emailSettings.senderEmail || 'contact@marjukamin.com',
          subject: subject.trim() || `Invoice ${invoice.invoiceNumber}`,
          html: emailHtml,
          text: emailText,
          invoiceNumber: invoice.invoiceNumber,
          pdfBase64,
          pdfFilename: `Invoice-${invoice.invoiceNumber}.pdf`,
        },
        emailSettings
      )

      if (!result.ok) {
        setSendError(result.error || 'Failed to send email.')
        error(result.error || 'Failed to send email.')
        return
      }

      // Auto-mark Draft invoice as Sent after successful email delivery
      if (invoice.status === 'Draft') {
        updateInvoice(invoice.id, { status: 'Sent' })
      }

      setSentSuccess(true)
      success(`Invoice ${invoice.invoiceNumber} emailed to ${trimmedTo}!`)
      setTimeout(() => {
        onClose()
      }, 1400)
    } finally {
      setIsSending(false)
    }
  }

  const handleMailtoFallback = () => {
    const mailto = `mailto:${encodeURIComponent(recipientEmail.trim())}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(emailText)}`
    window.location.href = mailto
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Email Invoice to Customer"
      subtitle={`Preview & send ${invoice.invoiceNumber} from ${emailSettings.senderEmail}`}
      maxWidth="4xl"
    >
      <div className="space-y-4">
        {/* Mobile View Toggle */}
        <div className="flex lg:hidden bg-zinc-100 dark:bg-[#1a060c] p-1 rounded-xl border border-zinc-200 dark:border-[#3b111a]">
          <button
            type="button"
            onClick={() => setMobileTab('compose')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              mobileTab === 'compose'
                ? 'bg-white dark:bg-[#220810] text-zinc-900 dark:text-white shadow-xs'
                : 'text-zinc-500'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Compose</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              mobileTab === 'preview'
                ? 'bg-white dark:bg-[#220810] text-zinc-900 dark:text-white shadow-xs'
                : 'text-zinc-500'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Email Preview</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Email Compose Form */}
          <div
            className={`lg:col-span-5 space-y-3.5 ${
              mobileTab === 'compose' ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200/80 dark:border-[#3b111a] text-xs space-y-1">
              <div className="flex items-center justify-between text-zinc-500 dark:text-[#a69096]">
                <span>From:</span>
                <span className="font-mono font-semibold text-zinc-900 dark:text-white">
                  {emailSettings.senderName} &lt;{emailSettings.senderEmail}&gt;
                </span>
              </div>
              <div className="flex items-center justify-between text-zinc-500 dark:text-[#a69096]">
                <span>Customer:</span>
                <span className="font-medium text-zinc-800 dark:text-zinc-200">{customerName}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Recipient Email <span className="text-brand-primary">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
                <input
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="customer@example.com"
                  className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-[#15060b] border border-zinc-200 dark:border-[#3b111a] rounded-xl text-zinc-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-brand-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Subject Line
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white dark:bg-[#15060b] border border-zinc-200 dark:border-[#3b111a] rounded-xl text-zinc-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-brand-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Personal Message
              </label>
              <textarea
                rows={4}
                value={introMessage}
                onChange={(e) => setIntroMessage(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white dark:bg-[#15060b] border border-zinc-200 dark:border-[#3b111a] rounded-xl text-zinc-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-brand-primary resize-none"
              />
            </div>

            <label className="flex items-center gap-2.5 p-3 rounded-xl border border-zinc-200 dark:border-[#3b111a] bg-zinc-50/70 dark:bg-[#1a060c] cursor-pointer">
              <input
                type="checkbox"
                checked={attachPdf}
                onChange={(e) => setAttachPdf(e.target.checked)}
                className="rounded border-zinc-300 text-brand-primary focus:ring-brand-primary"
              />
              <Paperclip className="w-4 h-4 text-brand-primary shrink-0" />
              <div className="text-xs">
                <div className="font-semibold text-zinc-900 dark:text-white">
                  Attach A4 Invoice PDF
                </div>
                <div className="text-[11px] text-zinc-500 dark:text-[#a69096]">
                  Includes full printable PDF alongside the HTML email
                </div>
              </div>
            </label>

            {!(emailSettings.isConnected && emailSettings.resendApiKey) && (
              <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 text-[11px] text-amber-800 dark:text-amber-300">
                Tip: Connect and verify your Resend API Key in{' '}
                <strong>Settings ➔ Email Delivery</strong> so emails send directly from{' '}
                <code className="font-mono">{emailSettings.senderEmail}</code>.
              </div>
            )}

            {sendError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/50 text-xs text-rose-700 dark:text-rose-300 space-y-2">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{sendError}</span>
                </div>
                <button
                  type="button"
                  onClick={handleMailtoFallback}
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold underline hover:no-underline"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>Open in Default Mail App Instead</span>
                </button>
              </div>
            )}

            {sentSuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Email sent successfully from {emailSettings.senderEmail}!</span>
              </div>
            )}

            <div className="pt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={handleSend}
                disabled={isSending || sentSuccess}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-brand-primary hover:bg-brand-hover disabled:opacity-60 text-white text-xs font-bold rounded-xl shadow-sm shadow-brand-glow transition-all"
              >
                {isSending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending Email...</span>
                  </>
                ) : sentSuccess ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Sent!</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send Invoice Email</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right: Live Inbox Preview */}
          <div
            className={`lg:col-span-7 flex flex-col border border-zinc-200 dark:border-[#3b111a] rounded-2xl overflow-hidden bg-zinc-100 dark:bg-[#0d0406] ${
              mobileTab === 'preview' ? 'block' : 'hidden lg:flex'
            }`}
          >
            <div className="px-3.5 py-2 bg-white dark:bg-[#15060b] border-b border-zinc-200 dark:border-[#3b111a] flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                <Eye className="w-3.5 h-3.5 text-brand-primary" />
                <span>Customer Inbox Preview</span>
              </div>
              <span className="text-[10px] font-mono text-zinc-400 truncate max-w-[220px]">
                {subject}
              </span>
            </div>
            <iframe
              title="Invoice Email Preview"
              srcDoc={emailHtml}
              className="w-full h-[460px] bg-white border-0"
              sandbox="allow-same-origin"
            />
          </div>
        </div>
      </div>
    </Modal>
  )
}
