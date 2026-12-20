-- Customers' reference photos (name necklace builder) and review photos sit in public buckets.
-- Direct links keep working without a SELECT policy, but these two policies let anyone holding the
-- public key list every file in the bucket. The site never lists them, so remove the rules.
-- Safe to run twice. Run it after 005 and 007 on a database that already has them.
drop policy if exists "Custom design photos are publicly readable" on storage.objects;
drop policy if exists "Review photos are publicly readable" on storage.objects;
