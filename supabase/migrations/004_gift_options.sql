-- Gift wrap and gift message chosen at checkout.
alter table public.orders add column if not exists gift_wrap boolean not null default false;
alter table public.orders add column if not exists gift_message text;
