import { useMemo, useState } from 'react';
import { CoffeeLoader } from 'litha-cafe-loader';
import CodeBlock from './CodeBlock.jsx';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Valeurs par défaut du paquet (voir README).
const DEFAULTS = {
  primary: '#2b1a12',
  accent: '#a5582a',
  background: '#fffaf3',
  text: '#2b1a12',
  overlay: 55,
  title: 'Préparation de votre café',
  message: 'Chargement en cours, profitez de la pause…',
  ready: 'Votre café est prêt !',
  close: 'Fermer',
  autoClose: true,
  readyDelay: 1400,
};

const PRESETS = [
  { name: 'Litha, par défaut', values: {} },
  { name: 'Noir d’encre', values: { primary: '#14161c', accent: '#b0472c', background: '#f6f3ee', text: '#14161c' } },
  { name: 'Bleu entreprise', values: { primary: '#1d3557', accent: '#1f6f8b', background: '#f5f8fb', text: '#14243a' } },
  { name: 'Vert torréfacteur', values: { primary: '#23402f', accent: '#8a5a1c', background: '#f7f4ea', text: '#1d2b22' } },
];

const toRgba = (pct) => `rgba(24, 14, 9, ${(pct / 100).toFixed(2)})`;

function buildOptions(v) {
  const o = {};
  const colors = {};
  for (const k of ['primary', 'accent', 'background', 'text']) if (v[k] !== DEFAULTS[k]) colors[k] = v[k];
  if (v.overlay !== DEFAULTS.overlay) colors.overlay = toRgba(v.overlay);
  if (Object.keys(colors).length) o.colors = colors;
  const labels = {};
  for (const k of ['title', 'message', 'ready', 'close']) if (v[k].trim() && v[k] !== DEFAULTS[k]) labels[k] = v[k].trim();
  if (Object.keys(labels).length) o.labels = labels;
  if (!v.autoClose) o.autoClose = false;
  if (v.autoClose && v.readyDelay !== DEFAULTS.readyDelay) o.readyDelay = v.readyDelay;
  return o;
}

function toCode(o) {
  const body = Object.keys(o).length
    ? JSON.stringify(o, null, 2).replace(/"([a-zA-Z]+)":/g, '$1:').replace(/"/g, "'")
    : '';
  return `import { CoffeeLoader } from 'litha-cafe-loader';

const loader = new CoffeeLoader(${body});

loader.start();
// … votre chargement …
await loader.stop();`;
}

export default function Workshop() {
  const [v, setV] = useState(DEFAULTS);
  const [mode, setMode] = useState('progress');
  const set = (key) => (e) => {
    const t = e.target;
    const value = t.type === 'checkbox' ? t.checked : t.type === 'range' ? Number(t.value) : t.value;
    setV((prev) => ({ ...prev, [key]: value }));
  };
  const options = useMemo(() => buildOptions(v), [v]);
  const code = useMemo(() => toCode(options), [options]);

  async function test() {
    const loader = new CoffeeLoader(options).start();
    if (mode === 'progress') {
      for (let p = 0; p <= 100; p += 3 + Math.random() * 6) {
        loader.setProgress(p);
        await sleep(140);
      }
    } else {
      await sleep(4000);
    }
    await loader.stop();
  }

  return (
    <section className="section workshop" id="atelier" aria-labelledby="atelier-title">
      <div className="section-head">
        <h2 id="atelier-title">L’atelier de personnalisation</h2>
        <p>Couleurs, textes et fermeture : chaque réglage correspond à une option réelle du composant. Le code se met à jour au fil des réglages.</p>
      </div>

      <div className="workshop-grid">
        <form className="workshop-form" onSubmit={(e) => { e.preventDefault(); test(); }}>
          <fieldset>
            <legend>Palettes prêtes à l’emploi</legend>
            <div className="presets">
              {PRESETS.map((p) => {
                const values = { ...DEFAULTS, ...p.values };
                return (
                  <button
                    key={p.name}
                    type="button"
                    className="preset"
                    onClick={() => setV((prev) => ({ ...prev, primary: values.primary, accent: values.accent, background: values.background, text: values.text }))}
                  >
                    <span className="swatches" aria-hidden="true">
                      <i style={{ background: values.primary }} />
                      <i style={{ background: values.accent }} />
                      <i style={{ background: values.background }} />
                    </span>
                    {p.name}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset>
            <legend>Couleurs</legend>
            <div className="colors">
              <label><input type="color" value={v.primary} onChange={set('primary')} /> Machine</label>
              <label><input type="color" value={v.accent} onChange={set('accent')} /> Accent</label>
              <label><input type="color" value={v.background} onChange={set('background')} /> Fond</label>
              <label><input type="color" value={v.text} onChange={set('text')} /> Texte</label>
            </div>
            <label className="range">
              <span>Voile derrière la fenêtre : {v.overlay} %</span>
              <input type="range" min="0" max="90" step="5" value={v.overlay} onChange={set('overlay')} />
            </label>
          </fieldset>

          <fieldset>
            <legend>Textes</legend>
            <div className="texts">
              <label>Titre<input type="text" value={v.title} onChange={set('title')} /></label>
              <label>Message<input type="text" value={v.message} onChange={set('message')} /></label>
              <label>Café prêt<input type="text" value={v.ready} onChange={set('ready')} /></label>
              <label>Bouton de fermeture<input type="text" value={v.close} onChange={set('close')} /></label>
            </div>
          </fieldset>

          <fieldset>
            <legend>Fin du chargement</legend>
            <label className="check">
              <input type="checkbox" checked={v.autoClose} onChange={set('autoClose')} />
              Fermer automatiquement quand le café est prêt
            </label>
            <label className="range">
              <span>Café prêt affiché pendant : {(v.readyDelay / 1000).toFixed(1).replace('.', ',')} s</span>
              <input type="range" min="400" max="4000" step="200" value={v.readyDelay} onChange={set('readyDelay')} disabled={!v.autoClose} />
            </label>
          </fieldset>

          <fieldset>
            <legend>Tester avec</legend>
            <div className="segmented">
              <label><input type="radio" name="mode" value="progress" checked={mode === 'progress'} onChange={() => setMode('progress')} /> <span>Progression simulée</span></label>
              <label><input type="radio" name="mode" value="indeterminate" checked={mode === 'indeterminate'} onChange={() => setMode('indeterminate')} /> <span>Durée inconnue</span></label>
            </div>
          </fieldset>

          <div className="workshop-actions">
            <button type="submit" className="btn btn-primary">Tester ce loader</button>
            <button type="button" className="btn btn-ghost" onClick={() => setV(DEFAULTS)}>Revenir aux réglages par défaut</button>
          </div>
        </form>

        <div className="workshop-code">
          <CodeBlock code={code} title="Votre configuration" />
        </div>
      </div>
    </section>
  );
}
