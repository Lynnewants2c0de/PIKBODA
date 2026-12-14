-- Create ngunyi.kiumu@gmail.com in Supabase Authentication before using management.

create table if not exists public.pikboda_inventory (
    id text primary key check (id = 'main'),
    stock jsonb not null default '{}'::jsonb,
    prices jsonb not null default '{}'::jsonb,
    updated_at timestamptz not null default now()
);

insert into public.pikboda_inventory (id)
values ('main')
on conflict (id) do nothing;

alter table public.pikboda_inventory enable row level security;

grant select on public.pikboda_inventory to anon, authenticated;
grant update on public.pikboda_inventory to authenticated;

drop policy if exists "Anyone can read PikBoda inventory" on public.pikboda_inventory;
create policy "Anyone can read PikBoda inventory"
    on public.pikboda_inventory
    for select
    to anon, authenticated
    using (true);

drop policy if exists "PikBoda management can update inventory" on public.pikboda_inventory;
create policy "PikBoda management can update inventory"
    on public.pikboda_inventory
    for update
    to authenticated
    using (lower(auth.jwt() ->> 'email') = lower('ngunyi.kiumu@gmail.com'))
    with check (lower(auth.jwt() ->> 'email') = lower('ngunyi.kiumu@gmail.com'));
