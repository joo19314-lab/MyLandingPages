create table if not exists public.charter_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  travel_date date not null,
  people integer not null check (people > 0),
  departure text not null,
  destination text not null,
  created_at timestamptz not null default now()
);

alter table public.charter_inquiries enable row level security;

grant usage on schema public to anon;
grant insert on public.charter_inquiries to anon;

drop policy if exists "Anyone can create charter inquiries" on public.charter_inquiries;

create policy "Anyone can create charter inquiries"
on public.charter_inquiries
for insert
to anon
with check (true);
