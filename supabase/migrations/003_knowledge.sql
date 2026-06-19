create type knowledge_type as enum ('service', 'product', 'faq', 'policy', 'location', 'contact');

create table company_knowledge (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  type knowledge_type not null,
  title text not null,
  description text,
  price numeric(10,2),
  is_active boolean default true,
  sort_order integer default 0,
  created_at timestamptz default now()
);

alter table company_knowledge enable row level security;

create policy "knowledge_company_access" on company_knowledge
  for all using (
    company_id in (select company_id from users where id = auth.uid())
  );

create index idx_knowledge_company on company_knowledge(company_id, is_active);
