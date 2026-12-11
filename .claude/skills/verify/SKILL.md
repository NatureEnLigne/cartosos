---
name: verify
description: Lancer la carte SOS Serpents, tortues, grenouilles et vérifier un changement à l'écran (étiquettes, filtres, fiches, admin)
---

# Vérifier un changement dans la carte SOS

## Lancer l'app

```bash
npm run dev          # Next.js 16 + Turbopack
```

**Un serveur tourne peut-être déjà** (ports 3000 à 3005). Next refuse
d'en démarrer un second depuis le même dossier et affiche le port en
cours. Vérifier avant de lancer :

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/
```

Le hot reload Turbopack prend les modifications de `src/` **et** des JSON
de `content/` : inutile de redémarrer.

`/api/style` sert le fond OpenFreeMap (sans clé), noms de lieux en
français ; avec `MAPTILER_API_KEY`, le fond Maptiler.

## Piloter la carte

Playwright n'est pas une dépendance du projet. Depuis le scratchpad :

```bash
npm i playwright && npx playwright install chromium
```

**Les points de la carte ne sont pas des éléments DOM.** MapLibre GL les
rend en couches WebGL (`circle`). Il faut cliquer le canvas aux
coordonnées écran du point :

```js
await page.mouse.click(x, y);
```

Vue initiale (France entière), viewport 1280×900 : Strasbourg (BUFO)
est vers `1131, 257`. Pour retrouver une position après un changement
de vue ou de données : capturer la page et lire les coordonnées des
pastilles colorées.

L'étiquette est un `<article>` contenant « En savoir plus » :

```js
const popup = page.locator("article", { hasText: "En savoir plus" }).first();
await popup.screenshot({ path: "etiquette.png" });
```

Les points proches se regroupent (les deux structures de Toulouse,
celles du Bordelais, de l'Hérault) : un clic sur un groupe zoome au lieu
d'ouvrir une étiquette.

Filtres : la région est une liste déroulante (bouton « Toutes les
régions » puis `getByRole("option", { name: "Occitanie" })`), le type de
structure et l'animal sont des boutons bascule (`getByRole("button",
{ name: "Serpent" })`). Choisir une région recadre la carte : vérifier
qu'aucun point ne passe sous la légende (en bas à droite sur desktop).

## Admin en local

```bash
npx decap-server     # proxy sur le port 8081, écrit dans content/
```

Ouvrir `/admin/`, cliquer « Se connecter ». Dans un formulaire, retrouver
un champ par son libellé via l'attribut `for` (le parent commun libellé /
champ change selon la version de Decap) :

```js
const id = await page.locator("label", { hasText: /^Commune/ }).first().getAttribute("for");
await page.locator(`[id="${id}"]`).fill("Strasbourg");
```

Tout ce qui est publié pendant un test est écrit dans `content/` :
supprimer le fichier ensuite.

## Gotchas

- Les tests (`npm test`) couvrent `src/lib/` et `src/types/`, plus les
  contenus réels et l'accord `config.yml` ↔ code. Pas de tests de
  composants : l'UI se vérifie à l'écran.
- Largeur de l'étiquette figée à 284px (`StructurePopup`) : tout texte
  libre venant de l'admin doit être testé en version longue (le nom de
  CVFSE-Oniris est le plus long).
- Présentation et espèces ne sont pas encore saisies : pour vérifier leur
  rendu, les ajouter temporairement à un JSON puis restaurer le fichier.
