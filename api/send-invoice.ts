/**
 * Serverless Email Delivery & Verification Endpoint for invoice.marjukamin.com
 * Works out-of-the-box on Vercel / Node serverless platforms using Resend API.
 */

interface SendInvoiceBody {
  action?: 'send' | 'verify'
  to?: string
  fromName?: string
  fromEmail?: string
  replyTo?: string
  subject?: string
  html?: string
  text?: string
  invoiceNumber?: string
  pdfBase64?: string
  pdfFilename?: string
  resendApiKey?: string
}

interface ServerlessRequest {
  method?: string
  headers: Record<string, string | string[] | undefined>
  body?: SendInvoiceBody
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse
  json: (body: unknown) => void
}

async function verifyResendApiKey(apiKey: string): Promise<{ valid: boolean; error?: string }> {
  const res = await fetch('https://api.resend.com/domains', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
  })

  if (res.ok) {
    return { valid: true }
  }

  const data = (await res.json().catch(() => ({}))) as {
    name?: string
    message?: string
  }
  const msg = data?.message || ''

  // Resend returns 401 with restricted_api_key when the key is valid but scoped to "Sending access"
  if (data?.name === 'restricted_api_key' || msg.toLowerCase().includes('restricted')) {
    return { valid: true }
  }

  return {
    valid: false,
    error: msg || 'Invalid Resend API key.',
  }
}

export default async function handler(
  req: ServerlessRequest,
  res: ServerlessResponse
) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  const requiredToken = process.env.INVOICE_API_SECRET
  if (requiredToken) {
    const authHeader = req.headers.authorization
    const bearer = typeof authHeader === 'string' ? authHeader.replace(/^Bearer\s+/i, '') : ''
    if (bearer !== requiredToken) {
      res.status(401).json({ error: 'Unauthorized request' })
      return
    }
  }

  const body = req.body || {}
  const resendApiKey = process.env.RESEND_API_KEY || body.resendApiKey?.trim()

  if (!resendApiKey) {
    res.status(400).json({
      valid: false,
      error:
        'Resend API Key is missing. Add your Resend API Key in Settings ➔ Email Delivery.',
    })
    return
  }

  // Handle verification check
  if (body.action === 'verify') {
    try {
      const check = await verifyResendApiKey(resendApiKey)
      if (!check.valid) {
        res.status(401).json({ valid: false, error: check.error })
        return
      }
      res.status(200).json({ valid: true })
    } catch (err) {
      res.status(500).json({
        valid: false,
        error: err instanceof Error ? err.message : 'Failed to verify Resend API key.',
      })
    }
    return
  }

  if (!body.to || !body.subject || !body.html) {
    res.status(400).json({ error: 'Missing required fields: to, subject, html' })
    return
  }

  const fromName = body.fromName || 'Marjuk Amin'
  const fromEmail = process.env.SENDER_EMAIL || body.fromEmail || 'contact@marjukamin.com'
  const replyTo = body.replyTo || fromEmail

  const resendPayload: Record<string, unknown> = {
    from: `${fromName} <${fromEmail}>`,
    to: [body.to],
    reply_to: replyTo,
    subject: body.subject,
    html: body.html,
    text: body.text || undefined,
  }

  if (body.pdfBase64) {
    resendPayload.attachments = [
      {
        filename: body.pdfFilename || `Invoice-${body.invoiceNumber || 'Document'}.pdf`,
        content: body.pdfBase64,
      },
    ]
  }

  try {
    const upstream = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(resendPayload),
    })

    const data = (await upstream.json().catch(() => ({}))) as {
      id?: string
      message?: string
      error?: string
    }

    if (!upstream.ok) {
      res.status(upstream.status).json({
        error: data?.message || data?.error || 'Failed to send email via Resend.',
      })
      return
    }

    res.status(200).json({ ok: true, id: data?.id })
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Unexpected email delivery error.',
    })
  }
}
