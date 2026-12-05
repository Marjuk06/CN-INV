-- Marjuk Amin Invoice Studio — Supabase Schema & RLS Policies
-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard/project/yhrroitnxuvtxanioanp/sql)

create table if not exists public.invoice_workspace_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  company jsonb not null default '{}'::jsonb,
  invoice_settings jsonb not null default '{}'::jsonb,
  payment_settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.invoice_customers (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.invoice_services (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.invoices (
  id text primary key,
  invoice_number text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'Draft',
  due_date text,
  next_reminder_date text,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_invoices_number on public.invoices (invoice_number);
create index if not exists idx_invoices_user_id on public.invoices (user_id);
create index if not exists idx_invoice_customers_user_id on public.invoice_customers (user_id);
create index if not exists idx_invoice_services_user_id on public.invoice_services (user_id);

-- Enable Row Level Security
alter table public.invoice_workspace_settings enable row level security;
alter table public.invoice_customers enable row level security;
alter table public.invoice_services enable row level security;
alter table public.invoices enable row level security;

-- Private Admin Policies (Only logged-in owner can read/write)
drop policy if exists "Owner manages workspace settings" on public.invoice_workspace_settings;
create policy "Owner manages workspace settings"
  on public.invoice_workspace_settings
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Owner manages customers" on public.invoice_customers;
create policy "Owner manages customers"
  on public.invoice_customers
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Owner manages services" on public.invoice_services;
create policy "Owner manages services"
  on public.invoice_services
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Owner manages invoices" on public.invoices;
create policy "Owner manages invoices"
  on public.invoices
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Public Read-Only Policy for Customer Invoice View (marjukamin.com/invoice/[id])
drop policy if exists "Public can view shared invoices" on public.invoices;
create policy "Public can view shared invoices"
  on public.invoices
  for select
  using (true);
