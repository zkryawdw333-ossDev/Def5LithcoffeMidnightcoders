import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><head></head><body><button id="trigger">Go</button></body></html>');
globalThis.window = dom.window;
globalThis.document = dom.window.document;

const { CoffeeLoader, createCoffeeLoader, DRINKS } = await import('../src/index.js');

// Options rapides pour les tests : pas d'animation, pas d'attente.
const fast = { reducedMotion: true, readyDelay: 0 };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const $ = (sel) => document.querySelector(sel);

beforeEach(() => {
  document.querySelectorAll('.lcl').forEach((el) => el.remove());
  document.body.style.overflow = '';
});

test('start() ouvre une modale accessible et déplace le focus', () => {
  const trigger = $('#trigger');
  trigger.focus();
  const loader = new CoffeeLoader(fast).start();
  const dialog = $('.lcl [role="dialog"]');
  assert.ok(dialog, 'la modale est dans le DOM');
  assert.equal(dialog.getAttribute('aria-modal'), 'true');
  assert.ok(document.getElementById(dialog.getAttribute('aria-labelledby')).textContent.length > 0);
  assert.equal(document.activeElement, dialog);
  assert.equal(document.body.style.overflow, 'hidden');
  assert.ok(loader.isOpen);
  loader.close();
});

test('les styles ne sont injectés qu’une seule fois', () => {
  const a = new CoffeeLoader(fast).start();
  const b = new CoffeeLoader(fast).start();
  assert.equal(document.querySelectorAll('#lcl-styles').length, 1);
  a.close(); b.close();
});

test('start() est idempotent', () => {
  const loader = new CoffeeLoader(fast).start();
  loader.start();
  assert.equal(document.querySelectorAll('.lcl').length, 1);
  loader.close();
});

test('mode indéterminé : pas de aria-valuenow', () => {
  const loader = new CoffeeLoader(fast).start();
  assert.equal(loader.progress, null);
  assert.equal($('.lcl [role="progressbar"]').hasAttribute('aria-valuenow'), false);
  loader.close();
});

test('setProgress() met à jour la progression, le niveau du verre et l’ARIA', () => {
  const loader = new CoffeeLoader({ ...fast, drink: 'lungo' }).start();
  loader.setProgress(50);
  const bar = $('.lcl [role="progressbar"]');
  assert.equal(bar.getAttribute('aria-valuenow'), '50');
  assert.equal($('.lcl-percent').textContent, '50 %');
  const expected = -(0.5 * DRINKS.lungo.fill * 70);
  assert.equal($('.lcl-liquid').style.transform, `translateY(${expected.toFixed(2)}px)`);
  loader.close();
});

test('setProgress() borne les valeurs et ignore les valeurs invalides', () => {
  const loader = new CoffeeLoader(fast).start();
  loader.setProgress(250);
  assert.equal(loader.progress, 100);
  loader.setProgress(-5);
  assert.equal(loader.progress, 0);
  loader.setProgress('abc');
  assert.equal(loader.progress, 0);
  loader.close();
});

test('stop() sert le café puis ferme la modale et restaure la page', async () => {
  const trigger = $('#trigger');
  trigger.focus();
  let ready = false;
  let closed = false;
  const loader = new CoffeeLoader({ ...fast, onReady: () => { ready = true; }, onClose: () => { closed = true; } }).start();
  await loader.stop();
  assert.ok(ready, 'onReady appelé');
  assert.ok(closed, 'onClose appelé');
  assert.equal($('.lcl'), null);
  assert.equal(loader.isOpen, false);
  assert.equal(document.body.style.overflow, '');
  assert.equal(document.activeElement, trigger, 'le focus revient au déclencheur');
});

test('autoClose: false affiche le bouton « Déguster » qui ferme la modale', async () => {
  const loader = new CoffeeLoader({ ...fast, autoClose: false }).start();
  const done = loader.stop();
  await wait(5);
  const button = $('.lcl-button');
  assert.equal(button.hidden, false);
  assert.equal(document.activeElement, button);
  assert.match($('.lcl-title').textContent, /espresso est prêt/);
  button.click();
  await done;
  assert.equal($('.lcl'), null);
});

test('Échap ne ferme que si dismissible est activé', async () => {
  const locked = new CoffeeLoader(fast).start();
  document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape' }));
  assert.ok(locked.isOpen);
  await locked.close();

  const free = new CoffeeLoader({ ...fast, dismissible: true }).start();
  document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape' }));
  assert.equal(free.isOpen, false);
});

test('reducedMotion ajoute la classe dédiée', () => {
  const loader = new CoffeeLoader({ reducedMotion: true }).start();
  assert.ok($('.lcl').classList.contains('lcl--reduced'));
  loader.close();
});

test('les couleurs et libellés sont personnalisables', () => {
  const loader = createCoffeeLoader({
    ...fast,
    colors: { primary: 'rgb(1, 2, 3)', accent: 'red' },
    labels: { title: 'Un instant' },
  }).start();
  const root = $('.lcl');
  assert.equal(root.style.getPropertyValue('--lcl-primary'), 'rgb(1, 2, 3)');
  assert.equal(root.style.getPropertyValue('--lcl-accent'), 'red');
  assert.equal($('.lcl-title').textContent, 'Un instant');
  loader.close();
});

test('les messages sont insérés comme du texte (pas de HTML)', () => {
  const loader = new CoffeeLoader({ ...fast, messages: ['<img src=x onerror=alert(1)>'] }).start();
  assert.equal($('.lcl-message img'), null);
  assert.equal($('.lcl-message').textContent, '<img src=x onerror=alert(1)>');
  loader.setMessage('Envoi du fichier…');
  assert.equal($('.lcl-message').textContent, 'Envoi du fichier…');
  loader.close();
});

test('wrap() renvoie le résultat de la tâche et ferme le loader', async () => {
  const result = await CoffeeLoader.wrap(async (loader) => {
    loader.setProgress(40);
    return 42;
  }, fast);
  assert.equal(result, 42);
  assert.equal($('.lcl'), null);
});

test('wrap() ferme le loader et propage l’erreur', async () => {
  await assert.rejects(CoffeeLoader.wrap(Promise.reject(new Error('boom')), fast), /boom/);
  assert.equal($('.lcl'), null);
});

test('chaque boisson produit sa propre illustration', () => {
  for (const drink of Object.keys(DRINKS)) {
    const loader = new CoffeeLoader({ ...fast, drink }).start();
    assert.equal($('.lcl-liquid').children.length, DRINKS[drink].layers.length);
    loader.close();
  }
});

test('plusieurs loaders ouverts : le scroll est restauré après le dernier', async () => {
  const a = new CoffeeLoader(fast).start();
  const b = new CoffeeLoader(fast).start();
  await a.close();
  assert.equal(document.body.style.overflow, 'hidden');
  await b.close();
  assert.equal(document.body.style.overflow, '');
});

test('close() renvoie toujours une promesse, même sans animation', async () => {
  const loader = new CoffeeLoader(fast).start();
  const p = loader.close();
  assert.ok(p instanceof Promise);
  await p;
  assert.ok(new CoffeeLoader(fast).close() instanceof Promise);
});
