import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><head></head><body><button id="trigger">Go</button></body></html>');
globalThis.window = dom.window;
globalThis.document = dom.window.document;

// Préférence « réduire les animations » simulée (activée par défaut : tests rapides).
let reduceMotion = true;
window.matchMedia = (query) => ({ matches: query.includes('reduce') && reduceMotion, media: query });

const { CoffeeLoader: Base, DEFAULT_MESSAGES } = await import('../dist/index.js');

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
  const dialog = $('.lcl[role="dialog"]');
  assert.ok(dialog);
  assert.equal(dialog.getAttribute('aria-modal'), 'true');
  assert.equal(document.getElementById(dialog.getAttribute('aria-labelledby')).textContent, 'Préparation de votre café');
  assert.equal(document.activeElement, $('.lcl-card'));
  assert.equal(document.body.style.overflow, 'hidden');
  assert.ok(loader.isOpen);
  loader.close();
});

test('la machine affiche la marque Litha Espresso', () => {
  const loader = new CoffeeLoader(fast).start();
  const text = [...document.querySelectorAll('.lcl svg text:not(.lcl-percent)')].map((t) => t.textContent).join(' ');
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
  await wait(1100);
  const level = parseFloat($('.lcl-liquid').style.transform.match(/-?[\d.]+/)[0]);
  assert.ok(level < 0, 'le café monte dans le verre');
  await loader.close();
});

