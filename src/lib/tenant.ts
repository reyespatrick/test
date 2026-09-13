import { createAdminClient } from '@/lib/supabase/admin';
import { env } from '@/lib/env';
import type { Tenant } from '@/types/database';

/** Sous-domaines réservés à la plateforme, jamais résolus comme un tenant. */
const RESERVED_SUBDOMAINS = new Set(['admin', 'app', 'www', 'api']);

export type HostKind =
  | { kind: 'admin' }
  | { kind: 'capture' }
  | { kind: 'platform' }
  | { kind: 'tenant'; hostname: string };

/**
 * Normalise un en-tête Host : minuscules, port retiré, `www.` retiré.
 * `www.Jardinier-Durand.ch:3000` devient `jardinier-durand.ch`.
 */
export function normalizeHostname(host: string): string {
  const withoutPort = host.toLowerCase().split(':')[0].trim();
  return withoutPort.startsWith('www.') ? withoutPort.slice(4) : withoutPort;
}

/**
 * Détermine ce que sert un hostname, avant toute requête en base.
 *
 * `admin.vitrine.ch` → back-office, `app.vitrine.ch` → app photo,
 * `vitrine.ch` → site de la plateforme, tout le reste → site d'un artisan.
 */
export function classifyHost(host: string): HostKind {
  const hostname = normalizeHostname(host);
  const platform = env.platformDomain.toLowerCase();

  if (hostname === platform) return { kind: 'platform' };

  if (hostname.endsWith(`.${platform}`)) {
    const subdomain = hostname.slice(0, -(platform.length + 1));
    if (subdomain === 'admin') return { kind: 'admin' };
    if (subdomain === 'app') return { kind: 'capture' };
    // Les autres sous-domaines de la plateforme sont les domaines de repli des
    // tenants (durand.vitrine.ch), résolus comme n'importe quel domaine.
    if (!RESERVED_SUBDOMAINS.has(subdomain)) return { kind: 'tenant', hostname };
    return { kind: 'platform' };
  }

  return { kind: 'tenant', hostname };
}

/**
 * Résout le tenant associé à un hostname.
 *
 * Utilise le client à privilèges élevés : la résolution a lieu avant toute
 * authentification, et un visiteur anonyme ne doit pas pouvoir énumérer les
 * domaines de la plateforme. Renvoie `null` si le domaine est inconnu ou si le
 * tenant n'est pas publié.
 */
export async function resolveTenantByHostname(
  hostname: string,
): Promise<Tenant | null> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from('domains')
    .select('tenants(*)')
    .eq('hostname', normalizeHostname(hostname))
    .maybeSingle();

  if (error || !data) return null;

  const tenant = data.tenants as unknown as Tenant | null;
  return tenant?.status === 'published' ? tenant : null;
}
