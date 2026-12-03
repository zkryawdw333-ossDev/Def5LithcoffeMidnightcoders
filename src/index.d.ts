export interface CoffeeLoaderColors {
  /** Couleur de la machine. */
  primary?: string;
  /** Couleur d'accent : bouton, pourcentage, mention « ESPRESSO ». */
  accent?: string;
  /** Fond de la fenêtre modale. */
  background?: string;
  /** Couleur du texte. */
  text?: string;
  /** Voile derrière la fenêtre modale. */
  overlay?: string;
}

export interface CoffeeLoaderLabels {
  /** Titre pendant le chargement. */
  title?: string;
  /** Texte sous le titre pendant le chargement. */
  message?: string;
  /** Titre quand le café est prêt. */
  ready?: string;
  /** Texte du bouton de fermeture (affiché si `autoClose: false`). */
  close?: string;
  /** Nom accessible de la barre de progression. */
  progress?: string;
}

export interface CoffeeLoaderOptions {
  /** Textes affichés. */
  labels?: CoffeeLoaderLabels;
  /** Couleurs. */
  colors?: CoffeeLoaderColors;
  /** Ferme la modale automatiquement quand le café est prêt. Défaut : `true`. */
  autoClose?: boolean;
  /** Temps d'affichage du café prêt avant la fermeture automatique, en ms. Défaut : 1400. */
  readyDelay?: number;
}

export declare class CoffeeLoader {
  constructor(options?: CoffeeLoaderOptions);
  readonly options: CoffeeLoaderOptions;
  /** `true` tant que la modale est affichée. */
  readonly isOpen: boolean;
  /** Progression réelle (0–100), ou `null` en mode indéterminé. */
  readonly progress: number | null;
  /** Ouvre la modale et lance l'écoulement du café. */
  start(): this;
  /** Progression réelle de 0 à 100. */
  setProgress(value: number): this;
  /** Termine le chargement : café prêt, puis fermeture. */
  stop(): Promise<void>;
  /** Ferme immédiatement la modale. */
  close(): Promise<void>;
}

export default CoffeeLoader;
