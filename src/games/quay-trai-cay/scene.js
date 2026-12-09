// Cảnh 3D: quầy chợ gỗ + trái cây low-poly dựng từ khối cơ bản (không cần file mô hình).
import * as THREE from '../../../lib/three.module.js';
import { motionAmp } from '../../core/settings.js';
import { getModel } from '../../core/models.js';
import { ease, hop, shakeNo, burst, ripple, worldPos, isBusy } from '../../core/fx.js';

const mat = (color) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.7 });

// ---- Dựng từng loại trái cây (kích thước ~ đường kính 2 đơn vị) ----
function sphere(r, color, detail = 1) {
  return new THREE.Mesh(new THREE.IcosahedronGeometry(r, detail), mat(color));
}
function stem(y = 1, color = 0x5b3a1e) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.35, 5), mat(color));
  m.position.y = y;
  return m;
}
function leaf(x, y, color = 0x3f9b3a) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.5, 4), mat(color));
  m.position.set(x, y, 0);
  m.rotation.z = -0.9;
  m.scale.z = 0.3;
  return m;
}

const BUILDERS = {
  cam() {
    const g = new THREE.Group();
    g.add(sphere(1, 0xff8a1f), stem(1.02), leaf(0.25, 1.1));
    return g;
  },
  chuoi() {
    const g = new THREE.Group();
    const geo = new THREE.TorusGeometry(1.1, 0.32, 6, 10, Math.PI * 0.85);
    for (let i = 0; i < 3; i++) {
      const b = new THREE.Mesh(geo, mat(0xf7d23e));
      b.rotation.z = Math.PI * 1.07;
      b.position.set(0, 0.8 - i * 0.05, (i - 1) * 0.45);
      b.rotation.x = (i - 1) * 0.25;
      g.add(b);
    }
    return g;
  },
  xoai() {
    const g = new THREE.Group();
    const m = sphere(1, 0xffc21a);
    m.scale.set(0.75, 1.15, 0.7);
    m.rotation.z = 0.35;
    g.add(m, stem(1.15));
    return g;
  },
  duahau() {
    const g = new THREE.Group();
    const m = sphere(1.15, 0x2f8f3a, 2);
    m.scale.set(1.15, 0.95, 0.95);
    g.add(m);
    // Sọc dưa: các vòng xanh đậm
    for (let i = 0; i < 4; i++) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.07, 4, 16), mat(0x14531c));
      r.rotation.y = (i * Math.PI) / 4;
      r.scale.set(1.2, 0.98, 1);
      g.add(r);
    }
    return g;
  },
  tao() {
    const g = new THREE.Group();
    const m = sphere(1, 0xd8262b);
    m.scale.set(1.05, 0.95, 1.05);
    g.add(m, stem(0.98), leaf(0.3, 1.05));
    return g;
  },
  thanhlong() {
    const g = new THREE.Group();
    const m = sphere(1, 0xe8378f);
    m.scale.set(0.9, 1.2, 0.9);
    g.add(m);
    // Tai xanh của thanh long
    const n = 10;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, y = -0.6 + (i % 3) * 0.55;
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 4), mat(0x6cc04a));
      const rr = Math.sqrt(1 - (y / 1.2) ** 2) * 0.9;
      c.position.set(Math.cos(a) * rr, y + 0.2, Math.sin(a) * rr);
      c.lookAt(c.position.clone().multiplyScalar(2).setY(y + 0.9));
      c.rotateX(Math.PI / 2);
      g.add(c);
    }
    return g;
  },
  nho() {
    const g = new THREE.Group();
    const rows = [4, 3, 2, 1];
    rows.forEach((count, row) => {
      for (let i = 0; i < count; i++) {
        const b = sphere(0.32, 0x7a3fb5, 0);
        b.position.set((i - (count - 1) / 2) * 0.55, 0.75 - row * 0.5, (row % 2) * 0.2);
        g.add(b);
      }
    });
    g.add(stem(1.05, 0x6b8e23));
    return g;
  },
  chanh() {
    const g = new THREE.Group();
    const m = sphere(0.8, 0x7ccf3a);
    m.scale.set(1.15, 0.9, 0.9);
    g.add(m, leaf(0.2, 0.8));
    return g;
  },
};

// Trái cây: ưu tiên model Meshy, thiếu model thì dùng hình dựng sẵn ở trên
const MODEL_OPTS = { cam: { tint: 0xffc080 }, thanhlong: { name: 'thanh-long' } };
// Đáy trái (toạ độ trong nhóm, trước khi phóng 1,25): ở y = 0,2 và nhún xuống 0,12 vẫn chạm vừa mặt đĩa (y = -0,98)
const FRUIT_BOTTOM = -0.85;
function buildFruit(id) {
  const o = MODEL_OPTS[id] || {};
  const m = getModel(o.name || id, 2.3, o) || BUILDERS[id]();
  // Đặt đáy trái lên mặt đĩa: trái cao (dứa, thanh long...) không còn xuyên qua đĩa
  const box = new THREE.Box3().setFromObject(m);
  m.position.y += FRUIT_BOTTOM - box.min.y;
  const g = new THREE.Group();
  g.add(m);
  return g;
}

// Quầy model Meshy: mái che + bàn gỗ, đặt phía sau đĩa trái cây
function buildStallModel() {
  const m = getModel('quay-cho', 9);
  if (!m) return null;
  const g = new THREE.Group();
  const s = m.userData.size;
  m.position.set(0, -3.4 + (s.y * 9) / 2, -1.6);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.5, 0.2, 24), mat(0xe9e2d0));
  plate.position.set(0, -1.08, 0);
  g.add(m, plate);
  return g;
}

