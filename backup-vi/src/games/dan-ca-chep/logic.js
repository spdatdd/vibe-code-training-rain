// Logic Đàn Cá Chép (flanker): trả lời hướng con cá ở giữa, bỏ qua các con xung quanh.
// Từ cấp 8: cá giữa màu ĐỎ thì bấm theo hướng CẢ ĐÀN (luật đảo).
import { median } from '../../core/engine.js';

const MAX_RUN = 3; // không quá 3 lượt cùng đáp án liên tiếp

export const fishGame = {
  key: 'dan-ca-chep',
  title: 'Đàn Cá Chép',
  subtitle: 'Rèn luyện sự chú ý · 60 giây',
  howto: [
    'Nhìn vào dấu + giữa ao, đàn cá sẽ hiện ra.',
    'Chỉ xem con cá <b>ở giữa</b>: bơi sang trái bấm <b>◀ Trái</b> (phím ←), sang phải bấm <b>Phải ▶</b> (phím →).',
    'Đừng để ý các con xung quanh!',
  ],
  // số cá, tỉ lệ lượt nhiễu (ngược hướng), thời gian trả lời, đàn trôi, tỉ lệ lượt luật đảo, xếp so le
  levels: [
    { fish: 3, incongruent: 0.2, responseMs: 4000, drift: false, flip: 0, zigzag: false, halo: true },
    { fish: 3, incongruent: 0.28, responseMs: 3500, drift: false, flip: 0, zigzag: false, halo: true },
    { fish: 5, incongruent: 0.35, responseMs: 3000, drift: false, flip: 0, zigzag: false, halo: true },
    { fish: 5, incongruent: 0.42, responseMs: 2800, drift: false, flip: 0, zigzag: false, halo: false },
    { fish: 5, incongruent: 0.5, responseMs: 2500, drift: true, flip: 0, zigzag: false, halo: false },
    { fish: 5, incongruent: 0.55, responseMs: 2500, drift: true, flip: 0, zigzag: false, halo: false },
    { fish: 5, incongruent: 0.58, responseMs: 2500, drift: true, flip: 0, zigzag: false, halo: false },
    { fish: 5, incongruent: 0.6, responseMs: 2500, drift: true, flip: 0.2, zigzag: false, halo: false },
    { fish: 7, incongruent: 0.65, responseMs: 2300, drift: true, flip: 0.25, zigzag: false, halo: false },
    { fish: 7, incongruent: 0.7, responseMs: 2000, drift: true, flip: 0.3, zigzag: true, halo: false },
  ],

  init(s) {
    s.answers = [];
    s.flipTold = false;
  },

  // Báo luật mới lần đầu gặp cấp có luật đảo
  notice(s) {
    if (s.flipTold || !this.levels[s.level - 1].flip) return null;
    s.flipTold = true;
    return '🔴🐟 Cá đỏ → nhìn hướng cả đàn';
  },

  makeTrial(s) {
    const cfg = this.levels[s.level - 1];
    // Chọn đáp án đúng trước, tránh chuỗi quá dài
    let answer = s.rnd() < 0.5 ? 'left' : 'right';
    const recent = s.answers.slice(-MAX_RUN);
    if (recent.length === MAX_RUN && recent.every((a) => a === answer)) answer = answer === 'left' ? 'right' : 'left';
    s.answers.push(answer);
    const other = (d) => (d === 'left' ? 'right' : 'left');

    let type, center, flank;
    if (s.rnd() < cfg.flip) {
      // Luật đảo: luôn ngược hướng để luật có ý nghĩa; đáp án = hướng cả đàn
      type = 'flip'; flank = answer; center = other(answer);
    } else if (s.rnd() < cfg.incongruent) {
      type = 'incongruent'; center = answer; flank = other(answer);
    } else {
      type = 'congruent'; center = answer; flank = answer;
    }
    const prompt = cfg.flip ? '🐟 Cá giữa? (🔴 → theo đàn)' : '🐟 Cá giữa bơi đâu?';
    return { type, center, flank, answer, count: cfg.fish, drift: cfg.drift, zigzag: cfg.zigzag, halo: cfg.halo, needsAnswer: true, prompt };
  },

  buttons() {
    return [
      { value: 'left', html: '◀', key: 'ArrowLeft', cls: 'diff', label: 'Trái' },
      { value: 'right', html: '▶', key: 'ArrowRight', cls: 'same', label: 'Phải' },
    ];
  },

  check: (trial, answer) => answer === trial.answer,
  hint: (t) => t.type === 'flip'
    ? `Cá giữa màu đỏ: chọn theo hướng cả đàn (${t.answer === 'left' ? 'trái' : 'phải'}).`
    : `Cá giữa bơi sang ${t.answer === 'left' ? 'TRÁI' : 'PHẢI'}.`,

  // Hiệu ứng flanker: lượt nhiễu chậm hơn lượt đồng hướng bao nhiêu (càng nhỏ càng tốt)
  extraStat(s) {
    const rts = (type) => s.trials.filter((t) => t.type === type && t.result === 'correct').map((t) => t.rtMs);
    const a = median(rts('incongruent')), b = median(rts('congruent'));
    if (a === null || b === null) return null;
    return { icon: '🐢 ⇄', label: 'Chậm hơn khi đàn ngược hướng', value: `${Math.max(0, a - b)} ms` };
  },
};
