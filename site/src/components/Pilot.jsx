import { useRef, useState } from 'react';
import { CoffeeLoader } from 'litha-cafe-loader';
import CodeBlock from './CodeBlock.jsx';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const SCRIPT = `import { CoffeeLoader } from 'litha-cafe-loader';

const loader = new CoffeeLoader();
loader.start();

loader.setProgress(25);
loader.setProgress(60);
loader.setProgress(100);

await loader.stop();`;

// Chaque étape correspond à une ligne du script ci-dessus (index de ligne, action, pause après).
const STEPS = [
  { line: 2, ms: 700 },
  { line: 3, ms: 1100, run: (ctx) => { ctx.loader.start(); } },
  { line: 5, ms: 1100, run: (ctx) => ctx.loader.setProgress(25) },
  { line: 6, ms: 1100, run: (ctx) => ctx.loader.setProgress(60) },
  { line: 7, ms: 1000, run: (ctx) => ctx.loader.setProgress(100) },
  { line: 9, ms: 0, run: (ctx) => ctx.loader.stop() },
];

export default function Pilot() {
  const [active, setActive] = useState(-1);
  const [running, setRunning] = useState(false);
  const codeRef = useRef(null);

  async function run() {
    setRunning(true);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    codeRef.current.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    await sleep(reduce ? 0 : 450);
    // Voile plus léger que celui par défaut, pour suivre le script derrière la fenêtre.
    const ctx = { loader: new CoffeeLoader({ colors: { overlay: 'rgba(42, 26, 16, 0.3)' } }) };
    for (const step of STEPS) {
      setActive(step.line);
      if (step.run) await step.run(ctx);
      await sleep(step.ms);
    }
    setActive(-1);
    setRunning(false);
  }

  return (
    <section className="section pilot" id="piloter" aria-labelledby="piloter-title">
      <div className="section-head">
        <h2 id="piloter-title">Piloté depuis JavaScript</h2>
        <p>
          Quatre méthodes suffisent. Lancez le script : la ligne en cours s’allume pendant que le composant réagit.
        </p>
        <button type="button" className="btn btn-primary" onClick={run} disabled={running}>
          {running ? 'Script en cours…' : 'Exécuter le script'}
        </button>
      </div>
      <div ref={codeRef} className="pilot-code">
        <CodeBlock code={SCRIPT} title="pilotage.js" activeLine={active} />
      </div>
    </section>
  );
}
