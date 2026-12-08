// Cảnh 3D Thối Tiền: quầy hàng gỗ, thẻ giá treo phía trên, tờ tiền khách đưa đặt trên quầy.
import { THREE, BaseScene, mat, canvasPlane, UI_FONT } from '../../core/scene3d.js';
import { ease, popIn, burst, ripple, shakeNo, hop } from '../../core/fx.js';
import { fmt, vnd } from './logic.js';
import { fitModel } from '../../core/models.js';
import { tr, VI } from '../../core/i18n.js';

// Màu tờ tiền theo mệnh giá (tự chọn, không mô phỏng tờ tiền thật)
const NOTE_COLORS = {
  1000: '#c9a23a', 2000: '#3f7fb0', 5000: '#c0587a', 10000: '#5f9a5a',
};
// Tiền đồng (tiếng Việt)
const NOTE_COLORS_VI = {
  1000: '#b9a37a', 2000: '#a68a6d', 5000: '#5b7fb5', 10000: '#c9a23a', 20000: '#3f7fb0',
  50000: '#c0587a', 100000: '#5f9a5a', 200000: '#b5683a', 500000: '#3a8a9a',
};

function drawNote(g, W, H, value) {
  const c = (VI ? NOTE_COLORS_VI : NOTE_COLORS)[value] || '#6d8f6d';
  g.fillStyle = c;
  g.beginPath(); g.roundRect(6, 6, W - 12, H - 12, 26); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 10;
  g.beginPath(); g.roundRect(34, 34, W - 68, H - 68, 16); g.stroke();
  // hoa văn tròn trang trí
  g.fillStyle = 'rgba(255,255,255,.22)';
  g.beginPath(); g.arc(W * 0.18, H / 2, H * 0.26, 0, 7); g.fill();
  g.beginPath(); g.arc(W * 0.82, H / 2, H * 0.26, 0, 7); g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${Math.round(H * 0.34)}px ${UI_FONT}`;
  g.lineWidth = 14; g.strokeStyle = 'rgba(0,0,0,.35)';
  const txt = VI ? vnd(value) : fmt(value);
  g.strokeText(txt, W / 2, H * 0.46);
  g.fillStyle = '#fff'; g.fillText(txt, W / 2, H * 0.46);
  g.font = `700 ${Math.round(H * 0.12)}px ${UI_FONT}`;
  g.fillText(tr('DOLLARS', 'ĐỒNG'), W / 2, H * 0.76);
}

function drawTag(g, W, H, item) {
  g.fillStyle = '#fffaf0';
  g.beginPath(); g.roundRect(8, 8, W - 16, H - 16, 40); g.fill();
  g.lineWidth = 10; g.strokeStyle = '#8a5a2b'; g.stroke();
  g.textBaseline = 'middle';
  g.font = `${Math.round(H * 0.55)}px "Segoe UI Emoji", "Apple Color Emoji", ${UI_FONT}`;
  g.textAlign = 'center';
  g.fillText(item.icon, H * 0.55, H / 2 + 6);
  g.font = `800 ${Math.round(H * 0.36)}px ${UI_FONT}`;
  g.fillStyle = '#2b2118';
  g.fillText(fmt(item.price), H * 0.55 + (W - H * 0.55) / 2, H / 2 + 4, W - H * 1.2);
}

function drawLabel(g, W, H, text, { bg = '#fff3c4', color = '#2b2118' } = {}) {
  g.fillStyle = bg;
  g.beginPath(); g.roundRect(6, 6, W - 12, H - 12, H / 2 - 6); g.fill();
  g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,.25)'; g.stroke();
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `800 ${Math.round(H * 0.52)}px ${UI_FONT}`;
  g.fillText(text, W / 2, H / 2 + 4, W - 40);
}

export class ChangeScene extends BaseScene {
  constructor(el) {
    super(el, { bg: 0xf6ead2, pos: [0, 2.6, 15], look: [0, 0.6, 0], width: 10.5, height: 13 });
    // Quầy gỗ và mái hiên sọc
    const counter = new THREE.Mesh(new THREE.BoxGeometry(12, 1.4, 3.2), mat(0x8a5a2b));
    counter.position.set(0, -2.2, 0);
    const top = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.2, 3.6), mat(0xa8743f));
    top.position.set(0, -1.4, 0);
    this.scene.add(counter, top);
    // Máy tính tiền Meshy đặt góc phải quầy (không có model thì bỏ qua)
    const till = fitModel('may-tinh-tien', { w: 1.9, bottom: -1.3, x: 3.65, z: -0.6 });
    if (till) { till.rotation.y = -0.35; this.scene.add(till); }
    for (let i = 0; i < 8; i++) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.18, 2.6), mat(i % 2 ? 0xfff6e0 : 0xc62828));
      stripe.position.set(-5.6 + i * 1.6, 5.4, -1.6);
      stripe.rotation.x = 0.35;
      this.scene.add(stripe);
    }
    for (const x of [-6, 6]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.3, 7.6, 0.3), mat(0x6e4524));
      post.position.set(x, 1.6, -1.8);
      this.scene.add(post);
    }

    // Thẻ giá (tối đa 2), nhãn "Khách đưa", tờ tiền, thẻ tiền thối
    this.tags = [0, 1].map(() => {
      const t = canvasPlane(4.4, 1.6);
      t.visible = false;
      this.scene.add(t);
      return t;
    });
    this.payLabel = canvasPlane(3, 0.7);
    this.payLabel.userData.draw((g, W, H) => drawLabel(g, W, H, tr('Paid with 👇', 'Khách đưa 👇')));
    this.payLabel.position.set(0, 0.45, 0.4);
    this.note = canvasPlane(4.2, 2);
    this.note.position.set(0, -0.62, 0.7);
    this.note.rotation.x = -1.1;
    this.changeCard = canvasPlane(4.2, 1);
    this.changeCard.position.set(0, 3.3, 0.4);
    for (const o of [this.payLabel, this.note, this.changeCard]) { o.visible = false; this.scene.add(o); }
    this.start();
  }

  async present(trial) {
    this.changeCard.visible = false;
    const two = trial.goods.length > 1;
    this.tags.forEach((t, i) => {
      const item = trial.goods[i];
      t.visible = !!item;
      if (!item) return;
      t.userData.draw((g, W, H) => drawTag(g, W, H, item));
      t.position.set(two ? (i ? 2.35 : -2.35) : 0, 2.1, 0);
      t.scale.setScalar(two ? 0.95 : 1.1);
      t.userData.baseScale = t.scale.clone();
      popIn(this, t, { delay: i * 120 });
    });
    this.note.userData.draw((g, W, H) => drawNote(g, W, H, trial.paid));
    this.payLabel.visible = this.note.visible = true;
    popIn(this, this.payLabel, { delay: 150 });
    // tờ tiền trượt vào từ phía khách
    const z0 = 4.5;
    this.note.position.z = z0;
    await this.animate(320, (t) => { this.note.position.z = z0 + (0.7 - z0) * ease.out(t); });
  }

  // Đúng: tiền thối bay lên thành thẻ xanh, pháo giấy. Sai: tờ tiền lắc, hiện số đúng.
  async feedback(ok, trial) {
    const text = `${tr("Change", "Thối")} ${fmt(trial.change)}`;
    this.changeCard.userData.draw((g, W, H) => drawLabel(g, W, H, text, ok ? { bg: '#c8f0c8', color: '#14532d' } : { bg: '#ffe0b2', color: '#7c2d12' }));
    this.changeCard.visible = true;
    this.changeCard.userData.baseScale = new THREE.Vector3(1, 1, 1);
    popIn(this, this.changeCard, { dur: 280 });
    if (ok) {
      const p = new THREE.Vector3(0, 3.3, 0.6);
      burst(this, p, { n: 18, speed: 5 });
      ripple(this, p, { r: 2.4, grow: 1.4, dur: 520 });
      this.tags.filter((t) => t.visible).forEach((t, i) => setTimeout(() => hop(this, t, { h: 0.5, dur: 460 }), i * 90));
      await hop(this, this.note, { h: 0.6, dur: 480 });
    } else {
      await shakeNo(this, this.note, { axis: 'z' });
      await new Promise((r) => setTimeout(r, 700));
    }
  }

  clear() {
    for (const o of [...this.tags, this.payLabel, this.note, this.changeCard]) o.visible = false;
  }
}
