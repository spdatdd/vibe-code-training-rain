// Logic Soát Chính Tả: một từ hiện ra — viết đúng hay sai chính tả?
import { levelCfg } from '../../core/engine.js';
import { pick } from '../../core/draw2d.js';
import { VI, tr } from '../../core/i18n.js';

// [đúng, sai thường gặp, độ khó 1–3]
const PAIRS_EN = [
  ['friend', 'freind', 1], ['because', 'becuase', 1], ['school', 'shcool', 1], ['people', 'poeple', 1], ['water', 'watter', 1],
  ['little', 'litle', 1], ['happy', 'hapy', 1], ['family', 'familly', 1], ['coffee', 'cofee', 1], ['window', 'windoe', 1],
  ['garden', 'gardin', 1], ['kitchen', 'kitchin', 1], ['yellow', 'yelow', 1], ['letter', 'leter', 1], ['summer', 'sumer', 1],
  ['believe', 'beleive', 2], ['tomorrow', 'tommorow', 2], ['beautiful', 'beutiful', 2], ['different', 'diffrent', 2],
  ['February', 'Febuary', 2], ['library', 'libary', 2], ['business', 'buisness', 2], ['calendar', 'calender', 2],
  ['address', 'adress', 2], ['weird', 'wierd', 2], ['beginning', 'begining', 2], ['until', 'untill', 2], ['truly', 'truely', 2],
  ['government', 'goverment', 2], ['surprise', 'suprise', 2], ['grammar', 'grammer', 2], ['neighbor', 'nieghbor', 2],
  ['necessary', 'neccessary', 3], ['separate', 'seperate', 3], ['definitely', 'definately', 3], ['occasion', 'occassion', 3],
  ['embarrass', 'embarass', 3], ['accommodate', 'accomodate', 3], ['recommend', 'reccomend', 3], ['rhythm', 'rythm', 3],
  ['millennium', 'millenium', 3], ['conscience', 'concience', 3], ['restaurant', 'restaraunt', 3], ['occurred', 'occured', 3],
  ['privilege', 'priviledge', 3], ['questionnaire', 'questionaire', 3], ['independent', 'independant', 3], ['pronunciation', 'pronounciation', 3],
  ['maintenance', 'maintainance', 3], ['acquaintance', 'aquaintance', 3],
];

// Tiếng Việt: lỗi s/x, ch/tr, d/gi/r, l/n, dấu hỏi/ngã
const PAIRS_VI = [['sạch sẽ', 'sạch xẽ', 1], ['xinh xắn', 'sinh xắn', 1], ['trung thực', 'chung thực', 1], ['chăm chỉ', 'trăm chỉ', 1], ['giản dị', 'dản dị', 1], ['dịu dàng', 'dịu giàng', 1], ['rực rỡ', 'dực rỡ', 1], ['nóng nực', 'lóng nực', 1], ['lo lắng', 'no lắng', 1], ['buổi sáng', 'buổi xáng', 1], ['trường học', 'chường học', 1], ['xe đạp', 'se đạp', 1], ['con trâu', 'con châu', 1], ['quả chuối', 'quả truối', 1], ['nước mắt', 'lước mắt', 1], ['sản xuất', 'xản suất', 2], ['xuất sắc', 'suất sắc', 2], ['chẳng lẽ', 'chẳng lẻ', 2], ['sửa chữa', 'sữa chữa', 2], ['giữ gìn', 'giữ dìn', 2], ['rộn ràng', 'dộn ràng', 2], ['lấp lánh', 'nấp lánh', 2], ['lung linh', 'nung linh', 2], ['ngã ba', 'ngả ba', 2], ['suy nghĩ', 'suy nghỉ', 2], ['kĩ lưỡng', 'kĩ lưởng', 2], ['trân trọng', 'chân trọng', 2], ['chia sẻ', 'chia sẽ', 2], ['bổ ích', 'bỗ ích', 2], ['dã man', 'giã man', 2], ['sáng sủa', 'sáng xủa', 3], ['xao xuyến', 'sao xuyến', 3], ['sừng sững', 'xừng xững', 3], ['chuyện trò', 'truyện trò', 3], ['dành dụm', 'giành dụm', 3], ['giành giật', 'dành giật', 3], ['rành mạch', 'dành mạch', 3], ['ngổn ngang', 'ngỗn ngang', 3], ['lỗ chỗ', 'lổ chổ', 3], ['bỡ ngỡ', 'bở ngở', 3], ['vẻ vang', 'vẽ vang', 3], ['nỗ lực', 'nổ lực', 3], ['khuyến khích', 'khuyếch khích', 3], ['xuất xứ', 'xuất sứ', 3], ['sơ sài', 'xơ sài', 3], ['chặt chẽ', 'chặt chẻ', 3], ['dí dỏm', 'dí dõm', 3], ['chỉn chu', 'chỉnh chu', 3], ['xử lý', 'sử lý', 3], ['tranh giành', 'tranh dành', 3]];
const PAIRS = VI ? PAIRS_VI : PAIRS_EN;

export const spellGame = {
  key: 'chinh-ta',
  title: tr('Spell Check', 'Soát Chính Tả'),
  howto: [
    tr('A word appears on the board.', 'Một từ hiện trên bảng.'),
    tr('Is it spelled <b>correctly</b>? Press <b>✓ Correct</b> (→) or <b>✗ Misspelled</b> (←).', 'Từ đó viết <b>đúng chính tả</b> không? Bấm <b>✓ Đúng</b> (→) hoặc <b>✗ Sai</b> (←).'),
    tr('The words get trickier as you go up. Take a careful look at double letters!', 'Lên cấp thì từ khó hơn. Chú ý s/x, ch/tr, d/gi/r, l/n và dấu hỏi/ngã!'),
  ],
  levels: [1, 1, 2, 2, 2, 3, 3, 3, 3, 3].map((diff, i) => ({ diff, responseMs: 5500 - i * 350 })),

  init(s) { s.used = []; },

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    const list = PAIRS.filter((p) => p[2] === cfg.diff || (s.level >= 9 && p[2] >= 2));
    const fresh = list.filter((p) => !s.used.includes(p[0]));
    const [right, wrong] = pick(s.rnd, fresh.length ? fresh : list);
    s.used.push(right);
    const ok = s.rnd() < 0.5;
    return { word: ok ? right : wrong, right, answer: ok ? 'ok' : 'bad', type: ok ? 'ok' : 'bad', needsAnswer: true, prompt: tr('✏️ Spelled right?', '✏️ Đúng chính tả?') };
  },
  buttons: () => [
    { value: 'bad', html: '◀ ✗', key: 'ArrowLeft', cls: 'diff', label: tr('Misspelled', 'Sai') },
    { value: 'ok', html: '✓ ▶', key: 'ArrowRight', cls: 'same', label: tr('Correct', 'Đúng') },
  ],
  check: (t, a) => a === t.answer,
  hint: (t) => tr(`The right spelling is "${t.right}".`, `Viết đúng là "${t.right}".`),
  resultText: (r, t) => `${r.result === 'correct' ? '✓' : '✗'} ${t.right}${r.points ? ` +${r.points}` : ''}`,
};
