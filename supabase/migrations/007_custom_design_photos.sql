-- Reference photos customers upload in the name-necklace builder ("make it like this").
insert into storage.buckets (id, name, public)
values ('custom-designs', 'custom-designs', true)
on conflict (id) do update set public = excluded.public;

-- The bucket is public, so direct photo links work without a SELECT policy. A listing policy would let
-- anyone with the public key list every customer photo, so none is created (see 010_close_photo_listing).
drop policy if exists "Custom design photos are publicly readable" on storage.objects;
