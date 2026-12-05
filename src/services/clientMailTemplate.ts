import { Invoice } from '../types/invoice'
import { formatCurrency } from './currency'

export type MailTemplateType =
  | 'domain-registered'
  | 'hosting-setup'
  | 'project-update'
  | 'project-handover'
  | 'payment-reminder'
  | 'custom'

export interface MailTemplateMeta {
  id: MailTemplateType
  label: string
  badge: string
  defaultSubject: string
  defaultHeadline: string
  defaultBody: string
  detailFields: { key: string; label: string; placeholder: string }[]
}

export const MAIL_TEMPLATES: MailTemplateMeta[] = [
  {
    id: 'domain-registered',
    label: 'Domain Registered',
    badge: 'Domain',
    defaultSubject: 'Domain Registration Confirmed — {{domain}}',
    defaultHeadline: 'Your Domain is Registered & Active',
    defaultBody:
      'Great news! Your domain name has been successfully registered and configured. DNS propagation and SSL setup are underway.',
    detailFields: [
      { key: 'domain', label: 'Domain Name', placeholder: 'e.g. example.com' },
      { key: 'registrar', label: 'Registrar / Provider', placeholder: 'e.g. Namecheap / Cloudflare' },
      { key: 'expiry', label: 'Renewal / Expiry Date', placeholder: 'e.g. Dec 05, 2027' },
      { key: 'dnsStatus', label: 'DNS & SSL Status', placeholder: 'e.g. Active & SSL Enabled' },
    ],
  },
  {
    id: 'hosting-setup',
    label: 'Hosting & Server Live',
    badge: 'Hosting',
    defaultSubject: 'Hosting Provisioned & Server Ready — {{domain}}',
    defaultHeadline: 'Your Hosting Environment is Live',
    defaultBody:
      'Your web hosting and server environment have been provisioned and optimized for production performance.',
    detailFields: [
      { key: 'domain', label: 'Primary Domain', placeholder: 'e.g. example.com' },
      { key: 'plan', label: 'Hosting Plan / Server', placeholder: 'e.g. Cloud VPS / Managed Hosting' },
      { key: 'panelUrl', label: 'Control Panel / Live URL', placeholder: 'e.g. https://example.com' },
      { key: 'expiry', label: 'Billing / Renewal Cycle', placeholder: 'e.g. Annual (Next: Dec 2027)' },
    ],
  },
  {
    id: 'project-update',
    label: 'Project Live Update',
    badge: 'Update',
    defaultSubject: 'Project Progress Update — {{project}}',
    defaultHeadline: 'New Project Milestone Completed',
    defaultBody:
      'Here is a live progress update on your project. You can review the latest changes using the preview link below.',
    detailFields: [
      { key: 'project', label: 'Project Name', placeholder: 'e.g. Company Web Portal' },
      { key: 'milestone', label: 'Completed Milestone', placeholder: 'e.g. UI & Core Backend Integration' },
      { key: 'previewUrl', label: 'Live Preview URL', placeholder: 'e.g. https://staging.example.com' },
      { key: 'nextStep', label: 'Next Step', placeholder: 'e.g. Final QA & Launch' },
    ],
  },
  {
    id: 'project-handover',
    label: 'Launch & Handover',
    badge: 'Launch',
    defaultSubject: 'Project Launched & Handover Complete — {{project}}',
    defaultHeadline: 'Your Project is Officially Live!',
    defaultBody:
      'Congratulations! Your project has been deployed to production and all deliverables are ready for use.',
    detailFields: [
      { key: 'project', label: 'Project Name', placeholder: 'e.g. E-Commerce Platform' },
      { key: 'liveUrl', label: 'Production URL', placeholder: 'e.g. https://example.com' },
      { key: 'adminNote', label: 'Credentials / Docs Note', placeholder: 'e.g. Shared securely via vault' },
    ],
  },
  {
    id: 'payment-reminder',
    label: 'Payment Reminder',
    badge: 'Billing',
    defaultSubject: 'Friendly Payment Reminder — {{project}}',
    defaultHeadline: 'Upcoming / Due Payment Reminder',
    defaultBody:
      'This is a gentle reminder regarding your pending invoice balance. Please review the invoice details below.',
    detailFields: [
      { key: 'project', label: 'Reference / Project', placeholder: 'e.g. Website Development' },
      { key: 'dueNote', label: 'Payment Note', placeholder: 'e.g. 2nd Installment Due' },
    ],
  },
  {
    id: 'custom',
    label: 'Custom Email',
    badge: 'Direct',
    defaultSubject: 'Update from Marjuk Amin',
    defaultHeadline: 'Message from Marjuk Amin',
    defaultBody: 'Hello! I wanted to share a quick update with you regarding your project.',
    detailFields: [],
  },
]

