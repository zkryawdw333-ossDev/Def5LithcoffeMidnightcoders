# Litha Coffee Loader

> Le temps de chargement devient une pause-café.

Un **loader en fenêtre modale** où une machine à café Litha Espresso remplit progressivement un verre pendant le chargement de votre application. Une fois le chargement terminé, le café est servi, puis la fenêtre disparaît.

Projet réalisé pour la **Nuit de l'Info 2026**, dans le cadre du défi proposé par **Litha Espresso Chartres**.

[![npm](https://img.shields.io/npm/v/litha-cafe-loader?color=a5582a)](https://www.npmjs.com/package/litha-cafe-loader)
![taille](https://img.shields.io/badge/taille-~5%20Ko%20gzip-2b1a12)
![dépendances](https://img.shields.io/badge/d%C3%A9pendances-0-2b1a12)
![licence](https://img.shields.io/badge/licence-MIT-2b1a12)

Pour lancer la démo en local, exécutez `npm run dev` puis ouvrez http://localhost:5173.

---

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Technologies](#technologies)
- [Installation](#installation)
- [Utilisation](#utilisation)
- [Options et personnalisation](#options-et-personnalisation)
- [API](#api)
- [Accessibilité](#accessibilité)
- [Utilisation avec React, Vue ou Angular](#utilisation-avec-react-vue-ou-angular)
- [Développer le projet](#développer-le-projet)
- [Publier sur npm](#publier-sur-npm)
- [Structure du projet](#structure-du-projet)

## Fonctionnalités

- **Fenêtre modale** avec une machine à café Litha Espresso dessinée en SVG.
- **Animation de l'écoulement** du café et **remplissage progressif** du verre.
- **Deux modes de chargement** :
  - **durée indéterminée** : le verre se remplit doucement sans jamais déborder ;
  - **progression réelle** de 0 à 100 %, avec `setProgress()`.
- **Pilotage complet en JavaScript** : `start()`, `setProgress()`, `stop()`, `close()`, ou `CoffeeLoader.wrap(promesse)`.
- **Trois boissons** : espresso, café long, cappuccino avec sa mousse.
- **Effets visuels** : vapeur quand le café est prêt, crema, grains de café, voyant lumineux.
- **Messages humoristiques** qui défilent, remplaçables par les vôtres.
- **Couleurs et libellés personnalisables**.
- **Ambiance sonore facultative**, désactivée par défaut et générée en Web Audio (aucun fichier audio).
- **Accessible et responsive**, avec prise en charge de `prefers-reduced-motion`.
- **Léger** : environ 5 Ko compressé, **zéro dépendance**, aucune image externe.
- **17 tests automatisés**.

## Technologies

| Rôle | Outil |
| --- | --- |
| Composant | JavaScript (ES2019), SVG, CSS, sans framework |
| Build | [esbuild](https://esbuild.github.io/) : sorties ESM, CommonJS et IIFE (navigateur) |
| Tests | `node:test`, intégré à Node.js, et [jsdom](https://github.com/jsdom/jsdom) |
| Types | Déclarations TypeScript (`index.d.ts`) |
| CI / démo | GitHub Actions et GitHub Pages |

## Installation

**Prérequis :** un navigateur moderne (Chrome, Firefox, Safari et Edge récents). Node.js 18 ou plus est nécessaire seulement si vous utilisez npm ou un bundler.

### Avec npm

```bash
npm install litha-cafe-loader
```

### Sans bundler (CDN)

```html
<script src="https://unpkg.com/litha-cafe-loader"></script>
<script>
  const loader = new LithaCafeLoader.CoffeeLoader();
  loader.start();
</script>
```

Ou en module ES :

```html
<script type="module">
  import { CoffeeLoader } from 'https://unpkg.com/litha-cafe-loader/dist/index.js';
</script>
```

Aucune feuille de style à importer : le CSS est injecté automatiquement, une seule fois.

## Utilisation

### Chargement à durée indéterminée

```js
import { CoffeeLoader } from 'litha-cafe-loader';

const loader = new CoffeeLoader();
loader.start();                       // ouvre la modale, le café coule

const data = await fetch('/api/commandes').then((r) => r.json());

await loader.stop();                  // le verre se remplit, le café est servi, la modale se ferme
```

### Progression réelle (0 → 100 %)

```js
const loader = new CoffeeLoader({ drink: 'lungo' }).start();

const xhr = new XMLHttpRequest();
xhr.upload.onprogress = (e) => loader.setProgress((e.loaded / e.total) * 100);
xhr.onload = () => loader.stop();
xhr.open('POST', '/upload');
xhr.send(fichier);
```

Dès que `setProgress()` est appelé, le loader passe en mode « progression réelle » : le niveau du café et le pourcentage suivent la valeur.

### Le raccourci `wrap()`

```js
const resultat = await CoffeeLoader.wrap(fetch('/api').then((r) => r.json()), { drink: 'cappuccino' });

// Avec accès au loader pour indiquer la progression :
await CoffeeLoader.wrap(async (loader) => {
  for (let i = 1; i <= 10; i++) {
    await traiterLot(i);
    loader.setProgress(i * 10);
  }
});
```

En cas d'erreur, la modale se ferme immédiatement et l'erreur est propagée.

## Options et personnalisation

```js
new CoffeeLoader({
  drink: 'cappuccino',          // 'espresso' (défaut) | 'lungo' | 'cappuccino'
  messages: ['Chargement des commandes…', 'Encore une gorgée…'],
  messageInterval: 2600,        // ms entre deux messages (0 = fixe)
  colors: {
    primary: '#2b1a12',         // machine
    accent: '#a5582a',          // bouton, pourcentage, logo « ESPRESSO »
    background: '#fffaf3',      // fond de la modale
    text: '#2b1a12',
    overlay: 'rgba(24,14,9,.55)',
  },
  labels: {
    title: 'Préparation de votre café',
    ready: 'Votre {drink} est prêt !', // {drink} = nom de la boisson
    button: 'Déguster',
    progress: 'Chargement',     // nom accessible de la barre de progression
  },
  autoClose: true,              // false : affiche un bouton « Déguster »
  readyDelay: 1400,             // ms d'affichage du café prêt avant la fermeture
  dismissible: false,           // true : la touche Échap ferme la modale
  sound: false,                 // son de percolation (désactivé par défaut)
  reducedMotion: 'auto',        // 'auto' suit le système ; true/false pour forcer
  container: document.body,     // parent de la modale
  zIndex: 2147483000,
  onReady: () => {},            // le café est servi
  onClose: () => {},            // la modale est fermée
});
```

Les couleurs sont aussi des **variables CSS**, que vous pouvez surcharger globalement :

```css
.lcl {
  --lcl-primary: #1d3557;
  --lcl-accent: #e63946;
  --lcl-bg: #ffffff;
}
```

## API

| Méthode / propriété | Description |
| --- | --- |
| `new CoffeeLoader(options?)` | Crée un loader (rien n'est affiché). |
| `start()` | Ouvre la modale. Renvoie le loader, pour pouvoir chaîner les appels. |
| `setProgress(n)` | Progression réelle de 0 à 100 (bornée, valeurs invalides ignorées). |
| `setMessage(texte \| null)` | Affiche un message fixe ; `null` relance le défilement des messages. |
| `stop()` | Termine : verre plein, café servi, puis fermeture. Renvoie une `Promise` résolue après la fermeture. |
| `close()` / `destroy()` | Ferme immédiatement. Renvoie une `Promise`. |
| `isOpen` | `true` tant que la modale est affichée. |
| `progress` | Dernière progression, ou `null` en mode indéterminé. |
| `CoffeeLoader.wrap(tâche, options?)` | Affiche le loader le temps d'une promesse. |
| `createCoffeeLoader(options?)` | Équivaut à `new CoffeeLoader(options)`. |

## Accessibilité

- La modale est un `role="dialog"` avec `aria-modal="true"`, un titre (`aria-labelledby`) et une description (`aria-describedby`).
- Le verre est un `role="progressbar"` : `aria-valuenow` et `aria-valuetext` sont présents en mode progression et absents en mode indéterminé, comme le prévoit la spécification ARIA.
- Une région `aria-live` annonce le début du chargement et le moment où le café est prêt, sans répéter chaque message humoristique.
- Le focus est placé dans la modale, y reste tant qu'elle est ouverte, puis revient à l'élément d'origine.
- Le défilement de la page est bloqué pendant le chargement, puis restauré.
- **`prefers-reduced-motion: reduce`** : plus d'écoulement animé, de clignotement, de vapeur mobile ni de transitions. Le verre se remplit par paliers, et la vapeur reste visible mais immobile.
- Les contrastes de la palette par défaut respectent le niveau WCAG AA.
- L'illustration est réduite à 220 px au maximum, et la modale s'adapte aux petits écrans.

## Utilisation avec React, Vue ou Angular

Le composant ne dépend d'aucun framework. Il s'utilise donc partout de la même manière.

**React**

```jsx
import { useEffect } from 'react';
import { CoffeeLoader } from 'litha-cafe-loader';

function useCoffeeLoader(loading, options) {
  useEffect(() => {
    if (!loading) return;
    const loader = new CoffeeLoader(options).start();
    return () => { loader.stop(); };
  }, [loading]);
}
```

**Vue 3**

```js
import { watch } from 'vue';
import { CoffeeLoader } from 'litha-cafe-loader';

let loader;
watch(isLoading, (v) => {
  if (v) loader = new CoffeeLoader().start();
  else loader?.stop();
});
```

**Angular**

```ts
import { CoffeeLoader } from 'litha-cafe-loader';

@Injectable({ providedIn: 'root' })
export class CoffeeLoaderService {
  run<T>(task: Promise<T>) { return CoffeeLoader.wrap(task, { drink: 'lungo' }); }
}
```

Le composant n'accède à `document` qu'au moment de `start()`, ce qui le rend compatible avec le rendu côté serveur (Next.js, Nuxt, Angular Universal).

## Développer le projet

```bash
git clone https://github.com/zkryawdw333-ossDev/coffa-.git
cd coffa-
npm ci             # installe esbuild et jsdom (dépendances de développement uniquement)
npm test           # lance les tests automatisés
npm run dev        # construit le paquet et lance la démo sur http://localhost:5173
```

| Script | Rôle |
| --- | --- |
| `npm run build` | Génère `dist/` (ESM, CJS, IIFE minifiés et types) et copie le bundle dans `demo/` |
| `npm test` | Tests avec `node:test` et jsdom |
| `npm run dev` | Build, puis serveur local de la démo (port modifiable avec `PORT=8080`) |

GitHub Actions exécute les tests et le build à chaque push sur `main` et à chaque pull request. Pour déployer la démo, sélectionnez GitHub Actions comme source dans les réglages Pages du dépôt, puis lancez le workflow `Tests et démo GitHub Pages` depuis l’onglet Actions.

## Publier sur npm

```bash
npm login
npm publish        # lance d'abord les tests et le build (prepublishOnly)
```

Pour publier automatiquement à chaque *release* GitHub, ajoutez un secret `NPM_TOKEN` (un token « Automation » créé sur npmjs.com) dans les réglages du dépôt. Le workflow `.github/workflows/publish.yml` s'occupe du reste. **Ne mettez jamais de token directement dans le code.**

## Structure du projet

```
litha-cafe-loader/
├── src/
│   ├── index.js          # le composant (JS, SVG et CSS dans un seul fichier)
│   └── index.d.ts        # types TypeScript
├── test/
│   └── loader.test.js    # tests automatisés
├── demo/
│   └── index.html        # page de démonstration
├── scripts/
│   ├── build.mjs         # build esbuild
│   └── serve.mjs         # serveur local de la démo
├── .github/workflows/    # CI, déploiement de la démo, publication npm
├── package.json
└── README.md
```

## Licence

[MIT](LICENSE). « Litha Espresso » est une marque de son propriétaire, utilisée ici dans le cadre du défi de la Nuit de l'Info.
