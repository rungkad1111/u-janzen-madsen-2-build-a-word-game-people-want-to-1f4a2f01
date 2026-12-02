// The rhyme book: 30 rhyme families, 312 words in all, embedded in the game — no network.
// Rhyme is about SOUND, not spelling: -IGHT holds KITE, BITE and WHITE beside NIGHT, and
// -ORE holds DOOR and FLOOR beside MORE, because they sound the same to the ear.
// `tier` is the round the family first appears in: round 1 plays common families, round 3
// the rare ones. Every word appears in exactly one family.

export const FAMILIES = [
  { tail: '-IGHT', tier: 1, words: ['NIGHT', 'LIGHT', 'BRIGHT', 'FLIGHT', 'RIGHT', 'SIGHT', 'TIGHT', 'MIGHT', 'FIGHT', 'KITE', 'BITE', 'WHITE', 'WRITE', 'QUITE', 'SITE', 'HEIGHT'] },
  { tail: '-AKE', tier: 1, words: ['CAKE', 'LAKE', 'MAKE', 'TAKE', 'BAKE', 'SNAKE', 'BRAKE', 'SHAKE', 'FLAKE', 'AWAKE', 'STAKE', 'WAKE'] },
  { tail: '-OON', tier: 1, words: ['MOON', 'SOON', 'SPOON', 'NOON', 'BALLOON', 'CROON', 'BOON', 'COCOON', 'TYCOON', 'LOON', 'GOON'] },
  { tail: '-EAM', tier: 2, words: ['DREAM', 'TEAM', 'CREAM', 'STEAM', 'BEAM', 'STREAM', 'SCREAM', 'GLEAM', 'SEAM'] },
  { tail: '-ORE', tier: 2, words: ['MORE', 'STORE', 'SHORE', 'CORE', 'SCORE', 'BEFORE', 'EXPLORE', 'DOOR', 'FLOOR', 'BORE', 'SORE'] },
  { tail: '-AIN', tier: 1, words: ['TRAIN', 'BRAIN', 'RAIN', 'PLAIN', 'CHAIN', 'GRAIN', 'STAIN', 'PAIN', 'MAIN', 'SPAIN', 'DRAIN', 'SPRAIN'] },
  { tail: '-ILL', tier: 1, words: ['HILL', 'BILL', 'WILL', 'STILL', 'MILL', 'FILL', 'KILL', 'GRILL', 'SKILL', 'THRILL', 'CHILL', 'PILL'] },
  { tail: '-UMP', tier: 2, words: ['JUMP', 'BUMP', 'PUMP', 'DUMP', 'LUMP', 'STUMP', 'PLUMP', 'TRUMP', 'HUMP', 'SLUMP'] },
  { tail: '-ASH', tier: 2, words: ['CASH', 'DASH', 'FLASH', 'CRASH', 'SPLASH', 'SMASH', 'TRASH', 'BASH', 'LASH', 'HASH'] },
  { tail: '-EEP', tier: 2, words: ['SLEEP', 'DEEP', 'SHEEP', 'KEEP', 'WEEP', 'SWEEP', 'CREEP', 'STEEP', 'PEEP', 'BEEP'] },
  { tail: '-OCK', tier: 2, words: ['ROCK', 'LOCK', 'SOCK', 'CLOCK', 'BLOCK', 'SHOCK', 'KNOCK', 'FLOCK', 'STOCK', 'MOCK'] },
  { tail: '-ING', tier: 1, words: ['KING', 'SING', 'RING', 'WING', 'SPRING', 'THING', 'BRING', 'SWING', 'STING', 'CLING', 'FLING', 'WRING'] },
  { tail: '-OWN', tier: 2, words: ['TOWN', 'BROWN', 'DOWN', 'CLOWN', 'CROWN', 'FROWN', 'GOWN', 'DROWN', 'KNOWN', 'GROWN', 'SHOWN'] },
  { tail: '-AY', tier: 1, words: ['DAY', 'PLAY', 'SAY', 'WAY', 'MAY', 'STAY', 'GRAY', 'PRAY', 'TRAY', 'SPRAY', 'CLAY', 'SWAY', 'BAY', 'JAY'] },
  { tail: '-OO', tier: 3, words: ['ZOO', 'TOO', 'BOO', 'MOO', 'COO', 'SHOO', 'GOO', 'KANGAROO'] },
  { tail: '-EAR', tier: 2, words: ['BEAR', 'PEAR', 'WEAR', 'TEAR', 'FEAR', 'NEAR', 'CLEAR', 'DEAR', 'GEAR', 'HEAR', 'YEAR', 'SPEAR'] },
  { tail: '-EST', tier: 2, words: ['BEST', 'NEST', 'TEST', 'REST', 'WEST', 'CHEST', 'GUEST', 'QUEST', 'VEST', 'PEST'] },
  { tail: '-AND', tier: 2, words: ['HAND', 'LAND', 'SAND', 'BAND', 'STAND', 'GRAND', 'BRAND', 'BLAND'] },
  { tail: '-ELL', tier: 1, words: ['BELL', 'TELL', 'WELL', 'FELL', 'SELL', 'SHELL', 'SMELL', 'SPELL', 'YELL', 'CELL'] },
  { tail: '-UNK', tier: 3, words: ['SUNK', 'JUNK', 'PUNK', 'HUNK', 'CHUNK', 'DRUNK', 'TRUNK', 'SKUNK'] },
  { tail: '-IP', tier: 1, words: ['SHIP', 'TRIP', 'LIP', 'GRIP', 'SLIP', 'CHIP', 'DIP', 'FLIP', 'WHIP', 'SKIP'] },
  { tail: '-OG', tier: 1, words: ['DOG', 'FOG', 'LOG', 'FROG', 'HOG', 'JOG', 'BOG', 'CLOG'] },
  { tail: '-UG', tier: 3, words: ['BUG', 'HUG', 'RUG', 'MUG', 'TUG', 'PLUG', 'SNUG', 'DRUG', 'JUG', 'SLUG'] },
  { tail: '-AME', tier: 3, words: ['GAME', 'NAME', 'FAME', 'FLAME', 'FRAME', 'SHAME', 'SAME', 'TAME', 'CAME', 'BLAME'] },
  { tail: '-IDE', tier: 3, words: ['HIDE', 'RIDE', 'SIDE', 'WIDE', 'SLIDE', 'GLIDE', 'PRIDE', 'BRIDE', 'TIDE', 'GUIDE'] },
  { tail: '-ALL', tier: 3, words: ['BALL', 'CALL', 'FALL', 'WALL', 'TALL', 'SMALL', 'HALL', 'STALL', 'MALL', 'CRAWL'] },
  { tail: '-IN', tier: 2, words: ['WIN', 'PIN', 'TIN', 'CHIN', 'SPIN', 'GRIN', 'SKIN', 'THIN', 'BIN', 'SIN'] },
  { tail: '-OP', tier: 2, words: ['TOP', 'STOP', 'SHOP', 'DROP', 'CROP', 'FLOP', 'HOP', 'POP', 'MOP', 'PROP'] },
  { tail: '-AR', tier: 2, words: ['CAR', 'FAR', 'STAR', 'BAR', 'JAR', 'SCAR', 'SPAR', 'GUITAR'] },
  { tail: '-ED', tier: 2, words: ['BED', 'RED', 'FED', 'LED', 'DEAD', 'HEAD', 'BREAD', 'SPREAD', 'THREAD', 'DREAD'] },
];

/** Every word in the book, each tagged with the family it rhymes in. */
const BY_WORD = new Map();
for (const family of FAMILIES) {
  for (const word of family.words) BY_WORD.set(word, family);
}

/** How many words the book holds. */
export function totalWords() {
  let total = 0;
  for (const family of FAMILIES) total += family.words.length;
  return total;
}

/** The family a word rhymes in, or null when the book does not hold it. */
export function familyOf(word) {
  return BY_WORD.get(word) ?? null;
}

/** The family behind a tail label such as '-IGHT'. */
export function familyByTail(tail) {
  return FAMILIES.find((family) => family.tail === tail) ?? null;
}

/** The families a round may draw its anchor from: round 1 common, round 3 rare only. */
export function familiesForRound(round) {
  if (round <= 1) return FAMILIES.filter((family) => family.tier === 1);
  if (round === 2) return FAMILIES.filter((family) => family.tier <= 2);
  return FAMILIES.filter((family) => family.tier === 3);
}
