-- Itemised manufacturing costs per product (all optional; making_fee stays as the fallback).
alter table public.products add column if not exists manufacturing_fee numeric(12, 2) not null default 0;
alter table public.products add column if not exists labor_fee numeric(12, 2) not null default 0;
alter table public.products add column if not exists design_fee numeric(12, 2) not null default 0;
alter table public.products add column if not exists finishing_fee numeric(12, 2) not null default 0;
