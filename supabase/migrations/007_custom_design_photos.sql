-- Reference photos customers upload in the name-necklace builder ("make it like this").
insert into storage.buckets (id, name, public)
values ('custom-designs', 'custom-designs', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Custom design photos are publicly readable" on storage.objects;
create policy "Custom design photos are publicly readable"
on storage.objects for select
using (bucket_id = 'custom-designs');
