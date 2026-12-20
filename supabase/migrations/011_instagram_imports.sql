-- Instagram posts waiting to become products. Nothing here is public: only the service role
-- (the website's server) can read or write, so unapproved posts never reach the shop.
create table if not exists public.instagram_imports (
  ig_id text primary key,
  permalink text not null,
  caption text,
  media_type text,
  image_url text not null,
  posted_at timestamptz,
  status text not null default 'pending' check (status in ('pending', 'published', 'rejected')),
  product_id text,
  created_at timestamptz not null default now()
);

-- One row (id = 1): the current Instagram token, replaced every time it is refreshed.
create table if not exists public.instagram_token (
  id integer primary key check (id = 1),
  access_token text not null,
  expires_at timestamptz not null,
  refreshed_at timestamptz not null default now()
);

alter table public.instagram_imports enable row level security;
alter table public.instagram_token enable row level security;
