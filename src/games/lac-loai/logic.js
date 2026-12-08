// Logic Từ Lạc Loài (phân loại ngữ nghĩa): 4 từ, 3 từ cùng nhóm — chọn từ KHÔNG thuộc nhóm.
// Cấp cao: từ lạc lấy từ nhóm GẦN (rau ↔ trái cây) nên khó nhận ra hơn.
import { pick, shuffle, sample } from '../../core/draw2d.js';

export const CATS = {
  fruit: ['apple', 'banana', 'mango', 'grape', 'peach', 'cherry', 'orange', 'lemon', 'melon', 'pear'],
  vegetable: ['carrot', 'potato', 'onion', 'cabbage', 'spinach', 'pea', 'lettuce', 'pumpkin', 'celery', 'radish'],
  animal: ['horse', 'tiger', 'rabbit', 'monkey', 'zebra', 'goat', 'lion', 'sheep', 'deer', 'fox'],
  bird: ['sparrow', 'eagle', 'parrot', 'robin', 'owl', 'crow', 'swan', 'pigeon', 'duck', 'hawk'],
  fish: ['salmon', 'tuna', 'trout', 'cod', 'carp', 'sardine', 'catfish', 'mackerel'],
  color: ['red', 'blue', 'green', 'yellow', 'purple', 'brown', 'pink', 'violet', 'orange'],
  furniture: ['chair', 'table', 'sofa', 'bed', 'desk', 'shelf', 'stool', 'dresser', 'bench'],
  kitchen: ['spoon', 'fork', 'ladle', 'kettle', 'pan', 'whisk', 'pot', 'grater', 'spatula'],
  clothing: ['shirt', 'skirt', 'jacket', 'scarf', 'sock', 'glove', 'coat', 'sweater', 'trousers'],
  vehicle: ['car', 'bus', 'train', 'truck', 'bicycle', 'taxi', 'tram', 'scooter', 'van'],
  boat: ['ship', 'canoe', 'yacht', 'ferry', 'raft', 'sailboat', 'kayak'],
  weather: ['rain', 'snow', 'wind', 'fog', 'storm', 'hail', 'thunder', 'drizzle'],
  body: ['hand', 'knee', 'elbow', 'ankle', 'shoulder', 'wrist', 'chin', 'thumb'],
  job: ['doctor', 'teacher', 'farmer', 'baker', 'pilot', 'nurse', 'tailor', 'plumber'],
  instrument: ['piano', 'violin', 'flute', 'drum', 'guitar', 'trumpet', 'harp', 'cello'],
  tool: ['hammer', 'saw', 'drill', 'wrench', 'chisel', 'shovel', 'rake', 'pliers'],
  flower: ['rose', 'tulip', 'lily', 'daisy', 'orchid', 'lotus', 'sunflower', 'poppy'],
  tree: ['oak', 'pine', 'maple', 'birch', 'willow', 'bamboo', 'palm', 'cedar'],
  drink: ['tea', 'coffee', 'juice', 'milk', 'cocoa', 'lemonade', 'soda'],
  room: ['kitchen', 'bedroom', 'bathroom', 'attic', 'cellar', 'hallway', 'garage'],
};
// Nhóm gần nhau (dùng ở cấp cao)
const NEAR = {
  fruit: 'vegetable', vegetable: 'fruit', animal: 'bird', bird: 'fish', fish: 'bird', furniture: 'kitchen', kitchen: 'tool',
  tool: 'kitchen', vehicle: 'boat', boat: 'vehicle', flower: 'tree', tree: 'flower', drink: 'fruit', clothing: 'body', body: 'clothing',
  instrument: 'tool', job: 'animal', weather: 'color', color: 'flower', room: 'furniture',
};
const NAME = (c) => ({ body: 'body parts', job: 'jobs', kitchen: 'kitchen tools', weather: 'weather', fish: 'fish', furniture: 'furniture' }[c] || `${c}s`);

export const oddWordGame = {
  key: 'lac-loai',
  title: 'Odd Word Out',
  howto: [
    'Four words appear. <b>Three belong together</b> (all fruits, all tools…).',
    'Pick the word that <b>does not belong</b> (keys 1–4).',
    'At higher levels the odd word comes from a <b>close</b> group, like a vegetable among fruits.',
  ],
  levels: [0, 0, 0.2, 0.35, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map((near, i) => ({ near, responseMs: 9000 - i * 300 })),

  makeTrial(s) {
    const cfg = this.levels[s.level - 1];
    const keys = Object.keys(CATS);
    let cat, oddCat, three, odd;
    for (let tries = 0; tries < 20; tries++) {
      cat = pick(s.rnd, keys);
      oddCat = s.rnd() < cfg.near ? NEAR[cat] : pick(s.rnd, keys.filter((k) => k !== cat && k !== NEAR[cat]));
      three = sample(s.rnd, CATS[cat], 3);
      // từ lạc không được nằm trong nhóm chính (vd "orange" vừa là màu vừa là quả)
      const pool = CATS[oddCat].filter((w) => !Object.values(CATS).some((list) => list !== CATS[oddCat] && list.includes(w)) && !three.includes(w));
      if (pool.length && !three.some((w) => keys.some((k) => k !== cat && CATS[k].includes(w)))) { odd = pick(s.rnd, pool); break; }
    }
    const options = shuffle(s.rnd, [...three, odd]);
    return { cat, oddCat, options, answer: odd, type: oddCat === NEAR[cat] ? 'near' : 'far', needsAnswer: true, prompt: '🧺 Which one does not belong?' };
  },
  buttons: (s, t) => t.options.map((w, i) => ({ value: w, html: w, key: String(i + 1), cls: 'swatch word' })),
  check: (t, a) => a === t.answer,
  hint: (t) => `The others are ${NAME(t.cat)}; "${t.answer}" is not.`,
  resultText: (r, t) => `${r.result === 'correct' ? '✓' : '✗'} ${t.answer} · ${NAME(t.cat)}${r.points ? ` +${r.points}` : ''}`,
};
