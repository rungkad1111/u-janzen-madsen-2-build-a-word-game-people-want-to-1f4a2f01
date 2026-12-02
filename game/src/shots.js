// The screenshot scenes behind ?shot=cover|chain|results|title. Each one plays the real rules
// forward from a fresh game — the cover and chain scenes type real rhymes through submitWord,
// so the chain, the anchor, the family and the feedback are what a short game really looks
// like — and the same seed always gives the same frame. The cover's clock, score, combo and
// riot meter are then set to the staged display values (round 2, 0:34 left, 1,240 points,
// combo ×4, riot 70%): a screenshot is a staged scene, and those numbers are the scene's
// caption, not a claim about one live run.
import { EVENT_ACCEPT } from './game.js';
import { SCREEN_PLAY, SCREEN_RESULTS, SCREEN_TITLE } from './render.js';

/** The real words of the cover chain: NIGHT → LIGHT → BRIGHT → FLIGHT → RIGHT → KITE. */
const COVER_WORDS = ['LIGHT', 'BRIGHT', 'FLIGHT', 'RIGHT', 'KITE'];
/** The chain scene extends the cover chain to nine links. */
const CHAIN_WORDS = [...COVER_WORDS, 'BITE', 'WHITE', 'WRITE'];

/** Play words through the real rules; every one must be accepted. */
function playWords(game, words) {
  for (const word of words) {
    const events = game.submitWord(word);
    if (!(events & EVENT_ACCEPT)) throw new Error(`shot word rejected: ${word}`);
  }
}

/**
 * Set `game` to the named scene (cover, chain, results or title) and return the screen to
 * draw over it and the best score to show.
 */
export function stageShot(name, game) {
  const state = game.state;
  game.reset();
  if (name === 'chain') {
    playWords(game, CHAIN_WORDS);
    state.round = 2;
    state.timer = 22;
    state.feedback = 'WRITE rhymes with WHITE! +250';
    state.feedbackKind = 'good';
    return { screen: SCREEN_PLAY, best: 2860 };
  }
  if (name === 'results') {
    // A finished game: three rounds done, the results panel's numbers staged.
    state.round = 3;
    state.timer = 0;
    state.score = 2860;
    state.roundScores = [820, 940, 1100];
    state.bestChain = 11;
    state.wordsPlayed = 27;
    state.guesses = 33;
    state.bestFamily = '-IGHT';
    state.chain = ['NIGHT', 'LIGHT', 'BRIGHT', 'FLIGHT', 'RIGHT', 'KITE', 'BITE', 'WHITE', 'WRITE', 'QUITE', 'SITE'];
    state.anchor = 'SITE';
    state.over = true;
    state.feedback = '';
    return { screen: SCREEN_RESULTS, best: 2860 };
  }
  if (name === 'title') {
    return { screen: SCREEN_TITLE, best: 2860 };
  }
  // cover
  playWords(game, COVER_WORDS);
  state.round = 2;
  state.timer = 34;
  state.score = 1240;
  state.combo = 4;
  state.riot = 70;
  state.feedback = 'KITE rhymes with RIGHT! +200';
  state.feedbackKind = 'good';
  return { screen: SCREEN_PLAY, best: 2860 };
}
