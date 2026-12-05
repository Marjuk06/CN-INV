import { supabase } from './supabaseClient'
import {
  Company,
  Customer,
  Invoice,
  InvoiceSettings,
  PaymentSettings,
  Service,
} from '../types/invoice'

export interface WorkspaceCloudData {
  company?: Company
  invoiceSettings?: InvoiceSettings
  paymentSettings?: PaymentSettings
  customers?: Customer[]
  services?: Service[]
  invoices?: Invoice[]
}

export const supabaseSync = {
  async fetchAll(userId: string): Promise<WorkspaceCloudData | null> {
    if (!supabase) return null

    const [settingsRes, customersRes, servicesRes, invoicesRes] = await Promise.all([
      supabase
        .from('invoice_workspace_settings')
        .select('company, invoice_settings, payment_settings')
        .eq('user_id', userId)
        .maybeSingle(),
      supabase
        .from('invoice_customers')
        .select('data')
        .eq('user_id', userId)
        .order('created_at', { ascending: false }),
      supabase.from('invoice_services').select('data').eq('user_id', userId),
      supabase
        .from('invoices')
        .select('data')
        .eq('user_id', userId)
        .order('created_at', { ascending: false }),
    ])

    return {
      company: settingsRes.data?.company as Company | undefined,
      invoiceSettings: settingsRes.data?.invoice_settings as InvoiceSettings | undefined,
      paymentSettings: settingsRes.data?.payment_settings as PaymentSettings | undefined,
      customers: customersRes.data?.map((r) => r.data as Customer),
      services: servicesRes.data?.map((r) => r.data as Service),
      invoices: invoicesRes.data?.map((r) => r.data as Invoice),
    }
  },

  async saveWorkspaceSettings(
    userId: string,
    company: Company,
    invoiceSettings: InvoiceSettings,
    paymentSettings: PaymentSettings
  ): Promise<void> {
    if (!supabase) return
    await supabase.from('invoice_workspace_settings').upsert(
      {
        user_id: userId,
        company,
        invoice_settings: invoiceSettings,
        payment_settings: paymentSettings,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    )
  },

  async upsertCustomer(userId: string, customer: Customer): Promise<void> {
    if (!supabase) return
    await supabase.from('invoice_customers').upsert(
      {
        id: customer.id,
        user_id: userId,
        data: customer,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    )
  },

  async deleteCustomer(userId: string, id: string): Promise<void> {
    if (!supabase) return
    await supabase.from('invoice_customers').delete().eq('id', id).eq('user_id', userId)
  },

  async upsertService(userId: string, service: Service): Promise<void> {
    if (!supabase) return
    await supabase.from('invoice_services').upsert(
      {
        id: service.id,
        user_id: userId,
        data: service,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    )
  },

  async deleteService(userId: string, id: string): Promise<void> {
    if (!supabase) return
    await supabase.from('invoice_services').delete().eq('id', id).eq('user_id', userId)
  },

  async upsertInvoice(userId: string, invoice: Invoice): Promise<void> {
    if (!supabase) return
    const nextPendingMilestone = invoice.milestones?.find((m) => m.status === 'Pending')
    const nextReminder =
      invoice.nextReminderDate || nextPendingMilestone?.dueDate || invoice.dueDate

    await supabase.from('invoices').upsert(
      {
        id: invoice.id,
        invoice_number: invoice.invoiceNumber,
        user_id: userId,
        status: invoice.status,
        due_date: invoice.dueDate,
        next_reminder_date: nextReminder,
        data: invoice,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    )
  },

  async deleteInvoice(userId: string, id: string): Promise<void> {
    if (!supabase) return
    await supabase.from('invoices').delete().eq('id', id).eq('user_id', userId)
  },
}
