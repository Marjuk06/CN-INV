import React, { useMemo, useState } from 'react'
import { useInvoice } from '../../context/InvoiceContext'
import { useToast } from '../../context/ToastContext'
import {
  MAIL_TEMPLATES,
  MailTemplateType,
  buildClientMailHtml,
} from '../../services/clientMailTemplate'
import { getEmailSettings, sendInvoiceEmail } from '../../services/emailService'
import {
  Mail,
  Send,
  Eye,
  Users,
  FileText,
  Sparkles,
  Loader2,
  CheckCircle2,
  Clock,
} from 'lucide-react'

interface SentMailLog {
  id: string
  to: string
  customerName: string
  subject: string
  templateLabel: string
  sentAt: string
}

const SENT_LOG_KEY = 'marjuk_sent_mail_logs_v1'

function loadSentLogs(): SentMailLog[] {
  try {
    const raw = localStorage.getItem(SENT_LOG_KEY)
    return raw ? (JSON.parse(raw) as SentMailLog[]) : []
  } catch {
    return []
  }
}

export const MailHubView: React.FC = () => {
  const { customers, invoices, company } = useInvoice()
  const { success, error } = useToast()
  const emailSettings = useMemo(() => getEmailSettings(), [])

  const [selectedTemplateId, setSelectedTemplateId] =
    useState<MailTemplateType>('domain-registered')
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('')
  const [recipientEmail, setRecipientEmail] = useState<string>('')
  const [customerName, setCustomerName] = useState<string>('')
  const [linkedInvoiceId, setLinkedInvoiceId] = useState<string>('')
  const [subject, setSubject] = useState<string>(MAIL_TEMPLATES[0].defaultSubject)
  const [headline, setHeadline] = useState<string>(MAIL_TEMPLATES[0].defaultHeadline)
  const [body, setBody] = useState<string>(MAIL_TEMPLATES[0].defaultBody)
  const [detailValues, setDetailValues] = useState<Record<string, string>>({})
  const [isSending, setIsSending] = useState(false)
  const [sentLogs, setSentLogs] = useState<SentMailLog[]>(() => loadSentLogs())

  const activeTemplate = useMemo(
    () => MAIL_TEMPLATES.find((t) => t.id === selectedTemplateId) || MAIL_TEMPLATES[0],
    [selectedTemplateId]
  )

  const handleSelectTemplate = (id: MailTemplateType) => {
    const tpl = MAIL_TEMPLATES.find((t) => t.id === id) || MAIL_TEMPLATES[0]
    setSelectedTemplateId(id)
    setSubject(tpl.defaultSubject)
    setHeadline(tpl.defaultHeadline)
    setBody(tpl.defaultBody)
    setDetailValues({})
  }

  const handleSelectCustomer = (custId: string) => {
    setSelectedCustomerId(custId)
    const found = customers.find((c) => c.id === custId)
    if (found) {
      setCustomerName(found.name)
      setRecipientEmail(found.email || '')
    }
  }

  const linkedInvoice = useMemo(
    () => invoices.find((i) => i.id === linkedInvoiceId) || null,
    [invoices, linkedInvoiceId]
  )

  const resolvedSubject = useMemo(() => {
    let s = subject
    for (const [k, v] of Object.entries(detailValues)) {
      if (v.trim()) s = s.replace(`{{${k}}}`, v.trim())
    }
    return s.replace(/\{\{[^}]+\}\}/g, '').replace(/\s+—\s*$/, '').trim()
  }, [subject, detailValues])

  const previewHtml = useMemo(
    () =>
      buildClientMailHtml({
        companyName: company.name || 'Marjuk Amin',
        companyTagline: company.tagline,
        companyEmail: emailSettings.senderEmail || company.email,
        companyWebsite: company.website || 'https://marjukamin.com',
        customerName: customerName || 'Valued Client',
        headline,
        body,
        details: activeTemplate.detailFields.map((f) => ({
          label: f.label,
          value: detailValues[f.key] || '',
        })),
        linkedInvoice,
      }),
    [
      company,
      emailSettings.senderEmail,
      customerName,
      headline,
      body,
      activeTemplate,
      detailValues,
      linkedInvoice,
    ]
  )

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    const to = recipientEmail.trim()
    if (!to || !to.includes('@')) {
      error('Please select a customer or enter a valid recipient email.')
      return
    }

    setIsSending(true)
    try {
      const res = await sendInvoiceEmail(
        {
          to,
          fromName: emailSettings.senderName || company.name || 'Marjuk Amin',
          fromEmail: emailSettings.senderEmail || 'contact@marjukamin.com',
          replyTo: emailSettings.replyTo || emailSettings.senderEmail || 'contact@marjukamin.com',
          subject: resolvedSubject || headline,
          html: previewHtml,
          text: `${headline}\n\nHello ${customerName || 'Valued Client'},\n\n${body}`,
          invoiceNumber: linkedInvoice?.invoiceNumber || activeTemplate.badge.toUpperCase(),
        },
        emailSettings
      )

      if (!res.ok) {
        error(res.error || 'Failed to send email.')
        return
      }

      const newLog: SentMailLog = {
        id: `mail-${Date.now()}`,
        to,
        customerName: customerName || to,
        subject: resolvedSubject || headline,
        templateLabel: activeTemplate.label,
        sentAt: new Date().toLocaleString(),
      }
      const nextLogs = [newLog, ...sentLogs].slice(0, 20)
      setSentLogs(nextLogs)
      localStorage.setItem(SENT_LOG_KEY, JSON.stringify(nextLogs))
      success(`Email sent to ${to}!`)
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-zinc-950 dark:text-white flex items-center gap-2">
          <Mail className="w-5 h-5 text-brand-primary" />
          <span>Client Mail &amp; Live Updates</span>
        </h1>
        <p className="text-xs text-zinc-500 dark:text-[#a69096] mt-0.5">
          Send domain registration, hosting setup, project progress, or custom updates directly from{' '}
          <span className="font-mono text-zinc-800 dark:text-rose-200">
            {emailSettings.senderEmail}
          </span>
        </p>
      </div>

      {/* Template Pills */}
      <div className="flex flex-wrap gap-2">
        {MAIL_TEMPLATES.map((tpl) => {
          const active = tpl.id === selectedTemplateId
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => handleSelectTemplate(tpl.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                active
                  ? 'bg-brand-primary text-white border-brand-primary shadow-xs'
                  : 'bg-white dark:bg-[#15060b] text-zinc-700 dark:text-[#a69096] border-zinc-200 dark:border-[#3b111a] hover:border-brand-primary/40'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{tpl.label}</span>
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Composer */}
        <form
          onSubmit={handleSend}
          className="lg:col-span-6 bg-white dark:bg-[#15060b] rounded-2xl border border-zinc-200 dark:border-[#3b111a] p-5 space-y-4 shadow-xs text-xs"
        >
          {/* Customer Picker */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-zinc-700 dark:text-zinc-200 mb-1 flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-brand-primary" />
                <span>Select Customer</span>
              </label>
              <select
                value={selectedCustomerId}
                onChange={(e) => handleSelectCustomer(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-xl text-zinc-950 dark:text-white"
              >
                <option value="">-- Custom / Manual --</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.email ? `(${c.email})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-zinc-700 dark:text-zinc-200 mb-1 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-brand-primary" />
                <span>Attach Invoice Link (Optional)</span>
              </label>
              <select
                value={linkedInvoiceId}
                onChange={(e) => setLinkedInvoiceId(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-xl text-zinc-950 dark:text-white"
              >
                <option value="">None</option>
                {invoices.map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    {inv.invoiceNumber} — {inv.customerSnapshot.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-zinc-700 dark:text-zinc-200 mb-1">
                Client Name
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Tanvir Ahmed"
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-xl text-zinc-950 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-zinc-700 dark:text-zinc-200 mb-1">
                Recipient Email *
              </label>
              <input
                type="email"
                required
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="client@example.com"
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-xl text-zinc-950 dark:text-white font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-zinc-700 dark:text-zinc-200 mb-1">
              Email Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-xl text-zinc-950 dark:text-white font-semibold"
            />
          </div>

          <div>
            <label className="block font-semibold text-zinc-700 dark:text-zinc-200 mb-1">
              Email Banner Headline
            </label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-xl text-zinc-950 dark:text-white"
            />
          </div>

          {/* Dynamic Template Detail Fields */}
          {activeTemplate.detailFields.length > 0 && (
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200/70 dark:border-[#3b111a] grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeTemplate.detailFields.map((field) => (
                <div key={field.key}>
                  <label className="block text-[11px] font-semibold text-zinc-600 dark:text-[#a69096] mb-1">
                    {field.label}
                  </label>
                  <input
                    type="text"
                    value={detailValues[field.key] || ''}
                    onChange={(e) =>
                      setDetailValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                    placeholder={field.placeholder}
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-[#15060b] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-xs text-zinc-950 dark:text-white"
                  />
                </div>
              ))}
            </div>
          )}

          <div>
            <label className="block font-semibold text-zinc-700 dark:text-zinc-200 mb-1">
              Message Body
            </label>
            <textarea
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-xl text-zinc-950 dark:text-white resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSending}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-brand-primary hover:bg-brand-hover disabled:opacity-60 text-white text-xs font-bold rounded-xl shadow-sm shadow-brand-glow transition-all"
          >
            {isSending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Sending Update...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Send Email from {emailSettings.senderEmail}</span>
              </>
            )}
          </button>
        </form>

        {/* Right: Live Inbox Preview */}
        <div className="lg:col-span-6 flex flex-col border border-zinc-200 dark:border-[#3b111a] rounded-2xl overflow-hidden bg-white dark:bg-[#15060b] shadow-xs">
          <div className="px-4 py-2.5 border-b border-zinc-200 dark:border-[#3b111a] flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-800 dark:text-white flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-brand-primary" />
              <span>Live Client Inbox Preview</span>
            </span>
            <span className="text-[10px] font-mono text-zinc-400 truncate max-w-[220px]">
              {resolvedSubject}
            </span>
          </div>
          <iframe
            title="Client Mail Preview"
            srcDoc={previewHtml}
            className="w-full h-[540px] bg-white border-0"
            sandbox="allow-same-origin"
          />
        </div>
      </div>

      {/* Sent History */}
      {sentLogs.length > 0 && (
        <div className="bg-white dark:bg-[#15060b] rounded-2xl border border-zinc-200 dark:border-[#3b111a] p-5 space-y-3 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-[#a69096] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-brand-primary" />
            <span>Recent Sent Updates</span>
          </h3>
          <div className="divide-y divide-zinc-100 dark:divide-[#3b111a]">
            {sentLogs.slice(0, 6).map((log) => (
              <div key={log.id} className="py-2 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <div className="font-semibold text-zinc-950 dark:text-white truncate flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>{log.subject}</span>
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-[#a69096]">
                    To: {log.customerName} ({log.to}) • {log.templateLabel}
                  </div>
                </div>
                <span className="text-[10px] font-mono text-zinc-400 shrink-0">{log.sentAt}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
