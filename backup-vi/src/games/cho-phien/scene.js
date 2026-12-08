// Cảnh 3D Chợ Phiên: quầy hàng, khách low-poly (màu áo + mũ/tóc khác nhau) đi vào giữa.
import { THREE, BaseScene, mat, easeOut, textSprite } from '../../core/scene3d.js';
import { SHIRTS, ITEMS } from './logic.js';
import { getModel } from '../../core/models.js';
import { ease, hop, shakeNo, burst, popIn, worldPos, isBusy } from '../../core/fx.js';

const SKIN = 0xf1c27d;

function makePerson(p) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 2.4, 8), mat(SHIRTS[p.shirt]));
  body.position.y = 1.2;
  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 1), mat(SKIN));
  head.position.y = 2.95;
  g.add(body, head);
  for (const x of [-0.22, 0.22]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 6), mat(0x222222));
    eye.position.set(x, 3.0, 0.55);
    g.add(eye);
  }
  let top;
  if (p.hat === 'nonla') {
    top = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.8, 16), mat(0xe9d8a6));
    top.position.y = 3.55;
  } else if (p.hat === 'mu') {
    top = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.4, 12), mat(0x37474f));
    top.position.y = 3.4;
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.6), mat(0x37474f));
    brim.position.set(0, 3.22, 0.55);
    g.add(brim);
  } else {
    top = new THREE.Mesh(new THREE.SphereGeometry(0.64, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(p.hat === 'toc-bac' ? 0xd9d9d9 : 0x2b2118));
    top.position.y = 3.0;
  }
  g.add(top);
  return g;
}

export class MarketScene extends BaseScene {
  constructor(el) {
    super(el, { bg: 0xf6ead2, pos: [0, 3.6, 16], look: [0, 2.3, 0], width: 10, height: 16 });
    // Quầy hàng phía sau: mái, bàn
    const roof = new THREE.Mesh(new THREE.BoxGeometry(14, 0.3, 3), mat(0x2e7d32));
    roof.position.set(0, 6.4, -3);
    const table = new THREE.Mesh(new THREE.BoxGeometry(12, 1.4, 2.2), mat(0x8a5a2b));
    table.position.set(0, 0.7, -3);
    const ground = new THREE.Mesh(new THREE.BoxGeometry(30, 0.2, 12), mat(0xd7c8a8));
    ground.position.y = -0.1;
    // Ưu tiên quầy chợ Meshy; không có thì dựng mái + bàn + cột như cũ
    const stall = getModel('quay-cho', 9);
    if (stall) {
      stall.position.set(0, (stall.userData.size.y * 9) / 2, -4);
      this.scene.add(stall, ground);
    } else {
      for (const x of [-6.5, 6.5]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.4, 0.3), mat(0x6e4524));
        post.position.set(x, 3.2, -3);
        this.scene.add(post);
      }
      this.scene.add(roof, table, ground);
    }
    this.person = null;
    this.start();
  }

  // Khách bước vào từ bên phải (nhún theo bước chân, người lắc nhẹ trái phải), quay mặt chào,
  // rồi bảng tên và bong bóng lời nói bật ra lần lượt.
  async show(trial) {
    await this.leave();
    const p = trial.person;
    const g = makePerson(p);
    const tags = [];
    if (trial.meet) {
      const it = ITEMS.find((i) => i.id === p.item);
      const tag = textSprite(p.name, { w: 3.2 });
      tag.position.set(0, 4.4, 0);
      const say = textSprite(`Hay mua: ${it.icon} ${it.name}`, { w: 4.6, bg: '#fff3c4' });
      say.position.set(0, -0.7, 1.5);
      g.add(tag, say);
      tags.push(tag, say);
      tags.forEach((t) => t.scale.multiplyScalar(0.001));
    }
    g.position.set(9, 0, 1);
    g.rotation.y = -0.9; // nhìn về hướng đang đi
    this.scene.add(g);
    this.person = g;
    const k = this.k ?? 1;
    await this.animate(560, (t) => {
      g.position.x = 9 * (1 - ease.out(t));
      g.position.y = Math.abs(Math.sin(t * Math.PI * 4)) * 0.28 * (1 - t * 0.6);
      g.rotation.z = Math.sin(t * Math.PI * 4) * 0.06 * k;
      g.rotation.y = -0.9 * (1 - ease.inOut(Math.min(1, t * 1.4)));
    });
    g.position.y = 0; g.rotation.set(0, 0, 0);
    // chào: nhún một cái
    hop(this, g, { h: 0.25, dur: 380 });
    tags.forEach((t) => { t.scale.multiplyScalar(1000); t.userData.baseScale = t.scale.clone(); });
    await Promise.all(tags.map((t, i) => popIn(this, t, { dur: 300, delay: 120 + i * 140 })));
  }

  // Khách đứng nhún nhẹ, nghiêng người như đang trò chuyện
  update(now) {
    const g = this.person;
    if (!g || isBusy(g) || this.anims.length) return;
    g.position.y = Math.abs(Math.sin(now / 450)) * 0.06 * this.k;
    g.rotation.z = Math.sin(now / 900) * 0.025 * this.k;
  }

  // Khách quay người sang trái rồi bước đi
  async leave() {
    const g = this.person;
    if (!g) return;
    this.person = null;
    g.rotation.z = 0;
    const k = this.k ?? 1;
    await this.animate(380, (t) => {
      g.rotation.y = 0.9 * ease.out(Math.min(1, t * 2.5));
      g.position.x = -9 * ease.in(t);
      g.position.y = Math.abs(Math.sin(t * Math.PI * 3)) * 0.22;
      g.rotation.z = Math.sin(t * Math.PI * 3) * 0.06 * k;
    });
    this.scene.remove(g);
  }

  // Đúng: khách nhảy cẫng lên, tim + pháo giấy. Sai: khách lắc đầu.
  feedback(ok) {
    const g = this.person;
    if (!g) return Promise.resolve();
    if (ok) {
      burst(this, worldPos(g, 3.6), { colors: [0xec407a, 0xff7043, 0xffb300, 0xffffff], n: 18, speed: 5.5 });
      return hop(this, g, { h: 0.9, spin: 1, axis: 'y', dur: 700 });
    }
    return shakeNo(this, g, { amt: 0.35, axis: 'y', dip: 0.1, dur: 600 });
  }

  clear() {
    if (this.person) this.scene.remove(this.person);
    this.person = null;
  }
}
