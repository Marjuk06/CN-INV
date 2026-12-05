import { Invoice } from '../types/invoice'
import { formatCurrency } from './currency'

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * Build a responsive, inline-styled HTML email matching Marjuk Amin's Burgundy brand.
 */
export function buildInvoiceEmailHtml(
  invoice: Invoice,
  customMessage?: string,
  publicUrl?: string
): string {
  const company = invoice.companySnapshot
  const customer = invoice.customerSnapshot
  const payment = invoice.paymentSnapshot
  const brandColor = company.primaryColor || '#8E162B'

  const statusColors: Record<string, { bg: string; text: string }> = {
    Paid: { bg: '#dcfce7', text: '#166534' },
    'Partially Paid': { bg: '#fef3c7', text: '#92400e' },
    Overdue: { bg: '#fee2e2', text: '#991b1b' },
    Sent: { bg: '#e0f2fe', text: '#075985' },
    Pending: { bg: '#fef9c3', text: '#854d0e' },
    Draft: { bg: '#f4f4f5', text: '#3f3f46' },
    Cancelled: { bg: '#f4f4f5', text: '#71717a' },
  }
  const badge = statusColors[invoice.status] || statusColors.Draft

  const introText =
    customMessage?.trim() ||
    `Please find below the complete details for your invoice ${invoice.invoiceNumber} from ${company.name}.`

  const itemRowsHtml = invoice.items
    .map((item) => {
      const desc = escapeHtml(item.description || 'Service Item')
      const unitPrice = formatCurrency(item.unitPrice, invoice.currency)
      const lineTotal = formatCurrency(item.amount, invoice.currency)
      const extras: string[] = []
      if (item.discountValue > 0) {
        extras.push(
          item.discountType === 'percentage'
            ? `Disc: ${item.discountValue}%`
            : `Disc: ${formatCurrency(item.discountValue, invoice.currency)}`
        )
      }
      if (item.taxPercentage > 0) {
        extras.push(`Tax: ${item.taxPercentage}%`)
      }

      return `
        <tr>
          <td style="padding:12px 10px;border-bottom:1px solid #e4e4e7;font-size:13px;color:#18181b;vertical-align:top;">
            <div style="font-weight:600;color:#09090b;">${desc}</div>
            ${
              extras.length > 0
                ? `<div style="font-size:11px;color:#71717a;margin-top:2px;">${escapeHtml(extras.join(' • '))}</div>`
                : ''
            }
          </td>
          <td style="padding:12px 8px;border-bottom:1px solid #e4e4e7;font-size:13px;color:#3f3f46;text-align:center;vertical-align:top;font-family:monospace;">
            ${item.quantity}
          </td>
          <td style="padding:12px 8px;border-bottom:1px solid #e4e4e7;font-size:13px;color:#3f3f46;text-align:right;vertical-align:top;font-family:monospace;white-space:nowrap;">
            ${escapeHtml(unitPrice)}
          </td>
          <td style="padding:12px 10px;border-bottom:1px solid #e4e4e7;font-size:13px;font-weight:700;color:#09090b;text-align:right;vertical-align:top;font-family:monospace;white-space:nowrap;">
            ${escapeHtml(lineTotal)}
          </td>
        </tr>
      `
    })
    .join('')

  const hasBank = Boolean(payment.bankName || payment.accountNumber)
  const hasMfs = Boolean(payment.bkashNumber || payment.nagadNumber)

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Invoice ${escapeHtml(invoice.invoiceNumber)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f8f5f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#18181b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8f5f6;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="max-width:640px;width:100%;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e4e4e7;box-shadow:0 8px 24px rgba(13,4,6,0.06);">
          
          <!-- Burgundy Brand Header -->
          <tr>
            <td style="background:linear-gradient(135deg, ${brandColor} 0%, #4c0916 100%);padding:28px 32px;color:#ffffff;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="vertical-align:middle;">
                    <div style="font-size:20px;font-weight:800;letter-spacing:-0.3px;color:#ffffff;">
                      ${escapeHtml(company.name)}
                    </div>
                    <div style="font-size:12px;color:#fecdd3;margin-top:3px;">
                      ${escapeHtml(company.tagline || 'Software Developer • Web & App Solutions')}
                    </div>
                  </td>
                  <td style="text-align:right;vertical-align:middle;">
                    <div style="font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#fda4af;font-weight:700;">
                      ${escapeHtml(company.documentTitle || 'INVOICE')}
                    </div>
                    <div style="font-size:20px;font-weight:800;font-family:monospace;color:#ffffff;margin-top:2px;">
                      ${escapeHtml(invoice.invoiceNumber)}
                    </div>
                    <span style="display:inline-block;margin-top:6px;padding:3px 10px;border-radius:999px;font-size:11px;font-weight:700;background-color:${badge.bg};color:${badge.text};">
                      ${escapeHtml(invoice.status)}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Greeting & Summary -->
          <tr>
            <td style="padding:28px 32px 16px 32px;">
              <p style="margin:0 0 8px 0;font-size:15px;font-weight:700;color:#09090b;">
                Hello ${escapeHtml(customer.name || 'Valued Client')},
              </p>
              <p style="margin:0;font-size:13.5px;line-height:1.6;color:#52525b;white-space:pre-line;">
                ${escapeHtml(introText)}
              </p>
            </td>
          </tr>

          <!-- Billing & Dates Grid -->
          <tr>
            <td style="padding:8px 32px 20px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#fcfafa;border:1px solid #f4e4e7;border-radius:12px;">
                <tr>
                  <td style="padding:16px 18px;width:52%;vertical-align:top;border-right:1px solid #f4e4e7;">
                    <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#71717a;margin-bottom:6px;">
                      Billed To
                    </div>
                    <div style="font-size:14px;font-weight:700;color:#09090b;">
                      ${escapeHtml(customer.name || 'Client')}
                    </div>
                    ${
                      customer.companyName
                        ? `<div style="font-size:12px;font-weight:600;color:#3f3f46;margin-top:2px;">${escapeHtml(customer.companyName)}</div>`
                        : ''
                    }
                    ${
                      customer.email
                        ? `<div style="font-size:12px;color:#52525b;margin-top:4px;">${escapeHtml(customer.email)}</div>`
                        : ''
                    }
                    ${
                      customer.phone
                        ? `<div style="font-size:12px;color:#52525b;">${escapeHtml(customer.phone)}</div>`
                        : ''
                    }
                    ${
                      customer.address || customer.city
                        ? `<div style="font-size:12px;color:#71717a;margin-top:3px;">${escapeHtml([customer.address, customer.city, customer.country].filter(Boolean).join(', '))}</div>`
                        : ''
                    }
                  </td>
                  <td style="padding:16px 18px;width:48%;vertical-align:top;">
                    <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#71717a;margin-bottom:6px;">
                      Invoice Details
                    </div>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:12px;color:#3f3f46;">
                      <tr>
                        <td style="padding:2px 0;color:#71717a;">Issue Date:</td>
                        <td style="padding:2px 0;text-align:right;font-weight:600;color:#09090b;">${escapeHtml(invoice.date)}</td>
                      </tr>
                      <tr>
                        <td style="padding:2px 0;color:#71717a;">Due Date:</td>
                        <td style="padding:2px 0;text-align:right;font-weight:700;color:${brandColor};">${escapeHtml(invoice.dueDate)}</td>
                      </tr>
                      <tr>
                        <td style="padding:2px 0;color:#71717a;">Currency:</td>
                        <td style="padding:2px 0;text-align:right;font-weight:600;color:#09090b;">${escapeHtml(invoice.currency)}</td>
                      </tr>
                      ${
                        invoice.paymentTerms
                          ? `<tr><td colspan="2" style="padding-top:6px;font-size:11px;color:#71717a;">${escapeHtml(invoice.paymentTerms)}</td></tr>`
                          : ''
                      }
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Line Items Table -->
          <tr>
            <td style="padding:0 32px 20px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;">
                <thead>
                  <tr style="background-color:#f4f4f5;">
                    <th style="padding:10px;text-align:left;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:#52525b;border-bottom:2px solid #e4e4e7;">
                      Description
                    </th>
                    <th style="padding:10px 8px;text-align:center;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:#52525b;border-bottom:2px solid #e4e4e7;">
                      Qty
                    </th>
                    <th style="padding:10px 8px;text-align:right;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:#52525b;border-bottom:2px solid #e4e4e7;">
                      Rate
                    </th>
                    <th style="padding:10px;text-align:right;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:#52525b;border-bottom:2px solid #e4e4e7;">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody>
                  ${itemRowsHtml}
                </tbody>
              </table>
            </td>
          </tr>

          <!-- Totals Box -->
          <tr>
            <td style="padding:0 32px 24px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="width:52%;vertical-align:top;padding-right:16px;">
                    ${
                      invoice.amountInWords
                        ? `<div style="font-size:11px;color:#71717a;text-transform:uppercase;font-weight:700;letter-spacing:0.5px;">Amount in Words</div>
                           <div style="font-size:12px;font-weight:600;color:#27272a;margin-top:4px;font-style:italic;">${escapeHtml(invoice.amountInWords)}</div>`
                        : ''
                    }
                  </td>
                  <td style="width:48%;vertical-align:top;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:13px;">
                      <tr>
                        <td style="padding:4px 0;color:#71717a;">Subtotal:</td>
                        <td style="padding:4px 0;text-align:right;font-family:monospace;font-weight:600;">${escapeHtml(formatCurrency(invoice.subtotal, invoice.currency))}</td>
                      </tr>
                      ${
                        invoice.discountTotal > 0
                          ? `<tr>
                              <td style="padding:4px 0;color:#16a34a;">Discount:</td>
                              <td style="padding:4px 0;text-align:right;font-family:monospace;color:#16a34a;">-${escapeHtml(formatCurrency(invoice.discountTotal, invoice.currency))}</td>
                            </tr>`
                          : ''
                      }
                      ${
                        invoice.taxTotal > 0
                          ? `<tr>
                              <td style="padding:4px 0;color:#71717a;">${escapeHtml(invoice.taxLabel || 'Tax')}:</td>
                              <td style="padding:4px 0;text-align:right;font-family:monospace;">${escapeHtml(formatCurrency(invoice.taxTotal, invoice.currency))}</td>
                            </tr>`
                          : ''
                      }
                      <tr>
                        <td style="padding:10px 0 6px 0;border-top:2px solid #09090b;font-size:15px;font-weight:800;color:#09090b;">
                          Grand Total:
                        </td>
                        <td style="padding:10px 0 6px 0;border-top:2px solid #09090b;text-align:right;font-family:monospace;font-size:16px;font-weight:800;color:${brandColor};">
                          ${escapeHtml(formatCurrency(invoice.grandTotal, invoice.currency))}
                        </td>
                      </tr>
                      ${
                        invoice.paidAmount > 0
                          ? `<tr>
                              <td style="padding:3px 0;color:#16a34a;font-size:12px;">Paid:</td>
                              <td style="padding:3px 0;text-align:right;font-family:monospace;color:#16a34a;font-size:12px;">-${escapeHtml(formatCurrency(invoice.paidAmount, invoice.currency))}</td>
                            </tr>
                            <tr>
                              <td style="padding:4px 0;color:#be123c;font-weight:700;font-size:13px;">Balance Due:</td>
                              <td style="padding:4px 0;text-align:right;font-family:monospace;color:#be123c;font-weight:700;font-size:13px;">${escapeHtml(formatCurrency(invoice.remainingBalance, invoice.currency))}</td>
                            </tr>`
                          : ''
                      }
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Payment Details -->
          ${
            hasBank || hasMfs || payment.additionalInstructions
              ? `<tr>
                  <td style="padding:0 32px 24px 32px;">
                    <div style="background-color:#fafafa;border:1px solid #e4e4e7;border-radius:12px;padding:16px 18px;">
                      <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#09090b;margin-bottom:8px;">
                        Payment Instructions
                      </div>
                      ${
                        hasBank
                          ? `<div style="font-size:12px;color:#3f3f46;line-height:1.6;margin-bottom:6px;">
                              ${payment.bankName ? `<strong>Bank:</strong> ${escapeHtml(payment.bankName)}<br/>` : ''}
                              ${payment.accountName ? `<strong>Account Name:</strong> ${escapeHtml(payment.accountName)}<br/>` : ''}
                              ${payment.accountNumber ? `<strong>Account No:</strong> <span style="font-family:monospace;font-weight:700;">${escapeHtml(payment.accountNumber)}</span><br/>` : ''}
                              ${payment.branch ? `<strong>Branch:</strong> ${escapeHtml(payment.branch)}` : ''}
                              ${payment.routingNumber ? ` • <strong>Routing:</strong> <span style="font-family:monospace;">${escapeHtml(payment.routingNumber)}</span>` : ''}
                            </div>`
                          : ''
                      }
                      ${
                        hasMfs
                          ? `<div style="font-size:12px;color:#3f3f46;line-height:1.6;margin-bottom:6px;">
                              ${payment.bkashNumber ? `<strong>bKash:</strong> <span style="font-family:monospace;font-weight:700;">${escapeHtml(payment.bkashNumber)}</span><br/>` : ''}
                              ${payment.nagadNumber ? `<strong>Nagad:</strong> <span style="font-family:monospace;font-weight:700;">${escapeHtml(payment.nagadNumber)}</span>` : ''}
                            </div>`
                          : ''
                      }
                      ${
                        payment.additionalInstructions
                          ? `<div style="font-size:12px;color:#52525b;font-style:italic;margin-top:4px;">${escapeHtml(payment.additionalInstructions)}</div>`
                          : ''
                      }
                    </div>
                  </td>
                </tr>`
              : ''
          }

          <!-- Action CTA -->
          ${
            publicUrl
              ? `<tr>
                  <td align="center" style="padding:0 32px 24px 32px;">
                    <a href="${escapeHtml(publicUrl)}" target="_blank" style="display:inline-block;padding:12px 26px;background-color:${brandColor};color:#ffffff;text-decoration:none;font-size:13px;font-weight:700;border-radius:10px;">
                      View Invoice Online
                    </a>
                  </td>
                </tr>`
              : ''
          }

          <!-- Notes & Terms -->
          ${
            invoice.notes || invoice.terms
              ? `<tr>
                  <td style="padding:0 32px 20px 32px;border-top:1px solid #f4f4f5;">
                    ${
                      invoice.notes
                        ? `<div style="margin-top:14px;font-size:12px;color:#52525b;line-height:1.5;">
                            <strong style="color:#18181b;">Notes:</strong> ${escapeHtml(invoice.notes)}
                          </div>`
                        : ''
                    }
                    ${
                      invoice.terms
                        ? `<div style="margin-top:10px;font-size:11px;color:#71717a;line-height:1.5;white-space:pre-line;">
                            <strong style="color:#3f3f46;">Terms &amp; Conditions:</strong><br/>${escapeHtml(invoice.terms)}
                          </div>`
                        : ''
                    }
                  </td>
                </tr>`
              : ''
          }

          <!-- Footer -->
          <tr>
            <td style="background-color:#fcfafa;border-top:1px solid #e4e4e7;padding:18px 32px;font-size:11px;color:#71717a;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <strong style="color:#09090b;">${escapeHtml(company.name)}</strong><br/>
                    ${escapeHtml([company.email, company.website, company.phone].filter(Boolean).join(' • '))}
                  </td>
                  <td style="text-align:right;vertical-align:bottom;">
                    <strong style="color:#09090b;">${escapeHtml(invoice.authorizedBy || company.name)}</strong><br/>
                    <span>${escapeHtml(invoice.designation || 'Software Developer')}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

/**
 * Plain-text fallback for email clients that disable HTML.
 */
export function buildInvoiceEmailText(
  invoice: Invoice,
  customMessage?: string,
  publicUrl?: string
): string {
  const company = invoice.companySnapshot
  const customer = invoice.customerSnapshot
  const lines = [
    `Hello ${customer.name || 'Valued Client'},`,
    '',
    customMessage?.trim() ||
      `Please find below the details for your invoice ${invoice.invoiceNumber} from ${company.name}.`,
    '',
    `Invoice Number: ${invoice.invoiceNumber}`,
    `Status: ${invoice.status}`,
    `Issue Date: ${invoice.date}`,
    `Due Date: ${invoice.dueDate}`,
    '',
    'Items:',
    ...invoice.items.map(
      (item, idx) =>
        `${idx + 1}. ${item.description} (Qty: ${item.quantity}) — ${formatCurrency(item.amount, invoice.currency)}`
    ),
    '',
    `Grand Total: ${formatCurrency(invoice.grandTotal, invoice.currency)}`,
  ]

  if (invoice.paidAmount > 0) {
    lines.push(`Paid: ${formatCurrency(invoice.paidAmount, invoice.currency)}`)
    lines.push(`Balance Due: ${formatCurrency(invoice.remainingBalance, invoice.currency)}`)
  }

  if (publicUrl) {
    lines.push('', `View Online: ${publicUrl}`)
  }

  lines.push('', `Thank you,`, company.name, company.email, company.website)
  return lines.join('\n')
}
