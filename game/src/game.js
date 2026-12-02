// The game's rules and state, with no drawing and no browser in it: the anchor word, the chain
// of rhymes, combo and riot, the round clock, scoring and feedback. submitWord() takes one typed
// word and returns what happened as bit flags, so the caller can react without the game knowing
// about screens or sound. Nothing here reads the clock or Math.random: the seeded random passed
// in drives every anchor, hint and skip pick, so the same seed and the same words give the same
// game, byte for byte.
import {
  FAMILY_BONUS,
  MAX_COMBO,
  MAX_INPUT,
  OPENING_ANCHOR,
  POINTS_PER_LETTER,
  RIOT_FILL,
  RIOT_SECONDS,
  ROUND_SECONDS,
  ROUNDS,
  SKIP_COST_SECONDS,
} from './config.js';
import { familiesForRound, familyOf } from './words.js';
import { rejectReason } from './rhyme.js';

export const EVENT_ACCEPT = 1;
export const EVENT_REJECT = 2;
export const EVENT_RIOT = 4;
export const EVENT_ROUND = 8;
export const EVENT_OVER = 16;
export const EVENT_HINT = 32;
export const EVENT_SKIP = 64;

export function createGame(random) {
  const state = {
    round: 1,
    timer: ROUND_SECONDS,
    score: 0,
    roundScore: 0,
    roundScores: [],
    anchor: OPENING_ANCHOR,
    family: familyOf(OPENING_ANCHOR),
    chain: [OPENING_ANCHOR],
    combo: 1,
    streak: 0,
    riot: 0,
    riotTime: 0,
    input: '',
    feedback: '',
    feedbackKind: 'info',
    hintWord: '',
    popups: [],
    wordsPlayed: 0,
    guesses: 0,
    bestChain: 1,
    bestFamily: null,
    familyChains: {},
    over: false,
    elapsed: 0,
    muted: false,
    familyBonusPending: false,
  };

  function reset() {
    state.round = 1;
    state.timer = ROUND_SECONDS;
    state.score = 0;
    state.roundScore = 0;
    state.roundScores = [];
    state.anchor = OPENING_ANCHOR;
    state.family = familyOf(OPENING_ANCHOR);
    state.chain = [OPENING_ANCHOR];
    state.combo = 1;
    state.streak = 0;
    state.riot = 0;
    state.riotTime = 0;
    state.input = '';
    state.feedback = 'Type a word that rhymes with NIGHT, then press ENTER.';
    state.feedbackKind = 'info';
    state.hintWord = '';
    state.popups = [];
    state.wordsPlayed = 0;
    state.guesses = 0;
    state.bestChain = 1;
    state.bestFamily = null;
    state.familyChains = {};
    state.over = false;
    state.elapsed = 0;
    state.familyBonusPending = false;
  }

  /** How many rhymes of the anchor's family are still unplayed. */
  function wordsLeftInFamily() {
    return state.family.words.filter((word) => !state.chain.includes(word)).length;
  }

  /** Pick a fresh anchor for this round from a family other than `avoidTail` (or any family). */
  function pickAnchor(avoidTail) {
    const pool = familiesForRound(state.round).filter((family) => family.tail !== avoidTail);
    const family = pool[Math.floor(random() * pool.length)] ?? familiesForRound(state.round)[0];
    const word = family.words[Math.floor(random() * family.words.length)];
    return { family, word };
  }

  /** Start a fresh chain on a new anchor (skip, or a new round). */
  function newAnchor(family, word) {
    if (state.chain.length > state.bestChain) state.bestChain = state.chain.length;
    state.anchor = word;
    state.family = family;
    state.chain = [word];
    state.streak = 0;
    state.combo = 1;
    state.hintWord = '';
    state.familyBonusPending = true;
  }

  function addPopup(text) {
    state.popups.push({ text, life: 1 });
    if (state.popups.length > 5) state.popups.shift();
  }

  function award(points) {
    state.score += points;
    state.roundScore += points;
  }

  /**
   * Play one typed word. Accepts only a word from the book that rhymes with the anchor and
   * is not already in the chain; every other guess is rejected with a reason the player can
   * act on. Returns EVENT_* flags.
   */
  function submitWord(raw) {
    const word = String(raw ?? '').trim().toUpperCase();
    if (word === '' || state.over) return 0;
    state.guesses += 1;
    state.input = '';
    state.hintWord = '';
    const reason = rejectReason(word, state.anchor, state.chain);
    if (reason === 'unknown') {
      state.feedback = `${word} is not in the rhyme book — try a word from the book.`;
      state.feedbackKind = 'bad';
      return EVENT_REJECT;
    }
    if (reason === 'duplicate') {
      state.feedback = `${word} is already in your chain — find a fresh rhyme.`;
      state.feedbackKind = 'bad';
      return EVENT_REJECT;
    }
    if (reason === 'no-rhyme') {
      state.feedback = `${word} does not rhyme with ${state.anchor} — try ${state.family.tail} words.`;
      state.feedbackKind = 'bad';
      return EVENT_REJECT;
    }

    // Accepted: the word rhymes, joins the chain and becomes the new anchor.
    const previousAnchor = state.anchor;
    state.streak += 1;
    state.combo = Math.min(MAX_COMBO, state.streak);
    let points = word.length * POINTS_PER_LETTER * state.combo;
    if (state.riotTime > 0) points *= 2;
    let bonus = 0;
    if (state.familyBonusPending) {
      bonus = FAMILY_BONUS;
      state.familyBonusPending = false;
    }
    award(points + bonus);
    state.chain.push(word);
    state.anchor = word;
    if (state.chain.length > state.bestChain) state.bestChain = state.chain.length;
    state.familyChains[state.family.tail] = (state.familyChains[state.family.tail] ?? 0) + 1;
    state.wordsPlayed += 1;
    addPopup(`+${points + bonus}`);
    state.feedback = bonus > 0
      ? `${word} rhymes with ${previousAnchor}! +${points} · FAMILY BONUS +${bonus}`
      : `${word} rhymes with ${previousAnchor}! +${points}`;
    state.feedbackKind = 'good';

    let events = EVENT_ACCEPT;
    if (state.riotTime <= 0) {
      state.riot += RIOT_FILL;
      if (state.riot >= 100) {
        state.riot = 0;
        state.riotTime = RIOT_SECONDS;
        state.feedback += ' · RIOT MODE — double points for 10 seconds!';
        events |= EVENT_RIOT;
      }
    }
    return events;
  }

  /**
   * Reveal one unused rhyme of the anchor's family. Costs the combo: the streak resets to
   * ×1. Returns EVENT_HINT, or EVENT_REJECT when the family has run dry.
   */
  function hint() {
    if (state.over) return 0;
    const unused = state.family.words.filter((word) => !state.chain.includes(word));
    if (unused.length === 0) {
      state.feedback = `No rhymes left in ${state.family.tail} — press S to skip to a fresh anchor.`;
      state.feedbackKind = 'bad';
      return EVENT_REJECT;
    }
    const word = unused[Math.floor(random() * unused.length)];
    state.hintWord = word;
    state.streak = 0;
    state.combo = 1;
    state.feedback = `Hint: ${word} rhymes with ${state.anchor} — type it in! (combo reset)`;
    state.feedbackKind = 'info';
    return EVENT_HINT;
  }

  /**
   * Swap the anchor for a fresh one from another family of this round. Costs 5 seconds off
   * the round clock and resets the chain and the combo.
   */
  function skip() {
    if (state.over) return 0;
    const picked = pickAnchor(state.family.tail);
    newAnchor(picked.family, picked.word);
    state.timer = Math.max(0, state.timer - SKIP_COST_SECONDS);
    state.feedback = `New anchor: ${picked.word} — rhyme with it! (−${SKIP_COST_SECONDS}s)`;
    state.feedbackKind = 'info';
    return EVENT_SKIP;
  }

  /** Type one letter into the input box (letters only, capped at MAX_INPUT). */
  function typeLetter(letter) {
    if (state.over) return;
    const clean = String(letter).toUpperCase().replace(/[^A-Z]/g, '');
    if (clean === '' || state.input.length >= MAX_INPUT) return;
    state.input += clean;
  }

  function backspace() {
    state.input = state.input.slice(0, -1);
  }

  /** Accuracy over the whole game: accepted words over guesses, as a whole percent. */
  function accuracy() {
    if (state.guesses === 0) return 100;
    return Math.round((state.wordsPlayed / state.guesses) * 100);
  }

  /** The family the player chained longest in, or null when no word was played yet. */
  function bestFamily() {
    let best = null;
    let bestCount = 0;
    for (const [tail, count] of Object.entries(state.familyChains)) {
      if (count > bestCount) {
        bestCount = count;
        best = tail;
      }
    }
    return best;
  }

  function endRound() {
    state.roundScores.push(state.roundScore);
    state.roundScore = 0;
    if (state.round >= ROUNDS) {
      state.over = true;
      state.timer = 0;
      state.bestFamily = bestFamily();
      return EVENT_OVER;
    }
    state.round += 1;
    state.timer = ROUND_SECONDS;
    const picked = pickAnchor(null);
    newAnchor(picked.family, picked.word);
    state.feedback = `Round ${state.round} — fresh anchor ${picked.word}. Rarer families now!`;
    state.feedbackKind = 'info';
    return EVENT_ROUND;
  }

  /** One fixed step of the round clock, the riot clock and the popups. */
  function tick(dt) {
    state.elapsed += dt;
    for (const popup of state.popups) popup.life -= dt / 1.2;
    state.popups = state.popups.filter((popup) => popup.life > 0);
    if (state.over) return 0;
    if (state.riotTime > 0) {
      state.riotTime = Math.max(0, state.riotTime - dt);
      if (state.riotTime < 1e-9) state.riotTime = 0;
    }
    // Snap the clock to zero rather than letting 1/60 s steps leave it a hair above it:
    // one step is ~0.0167 s, so anything under a nanosecond is the end of the round.
    state.timer -= dt;
    if (state.timer < 1e-9) state.timer = 0;
    if (state.timer === 0) return endRound();
    return 0;
  }

  reset();
  return {
    state,
    reset,
    submitWord,
    hint,
    skip,
    typeLetter,
    backspace,
    tick,
    wordsLeftInFamily,
    accuracy,
    bestFamily,
  };
}
