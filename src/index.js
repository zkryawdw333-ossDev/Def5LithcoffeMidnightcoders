/*!
 * litha-cafe-loader — loader « machine à café » Litha Espresso
 * Composant JavaScript autonome, sans dépendance ni framework.
 * Licence MIT
 */

const STYLE_ID = 'lcl-styles';
const GLASS_TOP = 120;
const GLASS_BOTTOM = 190;
const GLASS_HEIGHT = GLASS_BOTTOM - GLASS_TOP;

/** Boissons disponibles : hauteur de remplissage finale et couches (de haut en bas). */
export const DRINKS = {
  espresso: {
    name: 'espresso',
    fill: 0.5,
    layers: [['#c68a4f', 5], ['#3a2012', GLASS_HEIGHT]],
  },
  lungo: {
    name: 'café long',
    fill: 0.85,
    layers: [['#b77b45', 4], ['#5a321b', GLASS_HEIGHT]],
  },
  cappuccino: {
    name: 'cappuccino',
    fill: 0.93,
    layers: [['#f7eedf', 12], ['#d9b48a', 14], ['#4a2a16', GLASS_HEIGHT]],
  },
};

export const DEFAULT_MESSAGES = [
  'Mouture des grains en cours…',
  'Préchauffage de la machine…',
  'Tassage du café avec amour…',
  'Extraction de l’espresso parfait…',
  'Les données infusent tranquillement…',
  'Négociation avec le serveur autour d’un café…',
  'Ajout d’une touche de crema…',
  'Presque prêt, ne soufflez pas sur l’écran…',
];

const DEFAULT_LABELS = {
  title: 'Préparation de votre café',
  ready: 'Votre {drink} est prêt !',
  button: 'Déguster',
  progress: 'Chargement',
  loadingAnnouncement: 'Chargement en cours',
};

