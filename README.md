# Litha Coffee Loading — Midnight Coders

`litha-cafe-loader` affiche une machine Litha Espresso dans un dialogue pendant une tâche asynchrone. Le flux de café, le remplissage du verre et la vapeur représentent les étapes de la préparation. Le composant JavaScript est autonome et sans dépendance d’exécution.

[Dépôt GitHub](https://github.com/zkryawdw333-ossDev/Def5LithcoffeMidnightcoders) · [Paquet npm](https://www.npmjs.com/package/litha-cafe-loader) · [Défi Nuit de l’Info](https://www.nuitdelinfo.com/defis/01a22be3-cb75-733d-846a-5edcdaae6cfa)

## Installer

La version `1.0.1` inclut les corrections de la modale. Pour tester une modification locale du paquet avant publication, générez une archive avec `npm pack` après le build et installez-la depuis son chemin dans une application de test.

```sh
npm install litha-cafe-loader@1.0.1
```

```js
import { CoffeeLoader } from 'litha-cafe-loader';
// CommonJS : const { CoffeeLoader } = require('litha-cafe-loader');
```

Pour une page HTML sans outil de build, utilisez un script module.

```html
<script type="module">
  import { CoffeeLoader } from 'https://cdn.jsdelivr.net/npm/litha-cafe-loader@1.0.1/dist/index.js';
</script>
```

Les styles sont ajoutés par le composant. Le build fournit aussi un script classique qui expose `LithaCafeLoader`, ainsi que les déclarations TypeScript.

## JavaScript

Pour une tâche dont la durée est inconnue, `start()` ouvre la modale. `wrap()` gère l’ouverture, l’état prêt et la fermeture, y compris en cas d’erreur.

```js
const data = await CoffeeLoader.wrap(async () => {
  const response = await fetch('/api/donnees');
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}, { drink: 'lungo' });
```

Quand une opération expose une quantité mesurable, transmettez sa progression à `setProgress()`. Par exemple, pour un téléchargement dont la taille est connue.

```js
const loader = new CoffeeLoader().start();
const request = new XMLHttpRequest();
request.open('GET', '/fichier.zip');
request.addEventListener('progress', (event) => {
  if (event.lengthComputable && event.total > 0) {
    loader.setProgress(event.loaded / event.total * 100);
  }
});
request.addEventListener('load', () => {
  if (request.status >= 200 && request.status < 300) void loader.stop();
  else void loader.close();
});
for (const event of ['error', 'abort', 'timeout']) {
  request.addEventListener(event, () => { void loader.close(); });
}
request.send();
```

`stop()` présente l’état prêt et se résout à la fermeture. Avec `autoClose: false`, l’utilisateur peut fermer la modale avec le bouton. `close()` et `destroy()` ferment la modale sans attendre la préparation. Fermer la modale ne met pas fin à une requête externe. Pour annuler la requête, liez votre propre signal d’annulation à `onClose`.

## Personnaliser

```js
const loader = new CoffeeLoader({
  drink: 'cappuccino',
  colors: {
    primary: '#2b1a12',
    accent: '#a5582a',
    background: '#fffaf3',
    text: '#2b1a12',
    overlay: 'rgba(24,14,9,.55)',
  },
  messages: ['Les données infusent…', 'Encore une gorgée de patience.'],
  messageInterval: 2600,
  labels: {
    title: 'Préparation de votre café',
    ready: 'Votre {drink} est prêt !',
    button: 'Fermer',
    progress: 'Chargement',
    loadingAnnouncement: 'Chargement en cours',
  },
  autoClose: false,
  sound: false,
});
```

- Les boissons sont `espresso`, `lungo` et `cappuccino`. Dans le build local, le verre représente 0 à 100 % pour chaque boisson, avec les couches définies dans `DRINKS`. Le flux s’arrête à 100 % et `stop()` indique que la tâche est terminée.
- Dans le build local, les textes de chargement restent disponibles comme description accessible. `messageInterval: 0` désactive la rotation. `setMessage(texte)` remplace provisoirement le message et `setMessage(null)` rétablit la liste.
- `readyDelay` règle le délai de fermeture automatique. `onReady` et `onClose` suivent les étapes du cycle de vie. `isOpen` et `progress` exposent l’état courant.
- L’ambiance Web Audio est désactivée par défaut. Pour l’activer, utilisez `sound: true` et démarrez le loader lors d’une interaction utilisateur pour respecter les règles audio du navigateur.
- `container` accepte un élément du document. La modale utilise la couche native du navigateur quand elle est disponible.
- Depuis la version `1.0.1`, Échap ferme la modale active par défaut. `dismissible: false` désactive cette fermeture au clavier pour les intégrations qui doivent la gérer elles-mêmes.
- `reducedMotion: 'auto'` suit la préférence système à l’ouverture. `true` force le rendu sans animation. Le chargement et les annonces restent actifs.

## Intégrations avec un framework

Ces exemples appellent `wrap()` depuis un bouton. Dans une application réelle, remplacez la temporisation par votre tâche asynchrone.

### React

```jsx
import { CoffeeLoader } from 'litha-cafe-loader';

export function CoffeeButton() {
  return <button type="button" onClick={() => CoffeeLoader.wrap(
    () => new Promise((resolve) => setTimeout(resolve, 1200))
  )}>Préparer</button>;
}
```

### Vue

```vue
<script setup>
import { CoffeeLoader } from 'litha-cafe-loader';

function prepare() {
  return CoffeeLoader.wrap(() => new Promise((resolve) => setTimeout(resolve, 1200)));
}
</script>

<template>
  <button type="button" @click="prepare">Préparer</button>
</template>
```

### Angular

```ts
import { Component } from '@angular/core';
import { CoffeeLoader } from 'litha-cafe-loader';

@Component({
  selector: 'app-coffee-button',
  standalone: true,
  template: '<button type="button" (click)="prepare()">Préparer</button>',
})
export class CoffeeButton {
  prepare() {
    return CoffeeLoader.wrap(() => new Promise<void>((resolve) => setTimeout(resolve, 1200)));
  }
}
```

## Développer et tester

Utilisez Node.js **22.12 ou supérieur** pour l’ensemble du projet. Le site accepte aussi la branche **20 à partir de 20.19**. Les outils du paquet seul acceptent Node.js 18 ou supérieur.

```sh
git clone https://github.com/zkryawdw333-ossDev/Def5LithcoffeMidnightcoders.git
cd Def5LithcoffeMidnightcoders
npm ci
npm ci --prefix site
npm test
npm run build
npm run build --prefix site
```

Les tests et le comptoir React chargent `dist/index.js`. Le build copie ce module sous `demo/litha-cafe-loader.js` pour la page HTML. Les trois entrées du paquet sont construites à partir de `src/index.js`. Pour comparer avec la version npm publiée, démarrez le comptoir en mode `loader-registry`.

| Commande | Parcours local |
|---|---|
| `npm run demo` | Comptoir React. Choix de la boisson, progression simulée, récapitulatif et nouvelle commande. |
| `npm run dev --prefix site -- --mode loader-registry` | Comptoir React utilisant la version publiée du loader. |
| `npm run demo:html` | Atelier HTML. Durée simulée, modes déterminé et indéterminé, boissons, couleurs, fermeture manuelle, option sonore et code généré. |
| `npm run preview --prefix site` | Prévisualisation du build React après `npm run build --prefix site`. |

Le comptoir et l’atelier utilisent par défaut le port 5173. Arrêtez l’un avant de démarrer l’autre ou indiquez un autre port. Le dossier `site/dist/` contient le build du comptoir.

## Licence

[MIT](LICENSE)
