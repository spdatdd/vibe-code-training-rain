// Logic Xếp Lại Chữ (giải chữ đảo): các chữ cái bị xáo trộn — chạm theo thứ tự để ghép thành từ.
import { levelCfg } from '../../core/engine.js';
import { pick, shuffle } from '../../core/draw2d.js';
import { VI, tr } from '../../core/i18n.js';

// Từ thông dụng theo độ dài
const WORDS_EN = {
  3: ['CAT', 'DOG', 'SUN', 'HAT', 'CUP', 'BUS', 'PEN', 'BED', 'EGG', 'BOX', 'TEA', 'KEY', 'MAP', 'JAR', 'OWL', 'FAN'],
  4: ['BOOK', 'FISH', 'CAKE', 'TREE', 'MILK', 'SHOE', 'BELL', 'LAMP', 'DOOR', 'RAIN', 'SOUP', 'BIRD', 'COIN', 'FROG', 'KITE', 'SHIP', 'ROSE', 'NEST'],
  5: ['APPLE', 'CHAIR', 'HOUSE', 'BREAD', 'CLOCK', 'GRAPE', 'HORSE', 'LEMON', 'PLANT', 'TRAIN', 'WATCH', 'SHIRT', 'TIGER', 'PIANO', 'SPOON', 'TOWEL'],
  6: ['GARDEN', 'BASKET', 'CANDLE', 'FLOWER', 'PENCIL', 'RABBIT', 'TURTLE', 'WINDOW', 'KETTLE', 'BUTTON', 'CARROT', 'MARKET', 'ORANGE', 'POCKET'],
  7: ['BLANKET', 'CHICKEN', 'KITCHEN', 'LANTERN', 'MORNING', 'PICTURE', 'PUMPKIN', 'TEACHER', 'BICYCLE', 'CABBAGE', 'BALLOON', 'RAINBOW'],
};
// Tiếng Việt: chữ cái tính theo ký tự có dấu (Ư, Ờ…), dấu cách không tính là chữ
const WORDS_VI = {3: ['MÈO', 'HOA', 'NÓN', 'CÂY', 'BÚT', 'ĐÈN', 'GHẾ', 'NHÀ', 'MƯA', 'TÁO', 'SAO', 'TÀU', 'VỊT', 'CHÓ', 'TRÀ', 'THỎ', 'ẾCH', 'CUA', 'TÔM', 'SỮA', 'CƠM', 'PHỞ', 'KÉO', 'NẾN', 'RÙA', 'HEO', 'KHỈ', 'BÚA', 'LỬA'], 4: ['SÁCH', 'TRÂU', 'XOÀI', 'GIÀY', 'CHIM', 'BƯỚM', 'QUẠT', 'KHÓA', 'MUỐI', 'NƯỚC', 'BÁNH', 'NGỰA'], 5: ['CÁ HEO', 'ÁO MƯA', 'TRỨNG', 'CHUỐI', 'TRĂNG', 'TRỐNG', 'KHOAI', 'ĐƯỜNG', 'NGƯỜI', 'BÚP BÊ', 'CỬA SỔ', 'XE ĐẠP', 'NÓN LÁ'], 6: ['TRƯỜNG', 'THUYỀN', 'CHUÔNG', 'GIƯỜNG', 'TRUYỆN', 'MÁY BAY', 'BÓNG ĐÁ', 'CÁ VÀNG', 'BÁNH MÌ', 'HOA SEN', 'ĐỒNG HỒ', 'BÚT CHÌ', 'CÁ CHÉP'], 7: ['CẦU VỒNG', 'BÁNH XÈO', 'HOA HỒNG', 'BÀN CHẢI', 'MẶT TRỜI', 'TRÁI CÂY', 'ÁO KHOÁC', 'MÙA XUÂN']};
export const WORDS = VI ? WORDS_VI : WORDS_EN;
export const bare = (w) => w.replace(/ /g, '');
const ALL = new Set(Object.values(WORDS).flat().map(bare));
export const sorted = (w) => [...w].sort().join('');

