-- Customer reviews with optional photo. New reviews wait for approval in the admin.
create table if not exists public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  customer_name text not null,
  city text,
  rating integer not null check (rating between 1 and 5),
  body text not null,
  photo_url text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists product_reviews_product_idx on public.product_reviews (product_id, status, created_at desc);

alter table public.product_reviews enable row level security;

drop policy if exists "Approved reviews are publicly readable" on public.product_reviews;
create policy "Approved reviews are publicly readable"
on public.product_reviews for select
using (status = 'approved');

insert into storage.buckets (id, name, public)
values ('review-photos', 'review-photos', true)
on conflict (id) do update set public = excluded.public;

-- The bucket is public, so direct photo links work without a SELECT policy. A listing policy would let
-- anyone with the public key list every customer photo, so none is created (see 010_close_photo_listing).
drop policy if exists "Review photos are publicly readable" on storage.objects;
