// Keyboard and pointer input. Letters type into the game's input box, Enter plays the word,
// H/S/M/P/R are one-shot actions queued as bit flags and taken once by the loop, so a press
// between two frames is never lost and never counted twice. Clicking the on-screen HINT and
// SKIP buttons queues the same actions; clicking anywhere else confirms (start / restart).
import { BUTTONS } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_HINT = 2;
export const ACTION_SKIP = 4;
export const ACTION_MUTE = 8;
export const ACTION_PAUSE = 16;
export const ACTION_RESTART = 32;

const CONFIRM = new Set(['Space', 'Enter']);
const HINT = new Set(['KeyH']);
const SKIP = new Set(['KeyS']);
const MUTE = new Set(['KeyM']);
const PAUSE = new Set(['KeyP', 'Escape']);
const RESTART = new Set(['KeyR']);
const BACKSPACE = new Set(['Backspace']);

/**
 * `typeLetter`, `submit` and `toField` come from the game and the renderer: the input layer
 * owns keys and clicks, the game owns the typed word, the renderer owns the pixel mapping.
 */
export function createInput(target, hooks) {
  let actions = 0;

  function queue(flag) {
    actions |= flag;
  }

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Enter') {
      // Enter plays the typed word while playing; on the title and results screens it starts.
      if (hooks.isPlaying()) {
        if (!event.repeat) hooks.submit();
      } else if (!event.repeat) queue(ACTION_CONFIRM);
      event.preventDefault();
      return;
    }
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) queue(ACTION_CONFIRM);
    } else if (HINT.has(event.code)) {
      if (!event.repeat) queue(ACTION_HINT);
    } else if (SKIP.has(event.code)) {
      if (!event.repeat) queue(ACTION_SKIP);
    } else if (MUTE.has(event.code)) {
      if (!event.repeat) queue(ACTION_MUTE);
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) queue(ACTION_PAUSE);
    } else if (RESTART.has(event.code)) {
      if (!event.repeat) queue(ACTION_RESTART);
    } else if (BACKSPACE.has(event.code)) {
      if (!event.repeat) hooks.backspace();
    } else if (event.code.startsWith('Key') && event.code.length === 4) {
      if (!event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey) {
        hooks.typeLetter(event.code.slice(3));
      }
    } else return;
    event.preventDefault();
  });
  // A key released while the tab is hidden never sends keyup: nothing held here needs it.
  window.addEventListener('blur', () => {});

  target.addEventListener('pointerdown', (event) => {
    const point = hooks.toField(event.clientX, event.clientY);
    if (point === null) return;
    if (hooks.isPlaying()) {
      if (point.x >= BUTTONS.hint.x && point.x <= BUTTONS.hint.x + BUTTONS.hint.width
        && point.y >= BUTTONS.hint.y && point.y <= BUTTONS.hint.y + BUTTONS.hint.height) {
        queue(ACTION_HINT);
        return;
      }
      if (point.x >= BUTTONS.skip.x && point.x <= BUTTONS.skip.x + BUTTONS.skip.width
        && point.y >= BUTTONS.skip.y && point.y <= BUTTONS.skip.y + BUTTONS.skip.height) {
        queue(ACTION_SKIP);
        return;
      }
    }
    queue(ACTION_CONFIRM);
  });

  return {
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
