// Logic Soát Chính Tả: một từ hiện ra — viết đúng hay sai chính tả?
import { pick } from '../../core/draw2d.js';

// [đúng, sai thường gặp, độ khó 1–3]
const PAIRS = [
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

export const spellGame = {
  key: 'chinh-ta',
  title: 'Spell Check',
  howto: [
    'A word appears on the board.',
    'Is it spelled <b>correctly</b>? Press <b>✓ Correct</b> (→) or <b>✗ Misspelled</b> (←).',
    'The words get trickier as you go up. Take a careful look at double letters!',
  ],
  levels: [1, 1, 1, 2, 2, 2, 3, 3, 3, 3].map((diff, i) => ({ diff, responseMs: 6000 - i * 250 })),

  init(s) { s.used = []; },

  makeTrial(s) {
    const cfg = this.levels[s.level - 1];
    const list = PAIRS.filter((p) => p[2] === cfg.diff || (s.level >= 9 && p[2] >= 2));
    const fresh = list.filter((p) => !s.used.includes(p[0]));
    const [right, wrong] = pick(s.rnd, fresh.length ? fresh : list);
    s.used.push(right);
    const ok = s.rnd() < 0.5;
    return { word: ok ? right : wrong, right, answer: ok ? 'ok' : 'bad', type: ok ? 'ok' : 'bad', needsAnswer: true, prompt: '✏️ Spelled right?' };
  },
  buttons: () => [
    { value: 'bad', html: '◀ ✗', key: 'ArrowLeft', cls: 'diff', label: 'Misspelled' },
    { value: 'ok', html: '✓ ▶', key: 'ArrowRight', cls: 'same', label: 'Correct' },
  ],
  check: (t, a) => a === t.answer,
  hint: (t) => `The right spelling is "${t.right}".`,
  resultText: (r, t) => `${r.result === 'correct' ? '✓' : '✗'} ${t.right}${r.points ? ` +${r.points}` : ''}`,
};
