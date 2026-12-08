// Cảnh 3D Tục Ngữ: cuốn thư giấy dó treo trên tường gỗ, chữ viết bằng canvas.
// Câu mới: cuốn thư mở từ trên xuống. Trả lời: chỗ trống điền chữ đúng (xanh nếu đúng, cam nếu sai).
import { THREE, BaseScene, mat, canvasPlane, wrapWords, UI_FONT } from '../../core/scene3d.js';
import { ease, burst, ripple, swing, pulse } from '../../core/fx.js';

const PAPER_W = 8.4, PAPER_H = 5.2;
const BLANK = '{_}';

// Vẽ câu lên giấy; chỗ trống: gạch chân (chưa trả lời) hoặc chữ tô màu
function drawScroll(g, W, H, text, fill = null, fillColor = '#15803d') {
  g.fillStyle = '#f6ead2'; g.fillRect(0, 0, W, H);
  // viền đỏ trang trí
  g.strokeStyle = '#a2342c'; g.lineWidth = 14; g.strokeRect(30, 30, W - 60, H - 60);
  g.strokeStyle = 'rgba(162,52,44,.45)'; g.lineWidth = 4; g.strokeRect(52, 52, W - 104, H - 104);
  if (!text) return;
  // Chữ to nhất có thể mà mỗi câu (thơ) vẫn nằm gọn một dòng; quá nhỏ thì cho xuống dòng
  const shown = text.replace(BLANK, fill ?? '   ');
  let fs = 92;
  const fits = () => shown.split('\n').every((l) => g.measureText(l).width <= W - 160);
  for (g.font = `700 ${fs}px ${UI_FONT}`; !fits() && fs > 60; fs -= 4) g.font = `700 ${fs - 4}px ${UI_FONT}`;
  g.font = `700 ${fs}px ${UI_FONT}`;
  g.textBaseline = 'middle';
  const lines = wrapWords(g, text, W - 160);
  const lh = fs * 1.45;
  const y0 = H / 2 - ((lines.length - 1) * lh) / 2;
  lines.forEach((words, li) => {
    // đo từng từ (chỗ trống tính bằng độ rộng chữ điền hoặc gạch dài)
    const parts = words.map((w) => {
      if (!w.includes(BLANK)) return { w, width: g.measureText(w).width };
      const [pre, post] = w.split(BLANK);
      const mid = fill ?? '   ';
      return { w, pre, post, mid, blank: true, width: g.measureText(pre + mid + post).width };
    });
    const space = g.measureText(' ').width;
    let x = W / 2 - (parts.reduce((n, p) => n + p.width, 0) + space * (parts.length - 1)) / 2;
    const y = y0 + li * lh;
    for (const p of parts) {
      g.textAlign = 'left';
      if (!p.blank) { g.fillStyle = '#3b2412'; g.fillText(p.w, x, y); x += p.width + space; continue; }
      g.fillStyle = '#3b2412'; g.fillText(p.pre, x, y);
      let xx = x + g.measureText(p.pre).width;
      const mw = g.measureText(p.mid).width;
      if (fill) {
        g.fillStyle = 'rgba(255,255,255,.65)';
        g.fillRect(xx - 8, y - fs * 0.62, mw + 16, fs * 1.2);
        g.fillStyle = fillColor; g.fillText(p.mid, xx, y);
      } else {
        g.fillStyle = 'rgba(162,52,44,.12)';
        g.fillRect(xx - 6, y - fs * 0.55, mw + 12, fs * 1.1);
        g.fillStyle = '#a2342c'; g.fillRect(xx - 6, y + fs * 0.5, mw + 12, 7);
      }
      xx += mw;
      g.fillStyle = '#3b2412'; g.fillText(p.post, xx, y);
      x += p.width + space;
    }
  });
}

export class ProverbScene extends BaseScene {
  constructor(el) {
    super(el, { bg: 0xefe2c8, pos: [0, 0.6, 14], look: [0, 0.4, 0], width: 9.8, height: 10.5 });
    // Tường gỗ phía sau
    const wall = new THREE.Mesh(new THREE.BoxGeometry(16, 12, 0.3), mat(0xb58a5a));
    wall.position.set(0, 0, -0.6);
    this.scene.add(wall);
    for (let i = -3; i <= 3; i++) {
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.06, 12, 0.32), mat(0x9c7146));
      seam.position.set(i * 2.2, 0, -0.58);
      this.scene.add(seam);
    }
    // Cuốn thư: thanh gỗ trên, giấy, thanh gỗ dưới (giấy co giãn khi mở)
    this.scroll = new THREE.Group();
    this.scroll.position.set(0, 0.5, 0);
    const rodMat = mat(0x5b3a1e);
    this.topRod = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, PAPER_W + 0.8, 10), rodMat);
    this.topRod.rotation.z = Math.PI / 2;
    this.topRod.position.y = PAPER_H / 2;
    this.botRod = this.topRod.clone();
    this.paper = canvasPlane(PAPER_W, PAPER_H, { px: 160 });
    // gốc giấy ở mép trên để mở từ trên xuống
    this.paper.geometry.translate(0, -PAPER_H / 2, 0);
    this.paper.position.y = PAPER_H / 2;
    const cord = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.04, 6, 20, Math.PI), mat(0x8b1e1e));
    cord.position.y = PAPER_H / 2 + 0.1;
    this.scroll.add(this.topRod, this.botRod, this.paper, cord);
    this.scene.add(this.scroll);
    this.setOpen(0);
    this.paper.userData.draw((g, W, H) => drawScroll(g, W, H, ''));
    this.start();
  }

  setOpen(k) {
    this.paper.scale.y = Math.max(k, 0.001);
    this.botRod.position.y = PAPER_H / 2 - PAPER_H * k;
  }

  async present(trial) {
    this.trial = trial;
    if (this.paper.scale.y > 0.01) {
      await this.animate(160, (t) => this.setOpen(1 - ease.in(t)));
    }
    this.paper.userData.draw((g, W, H) => drawScroll(g, W, H, trial.text));
    await this.animate(380, (t) => this.setOpen(ease.out(t)));
    this.setOpen(1);
  }

  async feedback(ok, trial) {
    this.paper.userData.draw((g, W, H) => drawScroll(g, W, H, trial.text, trial.answer, ok ? '#15803d' : '#c2410c'));
    if (ok) {
      const p = new THREE.Vector3(0, PAPER_H / 2 + 0.8, 0.5);
      for (const x of [-PAPER_W / 2, PAPER_W / 2]) burst(this, new THREE.Vector3(x, p.y, 0.5), { n: 12, speed: 5 });
      ripple(this, new THREE.Vector3(0, 0.5, 0.2), { r: 4.6, grow: 1.25, width: 0.22, dur: 520 });
      await pulse(this, this.scroll, { amt: 0.06, dur: 360 });
      await new Promise((r) => setTimeout(r, 350));
    } else {
      await swing(this, this.scroll, { amt: 0.06, axis: 'z', dur: 800 });
      await new Promise((r) => setTimeout(r, 900)); // để kịp đọc chữ đúng
    }
  }

  clear() {
    this.setOpen(0);
  }
}
