// Cảnh 3D Chợ Phiên: quầy hàng, khách (màu áo + mũ/tóc khác nhau) trượt nhẹ vào quầy, hoạt ảnh đơn giản.
import { THREE, BaseScene, mat, textSprite } from '../../core/scene3d.js';
import { SHIRTS, ITEMS } from './logic.js';
import { tr } from '../../core/i18n.js';
import { getModel, fitModel } from '../../core/models.js';
import { ease, hop, shakeNo, burst, popIn, worldPos } from '../../core/fx.js';

const SKIN = 0xf1c27d;

// Đổi màu áo của model người Meshy: áo được tạo màu vàng chanh, shader thay vùng vàng-xanh đó bằng màu áo
function recolorShirt(obj, color) {
  const c = new THREE.Color(color);
  obj.traverse((o) => {
    if (!o.isMesh) return;
    // Vùng áo vàng chanh: kênh xanh lá ≥ đỏ, xanh dương thấp (da, nón lá có đỏ > xanh lá nên không bị đổi)
    o.material.onBeforeCompile = (sh) => {
      sh.uniforms.shirtColor = { value: c };
      sh.fragmentShader = 'uniform vec3 shirtColor;\n' + sh.fragmentShader.replace('#include <map_fragment>', [
        '#include <map_fragment>',
        '{ vec3 q = diffuseColor.rgb;',
        '  float k = smoothstep(0.72, 0.84, q.g / (q.r + 0.001)) * smoothstep(0.45, 0.3, q.b / (q.g + 0.001)) * step(0.08, q.g);',
        '  diffuseColor.rgb = mix(q, shirtColor * clamp(q.g * 1.25, 0.4, 1.1), k); }',
      ].join('\n'));
    };
    o.material.customProgramCacheKey = () => 'shirt';
  });
}

// Người Meshy theo kiểu mũ/tóc (nguoi-nonla, nguoi-mu, ...); chưa có model thì dựng khối như cũ
function makePerson(p) {
  const m = fitModel('nguoi-' + p.hat, { h: 3.8, bottom: 0 });
  if (m) {
    recolorShirt(m, SHIRTS[p.shirt]);
    const g = new THREE.Group();
    g.add(m);
    g.userData.top = m.userData.dims.y;
    return g;
  }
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

  // Hoạt ảnh đơn giản: khách trượt nhẹ vào giữa quầy (không bước, không nhún), tên và món hàng hiện lên sau đó
  async show(trial) {
    await this.leave();
    const p = trial.person;
    const g = makePerson(p);
    g.position.set(6, 0, 1);
    this.scene.add(g);
    this.person = g;
    await this.animate(450, (t) => { g.position.x = 6 * (1 - ease.out(t)); });
    if (!trial.meet) return;
    const it = ITEMS.find((i) => i.id === p.item);
    const tag = textSprite(p.name, { w: 3.2 });
    tag.position.set(0, (g.userData.top ?? 3.9) + 0.5, 0);
    const say = textSprite(`${tr('Buys', 'Hay mua')}: ${it.icon} ${it.name}`, { w: 4.6, bg: '#fff3c4' });
    say.position.set(0, -0.7, 1.5);
    g.add(tag, say);
    await Promise.all([tag, say].map((t, i) => popIn(this, t, { dur: 300, delay: 80 + i * 120 })));
  }

  // Khách trượt nhẹ sang trái rồi biến mất
  async leave() {
    const g = this.person;
    if (!g) return;
    this.person = null;
    const x0 = g.position.x;
    await this.animate(300, (t) => { g.position.x = x0 - 6 * ease.in(t); });
    this.scene.remove(g);
  }

  // Đúng: nhún nhẹ một cái + pháo giấy. Sai: lắc nhẹ.
  feedback(ok) {
    const g = this.person;
    if (!g) return Promise.resolve();
    if (ok) {
      burst(this, worldPos(g, 3.6), { colors: [0xec407a, 0xff7043, 0xffb300, 0xffffff], n: 18, speed: 5.5 });
      return hop(this, g, { h: 0.4, dur: 450 });
    }
    return shakeNo(this, g, { amt: 0.15, axis: 'y', dip: 0, dur: 450 });
  }

  clear() {
    if (this.person) this.scene.remove(this.person);
    this.person = null;
  }
}
