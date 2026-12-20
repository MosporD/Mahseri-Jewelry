-- Gold price alert sign-ups. Reached alerts are listed in the admin "Price alerts" tab with WhatsApp links.
create table if not exists public.price_alerts (
  id uuid primary key default gen_random_uuid(),
  customer_name text,
  phone text not null,
  karat text not null check (karat in ('21K', '18K')),
  target_jod_gram numeric(10, 2) not null check (target_jod_gram > 0),
  lang text not null default 'en' check (lang in ('en', 'ar')),
  status text not null default 'active' check (status in ('active', 'triggered', 'cancelled')),
  triggered_price numeric(10, 2),
  triggered_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists price_alerts_active_idx on public.price_alerts (status, karat, target_jod_gram);

alter table public.price_alerts enable row level security;
-- No public policies: only the server (service role) reads and writes alerts.
