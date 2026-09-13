/** 404 neutre : ne révèle pas si le domaine existe mais n'est pas publié. */
export default function SiteNotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-2 px-6 text-center">
      <h1 className="text-2xl font-semibold">Page introuvable</h1>
      <p className="text-slate-600">
        Ce site n&apos;est pas disponible à cette adresse.
      </p>
    </main>
  );
}
