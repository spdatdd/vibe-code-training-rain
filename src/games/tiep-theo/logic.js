// Logic Tiếp Theo Là Gì (hoàn thành chuỗi quy luật): nhìn dãy hình/số, chọn món tiếp theo trong 4 lựa chọn.
import { rint, pick, shuffle, sample, COLORS } from '../../core/draw2d.js';
import { tr } from '../../core/i18n.js';

const SH = ['circle', 'square', 'triangle', 'star', 'heart', 'diamond'];
const DIRS = ['up', 'right', 'down', 'left'];
const col = (rnd, n) => sample(rnd, COLORS, n).map((c) => c.hex);
const num = (n) => ({ kind: 'num', n });
const key = (it) => JSON.stringify(it);

// Mỗi bộ sinh trả về { seq (đã có món cuối là đáp án), wrong: [lựa chọn sai] , rule }
const GENS = [
  { lv: 1, f(r) { // màu xen kẽ AB
    const [a, b, c] = col(r, 3), sh = pick(r, SH);
    const seq = Array.from({ length: 6 }, (_, i) => ({ kind: 'shape', shape: sh, color: i % 2 ? b : a }));
    return { seq, wrong: [{ kind: 'shape', shape: sh, color: c }, { kind: 'shape', shape: pick(r, SH.filter((x) => x !== sh)), color: seq[5].color }, { kind: 'shape', shape: sh, color: seq[4].color }], rule: tr('colors take turns', 'các màu thay phiên nhau') };
  } },
  { lv: 2, f(r) { // hình lặp ABC
    const shs = sample(r, SH, 4), c = col(r, 1)[0];
    const seq = Array.from({ length: 7 }, (_, i) => ({ kind: 'shape', shape: shs[i % 3], color: c }));
    return { seq, wrong: [shs[3], shs[(6 + 1) % 3], shs[(6 + 2) % 3]].map((s) => ({ kind: 'shape', shape: s, color: c })), rule: tr('three shapes repeat', 'ba hình lặp lại') };
  } },
  { lv: 3, f(r) { // cộng đều
    const k = rint(r, 1, 3), a = rint(r, 1, 10);
    const seq = Array.from({ length: 5 }, (_, i) => num(a + i * k));
    const ans = a + 4 * k;
    return { seq, wrong: [ans + 1, ans - 1, ans + k].map(num), rule: tr(`add ${k} each time`, `mỗi lần cộng ${k}`) };
  } },
  { lv: 4, f(r) { // số chấm tăng dần
    const c = col(r, 1)[0], a = rint(r, 1, 2);
    const seq = Array.from({ length: 4 }, (_, i) => ({ kind: 'dots', n: a + i, color: c }));
    const ans = a + 3;
    return { seq, wrong: [ans - 1, ans + 1, ans + 2].map((n) => ({ kind: 'dots', n, color: c })), rule: tr('one more dot each time', 'mỗi lần thêm một chấm') };
  } },
  { lv: 4, f(r) { // mũi tên quay
    const c = col(r, 1)[0], s0 = rint(r, 0, 3), step = pick(r, [1, 3]);
    const seq = Array.from({ length: 6 }, (_, i) => ({ kind: 'arrow', dir: DIRS[(s0 + i * step) % 4], color: c }));
    const ans = seq[5].dir;
    return { seq, wrong: DIRS.filter((d) => d !== ans).map((d) => ({ kind: 'arrow', dir: d, color: c })), rule: tr('the arrow turns a quarter each time', 'mũi tên mỗi lần xoay một phần tư vòng') };
  } },
  { lv: 5, f(r) { // trừ đều
    const k = rint(r, 2, 5), a = rint(r, 25, 45);
    const seq = Array.from({ length: 5 }, (_, i) => num(a - i * k));
    const ans = a - 4 * k;
    return { seq, wrong: [ans + k, ans - 1, ans + 1].map(num), rule: tr(`subtract ${k} each time`, `mỗi lần trừ ${k}`) };
  } },
  { lv: 6, f(r) { // cộng tăng dần +1 +2 +3
    const a = rint(r, 1, 6);
    const seq = [a]; for (let i = 1; i < 5; i++) seq.push(seq[i - 1] + i);
    const ans = seq[4];
    return { seq: seq.map(num), wrong: [ans - 1, ans + 1, seq[3] + 3].filter((x) => x !== ans).map(num), rule: tr('add 1, then 2, then 3, then 4', 'cộng 1, rồi 2, rồi 3, rồi 4') };
  } },
  { lv: 7, f(r) { // nhân đôi
    const a = rint(r, 1, 3), m = pick(r, [2, 2, 3]);
    const seq = Array.from({ length: 5 }, (_, i) => num(a * m ** i));
    const ans = a * m ** 4;
    return { seq, wrong: [ans + a * m ** 3, ans - a, ans + m].map(num), rule: tr(`multiply by ${m} each time`, `mỗi lần nhân ${m}`) };
  } },
  { lv: 8, f(r) { // màu chu kỳ 2, hình chu kỳ 3
    const [a, b, c] = col(r, 3), shs = sample(r, SH, 3);
    const seq = Array.from({ length: 7 }, (_, i) => ({ kind: 'shape', shape: shs[i % 3], color: i % 2 ? b : a }));
    const ans = seq[6];
    return { seq, wrong: [{ ...ans, color: b }, { ...ans, shape: shs[1] }, { ...ans, color: c, shape: shs[2] }], rule: tr('colors repeat every 2, shapes every 3', 'màu lặp lại mỗi 2 bước, hình lặp lại mỗi 3 bước') };
  } },
  { lv: 9, f(r) { // xen kẽ +a −b
    const p = rint(r, 3, 6), q = rint(r, 1, p - 1), a = rint(r, 2, 10);
    const seq = [a]; for (let i = 1; i < 6; i++) seq.push(seq[i - 1] + (i % 2 ? p : -q));
    const ans = seq[5];
    return { seq: seq.map(num), wrong: [ans - p - q, ans + p, ans - 1].filter((x) => x !== ans).map(num), rule: tr(`add ${p}, take away ${q}, again and again`, `cộng ${p}, trừ ${q}, cứ thế lặp lại`) };
  } },
  { lv: 10, f(r) { // cộng hai số trước
    const a = rint(r, 1, 3), b = rint(r, 2, 4);
    const seq = [a, b]; for (let i = 2; i < 6; i++) seq.push(seq[i - 1] + seq[i - 2]);
    const ans = seq[5];
    return { seq: seq.map(num), wrong: [ans + 1, seq[4] * 2, ans - 2].filter((x) => x !== ans).map(num), rule: tr('each number is the sum of the two before', 'mỗi số bằng tổng hai số đứng trước') };
  } },
];

