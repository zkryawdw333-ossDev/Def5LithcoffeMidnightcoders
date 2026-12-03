# ☕ litha-cafe-loader

> **Litha Coffee Loading** : faites couler le café, pas les performances !

Un composant JavaScript qui affiche, pendant le chargement d'une application web, une **fenêtre modale** avec une **machine à café Litha Espresso** qui remplit progressivement un verre de café. Quand le chargement est terminé, le café est prêt et la fenêtre disparaît.

Projet réalisé pour la **Nuit de l'Info 2026**, dans le cadre du défi proposé par **Litha Espresso Chartres**.

- 🔗 **Démonstration en ligne** : *(adresse à compléter après la mise en ligne)*
- 📦 **Paquet npm** : [`litha-cafe-loader`](https://www.npmjs.com/package/litha-cafe-loader)

---

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Technologies](#technologies)
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Utilisation](#utilisation)
- [Personnalisation](#personnalisation)
- [API](#api)
- [Accessibilité et animations réduites](#accessibilité-et-animations-réduites)
- [Développement](#développement)
- [Publication sur npm](#publication-sur-npm)
- [Mise en ligne de la démonstration](#mise-en-ligne-de-la-démonstration)
- [Structure du projet](#structure-du-projet)

## Fonctionnalités

- Une **fenêtre modale** avec une machine à café aux couleurs de Litha Espresso, dessinée en SVG.
- L'**écoulement du café** et le **remplissage progressif du verre**, animés.
- Le **déclenchement et l'arrêt depuis JavaScript** : `start()` et `stop()`.
- Les **chargements à durée indéterminée** : le verre se remplit doucement sans jamais être plein.
- La **progression réelle de 0 à 100 %** avec `setProgress()`, quand elle est disponible.
- À la fin, **le café est prêt** (verre plein, message « Votre café est prêt ! »), puis **la fenêtre disparaît** : automatiquement, ou avec un bouton « Fermer ».
- Un composant **autonome et réutilisable**, **indépendant de tout framework**, sans aucune dépendance.
- **Personnalisable** : couleurs, textes et mode de fermeture.
- **Responsive et accessible**, avec prise en charge de **`prefers-reduced-motion`**.

## Technologies

| Rôle | Outil |
| --- | --- |
| Composant | JavaScript (ES2019), SVG et CSS, sans framework |
| Build du paquet | [esbuild](https://esbuild.github.io/) : module ES et CommonJS |
| Types | Déclarations TypeScript (`index.d.ts`) |
| Vérifications | `node:test` (intégré à Node.js) et [jsdom](https://github.com/jsdom/jsdom) |

`esbuild` et `jsdom` servent uniquement à développer le projet. Le paquet publié n'a **aucune dépendance**.

## Prérequis

- **Pour utiliser le composant** : un navigateur récent (Chrome, Edge, Firefox ou Safari), et npm si vous l'installez avec npm.
- **Pour développer le projet** : [Node.js](https://nodejs.org/) 18 ou plus (npm est inclus).

## Installation

### Avec npm

```bash
npm install litha-cafe-loader
```

```js
import { CoffeeLoader } from 'litha-cafe-loader';
// ou, en CommonJS :
const { CoffeeLoader } = require('litha-cafe-loader');
```

### Sans outil de build (directement dans une page HTML)

```html
<script type="module">
  import { CoffeeLoader } from 'https://cdn.jsdelivr.net/npm/litha-cafe-loader@1.0.0/dist/index.js';
</script>
```

Aucun fichier CSS à importer : les styles sont ajoutés automatiquement à la page, une seule fois.

## Utilisation

### Chargement à durée indéterminée

Quand on ne connaît pas la durée (un appel d'API, par exemple) :

```js
import { CoffeeLoader } from 'litha-cafe-loader';

const loader = new CoffeeLoader();
loader.start();                                   // la fenêtre s'ouvre, le café coule

const reponse = await fetch('/api/donnees');

await loader.stop();                              // le café est prêt, puis la fenêtre disparaît
```

### Progression réelle de 0 à 100 %

Quand la progression est connue (un téléchargement, par exemple), appelez `setProgress()`. Le niveau du café et le pourcentage suivent alors la valeur :

```js
const loader = new CoffeeLoader();
loader.start();

const xhr = new XMLHttpRequest();
xhr.onprogress = (e) => loader.setProgress((e.loaded / e.total) * 100);
xhr.onloadend = () => loader.stop();
xhr.open('GET', '/fichier.zip');
xhr.send();
```

### Fermer sans attendre

```js
loader.close();   // en cas d'erreur, par exemple : la fenêtre se ferme tout de suite
```

## Personnalisation

Toutes les options sont facultatives.

```js
const loader = new CoffeeLoader({
  colors: {
    primary: '#2b1a12',            // machine
    accent: '#a5582a',             // bouton, pourcentage, mention « ESPRESSO »
    background: '#fffaf3',         // fond de la fenêtre
    text: '#2b1a12',               // texte
    overlay: 'rgba(24,14,9,.55)',  // voile derrière la fenêtre
  },
  labels: {
    title: 'Préparation de votre café',
    message: 'Chargement en cours, profitez de la pause…',
    ready: 'Votre café est prêt !',
    close: 'Fermer',               // bouton affiché si autoClose est à false
    progress: 'Chargement',        // nom de la barre de progression pour les lecteurs d'écran
  },
  autoClose: true,                 // false : la fenêtre reste ouverte avec un bouton « Fermer »
  readyDelay: 1400,                // durée d'affichage du café prêt avant la fermeture (ms)
});
```

Les valeurs ci-dessus sont les valeurs par défaut.

Les couleurs existent aussi sous forme de **variables CSS**, que vous pouvez modifier dans votre propre feuille de style :

```css
.lcl {
  --lcl-primary: #2b1a12;
  --lcl-accent: #a5582a;
  --lcl-bg: #fffaf3;
  --lcl-text: #2b1a12;
  --lcl-overlay: rgba(24, 14, 9, .55);
}
```

## API

| Méthode / propriété | Description |
| --- | --- |
| `new CoffeeLoader(options?)` | Crée le loader. Rien n'est affiché à ce stade. |
| `start()` | Ouvre la fenêtre et lance l'écoulement du café. Renvoie le loader. |
| `setProgress(valeur)` | Indique une progression réelle de 0 à 100. Les valeurs hors limites sont ramenées entre 0 et 100, les valeurs invalides sont ignorées. |
| `stop()` | Termine le chargement : le verre se remplit, le café est prêt, puis la fenêtre disparaît. Renvoie une `Promise` résolue une fois la fenêtre fermée. |
| `close()` | Ferme la fenêtre immédiatement. Renvoie une `Promise`. |
| `isOpen` | `true` tant que la fenêtre est affichée. |
| `progress` | Dernière progression indiquée, ou `null` en mode durée indéterminée. |

## Accessibilité et animations réduites

- La fenêtre est un dialogue ARIA (`role="dialog"`, `aria-modal="true"`), avec un titre et une description lus par les lecteurs d'écran.
- Le verre est une barre de progression (`role="progressbar"`). En mode progression réelle, la valeur est annoncée (`aria-valuenow`, `aria-valuetext`). En mode durée indéterminée, ces attributs sont absents, comme le prévoit la norme ARIA.
- Le début du chargement et le moment où le café est prêt sont annoncés (`aria-live`).
- Le focus est placé dans la fenêtre à l'ouverture, y reste avec la touche Tab, puis revient à l'élément d'origine à la fermeture.
- La page ne défile plus pendant le chargement, puis elle est restaurée.
- Les contrastes des couleurs par défaut respectent le niveau WCAG AA.
- **Responsive** : la fenêtre et l'illustration s'adaptent à la largeur de l'écran, du mobile à l'ordinateur.
- **`prefers-reduced-motion`** : si l'utilisateur a demandé moins d'animations dans les réglages de son système, l'écoulement animé, les transitions et les fondus sont désactivés. Le café reste visible et le verre se remplit par paliers.

## Développement

```bash
git clone https://github.com/moktar222/litha-cafe-loader.git
cd litha-cafe-loader
npm install          # outils de développement
npm test             # vérifications automatiques
npm run dev          # construit le paquet et lance la démo sur http://localhost:5173
```

| Commande | Rôle |
| --- | --- |
| `npm run build` | Construit le paquet dans `dist/` (module ES, CommonJS et types) |
| `npm test` | Lance les vérifications automatiques |
| `npm run dev` | Construit le paquet, puis lance la démo en local (port modifiable : `PORT=8080 npm run dev`) |

La démo importe le paquet publié sur npm. Avec `npm run dev`, cette adresse est remplacée par `dist/index.js`, c'est-à-dire le fichier qui sera publié : la démo locale et la démo en ligne utilisent donc exactement le même composant.

## Publication sur npm

```bash
npm login
npm publish
```

`npm publish` lance d'abord les vérifications et le build. Seuls le dossier `dist/`, le `README.md`, la `LICENSE` et le `package.json` sont publiés.

Pour une nouvelle version, augmentez le numéro avec `npm version patch` (ou `minor`, `major`) et mettez à jour ce numéro dans `demo/index.html`. Une vérification automatique signale un oubli.

## Mise en ligne de la démonstration

La démonstration tient dans un seul fichier, `demo/index.html`, qui charge le composant depuis npm (via le CDN jsDelivr).

1. Publiez d'abord le paquet sur npm (voir ci-dessus).
2. Déposez `demo/index.html` sur n'importe quel hébergement de pages statiques : GitHub Pages, Netlify, Vercel…
3. Ajoutez l'adresse de la démo en haut de ce README.

## Structure du projet

```
litha-cafe-loader/
├── src/
│   ├── index.js          # le composant
│   └── index.d.ts        # types TypeScript
├── demo/
│   └── index.html        # page de démonstration
├── scripts/
│   ├── build.mjs         # construction du paquet
│   └── serve.mjs         # serveur local de la démonstration
├── test/
│   └── loader.test.js    # vérifications automatiques
├── package.json
├── LICENSE
└── README.md
```

## Licence

[MIT](LICENSE). « Litha Espresso » est une marque de son propriétaire, utilisée ici dans le cadre du défi de la Nuit de l'Info.
