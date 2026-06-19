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

create policy "users_select_own" on users
  for select using (auth.uid() = id);

create policy "users_update_own" on users
  for update using (auth.uid() = id);

create policy "super_admin_all" on users
  for all using (
    exists (
      select 1 from users u
      where u.id = auth.uid() and u.role = 'super_admin'
    )
  );

create policy "companies_select_own" on companies
  for select using (
    id in (select company_id from users where id = auth.uid())
  );

create policy "companies_update_own" on companies
  for update using (
    id in (select company_id from users where id = auth.uid() and role = 'owner')
  );

create policy "super_admin_companies_all" on companies
  for all using (
    exists (
      select 1 from users u
      where u.id = auth.uid() and u.role = 'super_admin'
    )
  );

create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into users (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