test('progression réelle : le niveau, le pourcentage et l’ARIA suivent la valeur', () => {
  const loader = new CoffeeLoader(fast).start();
  const bar = $('.lcl [role="progressbar"]');
  assert.ok(bar.querySelector('svg text.lcl-percent'));
  assert.ok($('.lcl-title').classList.contains('lcl-sr'));
  assert.ok($('.lcl-message').classList.contains('lcl-sr'));
  for (const [progress, level] of [[0, 0], [25, -28.5], [50, -57], [75, -85.5], [100, -114]]) {
    loader.setProgress(progress);
    assert.equal(bar.getAttribute('aria-valuenow'), String(progress));
    assert.equal(bar.getAttribute('aria-valuetext'), `${progress} %`);
    assert.equal($('.lcl-percent').textContent, `${progress} %`);
    assert.equal($('.lcl-liquid').style.transform, `translateY(${level}px)`);
  }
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
  const loader = new CoffeeLoader({ readyDelay: 30, labels: { ready: 'Votre café est prêt !' } }).start();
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
  assert.ok($('.lcl').classList.contains('lcl--reduced'));
  assert.match(css, /\.lcl--reduced \.lcl-stream\{animation:none/);
  assert.match(css, /\.lcl--reduced \.lcl-liquid,\.lcl--reduced \.lcl-stream\{transition:none\}/);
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

function key(name, shiftKey = false) {
  const event = new window.KeyboardEvent('keydown', {
    key: name, shiftKey, bubbles: true, cancelable: true,
  });
  document.activeElement.dispatchEvent(event);
  return event.defaultPrevented;
}

test('isole le fond et restaure les attributs inert préexistants', async () => {
  const trigger = $('#trigger');
  const host = document.createElement('section');
  const inert = document.createElement('section');
  inert.setAttribute('inert', '');
  document.body.append(host, inert);
  trigger.focus();
  const loader = new CoffeeLoader({ container: host }).start();
  try {
    assert.ok(host.querySelector('dialog[open]'));
    assert.equal(host.hasAttribute('inert'), false);
    assert.ok(trigger.hasAttribute('inert'));
    trigger.focus();
    assert.equal(document.activeElement, $('.lcl-card'));
    assert.equal(key('Tab'), true);
    assert.equal(key('Tab', true), true);
    assert.equal(key('Escape'), true);
    await loader.close();
    assert.equal(document.activeElement, trigger);
    assert.equal(trigger.hasAttribute('inert'), false);
    assert.equal(inert.hasAttribute('inert'), true);
  } finally {
    await loader.close();
    host.remove();
    inert.remove();
  }
});

test('Échap ferme uniquement le dialogue supérieur et restaure le focus inférieur', async () => {
  const trigger = $('#trigger');
  trigger.focus();
  const lower = new CoffeeLoader({ autoClose: false }).start();
  const ready = lower.stop();
  await wait(10);
  const button = $('.lcl-button');
  const upper = new CoffeeLoader(fast).start();
  assert.ok($('.lcl').hasAttribute('inert'));
  assert.equal(key('Escape'), true);
  await upper.close();
  assert.equal(lower.isOpen, true);
  assert.equal(document.activeElement, button);
  assert.equal(key('Tab', true), true);
  assert.equal(document.activeElement, button);
  button.click();
  await ready;
  assert.equal(document.activeElement, trigger);
});

test('fermer le dialogue inférieur laisse le supérieur actif et restaure le déclencheur à la fin', async () => {
  const trigger = $('#trigger');
  trigger.focus();
  const lower = new CoffeeLoader(fast).start();
  const upper = new CoffeeLoader({ dismissible: false }).start();
  const card = document.activeElement;
  await lower.close();
  assert.equal(document.activeElement, card);
  assert.equal(key('Escape'), true);
  assert.equal(upper.isOpen, true);
  await upper.close();
  assert.equal(document.activeElement, trigger);
});

test('le verre utilise toute son échelle et conserve les couches des trois boissons', async () => {
  for (const [drink, layers] of [
    ['espresso', 2], ['lungo', 2], ['cappuccino', 3],
  ]) {
    const loader = new CoffeeLoader({ drink, autoClose: false }).start().setProgress(100);
    assert.equal($('.lcl-liquid').style.transform, 'translateY(-114px)');
    assert.equal($('.lcl-liquid').children.length, layers);
    assert.ok($('.lcl-stream'));
    assert.ok($('.lcl-steam'));
    const done = loader.stop();
    await wait(10);
    assert.ok($('.lcl--ready'));
    await loader.close();
    await done;
  }
});

test('arrête le flux à 100 % et attend la fin réelle de la tâche avant de fermer', async () => {
  const loader = new CoffeeLoader({ readyDelay: 30 }).start().setProgress(99.9);
  assert.equal($('.lcl-percent').textContent, '99 %');
  assert.ok($('.lcl').classList.contains('lcl--pouring'));
  loader.setProgress(100);
  assert.equal($('.lcl-percent').textContent, '100 %');
  assert.equal($('.lcl').classList.contains('lcl--pouring'), false);
  await wait(40);
  assert.ok(loader.isOpen);
  const done = loader.stop();
  await wait(10);
  assert.equal($('.lcl-percent').textContent, '100 %');
  assert.ok($('.lcl-button').hidden);
  await done;
  assert.equal(loader.isOpen, false);
});

test('fait défiler les messages et rétablit la liste après un message personnalisé', async () => {
  assert.ok(DEFAULT_MESSAGES.some((message) => message.includes('Négociation')));
  const loader = new CoffeeLoader({ messages: ['Premier', 'Second'], messageInterval: 10 }).start();
  assert.equal($('.lcl-message').textContent, 'Premier');
  const rotated = new Promise((resolve) => {
    const observer = new window.MutationObserver(() => {
      observer.disconnect();
      resolve($('.lcl-message').textContent);
    });
    observer.observe($('.lcl-message'), { childList: true });
  });
  assert.equal(await rotated, 'Second');
  loader.setMessage('Personnalisé');
  await wait(25);
  assert.equal($('.lcl-message').textContent, 'Personnalisé');
  loader.setMessage(null);
  assert.equal($('.lcl-message').textContent, 'Second');
});

test('crée une sortie Web Audio uniquement sur demande et la ferme à l’annulation', async () => {
  const calls = [];
  window.AudioContext = class {
    sampleRate = 4;
    destination = {};
    createBuffer() { return { getChannelData: () => new Float32Array(8) }; }
    createBufferSource() {
      return {
        connect: (node) => node,
        start: () => calls.push('start'),
        stop: () => calls.push('stop'),
      };
    }
    createBiquadFilter() { return { frequency: {}, connect: (node) => node }; }
    createGain() { return { gain: {}, connect: (node) => node }; }
    async close() { calls.push('close'); }
  };
  try {
    await new CoffeeLoader().start().close();
    assert.deepEqual(calls, []);
    await new CoffeeLoader({ sound: true }).start().close();
    assert.deepEqual(calls, ['start', 'stop', 'close']);
  } finally {
    delete window.AudioContext;
  }
});
