create type plan_type as enum ('basic', 'pro', 'enterprise');

create table companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  plan plan_type not null default 'basic',
  whatsapp_phone_id text unique,
  instagram_page_id text unique,
  business_hours jsonb default '{
    "saturday":  {"open": "09:00", "close": "17:00", "active": true},
    "sunday":    {"open": "09:00", "close": "17:00", "active": true},
    "monday":    {"open": "09:00", "close": "17:00", "active": true},
    "tuesday":   {"open": "09:00", "close": "17:00", "active": true},
    "wednesday": {"open": "09:00", "close": "17:00", "active": true},
    "thursday":  {"open": "09:00", "close": "17:00", "active": false},
    "friday":    {"open": "09:00", "close": "17:00", "active": false}
  }'::jsonb,
  ai_personality text default 'أنت مساعد ودود ومحترف. ردّ باللغة التي يكتب بها العميل.',
  is_active boolean default true,
  created_at timestamptz default now()
);

alter table companies enable row level security;
