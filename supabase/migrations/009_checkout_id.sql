-- One order per checkout: the cart sends a random checkout id with every submit, so a double tap
-- or a retry after a dropped connection returns the first order instead of saving a second one.
-- Safe to run twice. Orders still save before this runs, just without the duplicate check.
alter table public.orders add column if not exists checkout_id uuid;
create unique index if not exists orders_checkout_id_key on public.orders (checkout_id);
