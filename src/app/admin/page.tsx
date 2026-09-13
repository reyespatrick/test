/**
 * Back-office. Réservé aux administrateurs de la plateforme.
 *
 * TODO (jalon 1) : garde d'authentification vérifiant `profiles.role = 'admin'`
 * avant le rendu, et redirection vers l'écran de connexion sinon.
 */
export default function AdminHomePage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-2xl font-semibold">Administration</h1>
      <p className="mt-2 text-slate-600">
        Gestion des artisans, de leurs sites et de la publication des chantiers.
      </p>
    </main>
  );
}
