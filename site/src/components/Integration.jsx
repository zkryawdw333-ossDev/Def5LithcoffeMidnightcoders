import { useState } from 'react';
import CodeBlock from './CodeBlock.jsx';
import { INSTALL, LINKS } from '../links.js';

const EXAMPLES = [
  {
    id: 'api',
    label: 'Durée inconnue',
    code: `import { CoffeeLoader } from 'litha-cafe-loader';

const loader = new CoffeeLoader();
loader.start();

try {
  const reponse = await fetch('/api/commandes');
  const commandes = await reponse.json();
  await loader.stop();     // café prêt, puis la fenêtre s'efface
} catch (erreur) {
  await loader.close();    // échec : on ferme sans servir
}`,
  },
  {
    id: 'progress',
    label: 'Progression réelle',
    code: `import { CoffeeLoader } from 'litha-cafe-loader';

const loader = new CoffeeLoader().start();

const xhr = new XMLHttpRequest();
xhr.upload.onprogress = (e) => {
  loader.setProgress((e.loaded / e.total) * 100);
};
xhr.onloadend = () => loader.stop();
xhr.open('POST', '/api/upload');
xhr.send(fichier);`,
  },
  {
    id: 'react',
    label: 'Dans un composant React',
    code: `import { CoffeeLoader } from 'litha-cafe-loader';

// C'est ainsi que cette page utilise le paquet.
function BoutonCommande() {
  async function commander() {
    const loader = new CoffeeLoader().start();
    await envoyerLaCommande();
    await loader.stop();
  }
  return <button onClick={commander}>Commander</button>;
}`,
  },
];

const API = [
  ['new CoffeeLoader(options?)', 'Crée le loader. Rien n’est affiché.'],
  ['start()', 'Ouvre la fenêtre, le café coule. Renvoie le loader.'],
  ['setProgress(n)', 'Progression réelle de 0 à 100. Les valeurs hors limites sont ramenées entre 0 et 100.'],
  ['stop()', 'Verre plein, café prêt, puis fermeture. Renvoie une promesse.'],
  ['close()', 'Ferme immédiatement, sans servir le café. Renvoie une promesse.'],
  ['isOpen', 'true tant que la fenêtre est affichée.'],
  ['progress', 'Dernière progression, ou null pour une durée inconnue.'],
];

const OPTIONS = [
  ['colors', 'primary, accent, background, text, overlay', 'Palette Litha'],
  ['labels', 'title, message, ready, close, progress', 'Textes en français'],
  ['autoClose', 'true ou false', 'true'],
  ['readyDelay', 'Durée en millisecondes', '1400'],
];

export default function Integration() {
  const [tab, setTab] = useState(EXAMPLES[0].id);
  const current = EXAMPLES.find((e) => e.id === tab);

  function onKeyDown(e) {
    const i = EXAMPLES.findIndex((x) => x.id === tab);
    let next = null;
    if (e.key === 'ArrowRight') next = (i + 1) % EXAMPLES.length;
    if (e.key === 'ArrowLeft') next = (i - 1 + EXAMPLES.length) % EXAMPLES.length;
    if (next === null) return;
    e.preventDefault();
    setTab(EXAMPLES[next].id);
    document.getElementById(`tab-${EXAMPLES[next].id}`).focus();
  }

  return (
    <section className="section" id="integrer" aria-labelledby="integrer-title">
      <div className="section-head">
        <h2 id="integrer-title">Dans votre projet en trois étapes</h2>
        <p>
          Le paquet est écrit en JavaScript pur : il fonctionne avec React, Vue, Angular ou sans framework.
          Documentation complète sur <a href={LINKS.readme}>GitHub</a>.
        </p>
      </div>

      <ol className="steps">
        <li>
          <h3>Installer</h3>
          <CodeBlock code={INSTALL} title="Terminal" lang="sh" />
        </li>
        <li>
          <h3>Importer</h3>
          <CodeBlock code={"import { CoffeeLoader } from 'litha-cafe-loader';"} title="JavaScript" />
        </li>
        <li>
          <h3>Démarrer, puis arrêter</h3>
          <div className="tabs">
            <div role="tablist" aria-label="Exemples d’utilisation" onKeyDown={onKeyDown}>
              {EXAMPLES.map((e) => (
                <button
                  key={e.id}
                  id={`tab-${e.id}`}
                  role="tab"
                  type="button"
                  aria-selected={tab === e.id}
                  aria-controls={`panel-${e.id}`}
                  tabIndex={tab === e.id ? 0 : -1}
                  onClick={() => setTab(e.id)}
                >
                  {e.label}
                </button>
              ))}
            </div>
            <div role="tabpanel" id={`panel-${current.id}`} aria-labelledby={`tab-${current.id}`}>
              <CodeBlock code={current.code} title={current.label} />
            </div>
          </div>
        </li>
      </ol>

      <div className="reference">
        <div>
          <h3>Méthodes</h3>
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Méthodes du composant">
          <table>
            <tbody>
              {API.map(([name, desc]) => (
                <tr key={name}><th scope="row"><code>{name}</code></th><td>{desc}</td></tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
        <div>
          <h3>Options</h3>
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Options du composant">
          <table>
            <thead><tr><th scope="col">Option</th><th scope="col">Valeurs</th><th scope="col">Par défaut</th></tr></thead>
            <tbody>
              {OPTIONS.map(([name, values, def]) => (
                <tr key={name}><th scope="row"><code>{name}</code></th><td>{values}</td><td>{def}</td></tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      </div>
    </section>
  );
}
