-- حذف كل شيء
drop table if exists appointments cascade;
drop table if exists messages cascade;
drop table if exists conversations cascade;
drop table if exists customers cascade;
drop table if exists company_knowledge cascade;
drop table if exists users cascade;
drop table if exists companies cascade;
drop type if exists appointment_status cascade;
drop type if exists message_role cascade;
drop type if exists conversation_status cascade;
drop type if exists platform_type cascade;
drop type if exists knowledge_type cascade;
drop type if exists user_role cascade;
drop type if exists plan_type cascade;
drop function if exists handle_new_user() cascade;

-- جدول companies
create type plan_type as enum ('basic', 'pro', 'enterprise');
create table companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  plan plan_type not null default 'basic',
  whatsapp_phone_id text unique,
  instagram_page_id text unique,
  business_hours jsonb default '{"saturday":{"open":"09:00","close":"17:00","active":true},"sunday":{"open":"09:00","close":"17:00","active":true},"monday":{"open":"09:00","close":"17:00","active":true},"tuesday":{"open":"09:00","close":"17:00","active":true},"wednesday":{"open":"09:00","close":"17:00","active":true},"thursday":{"open":"09:00","close":"17:00","active":false},"friday":{"open":"09:00","close":"17:00","active":false}}'::jsonb,
  ai_personality text default 'أنت مساعد ودود ومحترف. ردّ باللغة التي يكتب بها العميل.',
  is_active boolean default true,
  created_at timestamptz default now()
);
alter table companies enable row level security;
create policy "anyone_can_insert_company" on companies for insert with check (true);

-- جدول users
create type user_role as enum ('owner', 'staff', 'super_admin');
create table users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  company_id uuid references companies(id) on delete set null,
  role user_role not null default 'owner',
  plan_expires_at timestamptz,
  created_at timestamptz default now()
);
alter table users enable row level security;
create policy "users_insert" on users for insert with check (true);
create policy "users_select_own" on users for select using (auth.uid() = id);
create policy "users_update_own" on users for update using (auth.uid() = id);

-- policies على companies تعتمد على users (بعد إنشاء users)
create policy "companies_select_own" on companies for select using (id in (select company_id from users where id = auth.uid()));
create policy "companies_update_own" on companies for update using (id in (select company_id from users where id = auth.uid()));

-- trigger إنشاء المستخدم تلقائياً
create or replace function handle_new_user()
returns trigger
security definer
set search_path = public
language plpgsql
as $$
begin
  insert into public.users (id, email, role)
  values (new.id, new.email, 'owner')
  on conflict (id) do nothing;
  return new;
end;
$$;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- جدول company_knowledge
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
create policy "knowledge_company_access" on company_knowledge for all using (company_id in (select company_id from users where id = auth.uid()));
create index idx_knowledge_company on company_knowledge(company_id, is_active);

-- جدول customers
create type platform_type as enum ('whatsapp', 'instagram');
create table customers (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  name text, phone text, platform_id text, platform platform_type,
  created_at timestamptz default now(),
  unique(company_id, platform_id, platform)
);
alter table customers enable row level security;
create policy "customers_company_access" on customers for all using (company_id in (select company_id from users where id = auth.uid()));
create index idx_customers_company on customers(company_id);

-- جدول conversations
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
create policy "conversations_company_access" on conversations for all using (company_id in (select company_id from users where id = auth.uid()));
create index idx_conversations_company on conversations(company_id, status, last_message_at desc);

-- جدول messages
create type message_role as enum ('user', 'assistant');
create table messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  role message_role not null,
  content text not null,
  platform_message_id text,
  created_at timestamptz default now()
);
alter table messages enable row level security;
create policy "messages_via_conversation" on messages for all using (conversation_id in (select id from conversations where company_id in (select company_id from users where id = auth.uid())));
create index idx_messages_conversation on messages(conversation_id, created_at asc);

-- جدول appointments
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
create policy "appointments_company_access" on appointments for all using (company_id in (select company_id from users where id = auth.uid()));
create index idx_appointments_company on appointments(company_id, scheduled_at asc);
create index idx_appointments_status on appointments(company_id, status);
