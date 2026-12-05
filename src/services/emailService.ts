export interface EmailSettings {
  senderName: string
  senderEmail: string
  replyTo: string
  endpointUrl: string
  resendApiKey?: string
  apiSecret?: string
  isConnected?: boolean
  lastVerifiedAt?: string
}

export interface SendInvoiceEmailPayload {
  to: string
  fromName: string
  fromEmail: string
  replyTo: string
  subject: string
  html: string
  text: string
  invoiceNumber: string
  pdfBase64?: string
  pdfFilename?: string
  resendApiKey?: string
}

const EMAIL_SETTINGS_KEY = 'marjuk_email_settings_v1'

export const DEFAULT_EMAIL_SETTINGS: EmailSettings = {
  senderName: 'Marjuk Amin',
  senderEmail: 'contact@marjukamin.com',
  replyTo: 'contact@marjukamin.com',
  endpointUrl: '/api/send-invoice',
  resendApiKey: '',
  apiSecret: '',
  isConnected: false,
}

export function getEmailSettings(): EmailSettings {
  try {
    const raw = localStorage.getItem(EMAIL_SETTINGS_KEY)
    if (!raw) return DEFAULT_EMAIL_SETTINGS
    return { ...DEFAULT_EMAIL_SETTINGS, ...JSON.parse(raw) }
  } catch {
    return DEFAULT_EMAIL_SETTINGS
  }
}

export function saveEmailSettings(settings: EmailSettings): void {
  try {
    localStorage.setItem(EMAIL_SETTINGS_KEY, JSON.stringify(settings))
  } catch (err) {
    console.error('Failed to save email settings:', err)
  }
}

export function updateEmailConnectionState(isConnected: boolean): EmailSettings {
  const current = getEmailSettings()
  const updated: EmailSettings = {
    ...current,
    isConnected,
    lastVerifiedAt: isConnected ? new Date().toISOString() : undefined,
  }
  saveEmailSettings(updated)
  return updated
}

export async function verifyResendConnection(
  settings: EmailSettings = getEmailSettings()
): Promise<{ valid: boolean; error?: string }> {
  const key = settings.resendApiKey?.trim()
  if (key && !key.startsWith('re_')) {
    return {
      valid: false,
      error: 'Invalid format: Resend API keys always start with "re_".',
    }
  }

  const endpoint = settings.endpointUrl?.trim() || '/api/send-invoice'
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (settings.apiSecret?.trim()) {
    headers['Authorization'] = `Bearer ${settings.apiSecret.trim()}`
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        action: 'verify',
        fromEmail: settings.senderEmail,
        resendApiKey: key || undefined,
      }),
    })

    const data = await response.json().catch(() => ({}))
    if (!response.ok || data?.valid === false) {
      return {
        valid: false,
        error: data?.error || `Verification failed (${response.status}).`,
      }
    }

    return { valid: true }
  } catch (err) {
    return {
      valid: false,
      error:
        err instanceof Error
          ? err.message
          : 'Could not reach the email verification endpoint.',
    }
  }
}

export async function sendInvoiceEmail(
  payload: SendInvoiceEmailPayload,
  settings: EmailSettings = getEmailSettings()
): Promise<{ ok: boolean; messageId?: string; error?: string }> {
  const endpoint = settings.endpointUrl?.trim() || '/api/send-invoice'

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  if (settings.apiSecret?.trim()) {
    headers['Authorization'] = `Bearer ${settings.apiSecret.trim()}`
  }

  const bodyPayload: SendInvoiceEmailPayload = {
    ...payload,
    resendApiKey: payload.resendApiKey || settings.resendApiKey?.trim() || undefined,
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(bodyPayload),
    })

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
      if (response.status === 400 || response.status === 401 || response.status === 403 || response.status === 500) {
        updateEmailConnectionState(false)
      }
      return {
        ok: false,
        error:
          data?.error ||
          (response.status === 404
            ? 'Email API endpoint (/api/send-invoice) is not active on this server yet.'
            : `Email server returned ${response.status}`),
      }
    }

    updateEmailConnectionState(true)
    return {
      ok: true,
      messageId: data?.id || data?.messageId,
    }
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : 'Network error while connecting to the email service.',
    }
  }
}
