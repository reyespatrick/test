/** Page d'accueil de la plateforme, servie sur le domaine racine. */
export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-6 px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">
        Vitrine Artisans
      </h1>
      <p className="text-lg text-slate-600">
        Des sites web pour les artisans et les très petites entreprises du
        bâtiment. Vos chantiers en photos avant/après, mis à jour depuis votre
        téléphone.
      </p>
      <p className="text-sm text-slate-500">
        Plateforme en cours de construction — voir <code>docs/roadmap.md</code>.
      </p>
    </main>
  );
}
