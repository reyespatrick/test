import { createClient as createSupabaseClient } from '@supabase/supabase-js';

import { env } from '@/lib/env';

/**
 * Client à privilèges élevés, qui contourne la RLS.
 *
 * Réservé aux opérations d'administration de la plateforme exécutées côté
 * serveur : création d'un tenant, résolution de domaine avant authentification,
 * signature d'URL de photos. Ne jamais l'importer depuis un composant client.
 */
export function createAdminClient() {
  return createSupabaseClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
