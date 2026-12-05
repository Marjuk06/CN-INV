/**
 * Automated Payment Reminder Cron Endpoint (Vercel Cron)
 * Checks Supabase `invoices` for due/upcoming payments and emails customers + admin.
 */

interface ServerlessRequest {
  method?: string
  headers: Record<string, string | string[] | undefined>
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse
  json: (body: unknown) => void
}

export default async function handler(req: ServerlessRequest, res: ServerlessResponse) {
  const cronSecret = process.env.CRON_SECRET
  if (cronSecret) {
    const auth = req.headers.authorization
    if (auth !== `Bearer ${cronSecret}`) {
      res.status(401).json({ error: 'Unauthorized' })
      return
    }
  }

  const supabaseUrl =
    process.env.VITE_SUPABASE_URL || 'https://yhrroitnxuvtxanioanp.supabase.co'
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY
  const resendKey = process.env.RESEND_API_KEY

  if (!supabaseKey || !resendKey) {
    res.status(500).json({ error: 'Missing Supabase or Resend credentials.' })
    return
  }

  const today = new Date().toISOString().split('T')[0]

  try {
    const queryUrl = `${supabaseUrl}/rest/v1/invoices?status=in.(Sent,Pending,Partially%20Paid,Overdue)&next_reminder_date=lte.${today}&select=id,invoice_number,data`
    const dbRes = await fetch(queryUrl, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
    })

    if (!dbRes.ok) {
      res.status(dbRes.status).json({ error: 'Failed to query Supabase invoices.' })
      return
    }

    const rows = (await dbRes.json()) as Array<{
      id: string
      invoice_number: string
      data: {
        customerSnapshot?: { name?: string; email?: string }
        remainingBalance?: number
        currency?: string
        dueDate?: string
      }
    }>

    let sentCount = 0
    for (const row of rows) {
      const custEmail = row.data?.customerSnapshot?.email
      if (!custEmail) continue

      const custName = row.data?.customerSnapshot?.name || 'Valued Client'
      const publicUrl = `https://marjukamin.com/invoice/${row.invoice_number}`

      const emailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: `Marjuk Amin <${process.env.SENDER_EMAIL || 'contact@marjukamin.com'}>`,
          to: [custEmail],
          subject: `Payment Reminder: Invoice ${row.invoice_number} — Marjuk Amin`,
          html: `
            <div style="font-family:sans-serif;max-width:540px;margin:20px auto;border:1px solid #e4e4e7;border-radius:14px;overflow:hidden;">
              <div style="background:#8E162B;color:#fff;padding:20px 24px;">
                <h2 style="margin:0;font-size:18px;">Payment Reminder</h2>
                <p style="margin:4px 0 0;font-size:12px;color:#fecdd3;">Invoice ${row.invoice_number}</p>
              </div>
              <div style="padding:24px;font-size:14px;color:#18181b;line-height:1.6;">
                <p>Hello ${custName},</p>
                <p>This is a friendly reminder regarding your remaining balance of <strong>${row.data?.remainingBalance} ${row.data?.currency || 'BDT'}</strong> for invoice <strong>${row.invoice_number}</strong> (Due: ${row.data?.dueDate}).</p>
                <p style="margin-top:20px;">
                  <a href="${publicUrl}" style="display:inline-block;padding:10px 20px;background:#8E162B;color:#fff;text-decoration:none;border-radius:8px;font-weight:bold;">View Invoice &amp; Payment Details</a>
                </p>
              </div>
            </div>
          `,
        }),
      })

      if (emailRes.ok) sentCount++
    }

    res.status(200).json({ ok: true, checked: rows.length, remindersSent: sentCount })
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Cron reminder error.',
    })
  }
}
