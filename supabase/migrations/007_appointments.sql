create type appointment_status as enum ('pending', 'confirmed', 'cancelled', 'completed');

create table appointments (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  customer_id uuid references customers(id) on delete set null,
  knowledge_id uuid references company_knowledge(id) on delete set null,
  customer_name text not null,
  customer_phone text,
  scheduled_at timestamptz not null,
  status appointment_status default 'pending',
  notes text,
  created_at timestamptz default now()
);

alter table appointments enable row level security;

create policy "appointments_company_access" on appointments
  for all using (
    company_id in (select company_id from users where id = auth.uid())
  );

create index idx_appointments_company on appointments(company_id, scheduled_at asc);
create index idx_appointments_status on appointments(company_id, status);