const DEFAULTS = {
  drink: 'espresso',
  messages: DEFAULT_MESSAGES,
  messageInterval: 2600,
  labels: {},
  colors: {},
  autoClose: true,
  readyDelay: 1400,
  dismissible: true,
  sound: false,
  reducedMotion: 'auto',
  container: null,
  zIndex: 2147483000,
  onReady: null,
  onClose: null,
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
position:fixed;inset:0;margin:0;border:0;width:100%;height:100%;max-width:none;max-height:none;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;
background:var(--lcl-overlay);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);animation:lcl-fade .25s ease-out both}
.lcl::backdrop{background:transparent}
.lcl *,.lcl *::before,.lcl *::after{box-sizing:border-box}
.lcl--closing{animation:lcl-fade .25s ease-in reverse both}
.lcl-card{width:min(100%,340px);max-height:100%;overflow:auto;background:var(--lcl-bg);color:var(--lcl-text);border-radius:20px;padding:24px 24px 20px;text-align:center;
font:400 15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 24px 60px rgba(0,0,0,.28);animation:lcl-pop .35s cubic-bezier(.2,.9,.3,1.2) both;outline:none}
.lcl-card:focus-visible{box-shadow:0 0 0 3px var(--lcl-accent),0 24px 60px rgba(0,0,0,.28)}
.lcl-visual{width:min(100%,220px);margin:0 auto}
.lcl-visual svg{display:block;width:100%;height:auto}
.lcl-title{margin:12px 0 4px;font-size:18px;font-weight:700;letter-spacing:-.01em}
.lcl-message{margin:0;min-height:2.9em;font-size:14px;opacity:.8}
.lcl-percent{margin:6px 0 0;font-size:13px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--lcl-accent);min-height:1.45em}
.lcl-button{margin-top:12px;border:0;border-radius:999px;padding:10px 22px;font:inherit;font-size:15px;font-weight:600;line-height:1;cursor:pointer;
background:var(--lcl-accent);color:#fff;transition:transform .15s,filter .15s}
.lcl-button:hover{filter:brightness(1.08);transform:translateY(-1px)}
.lcl-button:focus-visible{outline:3px solid var(--lcl-primary);outline-offset:2px}
.lcl-button[hidden]{display:none}
.lcl--ready .lcl-message,.lcl--ready .lcl-percent{display:none}
.lcl-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.lcl-liquid{transition:transform .45s ease-out}
.lcl-stream{stroke-dasharray:5 3;animation:lcl-flow .35s linear infinite;transition:opacity .3s}
.lcl:not(.lcl--pouring) .lcl-stream{opacity:0;animation:none}
.lcl[inert] .lcl-stream,.lcl[inert] .lcl-led,.lcl[inert] .lcl-steam path{animation-play-state:paused}
.lcl-led{transition:fill .3s}
.lcl--pouring .lcl-led{fill:#7bd88f;animation:lcl-blink 1.2s ease-in-out infinite}
.lcl-steam path{opacity:0}
.lcl--ready .lcl-steam path{animation:lcl-steam 2.4s ease-out infinite}
.lcl--ready .lcl-steam path:nth-child(2){animation-delay:.6s}
.lcl--ready .lcl-steam path:nth-child(3){animation-delay:1.2s}
.lcl--reduced,.lcl--reduced .lcl-card,.lcl--reduced.lcl--closing{animation:none}
.lcl--reduced .lcl-liquid,.lcl--reduced .lcl-stream{transition:none}
.lcl--reduced .lcl-stream{animation:none;stroke-dasharray:none}
.lcl--reduced.lcl--pouring .lcl-led{animation:none}
.lcl--reduced.lcl--ready .lcl-steam path{animation:none;opacity:.45}
.lcl--reduced .lcl-button,.lcl--reduced .lcl-led{transition:none}
@keyframes lcl-fade{from{opacity:0}to{opacity:1}}
@keyframes lcl-pop{from{opacity:0;transform:translateY(12px) scale(.96)}to{opacity:1;transform:none}}
@keyframes lcl-flow{from{stroke-dashoffset:8}to{stroke-dashoffset:0}}
@keyframes lcl-blink{50%{opacity:.35}}
@keyframes lcl-steam{0%{opacity:0;transform:translateY(6px)}30%{opacity:.7}100%{opacity:0;transform:translateY(-14px)}}
`;

let instanceCount = 0;
const dialogs = [];
const isolated = new Set();
let savedOverflow = '';
let pageFocus;
let observer;

function topDialog() {
  return dialogs[dialogs.length - 1];
}

function focusElement(element) {
  element?.focus({ preventScroll: true });
}

function isolateBackground(doc) {
  const outside = new Set();
  let branch = topDialog()?._root;
  while (branch && branch !== doc.body && branch.parentElement) {
    for (const sibling of branch.parentElement.children) {
      if (sibling !== branch) outside.add(sibling);
    }
    branch = branch.parentElement;
  }
  for (const element of isolated) {
    if (!outside.has(element)) {
      element.removeAttribute('inert');
      isolated.delete(element);
    }
  }
  for (const element of outside) {
    if (!element.hasAttribute('inert')) {
      element.setAttribute('inert', '');
      isolated.add(element);
    }
  }
}

function guardFocus(event) {
  const loader = topDialog();
  if (loader && !loader._root.contains(event.target)) loader._focusDialog();
}

function handleKeys(event) {
  topDialog()?._onKeyDown(event);
}

function injectStyles(doc) {
  if (doc.getElementById(STYLE_ID)) return;
  const style = doc.createElement('style');
  style.id = STYLE_ID;
  style.textContent = CSS;
  (doc.head || doc.documentElement).appendChild(style);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function prefersReducedMotion() {
  try {
    return !!(typeof window !== 'undefined' && window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch (_) {
    return false;
  }
}

function buildSvg(uid, drink) {
  let offset = 0;
  const layers = drink.layers.map(([color, height]) => {
    const rect = `<rect x="50" y="${GLASS_BOTTOM + offset}" width="80" height="${height}" fill="${color}"/>`;
    offset += height;
    return rect;
  }).join('');

  return `<svg viewBox="0 0 200 215" aria-hidden="true" focusable="false">
<defs><clipPath id="lcl-glass-${uid}"><polygon points="62,${GLASS_TOP} 118,${GLASS_TOP} 112,${GLASS_BOTTOM} 68,${GLASS_BOTTOM}"/></clipPath></defs>
<rect x="24" y="196" width="152" height="13" rx="5" fill="var(--lcl-primary)"/>
<rect x="44" y="192" width="92" height="5" rx="2" fill="var(--lcl-metal)"/>
<rect x="136" y="16" width="36" height="184" rx="12" fill="var(--lcl-primary)"/>
<rect x="24" y="16" width="148" height="64" rx="16" fill="var(--lcl-primary)"/>
<rect x="30" y="22" width="100" height="4" rx="2" fill="#fff" opacity=".12"/>
<text x="76" y="50" text-anchor="middle" fill="var(--lcl-bg)" font-family="system-ui,sans-serif" font-size="17" font-weight="800" letter-spacing="3">LITHA</text>
<text x="76" y="64" text-anchor="middle" fill="var(--lcl-accent)" font-family="system-ui,sans-serif" font-size="8" font-weight="700" letter-spacing="2.6">ESPRESSO</text>
<circle cx="152" cy="38" r="6" fill="var(--lcl-accent)"/>
<circle class="lcl-led" cx="152" cy="58" r="3.2" fill="#6b5a50"/>
<rect x="68" y="80" width="44" height="9" rx="3" fill="var(--lcl-metal)"/>
<rect x="108" y="83" width="30" height="6" rx="3" fill="var(--lcl-primary)"/>
<rect x="79" y="89" width="5" height="7" rx="1.5" fill="var(--lcl-metal)"/>
<rect x="96" y="89" width="5" height="7" rx="1.5" fill="var(--lcl-metal)"/>
<line class="lcl-stream" x1="81.5" y1="96" x2="81.5" y2="${GLASS_BOTTOM}" stroke="${drink.layers[drink.layers.length - 1][0]}" stroke-width="2.6" stroke-linecap="round"/>
<line class="lcl-stream" x1="98.5" y1="96" x2="98.5" y2="${GLASS_BOTTOM}" stroke="${drink.layers[drink.layers.length - 1][0]}" stroke-width="2.6" stroke-linecap="round"/>
<g clip-path="url(#lcl-glass-${uid})"><g class="lcl-liquid">${layers}</g></g>
<path d="M60 118 L120 118 L113.5 ${GLASS_BOTTOM + 1} Q113 ${GLASS_BOTTOM + 3} 110.5 ${GLASS_BOTTOM + 3} L69.5 ${GLASS_BOTTOM + 3} Q67 ${GLASS_BOTTOM + 3} 66.5 ${GLASS_BOTTOM + 1} Z" fill="#fff" fill-opacity=".14" stroke="#fff" stroke-opacity=".9" stroke-width="2" stroke-linejoin="round"/>
<path d="M66 126 L70.5 182" stroke="#fff" stroke-opacity=".55" stroke-width="2.5" stroke-linecap="round"/>
<g class="lcl-steam" fill="none" stroke="var(--lcl-metal)" stroke-width="2.4" stroke-linecap="round">
<path d="M78 112 q-4 -5 0 -10 q4 -5 0 -10"/><path d="M90 112 q-4 -5 0 -10 q4 -5 0 -10"/><path d="M102 112 q-4 -5 0 -10 q4 -5 0 -10"/>
</g>
<ellipse cx="38" cy="190" rx="5" ry="3.4" fill="#5a321b" transform="rotate(-25 38 190)"/>
<ellipse cx="149" cy="191" rx="5" ry="3.4" fill="#5a321b" transform="rotate(20 149 191)"/>
</svg>`;
}

/** Petit son de percolation généré par Web Audio (aucun fichier à charger). */
function createSound() {
  const AudioCtx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!AudioCtx) return null;
  let ctx;
  let source;
  let ringing = false;
  return {
    start() {
      try {
        ctx = new AudioCtx();
        const length = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let last = 0;
        for (let i = 0; i < length; i++) {
          last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; // bruit brun
          data[i] = last * 3.5;
        }
        source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 700;
        const gain = ctx.createGain();
        gain.gain.value = 0.18;
        source.connect(filter).connect(gain).connect(ctx.destination);
        source.start();
      } catch (_) { this.stop(); }
    },
    ding() {
      if (!ctx) return;
      try {
        if (source) source.stop();
        source = null;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
        osc.connect(gain).connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.8);
        ringing = true;
      } catch (_) { /* ignore */ }
    },
    stop() {
      try { if (source) source.stop(); } catch (_) { /* déjà arrêté */ }
      if (ctx) {
        const context = ctx;
        const close = () => { void context.close().catch(() => {}); };
        if (ringing) setTimeout(close, 850);
        else close();
      }
      ctx = null;
      source = null;
    },
  };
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
  }

  /** `true` tant que la modale est affichée. */
  get isOpen() {
    return this._state !== 'idle';
  }

  /** Progression réelle (0–100), ou `null` en mode indéterminé. */
  get progress() {
    return this._progress;
  }

  /** Ouvre la modale et lance la préparation du café. */
  start() {
    if (this._state !== 'idle' || typeof document === 'undefined') return this;
    const o = this.options;
    const doc = document;
    injectStyles(doc);

    this._drink = Object.prototype.hasOwnProperty.call(DRINKS, o.drink) ? DRINKS[o.drink] : DRINKS.espresso;
    this._labels = { ...DEFAULT_LABELS, ...o.labels };
    this._labels.button = o.labels?.button ?? o.labels?.close ?? DEFAULT_LABELS.button;
    this._reduced = o.reducedMotion === 'auto' ? prefersReducedMotion() : !!o.reducedMotion;
    this._progress = null;
    this._fakeProgress = 0;
    this._messageIndex = 0;
    this._previousFocus = doc.activeElement;

    const root = doc.createElement('dialog');
    root.className = 'lcl lcl--pouring' + (this._reduced ? ' lcl--reduced' : '');
    root.style.zIndex = String(o.zIndex);
    for (const [key, cssVar] of Object.entries(COLOR_VARS)) {
      if (o.colors?.[key]) root.style.setProperty(cssVar, o.colors[key]);
    }

    const titleId = `lcl-title-${this._uid}`;
    const msgId = `lcl-msg-${this._uid}`;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-labelledby', titleId);
    root.setAttribute('aria-describedby', msgId);
    root.innerHTML = `
<div class="lcl-card" tabindex="-1">
  <div class="lcl-visual" role="progressbar" aria-valuemin="0" aria-valuemax="100">${buildSvg(this._uid, this._drink)}</div>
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
    this._msgEl = root.querySelector('.lcl-message');
    this._percentEl = root.querySelector('.lcl-percent');
    this._button = root.querySelector('.lcl-button');
    this._live = root.querySelector('.lcl-sr');

    this._titleEl.textContent = this._labels.title;
    this._bar.setAttribute('aria-label', this._labels.progress);
    this._button.textContent = this._labels.button;
    this._button.addEventListener('click', () => this.close());
    root.addEventListener('cancel', (event) => {
      event.preventDefault();
      if (topDialog() === this && this.options.dismissible) void this.close();
    });

    const messages = o.messages === DEFAULT_MESSAGES && o.labels?.message != null
      ? [o.labels.message]
      : Array.isArray(o.messages) && o.messages.length ? o.messages : DEFAULT_MESSAGES;
    this._messages = messages;
    this._msgEl.textContent = messages[0];
    if (messages.length > 1 && o.messageInterval > 0) {
      this._every(o.messageInterval, () => {
        if (this._state !== 'loading' || this._customMessage) return;
        this._messageIndex = (this._messageIndex + 1) % messages.length;
        this._msgEl.textContent = messages[this._messageIndex];
      });
    }

    // Mode indéterminé : le verre se remplit doucement vers 90 % sans jamais l'atteindre.
    const startedAt = Date.now();
    this._fillTimer = setInterval(() => {
      this._fakeProgress = 90 * (1 - Math.exp(-(Date.now() - startedAt) / 6000));
      if (this._fakeProgress >= 89.99) {
        this._fakeProgress = 89.99;
        clearInterval(this._fillTimer);
      }
      this._render();
    }, this._reduced ? 1000 : 200);

    if (!dialogs.length) {
      pageFocus = this._previousFocus;
      savedOverflow = doc.body.style.overflow;
      doc.body.style.overflow = 'hidden';
      doc.addEventListener('keydown', handleKeys, true);
      doc.addEventListener('focusin', guardFocus, true);
      observer = new doc.defaultView.MutationObserver((records) => {
        const active = topDialog();
        if (active && records.some(({ target }) => !active._root.contains(target))) {
          isolateBackground(doc);
        }
      });
      observer.observe(doc.body, { childList: true, subtree: true });
    }
    const container = o.container;
    const insideDialog = dialogs.some((loader) => loader._root.contains(container));
    const host = container && doc.body.contains(container) && !insideDialog ? container : doc.body;
    host.appendChild(root);
    dialogs.push(this);
    isolateBackground(doc);
    if (typeof root.showModal === 'function') root.showModal();
    else root.setAttribute('open', '');

    this._state = 'loading';
    this._render();
    this._announce(this._labels.loadingAnnouncement);
    this._focusDialog();

    if (o.sound) {
      this._sound = createSound();
      if (this._sound) this._sound.start();
    }
    return this;
  }

  /**
   * Indique une progression réelle (0–100). Le loader passe alors en mode déterminé.
   * @param {number} value
   */
  setProgress(value) {
    if (value === null || value === '') return this;
    const n = Number(value);
    if (!Number.isFinite(n)) return this;
    clearInterval(this._fillTimer);
    this._progress = clamp(n, 0, 100);
    if (this._state === 'loading') this._render();
    return this;
  }

  /** Remplace temporairement les messages qui défilent par un message personnalisé. */
  setMessage(text) {
    this._customMessage = text != null && text !== '';
    if (this._msgEl) {
      this._msgEl.textContent = this._customMessage ? String(text) : this._messages[this._messageIndex];
    }
    return this;
  }

  /**
   * Termine le chargement : le verre se remplit, le café est servi, puis la modale se ferme
   * (automatiquement, ou via le bouton « Déguster » si `autoClose: false`).
   * @returns {Promise<void>} résolue quand la modale est fermée
   */
  stop() {
    if (this._state === 'idle') return Promise.resolve();
    if (this._state !== 'loading') return this._closePromise || Promise.resolve();

    this._state = 'ready';
    this._progress = 100;
    this._clearTimers();
    this._render();

    let resolveClose;
    this._closePromise = new Promise((resolve) => { resolveClose = resolve; });
    this._resolveClose = resolveClose;

    const fillTime = this._reduced ? 0 : 450;
    this._later(fillTime, () => {
      if (this._state !== 'ready') return;
      const readyText = this._labels.ready.replace('{drink}', this._drink.name);
      this._root.classList.remove('lcl--pouring');
      this._root.classList.add('lcl--ready');
      this._titleEl.textContent = readyText;
      this._msgEl.textContent = '';
      this._percentEl.textContent = '';
      this._announce(readyText);
      if (this._sound) this._sound.ding();
      if (this.options.autoClose) {
        this._later(this.options.readyDelay, () => this.close());
      } else {
        this._button.hidden = false;
        if (topDialog() === this) this._focusDialog();
      }
      if (typeof this.options.onReady === 'function') this.options.onReady();
    });
    return this._closePromise;
  }

  /** Ferme immédiatement la modale, sans attendre que le café soit servi. */
  close() {
    if (this._state === 'idle' || this._state === 'closing') return this._closePromise || Promise.resolve();
    if (!this._closePromise) {
      this._closePromise = new Promise((resolve) => { this._resolveClose = resolve; });
    }
    this._state = 'closing';
    this._clearTimers();
    if (this._sound) { this._sound.stop(); this._sound = null; }
    this._root.classList.add('lcl--closing');

    const finish = () => {
      const root = this._root;
      const doc = root.ownerDocument;
      const wasTop = topDialog() === this;
      dialogs.splice(dialogs.indexOf(this), 1);
      root.remove();
      isolateBackground(doc);
      const active = topDialog();
      const previous = this._previousFocus;
      if (!active) {
        observer.disconnect();
        doc.removeEventListener('keydown', handleKeys, true);
        doc.removeEventListener('focusin', guardFocus, true);
        doc.body.style.overflow = savedOverflow;
        focusElement(previous?.isConnected ? previous : pageFocus);
        pageFocus = null;
      } else if (wasTop) {
        if (active._root.contains(previous) && !previous.hidden) focusElement(previous);
        else active._focusDialog();
      }
      this._root = null;
      this._state = 'idle';
      this._customMessage = false;
      const resolve = this._resolveClose;
      this._closePromise = null;
      this._resolveClose = null;
      if (resolve) resolve();
      if (typeof this.options.onClose === 'function') this.options.onClose();
    };
    const promise = this._closePromise;
    if (this._reduced) finish();
    else setTimeout(finish, 250);
    return promise;
  }

  /** Alias de `close()`. */
  destroy() {
    return this.close();
  }

  /**
   * Affiche le loader le temps qu'une promesse se résolve.
   * @template T
   * @param {Promise<T> | (() => Promise<T>)} task
   * @param {import('./index').CoffeeLoaderOptions} [options]
   * @returns {Promise<T>}
   */
  static async wrap(task, options) {
    const loader = new CoffeeLoader(options).start();
    try {
      const result = await (typeof task === 'function' ? task(loader) : task);
      await loader.stop();
      return result;
    } catch (error) {
      await loader.close();
      throw error;
    }
  }

  _render() {
    if (!this._root) return;
    const value = this._progress !== null ? this._progress : this._fakeProgress;
    const level = (value / 100) * this._drink.fill * GLASS_HEIGHT;
    this._liquid.style.transform = `translateY(${-level.toFixed(2)}px)`;
    if (this._progress !== null) {
      const rounded = Math.round(this._progress);
      this._bar.setAttribute('aria-valuenow', String(rounded));
      this._bar.setAttribute('aria-valuetext', `${rounded} %`);
      if (this._state === 'loading') this._percentEl.textContent = `${rounded} %`;
    } else {
      this._bar.removeAttribute('aria-valuenow');
      this._bar.removeAttribute('aria-valuetext');
    }
  }

  _announce(text) {
    if (!this._live) return;
    this._live.textContent = '';
    this._later(50, () => { this._live.textContent = text; });
  }

  _focusDialog() {
    focusElement(this._button.hidden ? this._card : this._button);
  }

  _onKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (this.options.dismissible) void this.close();
    } else if (event.key === 'Tab') {
      // Piège à focus : le focus reste dans la modale.
      event.preventDefault();
      event.stopPropagation();
      this._focusDialog();
    }
  }

  _every(ms, fn) {
    this._timers.push(setInterval(fn, ms));
  }

  _later(ms, fn) {
    this._timers.push(setTimeout(fn, ms));
  }

  _clearTimers() {
    clearInterval(this._fillTimer);
    this._timers.forEach((id) => { clearInterval(id); clearTimeout(id); });
    this._timers = [];
  }
}

/** Raccourci : `createCoffeeLoader(options).start()`. */
export function createCoffeeLoader(options) {
  return new CoffeeLoader(options);
}

export default CoffeeLoader;
