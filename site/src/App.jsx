import Hero from './components/Hero.jsx';
import Scenarios from './components/Scenarios.jsx';
import Pilot from './components/Pilot.jsx';
import Workshop from './components/Workshop.jsx';
import Integration from './components/Integration.jsx';
import Access from './components/Access.jsx';
import { LINKS, PKG } from './links.js';

export default function App() {
  return (
    <>
      <a className="skip" href="#contenu">Aller au contenu</a>
      <Hero />
      <main id="contenu">
        <Scenarios />
        <Pilot />
        <Workshop />
        <Integration />
        <Access />
      </main>
      <footer className="footer">
        <div className="footer-inner">
        <p className="footer-big">Bonne pause.</p>
        <ul>
          <li><a href={LINKS.npm}>Paquet npm</a></li>
          <li><a href={LINKS.github}>Code source sur GitHub</a></li>
          <li><a href={LINKS.readme}>Documentation</a></li>
          <li><a href={LINKS.litha}>Litha Espresso</a></li>
        </ul>
        <p className="footer-note">
          litha-cafe-loader v{PKG.version}, licence MIT. Réalisé pour la Nuit de l’Info 2026, défi proposé par Litha Espresso Chartres.
          « Litha Espresso » est une marque de son propriétaire.
        </p>
        </div>
      </footer>
    </>
  );
}
