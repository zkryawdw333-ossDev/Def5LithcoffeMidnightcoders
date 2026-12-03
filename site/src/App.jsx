import { useEffect, useRef, useState } from 'react';
import { CoffeeLoader } from 'litha-cafe-loader';

const drinks = [
  { id: 'espresso', name: 'Espresso', volume: '30 ml', note: 'Court, intense et velouté.', color: '#d88c53' },
  { id: 'lungo', name: 'Café long', volume: '90 ml', note: 'Plus léger, tout en rondeur.', color: '#e6b778' },
  { id: 'cappuccino', name: 'Cappuccino', volume: '150 ml', note: 'Un espresso sous une mousse de lait.', color: '#efe0b9' },
];

const stages = [
  { progress: 20, message: 'Mouture des grains…' },
  { progress: 38, message: 'Tassage du café…' },
  { progress: 86, message: 'Extraction en cours…' },
  { progress: 100, message: 'Dernières finitions…' },
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function App() {
  const [drink, setDrink] = useState(drinks[0]);
  const [preparing, setPreparing] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState(false);
  const activeLoader = useRef(null);
  const selectedOption = useRef(null);
  const receiptHeading = useRef(null);

  useEffect(() => () => {
    const loader = activeLoader.current;
    activeLoader.current = null;
    void loader?.destroy();
  }, []);

  useEffect(() => {
    if (receipt) receiptHeading.current?.focus();
  }, [receipt]);

  async function prepare(event) {
    event.preventDefault();
    if (activeLoader.current) return;

    let served = false;
    const loader = new CoffeeLoader({
      drink: drink.id,
      messages: [stages[0].message],
      messageInterval: 0,
      labels: {
        title: 'Le barista prépare votre café',
        ready: 'Votre café est prêt !',
        progress: 'Préparation de votre café',
      },
      colors: {
        primary: '#20252d',
        accent: '#8d4a25',
        background: '#fff2da',
        text: '#29221e',
        overlay: 'rgba(9, 12, 16, .82)',
      },
      readyDelay: 800,
      onReady() { served = true; },
      onClose() {
        if (!served && activeLoader.current === loader) {
          activeLoader.current = null;
          setPreparing(false);
          requestAnimationFrame(() => selectedOption.current?.focus());
        }
      },
    });
    activeLoader.current = loader;
    setError(false);
    setPreparing(true);

    try {
      loader.start().setProgress(0);
      let progress = 0;
      for (const stage of stages) {
        loader.setMessage(stage.message);
        while (progress < stage.progress) {
          await wait(140);
          if (activeLoader.current !== loader || !loader.isOpen) return;
          progress = Math.min(progress + 4, stage.progress);
          loader.setProgress(progress);
        }
      }
      await loader.stop();
      if (served && activeLoader.current === loader) setReceipt(drink);
    } catch {
      const failed = activeLoader.current === loader;
      await loader.destroy();
      if (failed) setError(true);
    } finally {
      if (activeLoader.current === loader) {
        activeLoader.current = null;
        setPreparing(false);
      }
    }
  }

  function orderAgain() {
    setReceipt(null);
    requestAnimationFrame(() => selectedOption.current?.focus());
  }

  function selectDrink(item) {
    if (activeLoader.current) return;
    setDrink(item);
    setReceipt(null);
    setError(false);
  }

  return (
    <div className="shell">
      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-mark" aria-hidden="true">L</span>
          <span>LITHA <span className="brand-secondary">ESPRESSO</span></span>
        </a>
      </header>

      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">Le comptoir de dégustation</p>
            <h1 id="hero-title">Votre café,<br /><em>minute.</em></h1>
            <p>Choisissez votre tasse et suivez sa préparation, de la mouture à la dernière goutte.</p>
            <a className="hero-link" href="#carte">Découvrir la carte</a>
          </div>
          <figure className="hero-visual">
            <img src={import.meta.env.BASE_URL + 'comptoir.jpg'} alt="" fetchPriority="high" width="1280" height="853" />
            <figcaption>Espresso · 30 ml</figcaption>
          </figure>
        </section>

        <section className="menu" id="carte" aria-labelledby="menu-title">
          <div className="menu-heading">
            <h2 id="menu-title">À la carte</h2>
            <p>Choisissez votre café</p>
          </div>
          <form className="order" onSubmit={prepare}>
            <fieldset className="choices" disabled={preparing}>
              <legend className="sr-only">Votre boisson</legend>
              {drinks.map((item) => (
                <label className="choice" key={item.id}>
                  <input ref={drink.id === item.id ? selectedOption : undefined} type="radio" name="drink"
                    value={item.id} checked={drink.id === item.id} onChange={() => selectDrink(item)} />
                  <span className="choice-card">
                    <span className="choice-top">
                      <span className="swatch" style={{ '--swatch': item.color }} aria-hidden="true" />
                      <span className="radio-mark" aria-hidden="true" />
                    </span>
                    <strong>{item.name}</strong>
                    <span className="volume">{item.volume}</span>
                    <span className="note">{item.note}</span>
                  </span>
                </label>
              ))}
            </fieldset>

            <div className="ticket">
              {receipt ? (
                <>
                  <p className="eyebrow">Préparation terminée</p>
                  <h3 ref={receiptHeading} tabIndex={-1}>Votre café est prêt.</h3>
                  <p>{receipt.name} · {receipt.volume}</p>
                  <button className="action" type="button" onClick={orderAgain}>Préparer un autre café</button>
                </>
              ) : (
                <>
                  <p className="eyebrow">Votre sélection</p>
                  <h3>{drink.name}</h3>
                  <p>{drink.volume} · Préparé à la demande</p>
                  <button className="action" type="submit" disabled={preparing}>
                    {preparing ? 'Préparation en cours…' : 'Préparer mon café'}
                  </button>
                  {error && <p role="alert">La préparation a échoué. Vous pouvez réessayer.</p>}
                </>
              )}
            </div>
          </form>
        </section>
      </main>

      <footer className="footer">
        <span>Litha Espresso</span>
        <span>Dégustation virtuelle</span>
      </footer>
    </div>
  );
}
