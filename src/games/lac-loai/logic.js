// Logic Từ Lạc Loài (phân loại ngữ nghĩa): 4 từ, 3 từ cùng nhóm — chọn từ KHÔNG thuộc nhóm.
import { levelCfg } from '../../core/engine.js';
// Cấp cao: từ lạc lấy từ nhóm GẦN (rau ↔ trái cây) nên khó nhận ra hơn.
import { pick, shuffle, sample } from '../../core/draw2d.js';
import { VI, tr } from '../../core/i18n.js';

const CATS_EN = {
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
// Bộ tiếng Việt (cùng khoá nhóm để dùng chung NEAR)
const CATS_VI = {'fruit': ['táo', 'chuối', 'xoài', 'nho', 'đào', 'ổi', 'cam', 'chanh', 'dưa hấu', 'lê', 'mít', 'vải'], 'vegetable': ['cà rốt', 'khoai tây', 'hành tây', 'bắp cải', 'rau muống', 'đậu Hà Lan', 'xà lách', 'bí đỏ', 'cần tây', 'củ cải'], 'animal': ['ngựa', 'hổ', 'thỏ', 'khỉ', 'ngựa vằn', 'dê', 'sư tử', 'cừu', 'hươu', 'cáo'], 'bird': ['chim sẻ', 'đại bàng', 'vẹt', 'chim sáo', 'cú mèo', 'quạ', 'thiên nga', 'bồ câu', 'vịt', 'diều hâu'], 'fish': ['cá hồi', 'cá ngừ', 'cá chép', 'cá rô', 'cá trê', 'cá mòi', 'cá thu', 'cá lóc'], 'color': ['đỏ', 'xanh lam', 'xanh lá', 'vàng', 'tím', 'nâu', 'hồng', 'cam', 'trắng'], 'furniture': ['ghế', 'bàn', 'ghế sofa', 'giường', 'bàn học', 'kệ sách', 'ghế đẩu', 'tủ áo', 'băng ghế'], 'kitchen': ['muỗng', 'nĩa', 'vá', 'ấm đun', 'chảo', 'đũa', 'nồi', 'dao', 'thớt'], 'clothing': ['áo sơ mi', 'váy', 'áo khoác', 'khăn quàng', 'tất', 'găng tay', 'áo len', 'quần dài', 'áo dài'], 'vehicle': ['ô tô', 'xe buýt', 'tàu hoả', 'xe tải', 'xe đạp', 'taxi', 'xe máy', 'xe khách', 'xích lô'], 'boat': ['tàu thuỷ', 'ca nô', 'du thuyền', 'phà', 'bè', 'thuyền buồm', 'thuyền thúng'], 'weather': ['mưa', 'tuyết', 'gió', 'sương mù', 'bão', 'mưa đá', 'sấm', 'mưa phùn'], 'body': ['bàn tay', 'đầu gối', 'khuỷu tay', 'mắt cá chân', 'vai', 'cổ tay', 'cằm', 'ngón cái'], 'job': ['bác sĩ', 'giáo viên', 'nông dân', 'thợ làm bánh', 'phi công', 'y tá', 'thợ may', 'thợ điện'], 'instrument': ['đàn piano', 'vĩ cầm', 'sáo', 'trống', 'đàn ghi-ta', 'kèn trumpet', 'đàn bầu', 'đàn tranh'], 'tool': ['búa', 'cưa', 'máy khoan', 'cờ lê', 'đục', 'xẻng', 'cào', 'kìm'], 'flower': ['hoa hồng', 'hoa tulip', 'hoa ly', 'hoa cúc', 'hoa lan', 'hoa sen', 'hoa hướng dương', 'hoa mai'], 'tree': ['cây sồi', 'cây thông', 'cây phong', 'cây bàng', 'cây liễu', 'cây tre', 'cây dừa', 'cây đa'], 'drink': ['trà', 'cà phê', 'nước ép', 'sữa', 'ca cao', 'nước chanh', 'nước ngọt'], 'room': ['nhà bếp', 'phòng ngủ', 'phòng tắm', 'gác mái', 'tầng hầm', 'hành lang', 'nhà để xe']};
export const CATS = VI ? CATS_VI : CATS_EN;
const NAME_VI = {'fruit': 'trái cây', 'vegetable': 'rau củ', 'animal': 'thú', 'bird': 'chim', 'fish': 'cá', 'color': 'màu sắc', 'furniture': 'đồ nội thất', 'kitchen': 'đồ dùng nhà bếp', 'clothing': 'quần áo', 'vehicle': 'xe cộ', 'boat': 'tàu thuyền', 'weather': 'thời tiết', 'body': 'bộ phận cơ thể', 'job': 'nghề nghiệp', 'instrument': 'nhạc cụ', 'tool': 'dụng cụ', 'flower': 'hoa', 'tree': 'cây', 'drink': 'đồ uống', 'room': 'phòng trong nhà'};
// Nhóm gần nhau (dùng ở cấp cao)
const NEAR = {
  fruit: 'vegetable', vegetable: 'fruit', animal: 'bird', bird: 'fish', fish: 'bird', furniture: 'kitchen', kitchen: 'tool',
  tool: 'kitchen', vehicle: 'boat', boat: 'vehicle', flower: 'tree', tree: 'flower', drink: 'fruit', clothing: 'body', body: 'clothing',
  instrument: 'tool', job: 'animal', weather: 'color', color: 'flower', room: 'furniture',
};
const NAME = VI ? (c) => NAME_VI[c] : (c) => ({ body: 'body parts', job: 'jobs', kitchen: 'kitchen tools', weather: 'weather', fish: 'fish', furniture: 'furniture' }[c] || `${c}s`);

export const oddWordGame = {
  key: 'lac-loai',
  title: tr('Odd Word Out', 'Từ Lạc Loài'),
  howto: [
    tr('Four words appear. <b>Three belong together</b> (all fruits, all tools…).', 'Bốn từ hiện ra. <b>Ba từ cùng một nhóm</b> (đều là trái cây, đều là dụng cụ…).'),
    tr('Pick the word that <b>does not belong</b> (keys 1–4).', 'Chọn từ <b>không thuộc nhóm</b> (phím 1–4).'),
    tr('At higher levels the odd word comes from a <b>close</b> group, like a vegetable among fruits.', 'Ở cấp cao, từ lạc thuộc nhóm <b>gần giống</b>, như rau củ lẫn giữa trái cây.'),
  ],
  levels: [0, 0.2, 0.35, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1].map((near, i) => ({ near, responseMs: 9000 - i * 400 })),

  makeTrial(s) {
    const cfg = levelCfg(this, s);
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
    return { cat, oddCat, options, answer: odd, type: oddCat === NEAR[cat] ? 'near' : 'far', needsAnswer: true, prompt: tr('🧺 Which one does not belong?', '🧺 Từ nào lạc loài?') };
  },
  buttons: (s, t) => t.options.map((w, i) => ({ value: w, html: w, key: String(i + 1), cls: 'swatch word' })),
  check: (t, a) => a === t.answer,
  hint: (t) => tr(`The others are ${NAME(t.cat)}; "${t.answer}" is not.`, `Các từ còn lại đều là ${NAME(t.cat)}; "${t.answer}" thì không.`),
  resultText: (r, t) => `${r.result === 'correct' ? '✓' : '✗'} ${t.answer} · ${NAME(t.cat)}${r.points ? ` +${r.points}` : ''}`,
};
