/**
 * App photo « avant/après », utilisée par l'artisan sur le chantier.
 *
 * TODO (jalon 4) : prise de vue, association à un chantier, file d'attente hors
 * ligne et envoi différé quand le réseau revient.
 */
export default function CapturePage() {
  return (
    <main className="mx-auto max-w-md px-6 py-12">
      <h1 className="text-2xl font-semibold">Photos de chantier</h1>
      <p className="mt-2 text-slate-600">
        Prenez la photo avant travaux, puis la photo après. Votre site est mis à
        jour dès validation.
      </p>
    </main>
  );
}
