/*!
 * litha-cafe-loader — loader « machine à café » Litha Espresso
 * Composant JavaScript autonome, sans dépendance ni framework.
 * Licence MIT
 */

const STYLE_ID = 'lcl-styles';
const GLASS_TOP = 120;
const GLASS_BOTTOM = 190;
const GLASS_HEIGHT = GLASS_BOTTOM - GLASS_TOP;
const FULL_LEVEL = 0.9; // hauteur du café dans le verre plein
const COFFEE = '#4a2a16';
const FADE_MS = 250;
const FILL_MS = 450;

const DEFAULT_LABELS = {
  title: 'Préparation de votre café',
  message: 'Chargement en cours, profitez de la pause…',
  ready: 'Votre café est prêt !',
  close: 'Fermer',
  progress: 'Chargement',
};

const DEFAULTS = {
  labels: {},
  colors: {},
  autoClose: true,
  readyDelay: 1400,
};

const COLOR_VARS = {
  primary: '--lcl-primary',
  accent: '--lcl-accent',
  background: '--lcl-bg',
  text: '--lcl-text',
  overlay: '--lcl-overlay',
};

const CSS = `
.lcl{--lcl-primary:#2b1a12;--lcl-accent:#a5582a;--lcl-bg:#fffaf3;--lcl-text:#2b1a12;--lcl-overlay:rgba(24,14,9,.55);--lcl-metal:#a9b0b8;
position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;
background:var(--lcl-overlay);animation:lcl-fade .25s ease-out both}
.lcl *,.lcl *::before,.lcl *::after{box-sizing:border-box}
.lcl--closing{animation:lcl-fade .25s ease-in reverse both}
.lcl-card{width:min(100%,340px);max-height:100%;overflow:auto;background:var(--lcl-bg);color:var(--lcl-text);border-radius:20px;padding:24px 24px 20px;text-align:center;
font:400 15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 24px 60px rgba(0,0,0,.28);outline:none}
.lcl-card:focus-visible{box-shadow:0 0 0 3px var(--lcl-accent),0 24px 60px rgba(0,0,0,.28)}
.lcl-visual{width:min(100%,220px);margin:0 auto}
.lcl-visual svg{display:block;width:100%;height:auto}
.lcl-title{margin:12px 0 4px;font-size:18px;font-weight:700}
.lcl-message{margin:0;font-size:14px}
.lcl-percent{margin:6px 0 0;font-size:13px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--lcl-accent);min-height:1.45em}
.lcl--ready .lcl-message,.lcl--ready .lcl-percent{display:none}
.lcl-button{margin-top:12px;border:0;border-radius:999px;padding:10px 22px;font:inherit;font-size:15px;font-weight:600;line-height:1;cursor:pointer;background:var(--lcl-accent);color:#fff}
.lcl-button:focus-visible{outline:3px solid var(--lcl-primary);outline-offset:2px}
.lcl-button[hidden]{display:none}
.lcl-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.lcl-liquid{transition:transform .45s ease-out}
.lcl-stream{stroke-dasharray:5 3;animation:lcl-flow .35s linear infinite;transition:opacity .3s}
.lcl--ready .lcl-stream{opacity:0}
@keyframes lcl-fade{from{opacity:0}to{opacity:1}}
@keyframes lcl-flow{from{stroke-dashoffset:8}to{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){
.lcl,.lcl--closing{animation:none}
.lcl-liquid,.lcl-stream{transition:none}
.lcl-stream{animation:none;stroke-dasharray:none}
}
`;

let instanceCount = 0;
let openCount = 0; // loaders ouverts simultanément (verrouillage du scroll partagé)
let savedOverflow = '';

function injectStyles(doc) {
  if (doc.getElementById(STYLE_ID)) return;
  const style = doc.createElement('style');
  style.id = STYLE_ID;
  style.textContent = CSS;
  (doc.head || doc.documentElement).appendChild(style);
}