function escapeHtml(v: string): string {
  return v
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function buildClientMailHtml(params: {
  companyName: string
  companyTagline?: string
  companyEmail: string
  companyWebsite: string
  customerName: string
  headline: string
  body: string
  details: { label: string; value: string }[]
  linkedInvoice?: Invoice | null
}): string {
  const brandColor = '#8E162B'
  const validDetails = params.details.filter((d) => d.value.trim().length > 0)
  const invoiceUrl = params.linkedInvoice
    ? `https://marjukamin.com/invoice/${encodeURIComponent(params.linkedInvoice.invoiceNumber)}`
    : ''

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:0;background-color:#f8f5f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#18181b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8f5f6;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e4e4e7;box-shadow:0 8px 24px rgba(13,4,6,0.06);">
          
          <!-- Burgundy Header -->
          <tr>
            <td style="background:linear-gradient(135deg, ${brandColor} 0%, #4c0916 100%);padding:26px 32px;color:#ffffff;">
              <div style="font-size:18px;font-weight:800;letter-spacing:-0.3px;">${escapeHtml(params.companyName)}</div>
              <div style="font-size:11px;color:#fecdd3;margin-top:3px;">${escapeHtml(params.companyTagline || 'Software Developer • Web & App Solutions')}</div>
              <div style="margin-top:16px;font-size:20px;font-weight:800;color:#ffffff;">${escapeHtml(params.headline)}</div>
            </td>
          </tr>

          <!-- Greeting & Body -->
          <tr>
            <td style="padding:28px 32px 18px 32px;">
              <p style="margin:0 0 10px 0;font-size:15px;font-weight:700;color:#09090b;">
                Hello ${escapeHtml(params.customerName || 'Valued Client')},
              </p>
              <p style="margin:0;font-size:14px;line-height:1.65;color:#3f3f46;white-space:pre-line;">
                ${escapeHtml(params.body)}
              </p>
            </td>
          </tr>

          <!-- Structured Details Card -->
          ${
            validDetails.length > 0
              ? `<tr>
                  <td style="padding:4px 32px 22px 32px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#fcfafa;border:1px solid #f4e4e7;border-radius:12px;">
                      ${validDetails
                        .map(
                          (d, idx) => `
                        <tr>
                          <td style="padding:11px 16px;font-size:12px;color:#71717a;font-weight:600;${
                            idx < validDetails.length - 1 ? 'border-bottom:1px solid #f4e4e7;' : ''
                          }width:40%;">${escapeHtml(d.label)}</td>
                          <td style="padding:11px 16px;font-size:13px;color:#09090b;font-weight:700;text-align:right;${
                            idx < validDetails.length - 1 ? 'border-bottom:1px solid #f4e4e7;' : ''
                          }">${escapeHtml(d.value)}</td>
                        </tr>`
                        )
                        .join('')}
                    </table>
                  </td>
                </tr>`
              : ''
          }

          <!-- Optional Linked Invoice -->
          ${
            params.linkedInvoice
              ? `<tr>
                  <td style="padding:0 32px 24px 32px;">
                    <div style="background-color:#fafafa;border:1px solid #e4e4e7;border-radius:12px;padding:16px 18px;">
                      <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:#71717a;">
                        Linked Invoice
                      </div>
                      <div style="margin-top:6px;font-size:14px;font-weight:800;color:#09090b;">
                        ${escapeHtml(params.linkedInvoice.invoiceNumber)} — ${escapeHtml(
                          formatCurrency(
                            params.linkedInvoice.remainingBalance > 0
                              ? params.linkedInvoice.remainingBalance
                              : params.linkedInvoice.grandTotal,
                            params.linkedInvoice.currency
                          )
                        )}
                        <span style="font-size:11px;font-weight:600;color:${brandColor};margin-left:6px;">(${escapeHtml(params.linkedInvoice.status)})</span>
                      </div>
                      <div style="margin-top:12px;">
                        <a href="${escapeHtml(invoiceUrl)}" target="_blank" style="display:inline-block;padding:10px 20px;background-color:${brandColor};color:#ffffff;text-decoration:none;font-size:12px;font-weight:700;border-radius:8px;">
                          View Invoice Online
                        </a>
                      </div>
                    </div>
                  </td>
                </tr>`
              : ''
          }

          <!-- Footer -->
          <tr>
            <td style="background-color:#fcfafa;border-top:1px solid #e4e4e7;padding:18px 32px;font-size:11px;color:#71717a;">
              <strong style="color:#09090b;">${escapeHtml(params.companyName)}</strong><br/>
              ${escapeHtml([params.companyEmail, params.companyWebsite].filter(Boolean).join(' • '))}
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}
