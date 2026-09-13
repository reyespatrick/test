import { createAdminClient } from '@/lib/supabase/admin';

const BUCKET = 'project-photos';

/** Durée de validité des URL signées affichées sur les sites publics. */
const SIGNED_URL_TTL_SECONDS = 60 * 60;

/**
 * Signe un lot de chemins de stockage en un seul appel.
 *
 * Le bucket est privé : les sites publics n'affichent que des URL signées, ce
 * qui évite d'exposer une arborescence publique et permet de retirer une photo
 * immédiatement. Renvoie une table chemin → URL ; un chemin non signable est
 * simplement absent, à l'appelant de l'ignorer.
 */
export async function signPhotoPaths(
  paths: string[],
): Promise<Map<string, string>> {
  const signed = new Map<string, string>();
  if (paths.length === 0) return signed;

  const supabase = createAdminClient();
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrls(paths, SIGNED_URL_TTL_SECONDS);

  if (error || !data) return signed;

  for (const entry of data) {
    if (entry.signedUrl && entry.path) signed.set(entry.path, entry.signedUrl);
  }
  return signed;
}

/** Chemin de stockage d'une photo, sous la forme {tenant}/{chantier}/{kind}/{fichier}. */
export function buildPhotoPath(
  tenantId: string,
  projectId: string,
  kind: 'before' | 'after',
  filename: string,
): string {
  return `${tenantId}/${projectId}/${kind}/${filename}`;
}
