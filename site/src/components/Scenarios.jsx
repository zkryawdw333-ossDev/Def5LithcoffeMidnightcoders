import { useRef, useState } from 'react';
import { CoffeeLoader } from 'litha-cafe-loader';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const nextTick = () => new Promise((r) => setTimeout(r, 0));
const fmt = new Intl.NumberFormat('fr-FR');

/** Opération réelle : compte les nombres premiers jusqu'à `limit` (crible segmenté, par tranches). */
async function countPrimes(limit, onProgress) {
  const root = Math.floor(Math.sqrt(limit));
  const small = new Uint8Array(root + 1);
  const base = [];
  for (let i = 2; i <= root; i++) {
    if (small[i]) continue;
    base.push(i);
    for (let j = i * i; j <= root; j += i) small[j] = 1;
  }
  const SEGMENT = 1_000_000;
  const segment = new Uint8Array(SEGMENT);
  let count = 0;
  for (let low = 2; low <= limit; low += SEGMENT) {
    const high = Math.min(low + SEGMENT - 1, limit);
    segment.fill(0);
    for (const p of base) {
      let start = Math.max(p * p, Math.ceil(low / p) * p);
      for (let j = start; j <= high; j += p) segment[j - low] = 1;
    }
    for (let i = 0; i <= high - low; i++) if (!segment[i]) count++;
    onProgress(((high - 1) / (limit - 1)) * 100);
    await nextTick(); // rend la main au navigateur : l'animation reste fluide
  }
  return count;
}

/** Opération réelle : lecture d'un fichier local, puis empreinte SHA-256. */
function readFile(file, onProgress) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onprogress = (e) => { if (e.lengthComputable) onProgress((e.loaded / e.total) * 90); };
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
}