// ---- Quầy chợ ----
function buildStall() {
  const fromModel = buildStallModel();
  if (fromModel) return fromModel;
  const g = new THREE.Group();
  const wood = mat(0x9c6b3c), woodDark = mat(0x6e4524);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(9, 1.6, 3), wood);
  counter.position.set(0, -2.2, 0);
  const top = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.25, 3.3), woodDark);
  top.position.set(0, -1.3, 0);
  // Mái che sọc
  for (let i = 0; i < 9; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.2, 2.2), mat(i % 2 ? 0xffffff : 0xd9452b));
    s.position.set(-4.2 + i * 1.05, 3.6, -0.6);
    s.rotation.x = 0.35;
    g.add(s);
  }
  for (const x of [-4.4, 4.4]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6, 0.3), woodDark);
    p.position.set(x, 0.6, -1.4);
    g.add(p);
  }
  // Đĩa đặt trái
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.5, 0.2, 16), mat(0xe9e2d0));
  plate.position.set(0, -1.08, 0);
  g.add(counter, top, plate);
  return g;
}


export class FruitScene {
  constructor(container) {
    this.container = container;
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf6ead2);
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    this.camera.position.set(0, 2.2, 13);
    this.camera.lookAt(0, 0, 0);

    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xb89a72, 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(4, 8, 6);
    this.scene.add(sun, buildStall());

    this.current = null;   // trái đang trên đĩa
    this.anims = [];       // các animation đang chạy
    this.clock = performance.now();

    this.onResize = () => this.resize();
    window.addEventListener('resize', this.onResize);
    this.resize();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  resize() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    // Màn hình dọc: lùi camera để quầy vẫn vừa khung
    this.camera.position.z = w / h < 1 ? 13 / Math.max(w / h, 0.5) : 13;
    this.camera.updateProjectionMatrix();
  }

  loop(now) {
    this.anims = this.anims.filter((a) => {
      const t = Math.min((now - a.start) / a.dur, 1);
      a.step(t);
      if (t >= 1) { a.done(); return false; }
      return true;
    });
    if (this.current && !isBusy(this.current) && !this.anims.length) {
      // Chuyển động nền: trái xoay chậm và bồng bềnh
      const k = motionAmp();
      this.current.rotation.y += 0.006 * k;
      this.current.position.y = 0.2 + Math.sin(now / 600) * 0.12 * k;
    }
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(this.loop);
  }

  animate(dur, step) {
    return new Promise((done) => this.anims.push({ start: performance.now(), dur, step, done }));
  }

  // Trái cũ lăn ra khỏi quầy, trái mới rơi từ trên xuống đĩa rồi nảy nhẹ.
  // Resolve khi trái mới đã chạm đĩa (người chơi nhìn rõ) — nhún nhẹ sau đó không chặn tính giờ.
  async show(fruitId) {
    const old = this.current;
    const fresh = buildFruit(fruitId);
    fresh.scale.setScalar(1.25);
    fresh.userData.baseScale = fresh.scale.clone();
    fresh.position.set(0, 7, 0);
    fresh.rotation.y = Math.random() * Math.PI * 2;
    this.scene.add(fresh);
    this.current = fresh;
    if (old) {
      const x0 = old.position.x, y0 = old.position.y;
      // lăn sang trái: đi ngang + xoay quanh trục z + rơi xuống mép quầy
      this.animate(380, (t) => {
        const e = ease.in(t);
        old.position.x = x0 - 13 * e;
        old.position.y = y0 - 2.5 * e * e;
        old.rotation.z += 0.18;
      }).then(() => this.disposeObj(old));
    }
    await this.animate(360, (t) => {
      const e = ease.out(t);
      fresh.position.y = 7 - 6.8 * e;
      // thân hơi dài ra khi rơi
      fresh.scale.set(1.25 * (1 - 0.08 * (1 - t)), 1.25 * (1 + 0.12 * (1 - t)), 1.25 * (1 - 0.08 * (1 - t)));
    });
    fresh.position.y = 0.2;
    fresh.scale.setScalar(1.25);
    // chạm đĩa: nhún nhẹ (không chờ)
    this.animate(240, (t) => {
      const a = Math.sin(t * Math.PI) * 0.12 * motionAmp();
      fresh.scale.set(1.25 * (1 + a * 0.6), 1.25 * (1 - a), 1.25 * (1 + a * 0.6));
    });
    // Đợi 1 khung hình để trái chắc chắn đã hiển thị rồi mới bắt đầu tính giờ
    await new Promise((r) => requestAnimationFrame(() => r()));
  }

  // Đúng: trái bật nhảy xoay một vòng, pháo giấy + vòng sáng. Sai: trái lắc đầu nhẹ.
  feedback(correct) {
    const f = this.current;
    if (!f) return Promise.resolve();
    f.position.y = 0.2;
    if (correct) {
      const p = worldPos(f, 0.4);
      burst(this, p, { n: 20, speed: 6 });
      ripple(this, p.setY(-0.9), { r: 1.6, grow: 1.8, flat: true });
      return hop(this, f, { h: 1.3, spin: 1, axis: 'y', dur: 640 });
    }
    return shakeNo(this, f, { amt: 0.35, axis: 'z', dur: 520 });
  }

  clear() {
    if (this.current) this.disposeObj(this.current);
    this.current = null;
  }

  disposeObj(obj) {
    this.scene.remove(obj);
    obj.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    });
  }
}

