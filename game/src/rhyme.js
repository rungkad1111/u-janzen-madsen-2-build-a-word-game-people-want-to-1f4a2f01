// What counts as a rhyme, and which letters of a word carry it. The book decides: two words
// rhyme when they sit in the same family (words.js). The rhyming tail is the word's ending
// sound as the player sees it — the last three letters, or the last two of a three-letter word
// — drawn in ember so the wordplay reads at a glance.
import { familyOf } from './words.js';

/** The rhyming tail of a word: its last 3 letters, or last 2 when it is 3 letters long. */
export function rhymeTail(word) {
  return word.length <= 3 ? word.slice(-2) : word.slice(-3);
}

/** The head of a word: everything before its rhyming tail. */
export function rhymeHead(word) {
  return word.slice(0, word.length - rhymeTail(word).length);
}

/** True when the two words rhyme — same family in the book. */
export function rhymesWith(a, b) {
  const fa = familyOf(a);
  const fb = familyOf(b);
  return fa !== null && fa === fb;
}

/** Why a guess fails, or null when it is a legal play: 'unknown', 'duplicate' or 'no-rhyme'. */
export function rejectReason(word, anchor, chain) {
  if (familyOf(word) === null) return 'unknown';
  if (word === anchor || chain.includes(word)) return 'duplicate';
  if (!rhymesWith(word, anchor)) return 'no-rhyme';
  return null;
}
