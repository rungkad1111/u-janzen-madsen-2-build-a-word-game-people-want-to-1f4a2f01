// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Seconds of play per round, and how many rounds a game runs. */
export const ROUND_SECONDS = 60;
export const ROUNDS = 3;

/** Accepted words fill the RIOT meter by this much; at 100 the riot fires. */
export const RIOT_FILL = 10;
/** Seconds of double points once the riot fires. */
export const RIOT_SECONDS = 10;
/** Seconds a skip costs off the round clock. */
export const SKIP_COST_SECONDS = 5;
/** Points banked when the first word of a new rhyme family lands. */
export const FAMILY_BONUS = 50;
/** The highest combo multiplier a chain can reach. */
export const MAX_COMBO = 5;
/** Points per letter of an accepted word, before the combo multiplier. */
export const POINTS_PER_LETTER = 10;
/** Longest word the input box takes. */
export const MAX_INPUT = 12;

export const PALETTE = {
  // Ink-paper with a rhyme-ember accent: the rhyming tail of every word burns ember.
  backdrop: '#141a26',
  paper: '#f7f1e3',
  paperDim: '#efe6cf',
  ink: '#1d2433',
  inkSoft: '#3a4356',
  ember: '#ff6b2c',
  emberDeep: '#d94e12',
  gold: '#e8a100',
  leaf: '#2e7d4f',
  brick: '#b3372e',
  muted: '#6d6a5e',
  panel: '#fffaf0',
  panelEdge: '#d8cdb2',
  hint: '#7a6a3f',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'rhyme-riot.best';

/** The opening anchor word: the title screen and every fresh game start here. */
export const OPENING_ANCHOR = 'NIGHT';

/**
 * Clickable buttons on the play screen, in field coordinates, shared by the
 * renderer (which draws them) and the input layer (which hit-tests them).
 */
export const BUTTONS = {
  hint: { x: 872, y: 516, width: 150, height: 52, label: 'HINT  (H)' },
  skip: { x: 1038, y: 516, width: 150, height: 52, label: 'SKIP  (S)' },
};
