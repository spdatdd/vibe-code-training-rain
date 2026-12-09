// Logic Tầm Nhìn Rộng (useful field of view): giữa bảng hiện một con vật, cùng lúc một ngôi sao
import { levelCfg } from '../../core/engine.js';
// loé ở rìa. Trả lời con vật nào ở giữa, rồi chạm chỗ ngôi sao vừa loé.
import { rint } from '../../core/draw2d.js';
import { tr } from '../../core/i18n.js';

export const CENTER = [['🐟', tr('Fish', 'Cá')], ['🐦', tr('Bird', 'Chim')]];
export const SPOTS = 8;

export const viewGame = {
  key: 'tam-nhin',
  title: tr('Wide View', 'Tầm Nhìn Rộng'),
  howto: [
    tr('Keep your eyes on the <b>middle</b>. A fish or a bird flashes there, and at the same moment a <b>⭐ star</b> flashes somewhere around the edge.', 'Giữ mắt nhìn vào <b>giữa</b>. Một con cá hoặc chim chớp hiện ở đó, cùng lúc một <b>⭐ ngôi sao</b> chớp ở đâu đó quanh rìa.'),
    tr('First press which animal was in the middle: <b>🐟 or 🐦</b>.', 'Trước tiên bấm con vật ở giữa: <b>🐟 hay 🐦</b>.'),
    tr('Then <b>tap the spot</b> where the star was. Later, grey decoys flash too.', 'Rồi <b>chạm vào chỗ</b> ngôi sao vừa hiện. Về sau có thêm hình xám đánh lạc hướng.'),
  ],
  // flash: ms hiện; ring: bán kính vòng (tỉ lệ); decoys: có vật nhiễu
  stepKeys: ['flash', 'responseMs'], // nấc phụ: chớp nhanh hơn
  levels: [
    { flash: 550, ring: 0.65, decoys: false }, { flash: 450, ring: 0.75, decoys: false }, { flash: 350, ring: 0.8, decoys: false },
    { flash: 300, ring: 0.9, decoys: false }, { flash: 450, ring: 0.8, decoys: true }, { flash: 350, ring: 0.85, decoys: true },
    { flash: 280, ring: 0.9, decoys: true }, { flash: 220, ring: 0.95, decoys: true }, { flash: 170, ring: 1, decoys: true },
    { flash: 130, ring: 1, decoys: true },
  ],
  config: { durationSec: 90 },

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    return {
      center: rint(s.rnd, 0, 1), spot: rint(s.rnd, 0, SPOTS - 1), ...cfg,
      answer: null, needsAnswer: true, prompt: tr('👁 Eyes on the middle', '👁 Nhìn vào giữa'),
    };
  },
  // answer = { c: con vật, p: vị trí }
  check(t, a) {
    const n = (a.c === t.center) + (a.p === t.spot);
    return n === 2 ? true : n === 1 ? 'partial' : false;
  },
  hint: (t) => tr(`It was the ${CENTER[t.center][1].toLowerCase()}, and the star was at the highlighted spot.`, `Ở giữa là con ${CENTER[t.center][1].toLowerCase()}, còn ngôi sao ở chỗ được tô sáng.`),
};
