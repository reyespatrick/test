import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

import { env } from '@/lib/env';

/**
 * Client Supabase côté serveur, porteur de la session de l'utilisateur.
 * Les politiques RLS s'appliquent : c'est le client à utiliser par défaut.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Appelé depuis un composant serveur : le rafraîchissement de session
          // est assuré par le middleware, on peut ignorer.
        }
      },
    },
  });
}
