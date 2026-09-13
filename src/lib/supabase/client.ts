'use client';

import { createBrowserClient } from '@supabase/ssr';

/**
 * Client Supabase pour le navigateur : back-office et app photo.
 * Utilise la clé anonyme ; toutes les autorisations sont appliquées par la RLS.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
