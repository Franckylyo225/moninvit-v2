-- MonInvit — projet Supabase propre (comptes et photos ; les données sont sur Neon).
-- À exécuter une fois dans : Supabase → SQL Editor → New query → Run.
-- Ré-exécutable sans effet de bord.

-- 1. Les deux buckets, privés : les photos sont lues par liens signés.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('wedding-photos', 'wedding-photos', false, 10485760,
   array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']),
  ('blog-images', 'blog-images', false, 10485760,
   array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- 2. wedding-photos : chacun n'agit que dans son dossier, `<id utilisateur>/…`.
--    (Les événements vivent sur Neon : le stockage ne peut pas vérifier
--    l'événement lui-même, il vérifie le propriétaire du dossier.)
drop policy if exists "wedding_photos_own_read" on storage.objects;
drop policy if exists "wedding_photos_own_insert" on storage.objects;
drop policy if exists "wedding_photos_own_update" on storage.objects;
drop policy if exists "wedding_photos_own_delete" on storage.objects;

create policy "wedding_photos_own_read" on storage.objects
  for select to authenticated
  using (bucket_id = 'wedding-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "wedding_photos_own_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'wedding-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "wedding_photos_own_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'wedding-photos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'wedding-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "wedding_photos_own_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'wedding-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- 3. blog-images : aucune règle pour les navigateurs. Le serveur y écrit et y
--    lit avec la clé de service, après avoir vérifié le rôle admin sur Neon.
