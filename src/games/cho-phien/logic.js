// Logic Chợ Phiên (nhớ liên kết + nhớ trì hoãn): làm quen vài khách, sau đó nhận ra tên và món quen của họ.
import { levelCfg } from '../../core/engine.js';
import { tr } from '../../core/i18n.js';

// Mỗi khách: tên + các kiểu người hợp giới tính/tuổi (model: nonla = bà cụ, toc-den = phụ nữ trẻ, mu = đàn ông, toc-bac = ông cụ)
const F = ['nonla', 'toc-den'], M = ['mu', 'toc-bac'];
export const CUSTOMERS = [
  { name: tr('Mrs. Lane', 'Cô Lan'), hats: F }, { name: tr('Mr. Hall', 'Chú Hùng'), hats: M },
  { name: tr('Grandma Ruth', 'Bà Tư'), hats: ['nonla'] }, { name: tr('Tom', 'Anh Nam'), hats: ['mu'] },
  { name: tr('Mary', 'Chị Mai'), hats: ['toc-den'] }, { name: tr('Grandpa Joe', 'Ông Ba'), hats: ['toc-bac'] },
  { name: tr('Mrs. Rose', 'Cô Hoa'), hats: F }, { name: tr('Mr. Ted', 'Chú Tâm'), hats: M },
  { name: tr('Grandma Sue', 'Bà Sáu'), hats: ['nonla'] }, { name: tr('Paul', 'Anh Phúc'), hats: ['mu'] },
];
export const NAMES = CUSTOMERS.map((c) => c.name);
export const ITEMS = [
  { id: 'ca', name: tr('Fish', 'Cá'), icon: '🐟' }, { id: 'rau', name: tr('Greens', 'Rau muống'), icon: '🥬' },
  { id: 'xoai', name: tr('Mango', 'Xoài'), icon: '🥭' }, { id: 'banh', name: tr('Bread', 'Bánh mì'), icon: '🥖' },
  { id: 'trung', name: tr('Eggs', 'Trứng'), icon: '🥚' }, { id: 'ga', name: tr('Chicken', 'Gà'), icon: '🐔' },
  { id: 'chuoi', name: tr('Bananas', 'Chuối'), icon: '🍌' }, { id: 'dau', name: tr('Tofu', 'Đậu phụ'), icon: '🧈' },
  { id: 'ot', name: tr('Chili', 'Ớt'), icon: '🌶️' }, { id: 'bi', name: tr('Pumpkin', 'Bí đỏ'), icon: '🎃' },
];
export const SHIRTS = [0xd32f2f, 0x1565c0, 0xf9a825, 0x2e7d32, 0x7b1fa2, 0xef6c00, 0x00838f, 0x6d4c41];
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
  title: tr('Market Regulars', 'Chợ Phiên'),
  subtitle: tr('Trains memory · 12 questions, no timer', 'Rèn luyện trí nhớ · 12 câu hỏi, không tính giờ'),
  howto: [
    tr('A few regular customers stop by; each tells you their name and what they usually buy.', 'Vài người khách quen ghé quầy, mỗi người nói tên và món hay mua.'),
    tr('Remember each person\'s <b>shirt and hat</b> along with their <b>name</b> and <b>item</b>.', 'Hãy nhớ <b>áo, mũ</b> của từng người cùng <b>tên</b> và <b>món</b> của họ.'),
    tr('Later they come back: pick their name or their item. No need to hurry!', 'Sau đó khách quay lại: chọn đúng tên hoặc món của họ. Không cần vội!'),
  ],
  config: { maxTrials: 12 },
  // số khách mỗi lượt, hỏi những gì
  levels: [
    { customers: 2, ask: ['name', 'item'] },
    { customers: 3, ask: ['item'] },
    { customers: 3, ask: ['name', 'item'] },
    { customers: 4, ask: ['item'] },
    { customers: 4, ask: ['name', 'item'] },
    { customers: 5, ask: ['name', 'item'] },
    { customers: 6, ask: ['name', 'item'] },
    { customers: 7, ask: ['item'] },
    { customers: 7, ask: ['name', 'item'] },
    { customers: 8, ask: ['name', 'item'] },
  ],

  init(s) { s.queue = []; },

  // Tạo một lượt chợ: làm quen từng khách, rồi hỏi theo thứ tự xáo trộn
  newRound(s) {
    const cfg = levelCfg(this, s);
    const k = cfg.customers;
    const custs = shuffle(CUSTOMERS, s.rnd).slice(0, k);
    const items = shuffle(ITEMS.map((i) => i.id), s.rnd).slice(0, k);
    const shirts = shuffle(SHIRTS.map((_, i) => i), s.rnd).slice(0, k);
    const people = custs.map((c, i) => ({ name: c.name, item: items[i], shirt: shirts[i], hat: c.hats[Math.floor(s.rnd() * c.hats.length)] }));
    const meets = people.map((p) => ({ kind: 'meet', person: p }));
    const asks = shuffle(people.flatMap((p) => cfg.ask.map((q) => ({ kind: q, person: p }))), s.rnd);
    s.queue = [...meets, ...asks];
    s.round = people;
  },

  makeTrial(s) {
    if (!s.queue.length) this.newRound(s);
    const q = s.queue.shift();
    const p = q.person;
    if (q.kind === 'meet') return { person: p, meet: true, needsAnswer: false, prompt: tr('👀 Remember this person', '👀 Nhớ người này') };
    const isName = q.kind === 'name';
    const correct = isName ? p.name : p.item;
    const opts = isName
      ? options(p.name, s.round.map((x) => x.name), NAMES, s.rnd)
      : options(p.item, s.round.map((x) => x.item), ITEMS.map((i) => i.id), s.rnd);
    return { person: p, meet: false, type: q.kind, correct, options: opts, needsAnswer: true,
      prompt: isName ? tr('🏷️ What is the name?', '🏷️ Tên gì?') : tr('🛒 What do they buy?', '🛒 Mua gì?') };
  },

  buttons(s, trial) {
    return trial.options.map((v, i) => {
      const it = ITEMS.find((x) => x.id === v);
      return { value: v, key: String(i + 1), label: it ? it.name : v, html: it ? `<span class="item-ico">${it.icon}</span>` : v };
    });
  },

  check: (trial, answer) => answer === trial.correct,
  hint: (t) => `${tr("This is", "Đây là")} ${t.person.name}, ${tr("who buys", "hay mua")} ${ITEMS.find((i) => i.id === t.person.item).name.toLowerCase()}.`,
};
