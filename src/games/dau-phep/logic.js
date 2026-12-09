// Logic Điền Dấu (tìm phép tính): "12 ? 4 = 3" — chọn dấu + − × ÷ cho đúng. Luôn chỉ một dấu đúng.
import { levelCfg } from '../../core/engine.js';
import { rint, pick } from '../../core/draw2d.js';
import { tr } from '../../core/i18n.js';

export const OPS = ['+', '−', '×', '÷'];
const calc = (a, op, b) => ({ '+': a + b, '−': a - b, '×': a * b, '÷': b && a % b === 0 ? a / b : NaN }[op]);

export const signGame = {
  key: 'dau-phep',
  title: tr('Missing Sign', 'Điền Dấu'),
  howto: [
    tr('A sum is missing its sign: <b>12 ? 4 = 3</b>.', 'Phép tính bị thiếu dấu: <b>12 ? 4 = 3</b>.'),
    tr('Pick the sign that makes it true: <b>+ − × ÷</b> (keys 1–4).', 'Chọn dấu để phép tính đúng: <b>+ − × ÷</b> (phím 1–4).'),
    tr('Numbers get bigger as you go up. Only one sign is right each time.', 'Lên cấp thì số lớn dần. Mỗi lần chỉ có một dấu đúng.'),
  ],
  // ops: các dấu có thể dùng; max: giới hạn số
  levels: [
    { ops: ['+', '−'], max: 20 }, { ops: ['+', '−', '×'], max: 6 }, { ops: ['+', '−', '×'], max: 9 },
    { ops: OPS, max: 9 }, { ops: OPS, max: 12 }, { ops: OPS, max: 20 }, { ops: OPS, max: 35 },
    { ops: OPS, max: 60 }, { ops: OPS, max: 99 }, { ops: OPS, max: 150 },
  ].map((l, i) => ({ ...l, responseMs: 5000 + i * 500 })),

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    for (let tries = 0; tries < 200; tries++) {
      const op = pick(s.rnd, cfg.ops);
      let a = rint(s.rnd, 1, cfg.max), b = rint(s.rnd, 1, cfg.max);
      if (op === '×') { a = rint(s.rnd, 2, Math.min(12, cfg.max)); b = rint(s.rnd, 2, Math.min(12, cfg.max)); }
      if (op === '÷') { b = rint(s.rnd, 2, Math.min(12, cfg.max)); a = b * rint(s.rnd, 2, Math.min(12, cfg.max)); }
      if (op === '−' && a < b) [a, b] = [b, a];
      const c = calc(a, op, b);
      // chỉ một dấu cho ra đúng kết quả (vd 2+2 = 2×2 thì bỏ)
      if (OPS.filter((o) => calc(a, o, b) === c).length !== 1) continue;
      return { a, b, c, op, ops: cfg.ops, answer: op, needsAnswer: true, prompt: tr('➕ Which sign?', '➕ Dấu nào?') };
    }
    return { a: 5, b: 3, c: 8, op: '+', ops: cfg.ops, answer: '+', needsAnswer: true, prompt: tr('➕ Which sign?', '➕ Dấu nào?') };
  },
  buttons(s, t) {
    const ops = t?.ops ?? levelCfg(this, s).ops;
    return ops.map((o, i) => ({ value: o, html: o, key: String(i + 1), cls: 'swatch' }));
  },
  check: (t, a) => a === t.answer,
  hint: (t) => `${t.a} ${t.op} ${t.b} = ${t.c}`,
  resultText: (r, t) => `${r.result === 'correct' ? '✓' : '✗'}  ${t.a} ${t.op} ${t.b} = ${t.c}${r.points ? `  +${r.points}` : ''}`,
};
