import { notFound } from 'next/navigation';

import { BeforeAfter } from '@/components/before-after';
import { signPhotoPaths } from '@/lib/photos';
import { createAdminClient } from '@/lib/supabase/admin';
import { resolveTenantByHostname } from '@/lib/tenant';
import type { Project, ProjectPhoto, Site } from '@/types/database';

interface PageProps {
  params: Promise<{ hostname: string }>;
}

/**
 * Accueil du site d'un artisan.
 *
 * Le hostname vient de la réécriture opérée par le middleware ; il n'est jamais
 * fourni par l'utilisateur directement, le segment `/sites` étant bloqué en
 * entrée.
 */
export default async function TenantHomePage({ params }: PageProps) {
  const { hostname } = await params;
  const tenant = await resolveTenantByHostname(hostname);
  if (!tenant) notFound();

  const supabase = createAdminClient();

  const [{ data: site }, { data: projects }] = await Promise.all([
    supabase
      .from('sites')
      .select('*')
      .eq('tenant_id', tenant.id)
      .maybeSingle<Site>(),
    supabase
      .from('projects')
      .select('*, project_photos(*)')
      .eq('tenant_id', tenant.id)
      .eq('published', true)
      .order('completed_at', { ascending: false, nullsFirst: false })
      .returns<(Project & { project_photos: ProjectPhoto[] })[]>(),
  ]);

  const showcase = (projects ?? [])
    .map((project) => ({
      project,
      before: project.project_photos.find((p) => p.kind === 'before'),
      after: project.project_photos.find((p) => p.kind === 'after'),
    }))
    .filter((entry) => entry.before && entry.after);

  const urls = await signPhotoPaths(
    showcase.flatMap((entry) => [
      entry.before!.storage_path,
      entry.after!.storage_path,
    ]),
  );

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <header className="mb-12">
        <h1 className="text-4xl font-semibold tracking-tight">
          {tenant.company_name}
        </h1>
        {tenant.trade && (
          <p className="mt-2 text-lg text-slate-600">{tenant.trade}</p>
        )}
        {site?.contact.phone && (
          <a
            href={`tel:${site.contact.phone}`}
            className="mt-4 inline-block rounded bg-slate-900 px-5 py-2.5 font-medium text-white"
          >
            Appeler le {site.contact.phone}
          </a>
        )}
      </header>

      <section>
        <h2 className="mb-6 text-2xl font-semibold">Nos réalisations</h2>

        {showcase.length === 0 ? (
          <p className="text-slate-500">
            Les premiers chantiers seront publiés prochainement.
          </p>
        ) : (
          <ul className="grid gap-10 sm:grid-cols-2">
            {showcase.map(({ project, before, after }) => {
              const beforeUrl = urls.get(before!.storage_path);
              const afterUrl = urls.get(after!.storage_path);
              if (!beforeUrl || !afterUrl) return null;

              return (
                <li key={project.id}>
                  <BeforeAfter
                    beforeUrl={beforeUrl}
                    afterUrl={afterUrl}
                    alt={project.title}
                  />
                  <h3 className="mt-3 font-medium">{project.title}</h3>
                  {project.location && (
                    <p className="text-sm text-slate-500">{project.location}</p>
                  )}
                  {project.description && (
                    <p className="mt-1 text-sm text-slate-600">
                      {project.description}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
