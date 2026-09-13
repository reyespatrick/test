# Architecture

## Vue d'ensemble

```
                    ┌──────────────────────────────┐
   client final ───▶│  jardinier-durand.ch         │  site vitrine (SSR)
                    │  maconnerie-rossi.ch         │
                    └──────────────┬───────────────┘
                                   │  résolution par hostname
   administrateur ──▶ admin.vitrine.ch/admin ──────┤
                                   │               │  un seul Worker
   artisan (mobile) ▶ app.vitrine.ch/capture ──────┤
                                   │
                    ┌──────────────▼───────────────┐
                    │  Supabase                    │
                    │  Postgres + Auth + Storage   │
                    └──────────────────────────────┘
```

## Multi-tenant par domaine

Chaque artisan est un **tenant**. Un tenant possède un ou plusieurs domaines
(`domains`), dont un principal. Le middleware Next.js (`src/middleware.ts`) lit
l'en-tête `Host` de chaque requête et résout le tenant avant le rendu :

1. Le hostname est normalisé (minuscules, `www.` retiré, port ignoré).
2. Les hostnames réservés (`admin.*`, `app.*`, domaine racine de la plateforme)
   sont routés vers le back-office ou la PWA et court-circuitent la résolution.
3. Sinon la requête est réécrite vers le segment interne
   `/sites/{hostname}/...`, qui résout le tenant en base et rend le site. Un
   domaine inconnu, ou dont le tenant n'est pas publié, donne une 404 neutre.

Le segment `/sites` n'est jamais adressable directement : le middleware renvoie
une 404 sur toute requête entrante qui le vise, faute de quoi le site d'un
artisan serait consultable depuis le domaine d'un autre.

Ce choix a une conséquence importante : **ajouter un client ne demande aucun
déploiement**. On crée le tenant en base, on pointe le domaine vers Cloudflare,
et le site est en ligne.

### Domaines personnalisés

Cloudflare for SaaS (Custom Hostnames) fait pointer `jardinier-durand.ch` vers
notre Worker et émet le certificat TLS automatiquement. L'artisan garde son
domaine chez son registrar actuel ; il ajoute un simple CNAME. Un sous-domaine
de repli (`durand.vitrine.ch`) est attribué à chaque tenant dès sa création,
pour que le site soit consultable avant même la configuration DNS.

## Rendu et fraîcheur du contenu

Le rendu est dynamique côté Worker, avec mise en cache au niveau de
Cloudflare. Le cache d'un tenant est purgé par tag (`tenant:{id}`) dès qu'une
modification est enregistrée en back-office ou qu'une photo est publiée depuis
l'app de capture. Une photo prise sur le chantier est donc visible en ligne en
quelques secondes, ce qui était l'exigence du choix « dynamique par domaine ».

## Modèle de contenu

Un site est un arbre `site → pages → sections`. Une `section` porte un `type`
(hero, à-propos, services, galerie de chantiers, témoignages, contact…) et un
champ `content` en JSONB. Le back-office génère le formulaire d'édition à partir
du schéma associé au type de section : ajouter un nouveau type de bloc ne
demande donc pas de migration de base.

## Reprise de sites existants

Le cahier des charges prévoit de reprendre des sites existants en les
améliorant. Le flux d'import (jalon 4) récupère l'URL du site actuel, en extrait
textes, images et coordonnées, et pré-remplit les sections. Un administrateur
corrige ensuite le résultat dans le back-office avant publication. L'import est
une aide à la saisie, jamais une publication automatique.

## Sécurité

- L'authentification passe par Supabase Auth ; le rôle applicatif est porté par
  `profiles.role`.
- Toutes les tables sont protégées par des politiques RLS (voir
  `docs/data-model.md`). Un artisan ne peut lire ni écrire les données d'un
  autre tenant, y compris via l'API Supabase directe.
- Les sites publics sont rendus avec la clé anonyme et ne voient que le contenu
  `published = true`.
- La clé de service (`SUPABASE_SERVICE_ROLE_KEY`) n'est utilisée que côté
  serveur, pour les opérations d'administration de la plateforme.
- Les photos sont stockées dans un bucket privé ; les sites publics affichent
  des URL signées à durée limitée, générées au rendu.
