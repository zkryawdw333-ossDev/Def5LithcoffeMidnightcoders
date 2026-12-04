export type DrinkType = 'espresso' | 'lungo' | 'cappuccino';

export interface CoffeeLoaderColors {
  /** Couleur de la machine et des titres. */
  primary?: string;
  /** Couleur d'accent : bouton, pourcentage, logo « ESPRESSO ». */
  accent?: string;
  /** Fond de la fenêtre modale. */
  background?: string;
  /** Couleur du texte. */
  text?: string;
  /** Voile derrière la modale. */
  overlay?: string;
}

export interface CoffeeLoaderLabels {
  /** Titre pendant le chargement. */
  title?: string;
  /** Titre quand le café est prêt. `{drink}` est remplacé par le nom de la boisson. */
  ready?: string;
  /** Texte du bouton de fermeture (si `autoClose: false`). */
  button?: string;
  /** Alias de compatibilité pour le texte du bouton. */
  close?: string;
  /** Message fixe si aucune liste `messages` n'est fournie. */
  message?: string;
  /** Nom accessible de la barre de progression. */
  progress?: string;
  /** Annonce vocale à l'ouverture (lecteurs d'écran). */
  loadingAnnouncement?: string;
}

export interface CoffeeLoaderOptions {
  /** Boisson préparée. Défaut : `'espresso'`. */
  drink?: DrinkType;
  /** Messages qui défilent pendant le chargement. */
  messages?: string[];
  /** Intervalle entre deux messages, en ms (0 = pas de défilement). Défaut : 2600. */
  messageInterval?: number;
  labels?: CoffeeLoaderLabels;
  colors?: CoffeeLoaderColors;
  /** Ferme la modale automatiquement quand le café est prêt. Défaut : `true`. */
  autoClose?: boolean;
  /** Temps d'affichage du café prêt avant fermeture, en ms. Défaut : 1400. */
  readyDelay?: number;
  /** Autorise la fermeture avec Échap. Défaut : `true`. */
  dismissible?: boolean;
  /** Son de percolation (Web Audio). Défaut : `false`. */
  sound?: boolean;
  /** `'auto'` suit `prefers-reduced-motion`. Défaut : `'auto'`. */
  reducedMotion?: 'auto' | boolean;
  /** Élément parent de la modale. Défaut : `document.body`. */
  container?: HTMLElement | null;
  /** z-index de la modale. */
  zIndex?: number;
  /** Appelé quand le café est prêt. */
  onReady?: (() => void) | null;
  /** Appelé quand la modale est fermée. */
  onClose?: (() => void) | null;
}

export interface DrinkDefinition {
  name: string;
  /** Proportion historique de service. Le verre du loader représente désormais 0 à 100 %. */
  fill: number;
  layers: Array<[string, number]>;
}

export declare const DRINKS: Record<DrinkType, DrinkDefinition>;
export declare const DEFAULT_MESSAGES: string[];

export declare class CoffeeLoader {
  constructor(options?: CoffeeLoaderOptions);
  readonly options: Required<CoffeeLoaderOptions>;
  readonly isOpen: boolean;
  /** Progression réelle (0–100), ou `null` en mode indéterminé. */
  readonly progress: number | null;
  start(): this;
  setProgress(value: number): this;
  setMessage(text: string | null): this;
  stop(): Promise<void>;
  close(): Promise<void>;
  destroy(): Promise<void>;
  static wrap<T>(
    task: Promise<T> | ((loader: CoffeeLoader) => Promise<T>),
    options?: CoffeeLoaderOptions
  ): Promise<T>;
}

export declare function createCoffeeLoader(options?: CoffeeLoaderOptions): CoffeeLoader;
export default CoffeeLoader;
