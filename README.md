# ☕ litha-cafe-loader

> **Litha Coffee Loading** : faites couler le café, pas les performances !

Un composant JavaScript qui affiche, pendant le chargement d'une application web, une **fenêtre modale** avec une **machine à café Litha Espresso** qui remplit progressivement un verre de café. Quand le chargement est terminé, le café est prêt et la fenêtre disparaît.

Projet réalisé pour la **Nuit de l'Info 2026**, dans le cadre du défi proposé par **Litha Espresso Chartres**.

- 🔗 **Démonstration en ligne** : *(adresse Vercel à compléter après le déploiement)*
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
- [Application de démonstration](#application-de-démonstration)
- [Publication sur npm](#publication-sur-npm)
- [Déploiement sur Vercel](#déploiement-sur-vercel)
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
| Application de démonstration | React et Vite (dossier `site/`, non inclus dans le paquet) |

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
npm install          # outils de développement du paquet
npm test             # vérifications automatiques
npm run build        # construit le paquet dans dist/
```

| Commande | Rôle |
| --- | --- |
| `npm run build` | Construit le paquet dans `dist/` (module ES, CommonJS et types) |
| `npm test` | Lance les vérifications automatiques |
| `npm run demo` | Lance l'application de démonstration (voir ci-dessous) |

## Application de démonstration

Le dossier `site/` contient l'application de démonstration, faite avec **React** et **Vite**. Elle utilise le vrai composant du paquet : aucune animation n'y est recopiée.

Tant que le paquet n'est pas publié sur npm, l'application l'utilise en local grâce à la dépendance `"litha-cafe-loader": "file:.."` dans `site/package.json`. Le paquet est reconstruit automatiquement avant chaque lancement et chaque build de l'application.

### Lancer l'application en local

```bash
npm install                  # à la racine : outils du paquet
npm install --prefix site    # dépendances de l'application
npm run demo                 # http://localhost:5173
```

### Build de production

```bash
npm run build --prefix site  # résultat dans site/dist/
npm run preview --prefix site
```

La version compilée, `site/dist/index.html`, s'ouvre aussi d'un simple double-clic. En revanche, `site/index.html` est le fichier **source** : ouvert directement, il affiche seulement un message expliquant comment lancer l'application.

### Ce que l'application permet de tester

- Un chargement à durée inconnue et une progression de 0 à 100 %, clairement marqués « Simulation ».
- Deux opérations réelles : un calcul de nombres premiers et la lecture d'un fichier choisi par l'utilisateur (avec son empreinte SHA-256). Le pourcentage correspond alors au travail réellement effectué.
- L'annulation avec `close()` et la fermeture avec le bouton (`autoClose: false`).
- Un script de pilotage dont la ligne en cours s'allume pendant que le composant réagit.
- Un atelier où chaque réglage (couleurs, textes, fermeture) correspond à une option réelle, avec le code généré.

## Publication sur npm

```bash
npm login
npm publish
```

`npm publish` lance d'abord les vérifications et le build. Seuls le dossier `dist/`, le `README.md`, la `LICENSE` et le `package.json` sont publiés : l'application `site/` n'est pas incluse dans le paquet.

Pour une nouvelle version : `npm version patch` (ou `minor`, `major`), puis `npm publish`.

Une fois le paquet publié, l'application peut utiliser la version du registre : dans `site/package.json`, remplacez `"file:.."` par `"^1.0.0"`, puis relancez `npm install --prefix site`.

## Déploiement sur Vercel

Le fichier `vercel.json`, à la racine, configure tout : installation du paquet et de l'application, build, puis publication de `site/dist`.

1. Envoyez le projet sur GitHub.
2. Sur [vercel.com](https://vercel.com), choisissez **Add New → Project**, puis importez le dépôt `litha-cafe-loader`.
3. Laissez **Root Directory** sur la racine du dépôt (`./`) et **Framework Preset** sur *Other* : les commandes sont lues dans `vercel.json`.
4. Cliquez sur **Deploy**. Vercel donne ensuite l'adresse publique de la démonstration.
5. Ajoutez cette adresse en haut de ce README.

Aucune variable d'environnement ni aucun secret n'est nécessaire.

## Structure du projet

```
litha-cafe-loader/
├── src/                  # le paquet npm
│   ├── index.js          # le composant
│   └── index.d.ts        # types TypeScript
├── scripts/
│   └── build.mjs         # construction du paquet
├── test/
│   └── loader.test.js    # vérifications automatiques du paquet
├── site/                 # application de démonstration (React + Vite)
│   ├── src/
│   │   ├── components/   # sections de la page
│   │   ├── App.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── vercel.json           # configuration du déploiement
├── package.json
├── LICENSE
└── README.md
```

## Licence

[MIT](LICENSE). « Litha Espresso » est une marque de son propriétaire, utilisée ici dans le cadre du défi de la Nuit de l'Info.
