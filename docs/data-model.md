# Modèle de données

```
profiles ──< tenant_members >── tenants ──< domains
                                   │
                                   ├── sites (1-1)
                                   ├──< pages ──< sections
                                   ├──< projects ──< project_photos
                                   └──< leads
```

## Tables

### `profiles`
Profil applicatif adossé à `auth.users`. Le champ `role` (`admin` | `artisan`)
détermine l'accès au back-office. Un administrateur n'a pas besoin
d'appartenance à un tenant : son rôle lui ouvre tous les tenants.

### `tenants`
Un artisan ou une très petite entreprise. `slug` sert au sous-domaine de repli,
`trade` au métier (jardinier, maçon…), `status` au cycle de vie
(`draft` → `published` → `suspended`). Seuls les tenants `published` sont
visibles du public.

### `domains`
Les noms de domaine d'un tenant, un seul marqué `is_primary` (contrainte
garantie par un index unique partiel). C'est la table interrogée par le
middleware à chaque requête entrante.

### `sites`
Configuration visuelle et coordonnées d'un tenant, en relation 1-1. `palette`,
`contact` et `settings` sont en JSONB pour évoluer sans migration.

### `pages` et `sections`
L'arborescence éditoriale. Une `section` porte un `type` (hero, services,
galerie…) et un `content` JSONB. Le back-office génère le formulaire d'édition
à partir du schéma associé au type : **ajouter un type de bloc ne demande pas de
migration**. `tenant_id` est dupliqué sur `sections` pour que la RLS s'évalue
sans jointure.

### `projects` et `project_photos`
Les chantiers et leurs photos. `photo_kind` vaut `before` ou `after` ; un même
chantier porte donc les deux séries, ce qui rend le composant de comparaison
trivial à alimenter. `storage_path` pointe dans le bucket privé
`project-photos`, `uploaded_by` trace l'auteur de la prise de vue.

### `leads`
Les demandes de contact déposées par les clients finaux depuis le site.
Une contrainte impose au moins un moyen de rappel (e-mail ou téléphone).

## Règles d'accès

| Table | admin | artisan | public (anon) |
| --- | --- | --- | --- |
| `profiles` | tout | son profil | — |
| `tenants` | tout | lecture du sien | lecture si publié |
| `domains` | tout | — | lecture si tenant publié |
| `sites` | tout | — | lecture si tenant publié |
| `pages` / `sections` | tout | — | lecture si publié |
| `projects` | tout | lecture, création et modification tant que non publié | lecture si publié |
| `project_photos` | tout | lecture, ajout, suppression de ses envois | lecture si chantier publié |
| `leads` | tout | lecture | création uniquement |

Deux points méritent d'être soulignés :

1. **L'artisan n'écrit que sur ses chantiers et ses photos.** Il ne peut pas
   modifier le contenu éditorial de son site, conformément au cahier des
   charges.
2. **L'artisan ne publie pas.** Il alimente des chantiers en brouillon ; la mise
   en ligne reste une décision d'administrateur. La politique
   `projects_member_update` refuse toute écriture sur une ligne publiée, ce qui
   empêche aussi de modifier un chantier après publication.

Les politiques complètes sont dans `supabase/migrations/0002_rls_policies.sql`.
