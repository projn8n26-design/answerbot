create type conversation_status as enum ('active', 'needs_human', 'resolved');

create table conversations (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  customer_id uuid not null references customers(id) on delete cascade,
  platform platform_type not null,
  status conversation_status default 'active',
  last_message_at timestamptz default now(),
  created_at timestamptz default now()
);

alter table conversations enable row level security;

create policy "conversations_company_access" on conversations
  for all using (
    company_id in (select company_id from users where id = auth.uid())
  );

create index idx_conversations_company on conversations(company_id, status, last_message_at desc);