export const scrambleGame = {
  key: 'xao-chu',
  title: tr('Unscramble', 'Xếp Lại Chữ'),
  howto: [
    tr('The letters of a word are <b>mixed up</b>.', 'Các chữ cái của một từ bị <b>xáo trộn</b>.'),
    tr('<b>Tap the letters in order</b> to spell the word. ⌫ takes back the last letter.', '<b>Chạm các chữ theo thứ tự</b> để ghép thành từ. ⌫ để xoá chữ vừa chọn.'),
    tr('Words get longer as you go up. 💡 The picture clue helps at the first levels.', 'Lên cấp thì từ dài hơn; chỗ trống trên hàng là khoảng cách giữa hai tiếng. 💡 Ở các cấp đầu có hình gợi ý.'),
  ],
  levels: [[3, true], [4, true], [4, false], [5, true], [5, false], [6, true], [6, false], [7, true], [7, false], [7, false, 5000]]
    .map(([len, clue, less = 0]) => ({ len, clue, responseMs: 15000 + len * 3000 - less })),
  config: { durationSec: 120 },

  init(s) { s.used = []; },

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    const pool = WORDS[cfg.len].filter((w) => !s.used.includes(w));
    const word = pick(s.rnd, pool.length ? pool : WORDS[cfg.len]);
    s.used.push(word);
    let letters;
    do letters = shuffle(s.rnd, [...bare(word)]); while (letters.join('') === bare(word));
    return { word, letters, clue: cfg.clue, responseMs: cfg.responseMs, needsAnswer: true, prompt: tr('🔤 Spell the word', '🔤 Ghép thành từ') };
  },
  // Chấp nhận mọi từ có trong danh sách dùng đúng các chữ đó (vd đảo chữ hợp lệ khác)
  check: (t, a) => { a = bare(String(a ?? '')); return a === bare(t.word) || (ALL.has(a) && sorted(a) === sorted(bare(t.word))); },
  hint: (t) => tr(`The word was ${t.word}.`, `Từ đúng là ${t.word}.`),
  resultText: (r, t) => `${r.result === 'correct' ? '✓' : '✗'} ${t.word}${r.points ? ` +${r.points}` : ''}`,
};
// Gợi ý hình cho từ ngắn
export const CLUE = {
  CAT: '🐱', DOG: '🐶', SUN: '☀️', HAT: '👒', CUP: '☕', BUS: '🚌', PEN: '🖊️', BED: '🛏️', EGG: '🥚', BOX: '📦', TEA: '🍵', KEY: '🔑', MAP: '🗺️', JAR: '🫙', OWL: '🦉', FAN: '🪭',
  BOOK: '📖', FISH: '🐟', CAKE: '🎂', TREE: '🌳', MILK: '🥛', SHOE: '👞', BELL: '🔔', LAMP: '💡', DOOR: '🚪', RAIN: '🌧️', SOUP: '🍲', BIRD: '🐦', COIN: '🪙', FROG: '🐸', KITE: '🪁', SHIP: '🚢', ROSE: '🌹', NEST: '🪺',
  'MÈO': '🐱', 'HOA': '🌸', 'NÓN': '👒', 'CÂY': '🌳', 'BÚT': '🖊️', 'ĐÈN': '💡', 'GHẾ': '🪑', 'NHÀ': '🏠', 'MƯA': '🌧️', 'TÁO': '🍎', 'SAO': '⭐', 'TÀU': '🚢', 'VỊT': '🦆', 'CHÓ': '🐶', 'TRÀ': '🍵', 'THỎ': '🐰', 'ẾCH': '🐸', 'CUA': '🦀', 'TÔM': '🦐', 'SỮA': '🥛', 'CƠM': '🍚', 'PHỞ': '🍜', 'KÉO': '✂️', 'NẾN': '🕯️', 'RÙA': '🐢', 'HEO': '🐷', 'KHỈ': '🐵', 'BÚA': '🔨', 'LỬA': '🔥', 'SÁCH': '📖', 'TRÂU': '🐃', 'XOÀI': '🥭', 'GIÀY': '👟', 'CHIM': '🐦', 'BƯỚM': '🦋', 'QUẠT': '🪭', 'KHÓA': '🔒', 'MUỐI': '🧂', 'NƯỚC': '💧', 'BÁNH': '🍰', 'CÁ HEO': '🐬', 'ÁO MƯA': '🧥', 'NGỰA': '🐴',
};
