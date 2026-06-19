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

create policy "messages_via_conversation" on messages
  for all using (
    conversation_id in (
      select id from conversations
      where company_id in (select company_id from users where id = auth.uid())
    )
  );

create index idx_messages_conversation on messages(conversation_id, created_at asc);
