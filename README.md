# Carte SOS Serpents, tortues, grenouilles

Annuaire cartographique du réseau **SOS Serpents, tortues, grenouilles** de
la [Société herpétologique de France](https://lashf.org) : le grand public y
trouve le **contact SOS** ou le **centre de soins de la faune sauvage** le
plus proche quand un serpent, une tortue ou une grenouille pose un problème
de cohabitation.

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

Une seule collection, en JSON dans `content/structures/` (un fichier par
structure, le nom de fichier sert d'identifiant et d'adresse de la fiche),
versionnée dans Git et éditée via Decap. Le schéma Zod de
[`src/types/structure.ts`](src/types/structure.ts) est la source de vérité ;
un fichier invalide est signalé dans les logs du build et ignoré.

| Champ | Rôle |
|---|---|
| `nom`, `logo` | étiquette et fiche |
| `categorie` | `contact-sos` ou `centre-de-soins` : couleur du point, légende, filtre « Type de structure » |
| `presentation` | texte de la fiche (paragraphes séparés par une ligne vide) |
| `especes` | `serpent`, `tortue`, `grenouille-crapaud`, `autre` : filtre « Animal concerné » |
| `zoneIntervention` | texte libre, étiquette et fiche |
| `regions`, `departements` | zone d'intervention : régions entières + départements choisis un à un ; dessinée sur la carte de la fiche, ses régions alimentent le filtre « Région » (`src/lib/zone.ts`) |
| `adresse`, `codePostal`, `commune`, `lat`, `lng` | contact et position du point (coordonnées obligatoires) |
| `email`, `contacts`, `pageContact`, `telephone`, `siteWeb` | encadré « Contact » de la fiche |

- Les 18 structures viennent du tableur SHF. Les zones texte ont été
  converties en départements (« Limousin » = 19, 23, 87 ; « Bassin de
  Thau » = 34, faute de maille plus fine) ; les centres de soins, sans zone
  connue, couvrent leur région. Espèces et présentations restent à saisir
  par la SHF.
- Une structure sans espèce renseignée reste affichée quel que soit
  l'animal filtré (mieux vaut la proposer que la cacher faute de saisie).
- Libellés et couleurs : `src/lib/labels.ts`.

---

## Fonctionnalités

1. **Carte** : un point par structure, vert pour les contacts SOS, bleu
   pour les centres de soins, regroupement automatique des points proches.
2. **Filtres combinables** (ET entre facettes, OU dans une facette) :
   région, type de structure, animal concerné. État dans l'URL, donc
   partageable (`?region=occitanie&type=contact-sos&animal=serpent`).
   Choisir une région recadre la carte sur ses structures.
3. **Étiquette** : nom, logo, zone d'intervention, espèces prises en
   charge, bouton « En savoir plus ».
4. **Fiche** `/structures/[slug]` : logo, présentation, espèces, zones
   d'intervention avec une carte de France (zone en vert plein, adresse
   marquée d'un point), contacts (e-mail, téléphone, adresse), site
   internet.
5. **Admin** `/admin/` : une rubrique « Structures ».
6. **Fréquentation** : compteur GoatCounter, sans cookie (pas de bandeau
   de consentement), lien « Statistiques » dans l'admin (`/stats` redirige
   vers le tableau de bord).
7. **Notice de saisie** : [`/admin/help.html`](public/admin/help.html).

Charte graphique reprise du site
[sosserpentstortuesgrenouilles.org](https://sosserpentstortuesgrenouilles.org/) :
polices Sora (titres) et Archivo (texte), vert `#708957`, vert foncé
`#445733`, or `#DDAF58`, bleu `#2D549B` (boutons). Tokens `sos-*` dans
`src/app/globals.css`.

La carte de zone est un SVG rendu côté serveur, sans JavaScript, à partir
de `src/lib/carte-france.json` (96 départements, 15 Ko). Ce fichier est
généré par [`scripts/carte-france.mjs`](scripts/carte-france.mjs) depuis
les contours IGN Admin Express (Licence Ouverte, source citée sous la
carte) : la procédure est en tête du script.

Intégration sur lashf.org en iframe :

```html
<iframe src="https://<domaine>/?embed=1" width="100%" height="700" style="border:0"></iframe>
```

En mode `embed`, l'en-tête (logo et titre) est retiré ; le texte d'accueil
et les filtres restent. La CSP `frame-ancestors` autorise `lashf.org`
et `*.lashf.org` (`next.config.ts` et `public/_headers`).

---

## Structure

```
src/
  app/
    api/style/              # style du fond de carte (OpenFreeMap, noms en français)
    structures/[slug]/      # fiche d'une structure (SSG)
    stats/                  # redirection vers GoatCounter
    page.tsx                # carte plein écran (?embed=1)
    layout.tsx              # polices, métadonnées, compteur de visites
  components/
    map/                    # MapShell, MapView, StructurePopup, MapLegend…
    filters/                # FilterBar, ChipToggleGroup, MultiSelectPopover
    structure/              # badges, carte de zone, retour carte
    analytics/GoatCounter.tsx
  lib/
    content.ts              # lecture + validation des contenus
    filters.ts | labels.ts | map-style.ts | site.ts
    departements.ts | zone.ts | projection.ts | carte-france.json
  types/structure.ts        # schéma Zod
content/structures/         # données (cf. plus haut)
scripts/carte-france.mjs    # génération des tracés des départements
public/admin/               # Decap : config.yml, widgets.js, help.html
public/logos/               # logo SHF, logos des structures
```

---

## Scripts

```bash
npm run dev        # serveur de dev
npm run build      # build prod
npm run lint       # eslint
npm run test       # vitest : modèle, filtres, contenus réels, config admin
npm run cms:proxy  # admin Decap en local
```

`src/lib/content.test.ts` lit les vrais contenus : il échoue si un fichier
est invalide, sans zone d'intervention ou avec un logo manquant.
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
3. Saisie par la SHF des textes de présentation et des espèces prises en
   charge.

Le fond de carte vient d'OpenFreeMap (OpenStreetMap, gratuit, sans clé ni
quota, sans garantie de service). `/api/style` remplace au passage les noms
de lieux anglais par les noms français. Pour passer sur Maptiler, il suffit
de définir `MAPTILER_API_KEY`.

> Netlify a renoncé en février 2026 à arrêter Identity, mais Git Gateway
> reste annoncé comme déprécié. Si Git Gateway cesse de fonctionner,
> passer Decap sur le backend `github` avec un client OAuth.

---

## Points ouverts

- **Espèces prises en charge** et **textes de présentation** : à saisir
  par Myriam dans l'admin.
- **Zones d'intervention** : à vérifier par la SHF, en particulier celles
  des centres de soins (région entière par défaut) et les zones plus fines
  qu'un département (Bassin de Thau, Est-Hérault/Ouest-Gard).
- **Domaine** définitif.

---

## Contact

Développement [Nature en Ligne](https://natureenligne.fr) ·
natureenligne@gmail.com