export const nextGame = {
  key: 'tiep-theo',
  title: tr('What Comes Next?', 'Tiếp Theo Là Gì?'),
  howto: [
    tr('Look at the row of shapes or numbers and find the <b>pattern</b>.', 'Nhìn dãy hình hoặc dãy số và tìm ra <b>quy luật</b>.'),
    tr('Tap what comes next: <b>A, B, C or D</b> (or the buttons, keys 1–4).', 'Chạm vào món tiếp theo: <b>A, B, C hoặc D</b> (hoặc bấm nút, phím 1–4).'),
    tr('Patterns can be colors taking turns, shapes repeating, numbers growing, arrows turning…', 'Quy luật có thể là màu thay phiên, hình lặp lại, số tăng dần, mũi tên xoay…'),
  ],
  levels: Array.from({ length: 10 }, (_, i) => ({ max: i + 1, responseMs: 15000 + i * 1500 })),
  config: { durationSec: 120 },

  makeTrial(s) {
    const lv = s.level;
    const pool = GENS.filter((g) => g.lv <= lv && g.lv >= lv - 3);
    const { seq, wrong, rule } = pick(s.rnd, pool).f(s.rnd);
    const ans = seq.pop();
    // bỏ lựa chọn sai trùng đáp án / trùng nhau
    const seen = new Set([key(ans)]);
    const wr = wrong.filter((w) => !seen.has(key(w)) && seen.add(key(w))).slice(0, 3);
    while (wr.length < 3) wr.push(ans.kind === 'num' ? num(ans.n + 10 + wr.length) : { ...ans, color: '#795548', n: (ans.n || 1) + wr.length + 3 });
    const options = shuffle(s.rnd, [ans, ...wr]);
    return { seq, options, answer: options.indexOf(ans), rule, needsAnswer: true, prompt: tr('🔮 What comes next?', '🔮 Tiếp theo là gì?') };
  },
  buttons: () => ['A', 'B', 'C', 'D'].map((l, i) => ({ value: i, html: l, key: String(i + 1), cls: 'swatch' })),
  check: (t, a) => a === t.answer,
  hint: (t) => tr(`The rule: ${t.rule}.`, `Quy luật: ${t.rule}.`),
};
