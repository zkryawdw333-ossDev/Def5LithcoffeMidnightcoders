import { useEffect, useState } from 'react';

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

const POINTS = [
  ['Une vraie fenêtre de dialogue', 'Les lecteurs d’écran annoncent le titre, le message, l’ouverture et le café prêt.'],
  ['Une barre de progression', 'Le verre expose sa valeur en pourcentage ; sans progression connue, il reste en mode indéterminé.'],
  ['Le focus au bon endroit', 'Il entre dans la fenêtre, y reste avec Tab, puis revient sur le bouton qui l’a ouverte.'],
  ['Moins d’animations sur demande', 'Avec la préférence système « réduire les animations », le café ne s’écoule plus et le verre monte par paliers.'],
  ['Du téléphone au grand écran', 'La fenêtre et la machine s’adaptent à la largeur disponible.'],
];

export default function Access() {
  const reduced = useReducedMotion();
  return (
    <section className="section access" id="accessibilite" aria-labelledby="access-title">
      <div className="section-head">
        <h2 id="access-title">Une pause pour tout le monde</h2>
        <p className="motion-state" role="status">
          {reduced
            ? 'Votre appareil demande de réduire les animations : le loader s’affichera sans écoulement animé.'
            : 'Votre appareil n’a pas demandé de réduire les animations : le loader s’affichera avec son écoulement animé.'}
        </p>
      </div>
      <dl className="access-list">
        {POINTS.map(([t, d]) => (
          <div key={t}><dt>{t}</dt><dd>{d}</dd></div>
        ))}
      </dl>
    </section>
  );
}
