# Carto Super-Espèces

Carte interactive des parcours éducatifs **Super-Espèces** pilotés par
le [GRAINE Hauts-de-France](https://grainehdf.fr).

> Stack : Next.js 16 (App Router) · React 19 · Tailwind v4 · shadcn/ui ·
> MapLibre via `react-map-gl` · Maptiler · Decap CMS · Netlify Identity ·
> Cloudinary · API Adresse data.gouv (BAN).

---

## ⚠️ DNS à configurer

Le site est **temporairement** en ligne sur
[`carto-superespeces.netlify.app`](https://carto-superespeces.netlify.app).

**Avant communication officielle**, basculer sur le sous-domaine
définitif `cartographie.grainehdf.fr` :

1. **Côté Netlify** — Site settings → Domains → Add custom domain →
   `cartographie.grainehdf.fr`
2. **Côté zone DNS de grainehdf.fr** — ajouter un enregistrement
   `CNAME cartographie → carto-superespeces.netlify.app`
3. **Forcer HTTPS** — Netlify → Domain → HTTPS → Verify DNS configuration
   → Provision certificate (Let's Encrypt automatique)
4. **Mettre à jour la variable d'env** `NEXT_PUBLIC_SITE_URL=https://cartographie.grainehdf.fr`
   sur Netlify et redéployer (impacte sitemap, robots, og:image, metadataBase)
5. **Tester l'iframe** depuis une page test WordPress sur `grainehdf.fr` :
   `<iframe src="https://cartographie.grainehdf.fr/?embed=1">`
   (CSP `frame-ancestors` est déjà whitelisté dans `next.config.ts` et
   `public/_headers`).

---

## Démarrage local

```bash
cp .env.example .env.local   # remplir les clés (cf. plus bas)
npm install
npm run dev                  # http://localhost:3000
```

### Variables d'environnement

| Clé | Usage | Où la trouver |
|---|---|---|
| `MAPTILER_API_KEY` | proxy `/api/style` | dashboard Maptiler |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | uploads Decap | dashboard Cloudinary |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | preset unsigned | Cloudinary → Settings → Upload |
| `NEXT_PUBLIC_SITE_URL` *(prod)* | metadataBase / sitemap | URL canonique finale |

Sur Netlify, définir aussi `URL` (auto-set par Netlify) — utilisé en
fallback par `src/lib/site.ts` si `NEXT_PUBLIC_SITE_URL` est absent.

---

## Structure

```
src/
  app/
    api/{style,cms-config}/   # proxies serveur
    parcours/[slug]/          # fiche détail SSG
    layout.tsx                # metadataBase, OG, skip-link
    page.tsx                  # carte plein écran (?embed=1 supporté)
    sitemap.ts | robots.ts | opengraph-image.tsx
  components/
    map/{MapShell,MapView,MapLegend,ParcoursPopup,colorMode}.tsx
    filters/{FilterBar,ChipToggleGroup,MultiSelectPopover}.tsx
    ui/                       # shadcn primitives
  lib/{filters,parcours,labels,site,utils}.ts
  types/parcours.ts           # Zod schema = source de vérité
content/parcours/*.json       # données git-based (Decap)
public/
  _headers                    # CSP frame-ancestors + cache
  admin/{config.yml,index.html,help.html,widgets.js}   # Decap CMS
docs/
  PLAN.md                     # plan d'implémentation
  MANUEL-MARJORIE.md          # guide backoffice (Marjorie)
```

---

## Scripts

```bash
npm run dev      # dev server
npm run build    # build prod
npm run start    # serve build
npm run lint     # eslint
npm run test     # vitest (filters)
```

---

## Backoffice

- **URL :** `/admin/`
- **Aide intégrée :** `/admin/help.html`
- **Auth :** Netlify Identity (invitations gérées dans le dashboard Netlify)
- **Widgets custom :** `public/admin/widgets.js`
  - `cloudinary-image` — upload + URL manuelle + preview
  - `ban-geocoder` — géocodage adresse → lat/lng auto

Manuel utilisateur complet pour Marjorie : [`docs/MANUEL-MARJORIE.md`](docs/MANUEL-MARJORIE.md).

---

## Sécurité

- **CSP** `frame-ancestors 'self' https://grainehdf.fr https://*.grainehdf.fr`
  (next.config.ts + `_headers`)
- **`X-Content-Type-Options: nosniff`**, **`Referrer-Policy: strict-origin-when-cross-origin`**
- **`Permissions-Policy`** restrictive (geolocation/camera/micro désactivés)
- **`/admin/*`** noindex via `X-Robots-Tag`
- **Maptiler key** côté serveur uniquement (proxy `/api/style`)

---

## Roadmap

Plan détaillé : [`docs/PLAN.md`](docs/PLAN.md).

- ✅ Phase 1 — Fondations (charte GRAINE, fixtures, proxy Maptiler)
- ✅ Phase 2 — Carte complète + clustering + fiches détail + embed
- ✅ Phase 3 — Filtres combinables + deep-link URL
- ✅ Phase 4 — Backoffice Decap + Cloudinary + BAN
- 🟡 Phase 5 — Polish + DNS (en cours)

---

## Licence / Contact

Projet GRAINE Hauts-de-France · développement
[natureenligne.fr](https://natureenligne.fr) (Mathias) ·
contact : natureenligne@gmail.com
