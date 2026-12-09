# Carte SOS Serpents, tortues, grenouilles

Carte interactive des animations (sorties, conférences, stands, formations)
du réseau **SOS Serpents, tortues, grenouilles** de la
[Société herpétologique de France](https://lashf.org).

Reprise du socle de la carte Super-Espèces (GRAINE Hauts-de-France),
adaptée au devis n° 01-04-12-2026.

> Stack : Next.js 16 (App Router) · React 19 · Tailwind v4 · shadcn/ui ·
> MapLibre via `react-map-gl` · OpenFreeMap · Decap CMS · Netlify Identity ·
> Géoplateforme IGN (géocodage BAN) · GoatCounter (fréquentation).

---

## Démarrage local

```bash
cp .env.example .env.local   # remplir les clés (cf. plus bas)
npm install
npm run dev                  # http://localhost:3000
```

Admin en local, sans compte Netlify :

```bash
npm run cms:proxy            # proxy Decap qui écrit directement dans content/
# puis http://localhost:3000/admin/ → « Se connecter »
```

### Variables d'environnement

| Clé | Usage |
|---|---|
| `MAPTILER_API_KEY` | facultatif : fond Maptiler au lieu d'OpenFreeMap (clé gardée côté serveur par `/api/style`) |
| `NEXT_PUBLIC_SITE_URL` | adresse publique (sitemap, partage, `metadataBase`) |
| `NEXT_PUBLIC_GOATCOUNTER_CODE` | compte GoatCounter, ex. `sos-shf` pour `sos-shf.goatcounter.com` ; vide = pas de comptage |

---

## Modèle de contenu

Tout est en JSON dans `content/`, versionné dans Git et édité via Decap.
Les schémas Zod de [`src/types/evenement.ts`](src/types/evenement.ts) sont
la source de vérité ; un fichier invalide est signalé dans les logs du build
et ignoré.

| Dossier | Contenu | Identifiant |
|---|---|---|
| `content/evenements/*.json` | événements affichés sur la carte | nom du fichier (`AAAA-MM-JJ-titre`) |
| `content/structures/*.json` | associations SOS et centres de soins (18, issues du tableur SHF) | nom du fichier |
| `content/reglages/types-evenements.json` | types d'événements et leur couleur | champ `id` |

- Un événement référence son **type** (`type` = `id` d'un type) et sa
  **structure organisatrice** (`structure` = nom de fichier d'une structure).
  `src/lib/content.ts` résout la structure en `organisateur` pour la carte.
- Le **statut** (à venir, en cours, passé) n'est pas stocké : il est calculé
  depuis les dates, à l'heure de Paris (`src/lib/dates.ts`). La page carte
  est rendue à la requête ; sur les fiches (générées au build), le badge est
  calculé dans le navigateur.
- Les événements passés sont masqués par défaut (`?passes=1` les affiche,
  atténués).
- Les structures portent des coordonnées, inutilisées pour l'instant : elles
  permettront de les afficher sur la carte si la SHF le souhaite.
- Les 8 événements `content/evenements/exemple-*.json` sont **fictifs**,
  pour la démonstration : à supprimer avant la mise en ligne.

---

## Fonctionnalités (devis)

1. **Carte** : points colorés par type d'événement, regroupement automatique
   des points proches.
2. **Filtres combinables** (ET entre facettes, OU dans une facette) : type,
   mois, département, structure organisatrice, inclusion des événements
   passés. État dans l'URL, donc partageable (`?type=stand&dep=34`).
3. **Étiquettes + fiches** : `/evenements/[slug]` avec date, lieu,
   description, structure organisatrice et ses contacts.
4. **Admin** `/admin/` : événements, structures, types d'événements.
5. **Fréquentation** : compteur GoatCounter, sans cookie (pas de bandeau
   de consentement), lien « Statistiques » dans l'admin (`/stats` redirige
   vers le tableau de bord).
6. **Notice de saisie** : [`/admin/help.html`](public/admin/help.html).

Intégration sur lashf.org en iframe :

```html
<iframe src="https://<domaine>/?embed=1" width="100%" height="700" style="border:0"></iframe>
```

En mode `embed`, l'en-tête est retiré et les filtres restent disponibles.
La CSP `frame-ancestors` autorise `lashf.org` et `*.lashf.org`
(`next.config.ts` et `public/_headers`).

---

## Structure

```
src/
  app/
    api/style/              # style du fond de carte (OpenFreeMap, noms en français)
    evenements/[slug]/      # fiche événement (SSG)
    stats/                  # redirection vers GoatCounter
    page.tsx                # carte plein écran (?embed=1)
    layout.tsx              # métadonnées, compteur de visites
  components/
    map/                    # MapShell, MapView, EvenementPopup, MapLegend…
    filters/                # FilterBar, MultiSelectPopover
    evenement/              # badges, statut courant, retour carte
    analytics/GoatCounter.tsx
  lib/
    content.ts              # lecture + validation des contenus
    dates.ts | filters.ts | labels.ts | departements.ts | site.ts
  types/evenement.ts        # schémas Zod
content/                    # données (cf. plus haut)
public/admin/               # Decap : config.yml, widgets.js, help.html
```

---

## Scripts

```bash
npm run dev        # serveur de dev
npm run build      # build prod
npm run lint       # eslint
npm run test       # vitest : modèle, dates, filtres, contenus réels, config admin
npm run cms:proxy  # admin Decap en local
```

`src/lib/content.test.ts` lit les vrais contenus : il échoue si un fichier
est invalide ou référence un type ou une structure inexistants.
`src/lib/cms-config.test.ts` vérifie l'accord entre `config.yml` et le code.

---

## Mise en ligne

En ligne sur **https://carto-sos-shf.netlify.app** (équipe Netlify
« Nature en Ligne », dépôt `NatureEnLigne/cartosos`, publication
automatique à chaque push sur `main`). Déjà fait : création du site,
Identity sur invitation seulement, Git Gateway.

Reste à faire :
1. **GoatCounter** : créer un compte (gratuit pour une association) avec le
   code choisi, puis le reporter dans `NEXT_PUBLIC_GOATCOUNTER_CODE` sur
   Netlify et redéployer.
2. Domaine : sous-domaine de lashf.org en CNAME vers le site Netlify, puis
   mettre à jour `NEXT_PUBLIC_SITE_URL`, `site_url` / `display_url` dans
   `public/admin/config.yml` et `FALLBACK` dans `src/lib/site.ts`.
3. Supprimer les événements `exemple-*` et ajuster les types d'événements.

Le fond de carte vient d'OpenFreeMap (OpenStreetMap, gratuit, sans clé ni
quota, sans garantie de service). `/api/style` remplace au passage les noms
de lieux anglais par les noms français. Pour passer sur Maptiler, il suffit
de définir `MAPTILER_API_KEY`.

> Netlify a renoncé en février 2026 à arrêter Identity, mais Git Gateway
> reste annoncé comme déprécié. Si Git Gateway cesse de fonctionner,
> passer Decap sur le backend `github` avec un client OAuth.

---

## Points ouverts

- **Logo SHF** : non fourni ; l'en-tête est pour l'instant typographique.
- **Types d'événements définitifs** : les quatre actuels sont provisoires
  (à valider avec Myriam).
- **Afficher aussi les structures** sur la carte : à proposer à Myriam
  (les données et coordonnées sont prêtes).
- **Domaine** définitif.

---

## Contact

Développement [Nature en Ligne](https://natureenligne.fr) ·
natureenligne@gmail.com
