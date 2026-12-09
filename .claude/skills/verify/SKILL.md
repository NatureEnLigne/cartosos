---
name: verify
description: Lancer la carto Super-Espèces et vérifier un changement à l'écran (étiquettes, filtres, fiches)
---

# Vérifier un changement dans la carto

## Lancer l'app

```bash
npm run dev          # Next.js 16 + Turbopack
```

**Un serveur tourne peut-être déjà** (ports 3000/3001/3002). Next refuse
d'en démarrer un second depuis le même dossier et affiche le port en
cours. Vérifier avant de lancer :

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3001/
```

Le hot reload Turbopack prend les modifications de `src/` **et** des JSON
de `content/parcours/` — inutile de redémarrer.

## Piloter la carte

Playwright n'est pas une dépendance du projet. Depuis le scratchpad :

```bash
npx playwright install chromium && npm i playwright
```

**Les points de la carte ne sont pas des éléments DOM.** MapLibre GL les
rend en couches WebGL (`circle`), donc `.leaflet-marker-icon`,
`.maplibregl-marker` et consorts ne matchent rien. Il faut cliquer le
canvas aux coordonnées écran du point :

```js
await page.mouse.click(x, y);
```

Positions des 3 parcours en vue initiale, viewport 1280×900 :

| Parcours   | Thématique | x, y      |
|------------|------------|-----------|
| Crochte    | Faune      | 721, 91   |
| Montdidier | Flore      | 768, 609  |
| Sissonne   | Faune      | 1110, 641 |

Pour retrouver ces positions après un changement de vue par défaut :
capturer la page entière et lire les coordonnées des pastilles colorées.

L'étiquette est un `<article>` contenant « Ouvrir la fiche » :

```js
const popup = page.locator("article", { hasText: "Ouvrir la fiche" }).first();
await popup.screenshot({ path: "etiquette.png" });
```

Les points se regroupent en clusters au dézoom : un clic sur un cluster
zoome au lieu d'ouvrir une étiquette.

## Sonder les champs optionnels

Beaucoup de champs de `ParcoursSchema` sont optionnels alors que les 3
parcours réels les renseignent tous. Pour tester une absence ou un texte
long, modifier temporairement le JSON puis restaurer :

```bash
cp content/parcours/crochte-2025-2026.json /tmp/backup.json
# ... modifier, observer ...
git checkout content/parcours/crochte-2025-2026.json
```

## Gotchas

- Les tests (`npm test`) ne couvrent que `src/lib/`. Aucune infra de test
  de composants : les changements d'UI se vérifient à l'écran.
- Largeur de l'étiquette figée à 284px (`ParcoursPopup`) — tout texte
  libre venant du CMS doit être testé en version longue.