function formatBytes(n) {
  if (n < 1024) return `${n} octets`;
  if (n < 1024 ** 2) return `${(n / 1024).toFixed(1).replace('.', ',')} Ko`;
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(1).replace('.', ',')} Mo`;
  return `${(n / 1024 ** 3).toFixed(2).replace('.', ',')} Go`;
}

function Row({ id, kind, title, children, code, controls, action, result }) {
  return (
    <li className="ticket-row" aria-labelledby={`${id}-title`}>
      <div className="ticket-main">
        <div className="ticket-heading">
          <h3 id={`${id}-title`}>{title}</h3>
          <span className={`kind kind-${kind === 'Réel' ? 'real' : 'sim'}`}>
            {kind === 'Réel' ? 'Opération réelle' : 'Simulation'}
          </span>
        </div>
        <p>{children}</p>
        <p className="ticket-code"><code>{code}</code></p>
      </div>
      <div className="ticket-side">
        {controls}
        {action}
        <p className="ticket-result" role="status">{result}</p>
      </div>
    </li>
  );
}

export default function Scenarios() {
  const [waitSec, setWaitSec] = useState(5);
  const [workload, setWorkload] = useState(200_000_000);
  const [results, setResults] = useState({});
  const fileInput = useRef(null);
  const say = (key, text) => setResults((r) => ({ ...r, [key]: text }));

  async function indeterminate() {
    say('indet', '');
    const loader = new CoffeeLoader().start();
    await sleep(waitSec * 1000);
    await loader.stop();
    say('indet', `Terminé : le loader est resté ouvert ${waitSec} s, sans pourcentage.`);
  }

  async function simulatedProgress() {
    say('sim', '');
    const loader = new CoffeeLoader({ labels: { message: 'Simulation : la progression avance par paliers irréguliers.' } }).start();
    let p = 0;
    while (p < 100) {
      await sleep(120 + Math.random() * 260);
      p = Math.min(100, p + 1 + Math.random() * 7);
      loader.setProgress(p);
    }
    await loader.stop();
    say('sim', 'Terminé : setProgress() a été appelé jusqu’à 100 %.');
  }

  async function realCompute() {
    say('compute', '');
    const loader = new CoffeeLoader({ labels: { message: `Calcul en cours dans votre navigateur : nombres premiers jusqu’à ${fmt.format(workload)}.` } }).start();
    const t0 = performance.now();
    const count = await countPrimes(workload, (p) => loader.setProgress(p));
    const seconds = ((performance.now() - t0) / 1000).toFixed(1).replace('.', ',');
    await loader.stop();
    say('compute', `${fmt.format(count)} nombres premiers trouvés en ${seconds} s.`);
  }

  async function realFile(event) {
    const file = event.target.files && event.target.files[0];
    event.target.value = '';
    if (!file) return;
    say('file', '');
    const loader = new CoffeeLoader({ labels: { message: `Lecture de « ${file.name} » (${formatBytes(file.size)}).` } }).start();
    try {
      const buffer = await readFile(file, (p) => loader.setProgress(p));
      loader.setProgress(95);
      const digest = await crypto.subtle.digest('SHA-256', buffer);
      const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
      await loader.stop();
      say('file', `${file.name}, ${formatBytes(file.size)}. SHA-256 : ${hex.slice(0, 16)}…`);
    } catch (error) {
      await loader.close();
      say('file', `Lecture impossible : ${error && error.message ? error.message : 'erreur inconnue'}.`);
    }
  }

  async function cancel() {
    say('cancel', '');
    const loader = new CoffeeLoader({ labels: { message: 'Simulation : la requête va échouer dans 2 secondes.' } }).start();
    await sleep(2000);
    await loader.close();
    say('cancel', 'La requête a « échoué » : close() a fermé la fenêtre tout de suite, sans servir le café.');
  }

  async function manualClose() {
    say('manual', '');
    const loader = new CoffeeLoader({ autoClose: false }).start();
    await sleep(3000);
    await loader.stop();
    say('manual', 'Fenêtre fermée par le bouton « Fermer ».');
  }

  return (
    <section className="section" id="essayer" aria-labelledby="essayer-title">
      <div className="section-head">
        <h2 id="essayer-title">Le ticket de commande</h2>
        <p>
          Chaque ligne lance le vrai composant du paquet. Les simulations imitent une attente ;
          les opérations réelles font un vrai travail dans votre navigateur, et le verre suit leur avancement.
        </p>
      </div>

      <ol className="ticket">
        <Row
          id="indet"
          kind="Simulation"
          title="Chargement à durée inconnue"
          code="loader.start() … loader.stop()"
          controls={
            <label className="field-inline">
              Attente
              <select value={waitSec} onChange={(e) => setWaitSec(Number(e.target.value))}>
                <option value={3}>3 s</option>
                <option value={5}>5 s</option>
                <option value={10}>10 s</option>
              </select>
            </label>
          }
          action={<button type="button" className="btn btn-small" onClick={indeterminate}>Lancer</button>}
          result={results.indet}
        >
          Pour un appel d’API dont on ignore la durée. Sans pourcentage, le verre se remplit doucement sans jamais être plein, puis <code>stop()</code> sert le café.
        </Row>

        <Row
          id="sim"
          kind="Simulation"
          title="Progression de 0 à 100 %"
          code="loader.setProgress(42)"
          action={<button type="button" className="btn btn-small" onClick={simulatedProgress}>Lancer</button>}
          result={results.sim}
        >
          Une progression inventée pour la démonstration, comme celle d’un téléchargement. Le niveau du café et le pourcentage suivent chaque appel.
        </Row>

        <Row
          id="compute"
          kind="Réel"
          title="Calcul dans le navigateur"
          code="countPrimes(limite, (p) => loader.setProgress(p))"
          controls={
            <label className="field-inline">
              Limite
              <select value={workload} onChange={(e) => setWorkload(Number(e.target.value))}>
                <option value={200_000_000}>200 millions</option>
                <option value={500_000_000}>500 millions</option>
                <option value={1_000_000_000}>1 milliard</option>
              </select>
            </label>
          }
          action={<button type="button" className="btn btn-small" onClick={realCompute}>Lancer</button>}
          result={results.compute}
        >
          Compte vraiment les nombres premiers, tranche par tranche. Le pourcentage correspond au travail effectué ; la durée dépend de votre appareil.
        </Row>

        <Row
          id="file"
          kind="Réel"
          title="Lecture d’un fichier"
          code="reader.onprogress = (e) => loader.setProgress(…)"
          action={
            <>
              <input ref={fileInput} id="file-input" type="file" className="sr-only" tabIndex={-1} aria-label="Fichier à lire" onChange={realFile} />
              <button type="button" className="btn btn-small" onClick={() => fileInput.current.click()}>Choisir un fichier</button>
            </>
          }
          result={results.file}
        >
          Lit un fichier de votre appareil puis calcule son empreinte SHA-256. Rien n’est envoyé : tout reste dans le navigateur. Un gros fichier (vidéo, archive) rend la progression plus visible.
        </Row>

        <Row
          id="cancel"
          kind="Simulation"
          title="Annulation en cas d’erreur"
          code="loader.close()"
          action={<button type="button" className="btn btn-small" onClick={cancel}>Lancer</button>}
          result={results.cancel}
        >
          Une requête qui échoue : <code>close()</code> ferme la fenêtre immédiatement, sans passer par le café prêt.
        </Row>

        <Row
          id="manual"
          kind="Simulation"
          title="Fermeture par l’utilisateur"
          code="new CoffeeLoader({ autoClose: false })"
          action={<button type="button" className="btn btn-small" onClick={manualClose}>Lancer</button>}
          result={results.manual}
        >
          Le café prêt reste affiché jusqu’au clic sur « Fermer ». Le bouton reçoit le focus et s’active aussi avec Entrée.
        </Row>
      </ol>
    </section>
  );
}
