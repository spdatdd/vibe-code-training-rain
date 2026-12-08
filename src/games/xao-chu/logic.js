// Logic Xếp Lại Chữ (giải chữ đảo): các chữ cái bị xáo trộn — chạm theo thứ tự để ghép thành từ.
import { pick, shuffle } from '../../core/draw2d.js';

// Từ thông dụng theo độ dài
export const WORDS = {
  3: ['CAT', 'DOG', 'SUN', 'HAT', 'CUP', 'BUS', 'PEN', 'BED', 'EGG', 'BOX', 'TEA', 'KEY', 'MAP', 'JAR', 'OWL', 'FAN'],
  4: ['BOOK', 'FISH', 'CAKE', 'TREE', 'MILK', 'SHOE', 'BELL', 'LAMP', 'DOOR', 'RAIN', 'SOUP', 'BIRD', 'COIN', 'FROG', 'KITE', 'SHIP', 'ROSE', 'NEST'],
  5: ['APPLE', 'CHAIR', 'HOUSE', 'BREAD', 'CLOCK', 'GRAPE', 'HORSE', 'LEMON', 'PLANT', 'TRAIN', 'WATCH', 'SHIRT', 'TIGER', 'PIANO', 'SPOON', 'TOWEL'],
  6: ['GARDEN', 'BASKET', 'CANDLE', 'FLOWER', 'PENCIL', 'RABBIT', 'TURTLE', 'WINDOW', 'KETTLE', 'BUTTON', 'CARROT', 'MARKET', 'ORANGE', 'POCKET'],
  7: ['BLANKET', 'CHICKEN', 'KITCHEN', 'LANTERN', 'MORNING', 'PICTURE', 'PUMPKIN', 'TEACHER', 'BICYCLE', 'CABBAGE', 'BALLOON', 'RAINBOW'],
};
const ALL = new Set(Object.values(WORDS).flat());
export const sorted = (w) => [...w].sort().join('');

export const scrambleGame = {
  key: 'xao-chu',
  title: 'Unscramble',
  howto: [
    'The letters of a word are <b>mixed up</b>.',
    '<b>Tap the letters in order</b> to spell the word. ⌫ takes back the last letter.',
    'Words get longer as you go up. 💡 The picture clue helps at the first levels.',
  ],
  levels: [3, 3, 4, 4, 5, 5, 6, 6, 7, 7].map((len, i) => ({ len, clue: i < 4, responseMs: 15000 + len * 3000 })),
  config: { durationSec: 120 },

  init(s) { s.used = []; },

  makeTrial(s) {
    const cfg = this.levels[s.level - 1];
    const pool = WORDS[cfg.len].filter((w) => !s.used.includes(w));
    const word = pick(s.rnd, pool.length ? pool : WORDS[cfg.len]);
    s.used.push(word);
    let letters;
    do letters = shuffle(s.rnd, [...word]); while (letters.join('') === word);
    return { word, letters, clue: cfg.clue, responseMs: cfg.responseMs, needsAnswer: true, prompt: '🔤 Spell the word' };
  },
  // Chấp nhận mọi từ có trong danh sách dùng đúng các chữ đó (vd đảo chữ hợp lệ khác)
  check: (t, a) => a === t.word || (ALL.has(a) && sorted(a) === sorted(t.word)),
  hint: (t) => `The word was ${t.word}.`,
  resultText: (r, t) => `${r.result === 'correct' ? '✓' : '✗'} ${t.word}${r.points ? ` +${r.points}` : ''}`,
};
// Gợi ý hình cho từ ngắn
export const CLUE = {
  CAT: '🐱', DOG: '🐶', SUN: '☀️', HAT: '👒', CUP: '☕', BUS: '🚌', PEN: '🖊️', BED: '🛏️', EGG: '🥚', BOX: '📦', TEA: '🍵', KEY: '🔑', MAP: '🗺️', JAR: '🫙', OWL: '🦉', FAN: '🪭',
  BOOK: '📖', FISH: '🐟', CAKE: '🎂', TREE: '🌳', MILK: '🥛', SHOE: '👞', BELL: '🔔', LAMP: '💡', DOOR: '🚪', RAIN: '🌧️', SOUP: '🍲', BIRD: '🐦', COIN: '🪙', FROG: '🐸', KITE: '🪁', SHIP: '🚢', ROSE: '🌹', NEST: '🪺',
};
