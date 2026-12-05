import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import type { IncomingMessage, ServerResponse } from 'node:http'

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

  if (data?.name === 'restricted_api_key' || msg.toLowerCase().includes('restricted')) {
    return { valid: true }
  }

  return {
    valid: false,
    error: msg || 'Invalid Resend API key.',
  }
}

function localSendInvoiceMiddleware(): Plugin {
  const attachMiddleware = (
    middlewares: {
      use: (
        route: string,
        fn: (req: IncomingMessage, res: ServerResponse, next: () => void) => void
      ) => void
    }
  ) => {
    middlewares.use('/api/send-invoice', (req, res, next) => {
      if (req.method !== 'POST') {
        next()
        return
      }

      const chunks: Buffer[] = []
      req.on('data', (chunk: Buffer) => chunks.push(chunk))
      req.on('end', async () => {
        try {
          const raw = Buffer.concat(chunks).toString('utf-8')
          const body = JSON.parse(raw || '{}')
          const apiKey = process.env.RESEND_API_KEY || body.resendApiKey?.trim()

          if (!apiKey) {
            res.statusCode = 400
            res.setHeader('Content-Type', 'application/json')
            res.end(
              JSON.stringify({
                valid: false,
                error:
                  'Resend API Key missing. Go to Settings ➔ Email Delivery and save your Resend API Key.',
              })
            )
            return
          }

          if (body.action === 'verify') {
            const check = await verifyResendApiKey(apiKey)
            res.statusCode = check.valid ? 200 : 401
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(check))
            return
          }

          const fromName = body.fromName || 'Marjuk Amin'
          const fromEmail = process.env.SENDER_EMAIL || body.fromEmail || 'contact@marjukamin.com'

          const resendPayload: Record<string, unknown> = {
            from: `${fromName} <${fromEmail}>`,
            to: [body.to],
            reply_to: body.replyTo || fromEmail,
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

          const upstream = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${apiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(resendPayload),
          })

          const data = await upstream.json().catch(() => ({}))
          res.statusCode = upstream.status
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(data))
        } catch (err) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(
            JSON.stringify({
              error: err instanceof Error ? err.message : 'Local email relay error.',
            })
          )
        }
      })
    })
  }

  return {
    name: 'local-send-invoice-api',
    configureServer(server) {
      attachMiddleware(server.middlewares)
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares)
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localSendInvoiceMiddleware()],
  server: {
    port: 7000,
  },
})
