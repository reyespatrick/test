-- Vitrine Artisans — stockage des photos de chantier
--
-- Bucket privé. Les sites publics affichent des URL signées générées au rendu,
-- ce qui évite d'exposer une arborescence de fichiers publique et permet de
-- retirer une photo immédiatement.
--
-- Convention de chemin : {tenant_id}/{project_id}/{before|after}/{uuid}.jpg
-- Le premier segment porte le tenant : c'est lui qui est contrôlé ci-dessous.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'project-photos',
  'project-photos',
  false,
  15728640, -- 15 Mo, suffisant pour une photo de téléphone non retouchée
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic']
)
on conflict (id) do nothing;

create policy project_photos_storage_admin on storage.objects
  for all
  using (bucket_id = 'project-photos' and public.is_admin())
  with check (bucket_id = 'project-photos' and public.is_admin());

create policy project_photos_storage_member_read on storage.objects
  for select
  using (
    bucket_id = 'project-photos'
    and public.is_member_of((storage.foldername(name))[1]::uuid)
  );

create policy project_photos_storage_member_insert on storage.objects
  for insert
  with check (
    bucket_id = 'project-photos'
    and public.is_member_of((storage.foldername(name))[1]::uuid)
  );
