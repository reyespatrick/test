// Types du schéma applicatif.
//
// À régénérer depuis la base une fois les migrations appliquées :
//   npx supabase gen types typescript --linked > src/types/database.ts
// La version écrite à la main ci-dessous permet de développer avant que le
// projet Supabase ne soit provisionné.

export type AppRole = 'admin' | 'artisan';
export type TenantStatus = 'draft' | 'published' | 'suspended';
export type PhotoKind = 'before' | 'after';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: AppRole;
  created_at: string;
}

export interface Tenant {
  id: string;
  slug: string;
  company_name: string;
  trade: string | null;
  status: TenantStatus;
  created_at: string;
  updated_at: string;
}

export interface Domain {
  id: string;
  tenant_id: string;
  hostname: string;
  is_primary: boolean;
  verified_at: string | null;
  created_at: string;
}

export interface Site {
  tenant_id: string;
  theme: string;
  palette: Record<string, string>;
  logo_path: string | null;
  contact: SiteContact;
  settings: Record<string, unknown>;
  updated_at: string;
}

export interface SiteContact {
  phone?: string;
  email?: string;
  address?: string;
  opening_hours?: string;
  facebook?: string;
  instagram?: string;
}

export interface Page {
  id: string;
  tenant_id: string;
  slug: string;
  title: string;
  seo_title: string | null;
  seo_description: string | null;
  position: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Section {
  id: string;
  page_id: string;
  tenant_id: string;
  type: SectionType;
  position: number;
  content: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

/** Types de blocs disponibles à l'édition. */
export type SectionType =
  | 'hero'
  | 'about'
  | 'services'
  | 'projects_gallery'
  | 'testimonials'
  | 'contact';

export interface Project {
  id: string;
  tenant_id: string;
  slug: string;
  title: string;
  description: string | null;
  location: string | null;
  completed_at: string | null;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProjectPhoto {
  id: string;
  project_id: string;
  tenant_id: string;
  kind: PhotoKind;
  storage_path: string;
  width: number | null;
  height: number | null;
  caption: string | null;
  position: number;
  captured_at: string | null;
  uploaded_by: string | null;
  created_at: string;
}

export interface Lead {
  id: string;
  tenant_id: string;
  name: string;
  email: string | null;
  phone: string | null;
  message: string;
  source: string | null;
  handled_at: string | null;
  created_at: string;
}
