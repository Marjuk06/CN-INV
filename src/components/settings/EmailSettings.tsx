import React, { useState } from 'react'
import {
  DEFAULT_EMAIL_SETTINGS,
  EmailSettings as EmailSettingsType,
  getEmailSettings,
  saveEmailSettings,
  sendInvoiceEmail,
  verifyResendConnection,
} from '../../services/emailService'
import { useToast } from '../../context/ToastContext'
import {
  Mail,
  Save,
  Server,
  ShieldCheck,
  KeyRound,
  Eye,
  EyeOff,
  Send,
  Loader2,
  CheckCircle2,
  BookOpen,
  ExternalLink,
  Unplug,
  AlertCircle,
} from 'lucide-react'

export const EmailSettings: React.FC = () => {
  const { success, error } = useToast()
  const [form, setForm] = useState<EmailSettingsType>(() => getEmailSettings())
  const [isDirty, setIsDirty] = useState(false)
  const [showKey, setShowKey] = useState(false)
  const [testEmail, setTestEmail] = useState('contact@marjukamin.com')
  const [isTesting, setIsTesting] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [connectionError, setConnectionError] = useState<string | null>(null)

  const handleChange = (field: keyof EmailSettingsType, value: string) => {
    setConnectionError(null)
    setForm((prev) => ({
      ...prev,
      [field]: value,
      // Editing or clearing the API key invalidates previous connection until verified
      isConnected:
        field === 'resendApiKey' || field === 'endpointUrl'
          ? false
          : prev.isConnected,
    }))
    setIsDirty(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setConnectionError(null)

    const trimmedKey = form.resendApiKey?.trim() || ''
    if (!trimmedKey) {
      const disconnected: EmailSettingsType = {
        ...form,
        resendApiKey: '',
        isConnected: false,
        lastVerifiedAt: undefined,
      }
      setForm(disconnected)
      saveEmailSettings(disconnected)
      setIsDirty(false)
      setConnectionError('API key removed. Setup guide restored.')
      return
    }

    setIsVerifying(true)
    try {
      const check = await verifyResendConnection(form)
      if (!check.valid) {
        const failed: EmailSettingsType = {
          ...form,
          isConnected: false,
          lastVerifiedAt: undefined,
        }
        setForm(failed)
        saveEmailSettings(failed)
        setIsDirty(false)
        setConnectionError(check.error || 'Invalid Resend API key.')
        error(check.error || 'Could not verify Resend API key.')
        return
      }

      const verified: EmailSettingsType = {
        ...form,
        resendApiKey: trimmedKey,
        isConnected: true,
        lastVerifiedAt: new Date().toISOString(),
      }
      setForm(verified)
      saveEmailSettings(verified)
      setIsDirty(false)
      success('Resend API verified & connected!')
    } finally {
      setIsVerifying(false)
    }
  }

  const handleDisconnect = () => {
    const disconnected: EmailSettingsType = {
      ...form,
      resendApiKey: '',
      isConnected: false,
      lastVerifiedAt: undefined,
    }
    setForm(disconnected)
    saveEmailSettings(disconnected)
    setIsDirty(false)
    setConnectionError(null)
    success('Email API disconnected. Setup guide restored.')
  }

  const handleReset = () => {
    setForm(DEFAULT_EMAIL_SETTINGS)
    saveEmailSettings(DEFAULT_EMAIL_SETTINGS)
    setIsDirty(false)
    setConnectionError(null)
    success('Reset to default Marjuk Amin email settings.')
  }

  const handleSendTest = async () => {
    if (!testEmail.trim() || !testEmail.includes('@')) {
      error('Enter a valid email address for testing.')
      return
    }

    setConnectionError(null)
    setIsTesting(true)
    try {
      const result = await sendInvoiceEmail(
        {
          to: testEmail.trim(),
          fromName: form.senderName || 'Marjuk Amin',
          fromEmail: form.senderEmail || 'contact@marjukamin.com',
          replyTo: form.replyTo || form.senderEmail || 'contact@marjukamin.com',
          subject: 'Test Email — Marjuk Amin Invoice Studio',
          invoiceNumber: 'TEST-001',
          text: 'Your Resend integration for Marjuk Amin Invoice Studio is working!',
          html: `
            <div style="font-family:sans-serif;max-width:520px;margin:24px auto;border:1px solid #e4e4e7;border-radius:14px;overflow:hidden;">
              <div style="background:#8E162B;color:#fff;padding:20px 24px;">
                <h2 style="margin:0;font-size:18px;">Marjuk Amin Invoice Studio</h2>
                <p style="margin:4px 0 0;font-size:12px;color:#fecdd3;">Resend Email Configuration Test</p>
              </div>
              <div style="padding:24px;color:#18181b;font-size:14px;line-height:1.6;">
                <p style="margin-top:0;"><strong>Success!</strong> Your Resend email delivery from <code>${form.senderEmail}</code> is active and ready to send invoices.</p>
              </div>
            </div>
          `,
        },
        form
      )

      if (!result.ok) {
        const failed: EmailSettingsType = {
          ...form,
          isConnected: false,
          lastVerifiedAt: undefined,
        }
        setForm(failed)
        saveEmailSettings(failed)
        setConnectionError(result.error || 'Test email failed.')
        error(result.error || 'Test email failed.')
        return
      }

      const verified: EmailSettingsType = {
        ...form,
        isConnected: true,
        lastVerifiedAt: new Date().toISOString(),
      }
      setForm(verified)
      saveEmailSettings(verified)
      setIsDirty(false)
      success(`Test email sent to ${testEmail.trim()}!`)
    } finally {
      setIsTesting(false)
    }
  }

  const isConnected = Boolean(form.isConnected && form.resendApiKey?.trim())

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-[#15060b] rounded-2xl border border-zinc-200 dark:border-[#3b111a] p-6 space-y-6 shadow-xs"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-100 dark:border-[#3b111a] pb-4">
          <div>
            <h3 className="text-base font-bold text-zinc-950 dark:text-white flex items-center gap-2">
              <Mail className="w-4 h-4 text-brand-primary" />
              <span>Resend &amp; Direct Email Delivery</span>
            </h3>
            <p className="text-xs text-zinc-500 dark:text-[#a69096] mt-0.5">
              Connect your Resend API key to send invoices directly from{' '}
              <span className="font-mono text-zinc-800 dark:text-rose-200">
                {form.senderEmail || 'contact@marjukamin.com'}
              </span>
              .
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                isConnected
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/50'
                  : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/50'
              }`}
            >
              {isConnected ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Connected &amp; Active</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Not Connected</span>
                </>
              )}
            </span>

            {isConnected && (
              <button
                type="button"
                onClick={handleDisconnect}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border border-zinc-200 dark:border-[#3b111a] text-zinc-600 dark:text-[#a69096] hover:text-rose-600 dark:hover:text-rose-300 hover:border-rose-300 transition-colors"
                title="Disconnect API key"
              >
                <Unplug className="w-3 h-3" />
                <span>Disconnect</span>
              </button>
            )}
          </div>
        </div>

        {/* Resend API Key Field */}
        <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200/80 dark:border-[#3b111a] space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-brand-primary" />
              <span>Resend API Key</span>
            </label>
            <a
              href="https://resend.com/api-keys"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-primary dark:text-rose-300 hover:underline"
            >
              <span>Get API Key</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={form.resendApiKey || ''}
              onChange={(e) => handleChange('resendApiKey', e.target.value)}
              placeholder="re_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
              className="w-full pl-3 pr-10 py-2.5 bg-white dark:bg-[#15060b] border border-zinc-200 dark:border-[#4b1622] rounded-xl text-xs text-zinc-950 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-brand-primary font-mono"
            />
            <button
              type="button"
              onClick={() => setShowKey((prev) => !prev)}
              className="absolute right-2.5 top-2 p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-white"
              aria-label={showKey ? 'Hide API key' : 'Show API key'}
            >
              {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {connectionError && (
            <div className="flex items-start gap-2 text-[11px] text-rose-600 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/40 rounded-lg p-2.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{connectionError}</span>
            </div>
          )}

          <p className="text-[11px] text-zinc-500 dark:text-[#a69096]">
            {isConnected
              ? 'Your Resend API key is verified and active. If it is ever revoked or disconnected, the setup guide will automatically reappear.'
              : 'Paste your valid Resend API key and click Save & Verify. Once connected, the setup guide below hides automatically.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-zinc-700 dark:text-zinc-200 font-medium mb-1">
              Sender Name
            </label>
            <input
              type="text"
              value={form.senderName}
              onChange={(e) => handleChange('senderName', e.target.value)}
              placeholder="Marjuk Amin"
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-zinc-950 dark:text-white focus:ring-2 focus:ring-brand-primary font-semibold"
            />
          </div>

          <div>
            <label className="block text-zinc-700 dark:text-zinc-200 font-medium mb-1">
              Sender Email Address
            </label>
            <input
              type="email"
              value={form.senderEmail}
              onChange={(e) => handleChange('senderEmail', e.target.value)}
              placeholder="contact@marjukamin.com"
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-zinc-950 dark:text-white focus:ring-2 focus:ring-brand-primary font-mono"
            />
          </div>

          <div>
            <label className="block text-zinc-700 dark:text-zinc-200 font-medium mb-1">
              Reply-To Email
            </label>
            <input
              type="email"
              value={form.replyTo}
              onChange={(e) => handleChange('replyTo', e.target.value)}
              placeholder="contact@marjukamin.com"
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-zinc-950 dark:text-white focus:ring-2 focus:ring-brand-primary font-mono"
            />
          </div>

          <div>
            <label className="block text-zinc-700 dark:text-zinc-200 font-medium mb-1">
              Email API Endpoint
            </label>
            <div className="relative">
              <Server className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={form.endpointUrl}
                onChange={(e) => handleChange('endpointUrl', e.target.value)}
                placeholder="/api/send-invoice"
                className="w-full pl-8 pr-3 py-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-zinc-950 dark:text-white focus:ring-2 focus:ring-brand-primary font-mono"
              />
            </div>
          </div>
        </div>

        {/* Save & Test Bar */}
        <div className="pt-4 border-t border-zinc-100 dark:border-[#3b111a] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-[240px]">
            <input
              type="email"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              placeholder="Send test email to..."
              className="flex-1 max-w-xs px-3 py-2 bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-lg text-xs text-zinc-950 dark:text-white font-mono"
            />
            <button
              type="button"
              onClick={handleSendTest}
              disabled={isTesting}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-zinc-900 dark:bg-[#220810] hover:bg-zinc-800 dark:hover:bg-[#3b111a] text-white text-xs font-semibold rounded-lg border border-transparent dark:border-[#4b1622] transition-colors disabled:opacity-50"
            >
              {isTesting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>Test Send</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="px-3.5 py-2 text-xs font-medium text-zinc-600 dark:text-[#a69096] hover:bg-zinc-100 dark:hover:bg-[#220810] rounded-lg transition-colors"
            >
              Reset Defaults
            </button>

            <button
              type="submit"
              disabled={isVerifying || (!isDirty && isConnected)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-primary hover:bg-brand-hover disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
            >
              {isVerifying ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{isConnected ? 'Saved & Verified' : 'Save & Verify'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Step-by-Step Resend Setup Guide — automatically hidden once a valid API key is connected */}
      {!isConnected && (
        <div className="bg-white dark:bg-[#15060b] rounded-2xl border border-zinc-200 dark:border-[#3b111a] p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-brand-primary/10 dark:bg-brand-primary/20 text-brand-primary dark:text-rose-300 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-zinc-950 dark:text-white">
                Resend Domain &amp; API Setup Guide (for contact@marjukamin.com)
              </h4>
              <p className="text-xs text-zinc-500 dark:text-[#a69096]">
                Follow these 3 quick steps to verify your domain and connect your API key
              </p>
            </div>
          </div>

          <ol className="space-y-3 text-xs text-zinc-700 dark:text-zinc-200">
            <li className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200/70 dark:border-[#3b111a]">
              <div className="font-bold text-zinc-950 dark:text-white mb-1">
                1. Add Domain in Resend Dashboard
              </div>
              <p className="text-zinc-600 dark:text-[#a69096] leading-relaxed">
                In your Resend <strong>Add domain</strong> tab, enter{' '}
                <code className="px-1.5 py-0.5 rounded bg-zinc-200/70 dark:bg-[#220810] font-mono text-brand-primary dark:text-rose-300">
                  marjukamin.com
                </code>{' '}
                so emails can be sent directly from{' '}
                <code className="font-mono">contact@marjukamin.com</code>.
              </p>
            </li>

            <li className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200/70 dark:border-[#3b111a]">
              <div className="font-bold text-zinc-950 dark:text-white mb-1">
                2. Add DNS Records (DKIM &amp; SPF)
              </div>
              <p className="text-zinc-600 dark:text-[#a69096] leading-relaxed">
                Copy the <strong>TXT</strong> and <strong>MX</strong> records shown by Resend into your domain DNS provider (e.g., Cloudflare / Namecheap) and click <strong>Verify DNS Records</strong> until status becomes{' '}
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Verified</span>.
              </p>
            </li>

            <li className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200/70 dark:border-[#3b111a]">
              <div className="font-bold text-zinc-950 dark:text-white mb-1">
                3. Create &amp; Save API Key
              </div>
              <p className="text-zinc-600 dark:text-[#a69096] leading-relaxed">
                Go to <strong>Resend ➔ API Keys ➔ Create API Key</strong>, choose <em>Sending access</em> for{' '}
                <code className="font-mono">marjukamin.com</code>, paste the <code className="font-mono">re_...</code> key into the <strong>Resend API Key</strong> box above and click <strong>Save &amp; Verify</strong>.
              </p>
            </li>
          </ol>
        </div>
      )}
    </div>
  )
}
