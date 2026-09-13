-- Vitrine Artisans — politiques de sécurité au niveau ligne (RLS)
--
-- Trois profils d'accès :
--   admin   : accès complet à tous les tenants (back-office)
--   artisan : accès à ses propres chantiers et photos, rien d'autre
--   anon    : lecture du contenu publié, dépôt d'une demande de contact

-- ---------------------------------------------------------------------------
-- Fonctions d'aide
--
-- SECURITY DEFINER : ces fonctions contournent la RLS, ce qui évite la
-- récursion infinie d'une politique sur profiles qui interrogerait profiles.
-- ---------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.is_member_of(target_tenant uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.tenant_members
    where tenant_id = target_tenant and user_id = auth.uid()
  );
$$;

-- Un tenant est visible du public uniquement s'il est publié.
create or replace function public.is_published(target_tenant uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.tenants
    where id = target_tenant and status = 'published'
  );
$$;

-- ---------------------------------------------------------------------------
-- Activation
-- ---------------------------------------------------------------------------

alter table public.profiles       enable row level security;
alter table public.tenants        enable row level security;
alter table public.tenant_members enable row level security;
alter table public.domains        enable row level security;
alter table public.sites          enable row level security;
alter table public.pages          enable row level security;
alter table public.sections       enable row level security;
alter table public.projects       enable row level security;
alter table public.project_photos enable row level security;
alter table public.leads          enable row level security;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------

create policy profiles_select_self on public.profiles
  for select using (id = auth.uid() or public.is_admin());

create policy profiles_update_self on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid() and role = 'artisan');

create policy profiles_admin_all on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- tenants, tenant_members, domains — administration de la plateforme
-- ---------------------------------------------------------------------------

create policy tenants_admin_all on public.tenants
  for all using (public.is_admin()) with check (public.is_admin());

create policy tenants_member_read on public.tenants
  for select using (public.is_member_of(id));

create policy tenants_public_read on public.tenants
  for select to anon using (status = 'published');

create policy tenant_members_admin_all on public.tenant_members
  for all using (public.is_admin()) with check (public.is_admin());

create policy tenant_members_read_self on public.tenant_members
  for select using (user_id = auth.uid());

create policy domains_admin_all on public.domains
  for all using (public.is_admin()) with check (public.is_admin());

-- La résolution du domaine a lieu avant toute authentification : le public doit
-- pouvoir lire les domaines des tenants publiés.
create policy domains_public_read on public.domains
  for select to anon using (public.is_published(tenant_id));

-- ---------------------------------------------------------------------------
-- Contenu éditorial — écriture réservée aux administrateurs
--
-- Les artisans n'éditent pas leur site : c'est un choix produit, l'édition
-- passe systématiquement par un administrateur.
-- ---------------------------------------------------------------------------

create policy sites_admin_all on public.sites
  for all using (public.is_admin()) with check (public.is_admin());

create policy sites_public_read on public.sites
  for select to anon using (public.is_published(tenant_id));

create policy pages_admin_all on public.pages
  for all using (public.is_admin()) with check (public.is_admin());

create policy pages_public_read on public.pages
  for select to anon using (published and public.is_published(tenant_id));

create policy sections_admin_all on public.sections
  for all using (public.is_admin()) with check (public.is_admin());

create policy sections_public_read on public.sections
  for select to anon using (
    public.is_published(tenant_id)
    and exists (
      select 1 from public.pages p
      where p.id = sections.page_id and p.published
    )
  );

-- ---------------------------------------------------------------------------
-- Chantiers et photos — seul endroit où l'artisan écrit
-- ---------------------------------------------------------------------------

create policy projects_admin_all on public.projects
  for all using (public.is_admin()) with check (public.is_admin());

create policy projects_member_read on public.projects
  for select using (public.is_member_of(tenant_id));

-- L'artisan crée un chantier depuis l'app photo, mais ne le publie pas
-- lui-même : la publication reste une décision de l'administrateur.
create policy projects_member_insert on public.projects
  for insert with check (public.is_member_of(tenant_id) and not published);

create policy projects_member_update on public.projects
  for update using (public.is_member_of(tenant_id) and not published)
  with check (public.is_member_of(tenant_id) and not published);

create policy projects_public_read on public.projects
  for select to anon using (published and public.is_published(tenant_id));

create policy project_photos_admin_all on public.project_photos
  for all using (public.is_admin()) with check (public.is_admin());

create policy project_photos_member_read on public.project_photos
  for select using (public.is_member_of(tenant_id));

create policy project_photos_member_insert on public.project_photos
  for insert with check (
    public.is_member_of(tenant_id) and uploaded_by = auth.uid()
  );

create policy project_photos_member_delete on public.project_photos
  for delete using (public.is_member_of(tenant_id) and uploaded_by = auth.uid());

create policy project_photos_public_read on public.project_photos
  for select to anon using (
    public.is_published(tenant_id)
    and exists (
      select 1 from public.projects p
      where p.id = project_photos.project_id and p.published
    )
  );

-- ---------------------------------------------------------------------------
-- leads — le formulaire de contact est ouvert, la lecture ne l'est pas
-- ---------------------------------------------------------------------------

create policy leads_public_insert on public.leads
  for insert to anon with check (public.is_published(tenant_id));

create policy leads_admin_all on public.leads
  for all using (public.is_admin()) with check (public.is_admin());

create policy leads_member_read on public.leads
  for select using (public.is_member_of(tenant_id));
