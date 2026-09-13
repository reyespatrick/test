# Vitrine Artisans

Plateforme multi-tenant permettant à des artisans et très petites entreprises
du bâtiment (jardiniers, maçons, peintres, charpentiers…) de disposer d'un site
web vitrine professionnel, sans jamais toucher à du code.

## Principe

Un seul déploiement sert :

1. **Le back-office d'administration** (`/admin`) — réservé aux administrateurs
   de la plateforme. Chaque élément de chaque site (textes, images, couleurs,
   coordonnées, pages, sections) est modifiable via des formulaires.
2. **Les sites vitrines des artisans** — servis dynamiquement selon le nom de
   domaine appelé (`jardinier-durand.ch` → le site du tenant correspondant).
   Ce sont les sites que consultent les clients finaux de l'artisan.
3. **L'app photo « avant/après »** (`/capture`) — une PWA utilisable depuis un
   téléphone de chantier. L'artisan photographie l'état avant puis après
   travaux ; la galerie de son site est mise à jour automatiquement.

## Rôles

| Rôle | Accès |
| --- | --- |
| `admin` | Back-office complet, tous les tenants, création et configuration des sites |
| `artisan` | App photo uniquement, limitée à ses propres chantiers |
| public | Sites vitrines publiés, formulaire de contact |

Les artisans **n'ont pas** accès à l'interface d'édition du site : c'est un
choix produit assumé, l'outil doit rester simple pour eux et la qualité
éditoriale est garantie par les administrateurs.

## Pourquoi « avant/après »

C'est la fonctionnalité centrale et le principal argument commercial : montrer
la transformation réelle d'un chantier est ce qui déclenche l'appel d'un
prospect. Le modèle de données et l'app de capture sont construits autour de
cette paire de photos.

## Stack

- **Next.js 15** (App Router, TypeScript) — back-office, sites publics et PWA
- **Supabase** — PostgreSQL, authentification, stockage des photos, RLS
- **Cloudflare Workers** (via OpenNext) — exécution en périphérie
- **Cloudflare for SaaS** — domaines personnalisés par artisan, avec TLS automatique

Voir `docs/architecture.md` pour le détail et `docs/data-model.md` pour le schéma.

## Démarrage

```bash
npm install
cp .env.example .env.local   # renseigner les clés Supabase
npm run dev
```

## Documentation

- [`docs/architecture.md`](docs/architecture.md) — architecture multi-tenant, résolution de domaine, sécurité
- [`docs/data-model.md`](docs/data-model.md) — schéma de base de données et politiques RLS
- [`docs/roadmap.md`](docs/roadmap.md) — jalons de développement
