# Feuille de route

## Jalon 1 — Fondations (en cours)

- [x] Schéma de base de données multi-tenant
- [x] Politiques RLS et stockage privé des photos
- [x] Résolution du tenant par nom de domaine
- [ ] Authentification Supabase et garde de rôle sur `/admin`
- [ ] Écran de connexion

## Jalon 2 — Back-office

- [ ] Liste et création de tenants (artisan, métier, domaine de repli)
- [ ] Édition du site : thème, palette, logo, coordonnées
- [ ] Édition des pages et des sections par formulaire généré depuis le type
- [ ] Prévisualisation avant publication
- [ ] Publication et purge du cache par tag

## Jalon 3 — Sites vitrines

- [ ] Thème par défaut responsive et accessible
- [ ] Sections : hero, à-propos, services, galerie de chantiers, témoignages, contact
- [ ] Composant avant/après (curseur de comparaison)
- [ ] SEO : métadonnées, Open Graph, sitemap, données structurées `LocalBusiness`
- [ ] Formulaire de contact et notification par e-mail à l'artisan

## Jalon 4 — App photo « avant/après »

- [ ] PWA installable, utilisable sur un chantier
- [ ] Prise de photo avant / après, associées au même chantier
- [ ] File d'attente hors ligne et envoi différé quand le réseau revient
- [ ] Mise à jour automatique du site après validation administrateur

## Jalon 5 — Reprise de sites existants

- [ ] Import depuis une URL : textes, images, coordonnées
- [ ] Pré-remplissage des sections et rapport de ce qui n'a pas pu être repris
- [ ] Correction par un administrateur avant publication

## Jalon 6 — Exploitation

- [ ] Domaines personnalisés via Cloudflare for SaaS
- [ ] Sauvegardes et restauration
- [ ] Statistiques de fréquentation par site
