import { Company, Customer, Invoice, InvoiceSettings, PaymentSettings, Service } from '../types/invoice'

export const DEFAULT_LOGO_URL = '/logo_marjukamin_light.png'

export const DEFAULT_COMPANY: Company = {
  name: 'Marjuk Amin',
  tagline: 'Software Developer • Full-Stack Web & App Solutions',
  logoUrl: DEFAULT_LOGO_URL,
  address: 'Dhaka',
  city: 'Dhaka',
  country: 'Bangladesh',
  phone: '',
  email: 'contact@marjukamin.com',
  website: 'https://marjukamin.com',
  businessRegNo: '',
  tin: '',
  binVat: '',
  primaryColor: '#8E162B',
  documentTitle: 'INVOICE',
}

export const DEFAULT_PAYMENT_SETTINGS: PaymentSettings = {
  bankName: '',
  accountName: 'Marjuk Amin',
  accountNumber: '',
  branch: '',
  routingNumber: '',
  bkashNumber: '',
  nagadNumber: '',
  additionalInstructions:
    'Please mention the invoice number as payment reference. Send payment confirmation to contact@marjukamin.com',
}

export const DEFAULT_INVOICE_SETTINGS: InvoiceSettings = {
  defaultCurrency: 'BDT',
  taxEnabled: false,
  defaultTaxLabel: 'VAT',
  defaultTaxRate: 0,
  defaultPaymentTerms: 'Due within 7 days from invoice date',
  defaultNotes:
    'Thank you for your business! Looking forward to continuing our collaboration.',
  defaultTerms: `1. Payment is due within 7 days of invoice issuance.
2. Deliverables are governed by the agreed project scope and milestones.
3. Final source code and administrative credentials are transferred upon full settlement.`,
  defaultTemplate: 'modern',
  invoicePrefix: 'INV',
  nextInvoiceNumber: 1,
  yearFormat: 'YYYY',
  primaryColor: '#8E162B',
  documentTitle: 'INVOICE',
}

export const SEED_SERVICES: Service[] = [
  {
    id: 'srv-1',
    name: 'Full-Stack Web Development',
    description:
      'Modern responsive web application built with Next.js, React, TypeScript, and Tailwind CSS.',
    defaultPrice: 50000,
    defaultTax: 0,
    unit: 'project',
  },
  {
    id: 'srv-2',
    name: 'Android App Development',
    description:
      'Native Android application with Kotlin, offline-first local storage, and Google Play deployment.',
    defaultPrice: 80000,
    defaultTax: 0,
    unit: 'project',
  },
  {
    id: 'srv-3',
    name: 'Desktop Software & Utilities',
    description:
      'Local-first desktop software, automation tools, and secure client-side utilities.',
    defaultPrice: 40000,
    defaultTax: 0,
    unit: 'project',
  },
  {
    id: 'srv-4',
    name: 'UI/UX & Brand Interface Design',
    description:
      'Clean, human-centered UI design system, interactive prototypes, and responsive layouts.',
    defaultPrice: 20000,
    defaultTax: 0,
    unit: 'project',
  },
  {
    id: 'srv-5',
    name: 'Maintenance & Technical Support',
    description:
      'Ongoing performance optimization, security updates, bug fixes, and deployment management.',
    defaultPrice: 10000,
    defaultTax: 0,
    unit: 'month',
  },
  {
    id: 'srv-6',
    name: 'Technical Consultation',
    description:
      'Architecture review, code audit, scalability planning, and technical advisory.',
    defaultPrice: 5000,
    defaultTax: 0,
    unit: 'hour',
  },
]

export const SEED_CUSTOMERS: Customer[] = []

export const SEED_INVOICES: Invoice[] = []
