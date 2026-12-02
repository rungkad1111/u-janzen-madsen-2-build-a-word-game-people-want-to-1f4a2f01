// Boot and the one loop: input is read every frame, the game advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there. The
// game moves between four screens: title, play, paused and results.
//
// ?seed=N fixes the anchor picks. ?shot=cover|chain|results|title (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady for a
// screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createGame, EVENT_ACCEPT, EVENT_OVER, EVENT_REJECT, EVENT_RIOT, EVENT_ROUND } from './game.js';
import {
  ACTION_CONFIRM,
  ACTION_HINT,
  ACTION_MUTE,
  ACTION_PAUSE,
  ACTION_RESTART,
  ACTION_SKIP,
  createInput,
} from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_RESULTS, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(game.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  const input = createInput(canvas, {
    isPlaying: () => screen === SCREEN_PLAY,
    submit: () => {
      if (screen !== SCREEN_PLAY) return;
      const events = game.submitWord(game.state.input);
      react(events);
    },
    backspace: () => game.backspace(),
    typeLetter: (letter) => {
      if (screen === SCREEN_PLAY) game.typeLetter(letter);
    },
    toField: (clientX, clientY) => renderer.toField(clientX, clientY),
  });

  // Screen readers (and anyone watching the page's text) hear the screen changes and each guess.
  function announce(message) {
    status.textContent = message;
  }

  function react(events) {
    if (events & EVENT_ACCEPT) audio.accept();
    if (events & EVENT_REJECT) audio.reject();
    if (events & EVENT_RIOT) audio.riot();
    if (events & EVENT_ROUND) {
      audio.round();
      announce(`Round ${game.state.round}. Anchor ${game.state.anchor}.`);
    }
    if (events & EVENT_OVER) {
      screen = SCREEN_RESULTS;
      if (game.state.score > best) {
        best = game.state.score;
        saveBest(best);
      }
      announce(`Round 3 complete. Final score ${game.state.score}. Best chain ${game.state.bestChain}.`);
    }
    if (events & (EVENT_ACCEPT | EVENT_REJECT)) announce(game.state.feedback);
  }

  function startGame() {
    game.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Type a word that rhymes with NIGHT, then press Enter.');
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_RESTART && screen !== SCREEN_TITLE) {
      audio.click();
      startGame();
      return;
    }
    if (actions & ACTION_MUTE) {
      game.state.muted = !game.state.muted;
      audio.setMuted(game.state.muted);
      announce(game.state.muted ? 'Muted.' : 'Sound on.');
      return;
    }
    if (screen === SCREEN_PLAY) {
      if (actions & ACTION_HINT) {
        const events = game.hint();
        if (events) audio.click();
        else audio.reject();
        announce(game.state.feedback);
      } else if (actions & ACTION_SKIP) {
        const events = game.skip();
        if (events) audio.click();
        announce(game.state.feedback);
      } else if (actions & ACTION_PAUSE) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
      }
      return;
    }
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_RESULTS)) {
      audio.click();
      startGame();
    } else if (actions & ACTION_PAUSE && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP) {
        const events = game.tick(STEP);
        react(events);
        accumulator -= STEP;
        if (screen !== SCREEN_PLAY) break;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(game.state, screen, best);
  }

  // Leaving the tab pauses a running game rather than letting the clock run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Rhyme Riot. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
