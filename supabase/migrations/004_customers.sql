create type platform_type as enum ('whatsapp', 'instagram');

create table customers (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  name text,
  phone text,
  platform_id text,
  platform platform_type,
  created_at timestamptz default now(),
  unique(company_id, platform_id, platform)
);

alter table customers enable row level security;

create policy "customers_company_access" on customers
  for all using (
    company_id in (select company_id from users where id = auth.uid())
  );

create index idx_customers_company on customers(company_id);
create index idx_customers_platform on customers(company_id, platform_id, platform);
