// Drawing only: the game's state and the current screen in, pixels out. The 1280x720 playfield
// is scaled to fit the window and centred, the margin filled with the backdrop colour. Flat
// colours and canvas text: ink-paper with an ember accent, and the rhyming tail of every word
// drawn in ember so the wordplay reads at a glance, even shrunk. All motion (the riot pulse,
// the caret blink, the floating score popups) runs off state.elapsed, so a staged scene paints
// the same frame every time.
import { BUTTONS, FIELD, FONT, PALETTE, ROUND_SECONDS } from './config.js';
import { totalWords } from './words.js';
import { rhymeHead, rhymeTail } from './rhyme.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_RESULTS = 'results';

const BOOK_COUNT = totalWords();

function formatTime(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function formatScore(value) {
  return value.toLocaleString('en-US');
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function font(size, weight) {
    const key = `${weight} ${size}`;
    if (!fonts.has(key)) fonts.set(key, `${weight} ${size}px ${FONT}`);
    return fonts.get(key);
  }

  function text(value, x, y, size, color, align, weight) {
    context.font = font(size, weight ?? 400);
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function measure(value, size, weight) {
    context.font = font(size, weight ?? 400);
    return context.measureText(value).width;
  }

  function roundRect(x, y, width, height, radius) {
    context.beginPath();
    context.moveTo(x + radius, y);
    context.arcTo(x + width, y, x + width, y + height, radius);
    context.arcTo(x + width, y + height, x, y + height, radius);
    context.arcTo(x, y + height, x, y, radius);
    context.arcTo(x, y, x + width, y, radius);
    context.closePath();
  }

  /**
   * Draw a word with its rhyming tail in ember: the head in `headColor`, the tail in
   * `tailColor`. `x` is the left edge (align 'left') or the centre (align 'center').
   * Returns the word's pixel width.
   */
  function drawWord(word, x, y, size, headColor, tailColor, align, weight) {
    const head = rhymeHead(word);
    const tail = rhymeTail(word);
    const headWidth = measure(head, size, weight);
    const tailWidth = measure(tail, size, weight);
    const total = headWidth + tailWidth;
    const left = align === 'center' ? x - total / 2 : x;
    context.font = font(size, weight ?? 400);
    context.textAlign = 'left';
    context.textBaseline = 'alphabetic';
    context.fillStyle = headColor;
    context.fillText(head, left, y);
    context.fillStyle = tailColor;
    context.fillText(tail, left + headWidth, y);
    return total;
  }

  function drawTopBar(state, screen) {
    context.fillStyle = PALETTE.ink;
    context.fillRect(0, 0, FIELD.width, 64);
    text('RHYME RIOT', 24, 42, 28, PALETTE.ember, 'left', 800);
    text(`ROUND ${state.round} / 3`, 430, 41, 24, PALETTE.paper, 'left', 700);
    const timerColor = state.timer <= 10 && screen === SCREEN_PLAY ? PALETTE.ember : PALETTE.paper;
    text(formatTime(state.timer), 760, 42, 32, timerColor, 'center', 800);
    text(`SCORE ${formatScore(state.score)}`, 1256, 41, 24, PALETTE.paper, 'right', 700);
    if (state.muted) text('MUTED', 920, 41, 18, PALETTE.muted, 'center', 700);
    // The round clock as a thin bar under the strip.
    context.fillStyle = PALETTE.panelEdge;
    context.fillRect(0, 64, FIELD.width, 6);
    context.fillStyle = state.timer <= 10 ? PALETTE.ember : PALETTE.gold;
    context.fillRect(0, 64, (FIELD.width * Math.max(0, state.timer)) / ROUND_SECONDS, 6);
  }

  function drawGuidePanel(state) {
    const x = 940;
    const y = 90;
    const width = 316;
    const height = 400;
    context.fillStyle = PALETTE.panel;
    roundRect(x, y, width, height, 12);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    context.stroke();
    text('RHYME GUIDE', x + 20, y + 32, 18, PALETTE.inkSoft, 'left', 800);
    text(state.family.tail, x + 20, y + 84, 44, PALETTE.ember, 'left', 800);
    const left = state.family.words.filter((word) => !state.chain.includes(word)).length;
    text(`${left} WORDS LEFT IN ${state.family.tail}`, x + 20, y + 116, 18, PALETTE.muted, 'left', 700);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(x + 20, y + 134);
    context.lineTo(x + width - 20, y + 134);
    context.stroke();
    text('PLAYED IN THIS FAMILY', x + 20, y + 162, 16, PALETTE.muted, 'left', 800);
    const played = state.chain;
    const playedText = played.length === 0 ? '— none yet —' : played.join('  ·  ');
    // Wrap the played list by hand so it never runs past the panel edge.
    const words = playedText.split('  ·  ');
    let line = '';
    let lineY = y + 190;
    context.font = font(19, 700);
    context.textAlign = 'left';
    for (const word of words) {
      const next = line === '' ? word : `${line}  ·  ${word}`;
      if (measure(next, 19, 700) > width - 40 && line !== '') {
        text(line, x + 20, lineY, 19, PALETTE.ink, 'left', 700);
        line = word;
        lineY += 26;
      } else {
        line = next;
      }
    }
    if (line !== '') text(line, x + 20, lineY, 19, PALETTE.ink, 'left', 700);
    text(`BEST CHAIN  ${state.bestChain}`, x + 20, y + 330, 20, PALETTE.ink, 'left', 800);
    text('H reveals one rhyme', x + 20, y + 360, 16, PALETTE.muted, 'left', 400);
    text('S fresh anchor −5s', x + 20, y + 384, 16, PALETTE.muted, 'left', 400);
  }

  function drawChain(state) {
    text(`CHAIN ×${state.chain.length}`, 48, 296, 22, PALETTE.ink, 'left', 800);
    text(`BEST ${state.bestChain}`, 920, 296, 20, PALETTE.muted, 'right', 700);
    // Only the last 10 links are drawn: a longer chain wraps to a third row and would
    // run into the combo row below, so the earlier links are counted, not drawn.
    const shown = state.chain.length > 10 ? state.chain.slice(-10) : state.chain;
    const truncated = state.chain.length > 10;
    let x = 48;
    let y = 346;
    const rowHeight = 56;
    const maxX = 920;
    if (truncated) {
      text('…', x, y, 26, PALETTE.muted, 'left', 800);
      x += 30;
    }
    for (let index = 0; index < shown.length; index += 1) {
      const word = shown[index];
      const size = 26;
      const wordWidth = measure(rhymeHead(word), size, 800) + measure(rhymeTail(word), size, 800);
      const pillWidth = wordWidth + 28;
      // The arrow joins this pill to the one before it, so it counts toward the row's width.
      const lead = index === 0 ? 0 : 38;
      if (index > 0 && x + lead + pillWidth > maxX) {
        x = 48;
        y += rowHeight;
      }
      if (index > 0 && x > 48) {
        text('→', x, y, 24, PALETTE.ember, 'left', 800);
        x += 38;
      }
      const last = index === shown.length - 1;
      context.fillStyle = last ? '#ffe3d3' : PALETTE.panel;
      roundRect(x, y - 34, pillWidth, 44, 10);
      context.fill();
      context.strokeStyle = last ? PALETTE.ember : PALETTE.panelEdge;
      context.lineWidth = last ? 3 : 2;
      context.stroke();
      drawWord(word, x + 14, y, size, PALETTE.ink, PALETTE.ember, 'left', 800);
      x += pillWidth;
    }
  }

  function drawComboAndRiot(state) {
    text('COMBO', 48, 462, 18, PALETTE.muted, 'left', 800);
    text(`×${state.combo}`, 48, 506, 44, state.combo >= 4 ? PALETTE.ember : PALETTE.ink, 'left', 800);
    for (let pip = 0; pip < 5; pip += 1) {
      context.fillStyle = pip < state.combo ? PALETTE.ember : PALETTE.panelEdge;
      context.beginPath();
      context.arc(170 + pip * 26, 492, 8, 0, Math.PI * 2);
      context.fill();
    }
    text('RIOT', 330, 462, 18, PALETTE.muted, 'left', 800);
    const barX = 330;
    const barY = 474;
    const barWidth = 300;
    context.fillStyle = PALETTE.panelEdge;
    roundRect(barX, barY, barWidth, 22, 11);
    context.fill();
    context.fillStyle = PALETTE.ember;
    roundRect(barX, barY, Math.max(22, (barWidth * state.riot) / 100), 22, 11);
    context.fill();
    if (state.riotTime > 0) {
      const pulse = 0.6 + 0.4 * Math.sin(state.elapsed * 6);
      context.globalAlpha = pulse;
      text(`RIOT MODE ×2 — ${Math.ceil(state.riotTime)}s`, 650, 500, 26, PALETTE.ember, 'left', 800);
      context.globalAlpha = 1;
    } else {
      text('Fill the meter: 10 rhymes = 10s of double points', 650, 500, 18, PALETTE.muted, 'left', 400);
    }
  }

  function drawInput(state) {
    const box = { x: 48, y: 516, width: 800, height: 52 };
    context.fillStyle = '#fffdf6';
    roundRect(box.x, box.y, box.width, box.height, 10);
    context.fill();
    context.strokeStyle = PALETTE.ink;
    context.lineWidth = 3;
    context.stroke();
    const shown = state.input === '' ? '' : state.input;
    const caretOn = Math.floor(state.elapsed * 2) % 2 === 0;
    if (shown === '') {
      text('Type a rhyme…', box.x + 18, box.y + 36, 28, PALETTE.muted, 'left', 400);
    } else {
      text(shown, box.x + 18, box.y + 36, 32, PALETTE.ink, 'left', 800);
      if (caretOn) {
        const width = measure(shown, 32, 800);
        context.fillStyle = PALETTE.ember;
        context.fillRect(box.x + 18 + width + 4, box.y + 12, 4, 30);
      }
    }
    for (const key of ['hint', 'skip']) {
      const button = BUTTONS[key];
      context.fillStyle = key === 'hint' ? PALETTE.gold : PALETTE.ink;
      roundRect(button.x, button.y, button.width, button.height, 10);
      context.fill();
      text(button.label, button.x + button.width / 2, button.y + 34, 20, '#fffdf6', 'center', 800);
    }
    const color = state.feedbackKind === 'good' ? PALETTE.leaf : state.feedbackKind === 'bad' ? PALETTE.brick : PALETTE.inkSoft;
    text(state.feedback, 48, 606, 22, color, 'left', 700);
  }

  function drawBottomBar() {
    text('TYPE + ENTER play word   ·   H hint (resets combo)   ·   S skip anchor −5s   ·   M mute   ·   P pause   ·   R restart', 640, 664, 20, PALETTE.muted, 'center', 400);
    text(`${BOOK_COUNT} words in the book  ·  rhyme is about SOUND, not spelling — KITE rhymes with NIGHT`, 640, 694, 18, PALETTE.muted, 'center', 400);
  }

  // Only the freshest popup is drawn: popups live 1.2 s, so in real play the player sees the
  // latest score pop, and drawing every live one would overprint them all on one spot.
  function drawPopups(state) {
    const popup = state.popups[state.popups.length - 1];
    if (!popup) return;
    context.textAlign = 'left';
    context.globalAlpha = Math.max(0, Math.min(1, popup.life));
    context.font = font(34, 800);
    context.fillStyle = PALETTE.ember;
    context.fillText(popup.text, 48, 216 - (1 - popup.life) * 40);
    context.globalAlpha = 1;
  }

  function drawPlay(state) {
    context.fillStyle = PALETTE.paper;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    drawTopBar(state, SCREEN_PLAY);
    if (state.timer <= 10 && !state.over) {
      const blink = Math.floor(state.elapsed * 2) % 2 === 0;
      if (blink) text('FINAL 10 SECONDS', 640, 104, 24, PALETTE.ember, 'center', 800);
    }
    text('RHYME WITH', 640, 138, 20, PALETTE.muted, 'center', 800);
    drawWord(state.anchor, 640, 232, 110, PALETTE.ink, PALETTE.ember, 'center', 800);
    text(`${state.family.tail} FAMILY`, 640, 268, 20, PALETTE.inkSoft, 'center', 700);
    drawGuidePanel(state);
    drawChain(state);
    drawComboAndRiot(state);
    drawInput(state);
    drawBottomBar();
    drawPopups(state);
    if (state.riotTime > 0) {
      const pulse = 0.15 + 0.1 * Math.sin(state.elapsed * 6);
      context.strokeStyle = PALETTE.ember;
      context.globalAlpha = pulse + 0.25;
      context.lineWidth = 8;
      context.strokeRect(4, 4, FIELD.width - 8, FIELD.height - 8);
      context.globalAlpha = 1;
    }
  }

  function drawTitle(state, best) {
    context.fillStyle = PALETTE.paper;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.ink;
    context.fillRect(0, 0, FIELD.width, 64);
    text('RHYME RIOT', 24, 42, 28, PALETTE.ember, 'left', 800);
    text(`${BOOK_COUNT} WORDS IN THE BOOK`, 1256, 41, 20, PALETTE.paper, 'right', 700);
    text('RHYME', 640, 158, 96, PALETTE.ink, 'center', 800);
    text('RIOT', 640, 248, 96, PALETTE.ember, 'center', 800);
    text('One anchor. One keyboard. One chain.', 640, 292, 26, PALETTE.inkSoft, 'center', 400);
    const rules = [
      '1 · Type a word that RHYMES with the anchor — NIGHT → LIGHT → BRIGHT',
      '2 · Every rhyme scores, joins the chain and becomes the new anchor',
      '3 · Same family builds your combo ×2…×5 · Fill the RIOT meter for 10s of double points',
    ];
    for (let index = 0; index < rules.length; index += 1) {
      text(rules[index], 640, 336 + index * 32, 22, PALETTE.ink, 'center', 400);
    }
    text('START WORD', 640, 470, 20, PALETTE.muted, 'center', 800);
    drawWord(state.anchor, 640, 540, 72, PALETTE.ink, PALETTE.ember, 'center', 800);
    text('TYPE A WORD THAT RHYMES — ENTER TO PLAY', 640, 596, 24, PALETTE.emberDeep, 'center', 800);
    text('Press SPACE or click to start', 640, 640, 22, PALETTE.gold, 'center', 700);
    if (best > 0) text(`BEST SCORE ${formatScore(best)}`, 640, 676, 20, PALETTE.muted, 'center', 700);
  }

  function drawResults(state) {
    context.fillStyle = PALETTE.paper;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    drawTopBar(state, SCREEN_RESULTS);
    const panel = { x: 260, y: 96, width: 760, height: 500 };
    context.fillStyle = PALETTE.panel;
    roundRect(panel.x, panel.y, panel.width, panel.height, 16);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    context.stroke();
    text('ROUND 3 COMPLETE', 640, 168, 44, PALETTE.ink, 'center', 800);
    text(`FINAL SCORE ${formatScore(state.score)}`, 640, 232, 48, PALETTE.ember, 'center', 800);
    const accuracy = state.guesses === 0 ? 100 : Math.round((state.wordsPlayed / state.guesses) * 100);
    const rows = [
      ['BEST CHAIN', String(state.bestChain)],
      ['WORDS PLAYED', String(state.wordsPlayed)],
      ['ACCURACY', `${accuracy}%`],
      ['BEST RHYME FAMILY', state.bestFamily ?? '—'],
      ['ROUND SCORES', state.roundScores.map((score) => formatScore(score)).join('  /  ')],
    ];
    for (let index = 0; index < rows.length; index += 1) {
      const y = 292 + index * 40;
      text(rows[index][0], 380, y, 24, PALETTE.muted, 'left', 700);
      text(rows[index][1], 900, y, 24, PALETTE.ink, 'right', 800);
    }
    text('Press R or SPACE to play again', 640, 556, 24, PALETTE.gold, 'center', 700);
  }

  function drawPaused(state) {
    drawPlay(state);
    context.fillStyle = 'rgba(20, 26, 38, 0.55)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    const panel = { x: 440, y: 250, width: 400, height: 200 };
    context.fillStyle = PALETTE.panel;
    roundRect(panel.x, panel.y, panel.width, panel.height, 16);
    context.fill();
    text('PAUSED', 640, 336, 48, PALETTE.ink, 'center', 800);
    text('Press P to resume', 640, 392, 24, PALETTE.muted, 'center', 400);
  }

  /** Paint one frame: the field, then the HUD or a panel for the screen the game is on. */
  function draw(state, screen, best) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    else if (screen === SCREEN_RESULTS) drawResults(state);
    else if (screen === SCREEN_PAUSED) drawPaused(state);
    else drawPlay(state);
  }

  /** Map a client (mouse) point to playfield coordinates, or null when outside the field. */
  function toField(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = (clientX - rect.left - view.x) / view.scale;
    const y = (clientY - rect.top - view.y) / view.scale;
    if (x < 0 || y < 0 || x > FIELD.width || y > FIELD.height) return null;
    return { x, y };
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toField };
}
