import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><head></head><body><button id="trigger">Go</button></body></html>');
globalThis.window = dom.window;
globalThis.document = dom.window.document;

// Préférence « réduire les animations » simulée (activée par défaut : tests rapides).
let reduceMotion = true;
window.matchMedia = (query) => ({ matches: query.includes('reduce') && reduceMotion, media: query });

const { CoffeeLoader: Base } = await import('../src/index.js');

// Garde une trace des loaders créés pour les fermer après chaque test, même en cas d'échec.
const created = [];
class CoffeeLoader extends Base {
  constructor(options) { super(options); created.push(this); }
}
afterEach(async () => {
  await Promise.all(created.splice(0).map((l) => l.close()));
});

const fast = { readyDelay: 0 };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const $ = (sel) => document.querySelector(sel);

beforeEach(() => {
  reduceMotion = true;
  document.querySelectorAll('.lcl').forEach((el) => el.remove());
  document.body.style.overflow = '';
});

test('start() ouvre une fenêtre modale accessible et y place le focus', () => {
  $('#trigger').focus();
  const loader = new CoffeeLoader(fast).start();
  const dialog = $('.lcl [role="dialog"]');
  assert.ok(dialog);
  assert.equal(dialog.getAttribute('aria-modal'), 'true');
  assert.equal(document.getElementById(dialog.getAttribute('aria-labelledby')).textContent, 'Préparation de votre café');
  assert.equal(document.activeElement, dialog);
  assert.equal(document.body.style.overflow, 'hidden');
  assert.ok(loader.isOpen);
  loader.close();
});

test('la machine affiche la marque Litha Espresso', () => {
  const loader = new CoffeeLoader(fast).start();
  const text = [...document.querySelectorAll('.lcl svg text')].map((t) => t.textContent).join(' ');
  assert.equal(text, 'LITHA ESPRESSO');
  loader.close();
});

test('start() appelé deux fois n’ouvre qu’une modale', () => {
  const loader = new CoffeeLoader(fast).start();
  loader.start();
  assert.equal(document.querySelectorAll('.lcl').length, 1);
  assert.equal(document.querySelectorAll('#lcl-styles').length, 1);
  loader.close();
});

test('durée indéterminée : pas de pourcentage, le verre se remplit quand même', async () => {
  reduceMotion = false;
  const loader = new CoffeeLoader(fast).start();
  assert.equal(loader.progress, null);
  assert.equal($('.lcl [role="progressbar"]').hasAttribute('aria-valuenow'), false);
  assert.equal($('.lcl-percent').textContent, '');
  await wait(450);
  const level = parseFloat($('.lcl-liquid').style.transform.match(/-?[\d.]+/)[0]);
  assert.ok(level < 0, 'le café monte dans le verre');
  await loader.close();
});

test('progression réelle : le niveau, le pourcentage et l’ARIA suivent la valeur', () => {
  const loader = new CoffeeLoader(fast).start();
  loader.setProgress(50);
  const bar = $('.lcl [role="progressbar"]');
  assert.equal(bar.getAttribute('aria-valuenow'), '50');
  assert.equal(bar.getAttribute('aria-valuetext'), '50 %');
  assert.equal($('.lcl-percent').textContent, '50 %');
  const level = parseFloat($('.lcl-liquid').style.transform.match(/-?[\d.]+/)[0]);
  assert.equal(level, -(0.5 * 0.9 * 70));
  loader.close();
});

test('setProgress() borne les valeurs et ignore les valeurs invalides', () => {
  const loader = new CoffeeLoader(fast).start();
  loader.setProgress(250);
  assert.equal(loader.progress, 100);
  loader.setProgress(-5);
  assert.equal(loader.progress, 0);
  loader.setProgress('abc');
  loader.setProgress(null);
  assert.equal(loader.progress, 0);
  loader.close();
});

test('stop() : le café est prêt, puis la modale disparaît et la page est restaurée', async () => {
  const trigger = $('#trigger');
  trigger.focus();
  const loader = new CoffeeLoader({ readyDelay: 30 }).start();
  const done = loader.stop();
  await wait(10);
  assert.ok($('.lcl').classList.contains('lcl--ready'));
  assert.equal($('.lcl-title').textContent, 'Votre café est prêt !');
  assert.equal($('.lcl [role="progressbar"]').getAttribute('aria-valuenow'), '100');
  await done;
  assert.equal($('.lcl'), null);
  assert.equal(loader.isOpen, false);
  assert.equal(document.body.style.overflow, '');
  assert.equal(document.activeElement, trigger, 'le focus revient à l’élément d’origine');
});

test('autoClose: false : le bouton « Fermer » fait disparaître la modale', async () => {
  const loader = new CoffeeLoader({ autoClose: false }).start();
  const done = loader.stop();
  await wait(10);
  const button = $('.lcl-button');
  assert.equal(button.hidden, false);
  assert.equal(document.activeElement, button);
  button.click();
  await done;
  assert.equal($('.lcl'), null);
});

test('close() ferme immédiatement et renvoie une promesse', async () => {
  const loader = new CoffeeLoader(fast).start();
  const p = loader.close();
  assert.ok(p instanceof Promise);
  await p;
  assert.equal($('.lcl'), null);
  assert.ok(new CoffeeLoader().close() instanceof Promise);
});

test('le focus reste dans la modale avec la touche Tab', () => {
  const loader = new CoffeeLoader(fast).start();
  $('#trigger').focus();
  document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Tab', cancelable: true }));
  assert.equal(document.activeElement, $('.lcl-card'));
  loader.close();
});

test('couleurs et textes personnalisables, insérés comme du texte', () => {
  const loader = new CoffeeLoader({
    ...fast,
    colors: { primary: 'rgb(1, 2, 3)', accent: 'red' },
    labels: { title: 'Un instant', message: '<img src=x onerror=alert(1)>' },
  }).start();
  const root = $('.lcl');
  assert.equal(root.style.getPropertyValue('--lcl-primary'), 'rgb(1, 2, 3)');
  assert.equal(root.style.getPropertyValue('--lcl-accent'), 'red');
  assert.equal($('.lcl-title').textContent, 'Un instant');
  assert.equal($('.lcl-message img'), null);
  loader.close();
});

test('prefers-reduced-motion : les animations sont coupées dans le CSS', () => {
  const loader = new CoffeeLoader(fast).start();
  const css = $('#lcl-styles').textContent;
  const block = css.slice(css.indexOf('@media (prefers-reduced-motion:reduce)'));
  assert.match(block, /\.lcl-stream\{animation:none/);
  assert.match(block, /\.lcl-liquid,\.lcl-stream\{transition:none\}/);
  loader.close();
});

test('plusieurs loaders ouverts : le scroll est restauré après le dernier', async () => {
  const a = new CoffeeLoader(fast).start();
  const b = new CoffeeLoader(fast).start();
  await a.close();
  assert.equal(document.body.style.overflow, 'hidden');
  await b.close();
  assert.equal(document.body.style.overflow, '');
});

test('la démo importe la version du paquet déclarée dans package.json', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
  const html = readFileSync(new URL('../demo/index.html', import.meta.url), 'utf8');
  assert.ok(html.includes(`npm/litha-cafe-loader@${pkg.version}/dist/index.js`));
  assert.match(html, /import \{ CoffeeLoader \} from 'litha-cafe-loader'/);
});
