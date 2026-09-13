import { NextResponse, type NextRequest } from 'next/server';

import { classifyHost } from '@/lib/tenant';

/** Préfixe interne vers lequel les sites d'artisans sont réécrits. */
const SITES_SEGMENT = '/sites';

/**
 * Aiguillage par nom de domaine.
 *
 * Le middleware ne fait que router : il n'interroge pas la base. La résolution
 * effective du tenant a lieu dans le segment `/sites/[hostname]`, où elle
 * bénéficie du cache de rendu. On garde ainsi le middleware rapide et
 * compatible avec l'exécution en périphérie.
 */
export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();

  // Le segment interne n'est jamais adressable directement : sans ce garde, une
  // requête sur /sites/{hostname} afficherait le site d'un artisan depuis
  // n'importe quel domaine, y compris celui d'un autre artisan.
  if (
    url.pathname === SITES_SEGMENT ||
    url.pathname.startsWith(`${SITES_SEGMENT}/`)
  ) {
    return new NextResponse('Not found', { status: 404 });
  }

  const target = classifyHost(request.headers.get('host') ?? '');

  if (target.kind === 'tenant') {
    // Un hostname d'artisan ne doit jamais donner accès au back-office.
    if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) {
      return new NextResponse('Not found', { status: 404 });
    }
    url.pathname = `${SITES_SEGMENT}/${target.hostname}${url.pathname}`;
    return NextResponse.rewrite(url);
  }

  // admin.*, app.* et le domaine de la plateforme sont servis tels quels.
  return NextResponse.next();
}

export const config = {
  matcher: [
    // Tout sauf les fichiers statiques, les images optimisées et le favicon.
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