function prefersReducedMotion() {
  try {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch (_) {
    return false;
  }
}

function buildSvg(uid) {
  return `<svg viewBox="0 0 200 215" aria-hidden="true" focusable="false">
<defs><clipPath id="lcl-glass-${uid}"><polygon points="62,${GLASS_TOP} 118,${GLASS_TOP} 112,${GLASS_BOTTOM} 68,${GLASS_BOTTOM}"/></clipPath></defs>
<rect x="24" y="196" width="152" height="13" rx="5" fill="var(--lcl-primary)"/>
<rect x="44" y="192" width="92" height="5" rx="2" fill="var(--lcl-metal)"/>
<rect x="136" y="16" width="36" height="184" rx="12" fill="var(--lcl-primary)"/>
<rect x="24" y="16" width="148" height="64" rx="16" fill="var(--lcl-primary)"/>
<text x="76" y="50" text-anchor="middle" fill="var(--lcl-bg)" font-family="system-ui,sans-serif" font-size="17" font-weight="800" letter-spacing="3">LITHA</text>
<text x="76" y="64" text-anchor="middle" fill="var(--lcl-accent)" font-family="system-ui,sans-serif" font-size="8" font-weight="700" letter-spacing="2.6">ESPRESSO</text>
<circle cx="152" cy="38" r="6" fill="var(--lcl-accent)"/>
<rect x="68" y="80" width="44" height="9" rx="3" fill="var(--lcl-metal)"/>
<rect x="108" y="83" width="30" height="6" rx="3" fill="var(--lcl-primary)"/>
<rect x="79" y="89" width="5" height="7" rx="1.5" fill="var(--lcl-metal)"/>
<rect x="96" y="89" width="5" height="7" rx="1.5" fill="var(--lcl-metal)"/>
<line class="lcl-stream" x1="81.5" y1="96" x2="81.5" y2="${GLASS_BOTTOM}" stroke="${COFFEE}" stroke-width="2.6" stroke-linecap="round"/>
<line class="lcl-stream" x1="98.5" y1="96" x2="98.5" y2="${GLASS_BOTTOM}" stroke="${COFFEE}" stroke-width="2.6" stroke-linecap="round"/>
<g clip-path="url(#lcl-glass-${uid})"><rect class="lcl-liquid" x="50" y="${GLASS_BOTTOM}" width="80" height="${GLASS_HEIGHT}" fill="${COFFEE}"/></g>
<path d="M60 118 L120 118 L113.5 ${GLASS_BOTTOM + 1} Q113 ${GLASS_BOTTOM + 3} 110.5 ${GLASS_BOTTOM + 3} L69.5 ${GLASS_BOTTOM + 3} Q67 ${GLASS_BOTTOM + 3} 66.5 ${GLASS_BOTTOM + 1} Z" fill="#fff" fill-opacity=".14" stroke="#fff" stroke-opacity=".9" stroke-width="2" stroke-linejoin="round"/>
<path d="M66 126 L70.5 182" stroke="#fff" stroke-opacity=".55" stroke-width="2.5" stroke-linecap="round"/>
</svg>`;
}

export class CoffeeLoader {
  /**
   * @param {import('./index').CoffeeLoaderOptions} [options]
   */
  constructor(options = {}) {
    this.options = { ...DEFAULTS, ...options };
    this._uid = ++instanceCount;
    this._root = null;
    this._state = 'idle'; // idle | loading | ready | closing
    this._progress = null; // null = durée indéterminée
    this._fakeProgress = 0;
    this._timers = [];
    this._closePromise = null;
    this._resolveClose = null;
    this._onKeyDown = this._onKeyDown.bind(this);
  }

  /** `true` tant que la modale est affichée. */
  get isOpen() {
    return this._state !== 'idle';
  }

  /** Progression réelle (0–100), ou `null` en mode indéterminé. */
  get progress() {
    return this._progress;
  }

  /** Ouvre la modale et lance l'écoulement du café. */
  start() {
    if (this._state !== 'idle' || typeof document === 'undefined') return this;
    const o = this.options;
    const doc = document;
    injectStyles(doc);

    this._labels = { ...DEFAULT_LABELS, ...o.labels };
    this._reduced = prefersReducedMotion();
    this._progress = null;
    this._fakeProgress = 0;
    this._previousFocus = doc.activeElement;

    const root = doc.createElement('div');
    root.className = 'lcl';
    for (const [key, cssVar] of Object.entries(COLOR_VARS)) {
      if (o.colors && o.colors[key]) root.style.setProperty(cssVar, o.colors[key]);
    }

    const titleId = `lcl-title-${this._uid}`;
    const msgId = `lcl-msg-${this._uid}`;
    root.innerHTML = `
<div class="lcl-card" role="dialog" aria-modal="true" aria-labelledby="${titleId}" aria-describedby="${msgId}" tabindex="-1">
  <div class="lcl-visual" role="progressbar" aria-valuemin="0" aria-valuemax="100">${buildSvg(this._uid)}</div>
  <h2 class="lcl-title" id="${titleId}"></h2>
  <p class="lcl-message" id="${msgId}"></p>
  <p class="lcl-percent" aria-hidden="true"></p>
  <button type="button" class="lcl-button" hidden></button>
  <div class="lcl-sr" role="status" aria-live="polite"></div>
</div>`;

    this._root = root;
    this._card = root.querySelector('.lcl-card');
    this._bar = root.querySelector('.lcl-visual');
    this._liquid = root.querySelector('.lcl-liquid');
    this._titleEl = root.querySelector('.lcl-title');
    this._percentEl = root.querySelector('.lcl-percent');
    this._button = root.querySelector('.lcl-button');
    this._live = root.querySelector('.lcl-sr');

    this._titleEl.textContent = this._labels.title;
    root.querySelector('.lcl-message').textContent = this._labels.message;
    this._bar.setAttribute('aria-label', this._labels.progress);
    this._button.textContent = this._labels.close;
    this._button.addEventListener('click', () => this.close());

    // Durée indéterminée : le verre se remplit doucement vers 90 % sans jamais l'atteindre.
    const startedAt = Date.now();
    this._timers.push(setInterval(() => {
      if (this._state !== 'loading' || this._progress !== null) return;
      this._fakeProgress = 90 * (1 - Math.exp(-(Date.now() - startedAt) / 6000));
      this._render();
    }, this._reduced ? 1000 : 200));

    if (openCount++ === 0) {
      savedOverflow = doc.body.style.overflow;
      doc.body.style.overflow = 'hidden';
    }
    doc.body.appendChild(root);
    doc.addEventListener('keydown', this._onKeyDown, true);

    this._state = 'loading';
    this._render();
    this._announce(this._labels.message);
    try { this._card.focus({ preventScroll: true }); } catch (_) { this._card.focus(); }
    return this;
  }

  /**
   * Indique une progression réelle (0–100). Le loader passe alors en mode déterminé.
   * @param {number} value
   */
  setProgress(value) {
    const n = Number(value);
    if (value === null || value === '' || !Number.isFinite(n)) return this;
    this._progress = Math.min(100, Math.max(0, n));
    if (this._state === 'loading') this._render();
    return this;
  }

  /**
   * Termine le chargement : le verre se remplit, le café est prêt, puis la modale se ferme
   * (automatiquement, ou via le bouton « Fermer » si `autoClose: false`).
   * @returns {Promise<void>} résolue quand la modale est fermée
   */
  stop() {
    if (this._state === 'idle') return Promise.resolve();
    if (this._state !== 'loading') return this._closePromise;

    this._state = 'ready';
    this._progress = 100;
    this._clearTimers();
    this._render();
    this._closePromise = new Promise((resolve) => { this._resolveClose = resolve; });

    this._later(this._reduced ? 0 : FILL_MS, () => {
      this._root.classList.add('lcl--ready');
      this._titleEl.textContent = this._labels.ready;
      this._announce(this._labels.ready);
      if (this.options.autoClose) {
        this._later(this.options.readyDelay, () => this.close());
      } else {
        this._button.hidden = false;
        this._button.focus();
      }
    });
    return this._closePromise;
  }

  /** Ferme immédiatement la modale. */
  close() {
    if (this._state === 'idle') return Promise.resolve();
    if (this._state === 'closing') return this._closePromise;
    if (!this._closePromise) {
      this._closePromise = new Promise((resolve) => { this._resolveClose = resolve; });
    }
    const promise = this._closePromise;
    this._state = 'closing';
    this._clearTimers();
    this._root.classList.add('lcl--closing');

    const finish = () => {
      document.removeEventListener('keydown', this._onKeyDown, true);
      if (this._root.parentNode) this._root.parentNode.removeChild(this._root);
      if (--openCount === 0) document.body.style.overflow = savedOverflow;
      const prev = this._previousFocus;
      if (prev && typeof prev.focus === 'function' && document.contains(prev)) {
        try { prev.focus({ preventScroll: true }); } catch (_) { prev.focus(); }
      }
      const resolve = this._resolveClose;
      this._root = null;
      this._state = 'idle';
      this._closePromise = null;
      this._resolveClose = null;
      resolve();
    };
    if (this._reduced) finish();
    else setTimeout(finish, FADE_MS);
    return promise;
  }

  _render() {
    const value = this._progress !== null ? this._progress : this._fakeProgress;
    const level = (value / 100) * FULL_LEVEL * GLASS_HEIGHT;
    this._liquid.style.transform = `translateY(${-level.toFixed(2)}px)`;
    if (this._progress !== null) {
      const rounded = Math.round(this._progress);
      this._bar.setAttribute('aria-valuenow', String(rounded));
      this._bar.setAttribute('aria-valuetext', `${rounded} %`);
      this._percentEl.textContent = `${rounded} %`;
    }
  }

  _announce(text) {
    const live = this._live;
    live.textContent = '';
    setTimeout(() => { live.textContent = text; }, 50);
  }

  _onKeyDown(event) {
    if (event.key !== 'Tab') return;
    // Le focus reste dans la modale tant qu'elle est ouverte.
    event.preventDefault();
    (this._button.hidden ? this._card : this._button).focus();
  }

  _later(ms, fn) {
    this._timers.push(setTimeout(fn, ms));
  }

  _clearTimers() {
    this._timers.forEach((id) => { clearInterval(id); clearTimeout(id); });
    this._timers = [];
  }
}

export default CoffeeLoader;
