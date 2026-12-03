import { CoffeeLoader } from 'litha-cafe-loader';
import { CopyButton } from './CodeBlock.jsx';
import { INSTALL, LINKS, PKG } from '../links.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Première dégustation : une progression simulée de 0 à 100 % sur environ 4 secondes.
async function firstTaste() {
  const loader = new CoffeeLoader({ labels: { message: 'Démonstration : progression simulée.' } }).start();
  for (let p = 0; p <= 100; p += 4 + Math.random() * 6) {
    loader.setProgress(p);
    await sleep(160);
  }
  await loader.stop();
}

function BagLabel() {
  return (
    <aside className="bag" aria-label="Fiche du paquet litha-cafe-loader">
      <div className="bag-valve" aria-hidden="true" />
      <p className="bag-brand">Litha Espresso</p>
      <h2 className="bag-name">litha-cafe-loader</h2>
      <p className="bag-blend">Loader JavaScript, mouture fine</p>
      <dl className="bag-facts">
        <div><dt>Poids net</dt><dd>{PKG.gzipKo} Ko <small>(gzip)</small></dd></div>
        <div><dt>Dépendances</dt><dd>{PKG.deps}</dd></div>
        <div><dt>Torréfaction</dt><dd>JavaScript pur, sans framework</dd></div>
        <div><dt>Préparation</dt><dd>Durée inconnue ou progression de 0 à 100 %</dd></div>
        <div><dt>Accessibilité</dt><dd>Clavier, lecteurs d’écran, animations réduites</dd></div>
        <div><dt>Lot</dt><dd>v{PKG.version}, licence MIT</dd></div>
      </dl>
      <p className="bag-stamp" aria-hidden="true">Sans framework</p>
    </aside>
  );
}

export default function Hero() {
  return (
    <header className="hero" id="haut">
      <nav className="topbar" aria-label="Navigation principale">
        <a className="wordmark" href="#haut">Litha Coffee Loading</a>
        <ul>
          <li><a href="#essayer">Essayer</a></li>
          <li><a href="#atelier">Personnaliser</a></li>
          <li><a href="#integrer">Intégrer</a></li>
          <li><a href={LINKS.github}>GitHub</a></li>
          <li><a href={LINKS.npm}>npm</a></li>
        </ul>
      </nav>

      <div className="hero-grid">
        <div className="hero-copy">
          <p className="hero-kicker">Défi Litha Espresso, Nuit de l’Info 2026</p>
          <h1>Faites couler le café, pas les performances.</h1>
          <p className="hero-lead">
            Pendant qu’une application charge, une machine Litha Espresso remplit un verre de café.
            Quand tout est prêt, le café aussi, et la fenêtre s’efface.
          </p>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary" onClick={firstTaste}>Servir un café</button>
            <a className="btn btn-ghost" href="#essayer">Tester chaque situation</a>
          </div>
          <div className="install">
            <code>{INSTALL}</code>
            <CopyButton text={INSTALL} />
          </div>
        </div>
        <BagLabel />
      </div>
    </header>
  );
}
