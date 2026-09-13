-- Vitrine Artisans — schéma initial
-- Multi-tenant : un tenant = un artisan / une très petite entreprise.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Utilisateurs et rôles
-- ---------------------------------------------------------------------------

create type public.app_role as enum ('admin', 'artisan');

create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null,
  full_name   text,
  role        public.app_role not null default 'artisan',
  created_at  timestamptz not null default now()
);

comment on table public.profiles is
  'Profil applicatif adossé à auth.users. Le rôle admin donne accès au back-office.';

-- ---------------------------------------------------------------------------
-- Tenants (artisans) et domaines
-- ---------------------------------------------------------------------------

create type public.tenant_status as enum ('draft', 'published', 'suspended');

create table public.tenants (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  company_name text not null,
  trade        text,
  status       public.tenant_status not null default 'draft',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint tenants_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

comment on column public.tenants.trade is
  'Métier de l''artisan : jardinier, maçon, peintre, charpentier…';

-- Rattachement des artisans à leur tenant. Un admin n'a pas besoin
-- d'appartenance : son rôle lui donne accès à tous les tenants.
create table public.tenant_members (
  tenant_id  uuid not null references public.tenants (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (tenant_id, user_id)
);

create table public.domains (
  id          uuid primary key default gen_random_uuid(),
  tenant_id   uuid not null references public.tenants (id) on delete cascade,
  hostname    text not null unique,
  is_primary  boolean not null default false,
  verified_at timestamptz,
  created_at  timestamptz not null default now(),
  constraint domains_hostname_lowercase check (hostname = lower(hostname))
);

-- Un seul domaine principal par tenant.
create unique index domains_one_primary_per_tenant
  on public.domains (tenant_id)
  where is_primary;

create index domains_tenant_id_idx on public.domains (tenant_id);

-- ---------------------------------------------------------------------------
-- Contenu éditorial : site → pages → sections
-- ---------------------------------------------------------------------------

create table public.sites (
  tenant_id   uuid primary key references public.tenants (id) on delete cascade,
  theme       text not null default 'default',
  palette     jsonb not null default '{}'::jsonb,
  logo_path   text,
  contact     jsonb not null default '{}'::jsonb,
  settings    jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

comment on column public.sites.contact is
  'Téléphone, e-mail, adresse, horaires, réseaux sociaux.';

create table public.pages (
  id              uuid primary key default gen_random_uuid(),
  tenant_id       uuid not null references public.tenants (id) on delete cascade,
  slug            text not null,
  title           text not null,
  seo_title       text,
  seo_description text,
  position        integer not null default 0,
  published       boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (tenant_id, slug)
);

create index pages_tenant_published_idx on public.pages (tenant_id, published);

-- Le type porte le schéma de formulaire côté back-office ; le contenu reste en
-- JSONB pour qu'ajouter un type de bloc ne demande pas de migration.
create table public.sections (
  id         uuid primary key default gen_random_uuid(),
  page_id    uuid not null references public.pages (id) on delete cascade,
  tenant_id  uuid not null references public.tenants (id) on delete cascade,
  type       text not null,
  position   integer not null default 0,
  content    jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index sections_page_position_idx on public.sections (page_id, position);

-- ---------------------------------------------------------------------------
-- Chantiers et photos avant/après
-- ---------------------------------------------------------------------------

create table public.projects (
  id           uuid primary key default gen_random_uuid(),
  tenant_id    uuid not null references public.tenants (id) on delete cascade,
  slug         text not null,
  title        text not null,
  description  text,
  location     text,
  completed_at date,
  published    boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (tenant_id, slug)
);

comment on table public.projects is
  'Un chantier réalisé, présenté sur le site avec ses photos avant/après.';

create index projects_tenant_published_idx on public.projects (tenant_id, published);

create type public.photo_kind as enum ('before', 'after');

create table public.project_photos (
  id           uuid primary key default gen_random_uuid(),
  project_id   uuid not null references public.projects (id) on delete cascade,
  tenant_id    uuid not null references public.tenants (id) on delete cascade,
  kind         public.photo_kind not null,
  storage_path text not null,
  width        integer,
  height       integer,
  caption      text,
  position     integer not null default 0,
  captured_at  timestamptz,
  uploaded_by  uuid references public.profiles (id) on delete set null,
  created_at   timestamptz not null default now()
);

create index project_photos_project_idx
  on public.project_photos (project_id, kind, position);

-- ---------------------------------------------------------------------------
-- Demandes de contact des clients finaux
-- ---------------------------------------------------------------------------

create table public.leads (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references public.tenants (id) on delete cascade,
  name       text not null,
  email      text,
  phone      text,
  message    text not null,
  source     text,
  handled_at timestamptz,
  created_at timestamptz not null default now(),
  constraint leads_contact_required check (email is not null or phone is not null)
);

create index leads_tenant_created_idx on public.leads (tenant_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Horodatage automatique
-- ---------------------------------------------------------------------------

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger tenants_touch  before update on public.tenants
  for each row execute function public.touch_updated_at();
create trigger sites_touch    before update on public.sites
  for each row execute function public.touch_updated_at();
create trigger pages_touch    before update on public.pages
  for each row execute function public.touch_updated_at();
create trigger sections_touch before update on public.sections
  for each row execute function public.touch_updated_at();
create trigger projects_touch before update on public.projects
  for each row execute function public.touch_updated_at();
