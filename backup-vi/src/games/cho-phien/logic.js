// Logic Chợ Phiên (nhớ liên kết + nhớ trì hoãn): làm quen vài khách, sau đó nhận ra tên và món quen của họ.

export const NAMES = ['Cô Lan', 'Chú Hùng', 'Bà Tư', 'Anh Nam', 'Chị Mai', 'Ông Ba', 'Cô Hoa', 'Chú Tâm', 'Bà Sáu', 'Anh Phúc'];
export const ITEMS = [
  { id: 'ca', name: 'Cá', icon: '🐟' }, { id: 'rau', name: 'Rau muống', icon: '🥬' },
  { id: 'xoai', name: 'Xoài', icon: '🥭' }, { id: 'banh', name: 'Bánh mì', icon: '🥖' },
  { id: 'trung', name: 'Trứng', icon: '🥚' }, { id: 'ga', name: 'Gà', icon: '🐔' },
  { id: 'chuoi', name: 'Chuối', icon: '🍌' }, { id: 'dau', name: 'Đậu phụ', icon: '🧈' },
  { id: 'ot', name: 'Ớt', icon: '🌶️' }, { id: 'bi', name: 'Bí đỏ', icon: '🎃' },
];
export const SHIRTS = [0xd32f2f, 0x1565c0, 0xf9a825, 0x2e7d32, 0x7b1fa2, 0xef6c00];
export const HATS = ['nonla', 'mu', 'toc-den', 'toc-bac'];

function shuffle(arr, rnd) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Lựa chọn trả lời: đáp án đúng + các đáp án khác trong lượt, thêm đáp án ngoài cho đủ 3, tối đa 4
function options(correct, inRound, pool, rnd) {
  const others = shuffle(inRound.filter((x) => x !== correct), rnd).slice(0, 3);
  const extra = shuffle(pool.filter((x) => x !== correct && !others.includes(x)), rnd);
  while (others.length < 2) others.push(extra.shift());
  return shuffle([correct, ...others], rnd);
}

export const marketGame = {
  key: 'cho-phien',
  title: 'Chợ Phiên',
  subtitle: 'Rèn luyện trí nhớ · 12 câu hỏi, không tính giờ',
  howto: [
    'Vài người khách quen ghé quầy, mỗi người nói tên và món hay mua.',
    'Hãy nhớ <b>áo, mũ</b> của từng người cùng <b>tên</b> và <b>món</b> của họ.',
    'Sau đó khách quay lại: chọn đúng tên hoặc món của họ. Không cần vội!',
  ],
  config: { maxTrials: 12 },
  // số khách mỗi lượt, hỏi những gì
  levels: [
    { customers: 2, ask: ['item'] },
    { customers: 2, ask: ['name', 'item'] },
    { customers: 3, ask: ['item'] },
    { customers: 3, ask: ['name', 'item'] },
    { customers: 4, ask: ['item'] },
    { customers: 4, ask: ['name', 'item'] },
    { customers: 5, ask: ['name', 'item'] },
    { customers: 5, ask: ['name', 'item'] },
    { customers: 6, ask: ['name', 'item'] },
    { customers: 6, ask: ['name', 'item'] },
  ],

  init(s) { s.queue = []; },

  // Tạo một lượt chợ: làm quen từng khách, rồi hỏi theo thứ tự xáo trộn
  newRound(s) {
    const cfg = this.levels[s.level - 1];
    const k = cfg.customers;
    const names = shuffle(NAMES, s.rnd).slice(0, k);
    const items = shuffle(ITEMS.map((i) => i.id), s.rnd).slice(0, k);
    const shirts = shuffle(SHIRTS.map((_, i) => i), s.rnd).slice(0, k);
    const people = names.map((name, i) => ({ name, item: items[i], shirt: shirts[i], hat: HATS[Math.floor(s.rnd() * HATS.length)] }));
    const meets = people.map((p) => ({ kind: 'meet', person: p }));
    const asks = shuffle(people.flatMap((p) => cfg.ask.map((q) => ({ kind: q, person: p }))), s.rnd);
    s.queue = [...meets, ...asks];
    s.round = people;
  },

  makeTrial(s) {
    if (!s.queue.length) this.newRound(s);
    const q = s.queue.shift();
    const p = q.person;
    if (q.kind === 'meet') return { person: p, meet: true, needsAnswer: false, prompt: '👀 Nhớ người này' };
    const isName = q.kind === 'name';
    const correct = isName ? p.name : p.item;
    const opts = isName
      ? options(p.name, s.round.map((x) => x.name), NAMES, s.rnd)
      : options(p.item, s.round.map((x) => x.item), ITEMS.map((i) => i.id), s.rnd);
    return { person: p, meet: false, type: q.kind, correct, options: opts, needsAnswer: true,
      prompt: isName ? '🏷️ Tên gì?' : '🛒 Mua gì?' };
  },

  buttons(s, trial) {
    return trial.options.map((v, i) => {
      const it = ITEMS.find((x) => x.id === v);
      return { value: v, key: String(i + 1), label: it ? it.name : v, html: it ? `<span class="item-ico">${it.icon}</span>` : v };
    });
  },

  check: (trial, answer) => answer === trial.correct,
  hint: (t) => `Đây là ${t.person.name}, hay mua ${ITEMS.find((i) => i.id === t.person.item).name}.`,
};
