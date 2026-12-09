// Cảnh 3D Cân Đĩa: cân hai đĩa bằng đồng, các bao hàng ghi số ký. Cân giữ thăng bằng tới khi trả lời,
// rồi nghiêng về bên nặng (đĩa luôn treo thẳng đứng theo đầu đòn cân).
import { THREE, BaseScene, mat, canvasPlane, UI_FONT } from '../../core/scene3d.js';
import { ease, dropIn, burst, ripple, shakeNo, popIn } from '../../core/fx.js';
import { total } from './logic.js';
import { fitModel } from '../../core/models.js';
import { tr } from '../../core/i18n.js';

const ARM = 3.7;      // nửa chiều dài đòn cân
const HANG = 2.7;     // dây treo đĩa
const PIVOT_Y = 2.6;
const BAG_H = 1.2;    // chiều cao bao tải model (2 hàng vẫn nằm dưới đòn cân)
const BAG_COLORS = [0xd9b98a, 0xc9a56e, 0xe2c79a, 0xbf9a62];

// Mặt trước bao: số ký to, chữ "ký" nhỏ
function bagFace(kg) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 224;
  const g = c.getContext('2d');
  g.fillStyle = '#f5e6c8'; g.fillRect(0, 0, 256, 224);
  g.strokeStyle = '#8a5a2b'; g.lineWidth = 10; g.strokeRect(10, 10, 236, 204);
  g.fillStyle = '#3b2412'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${kg >= 10 ? 120 : 140}px ${UI_FONT}`;
  g.fillText(String(kg), 128, 100);
  g.font = `700 44px ${UI_FONT}`;
  g.fillText(tr('kg', 'ký'), 128, 184);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function drawSum(g, W, H, text, color) {
  g.fillStyle = '#fffaf0';
  g.beginPath(); g.roundRect(6, 6, W - 12, H - 12, H / 2 - 6); g.fill();
  g.lineWidth = 8; g.strokeStyle = color; g.stroke();
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${Math.round(H * 0.56)}px ${UI_FONT}`;
  g.fillText(text, W / 2, H / 2 + 4);
}

// Bao tải Meshy cao BAG_H, nhãn số kg dán mặt trước; gốc toạ độ ở giữa bao như khối hộp cũ.
// Chưa có model thì dùng khối hộp có mặt trước là nhãn.
function makeBag(kg, i) {
  const face = new THREE.MeshStandardMaterial({ map: bagFace(kg), roughness: 0.9 });
  const sack = fitModel('bao-gao', { h: BAG_H, bottom: -0.475 });
  if (!sack) {
    const mats = Array.from({ length: 6 }, (_, f) => (f === 4 ? face : mat(BAG_COLORS[(i + kg) % BAG_COLORS.length])));
    return new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.95, 0.9), mats);
  }
  const g = new THREE.Group();
  const d = sack.userData.dims;
  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.74), face);
  label.position.set(0, -0.475 + BAG_H * 0.4, d.z / 2 + 0.03);
  g.add(sack, label);
  g.userData.h = BAG_H;
  return g;
}

export class ScaleScene extends BaseScene {
  constructor(el) {
    super(el, { bg: 0xe9f1e1, pos: [0, 2.4, 17], look: [0, 0.6, 0], width: 11.5, height: 14 });
    const wood = mat(0x6d4c2f), brass = new THREE.MeshStandardMaterial({ color: 0xc9a23a, metalness: 0.55, roughness: 0.35, flatShading: true });
    // Bàn + chân cân + trụ
    // Bàn gỗ Meshy (mặt bàn ở y = -3.05); chưa có model thì dùng khối hộp
    const table = fitModel('ban-go', { w: 13, top: -3.05, z: -0.5 }) || new THREE.Mesh(new THREE.BoxGeometry(13, 0.5, 4), mat(0x9c6b3c));
    if (table.isMesh) table.position.set(0, -3.3, -0.5);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.4, 0.5, 8), wood);
    base.position.set(0, -2.8, -0.5);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, PIVOT_Y + 2.6, 8), brass);
    post.position.set(0, (PIVOT_Y - 2.6) / 2 - 0.1, -0.5);
    this.scene.add(table, base, post);

    // Đòn cân quay quanh trục giữa
    this.beam = new THREE.Group();
    this.beam.position.set(0, PIVOT_Y, -0.5);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(ARM * 2 + 0.4, 0.22, 0.26), brass);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), brass);
    const needle = new THREE.Mesh(new THREE.ConeGeometry(0.12, 1.2, 6), mat(0xc62828));
    needle.position.y = 0.75;
    this.beam.add(bar, knob, needle);
    this.scene.add(this.beam);

    // Hai đĩa treo
    this.pans = [-1, 1].map((side) => {
      const g = new THREE.Group();
      const dish = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.45, 0.25, 16), brass);
      g.add(dish);
      for (const a of [0, Math.PI, Math.PI * 1.5]) { // dây ở hai bên và phía sau, không che bao
        const x = Math.cos(a) * 1.6, z = Math.sin(a) * 1.6;
        const len = Math.hypot(x, HANG, z);
        const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, len, 4), mat(0x5d4037));
        rope.position.set(x / 2, HANG / 2, z / 2);
        rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-x, HANG, -z).normalize());
        g.add(rope);
      }
      const load = new THREE.Group(); // các bao đặt lên đĩa
      load.position.y = 0.13;
      g.add(load);
      g.userData.load = load;
      g.userData.side = side;
      this.scene.add(g);
      return g;
    });

    // Nhãn tổng số ký hiện sau khi trả lời
    this.sums = [0, 1].map(() => {
      const p = canvasPlane(2.2, 0.9);
      p.visible = false;
      this.scene.add(p);
      return p;
    });
    this.tilt = 0;
    this.start();
  }

  // Đĩa luôn treo ở đầu đòn, đi theo góc nghiêng
  update() {
    this.beam.rotation.z = this.tilt;
    for (const pan of this.pans) {
      const s = pan.userData.side;
      pan.position.set(s * ARM * Math.cos(this.tilt), PIVOT_Y + s * ARM * Math.sin(this.tilt) - HANG, -0.5);
    }
    this.sums.forEach((p, i) => { p.position.set(this.pans[i].position.x, this.pans[i].position.y - 1.0, 1.4); });
  }

  setLoad(pan, kgs) {
    const load = pan.userData.load;
    load.clear();
    // 3 bao một hàng, hàng sau chồng lên trên
    const per = 3;
    kgs.forEach((kg, i) => {
      const row = Math.floor(i / per), inRow = Math.min(per, kgs.length - row * per), col = i % per;
      const bag = makeBag(kg, i);
      bag.position.set((col - (inRow - 1) / 2) * 1.14, 0.48 + row * ((bag.userData.h || 0.95) - 0.02), 0.15);
      bag.rotation.y = (Math.random() - 0.5) * 0.12;
      load.add(bag);
    });
    return [...load.children];
  }

  async present(trial) {
    this.sums.forEach((p) => { p.visible = false; });
    if (Math.abs(this.tilt) > 0.001) {
      const t0 = this.tilt;
      await this.animate(260, (t) => { this.tilt = t0 * (1 - ease.out(t)); });
    }
    this.tilt = 0;
    const bagsL = this.setLoad(this.pans[0], trial.left);
    const bagsR = this.setLoad(this.pans[1], trial.right);
    await Promise.all([...bagsL, ...bagsR].map((b, i) => dropIn(this, b, { h: 2.2, dur: 420, delay: i * 70 })));
  }

  // Lộ đáp án: cân nghiêng về bên nặng, hiện tổng số ký mỗi bên. Đúng: pháo giấy ở đĩa nặng.
  async feedback(ok, trial) {
    const L = total(trial.left), R = total(trial.right);
    const target = L === R ? 0 : L > R ? 0.2 : -0.2;
    const t0 = this.tilt;
    const anim = this.animate(650, (t) => { this.tilt = t0 + (target - t0) * ease.back(t); });
    [L, R].forEach((v, i) => {
      const heavy = (i === 0 ? L > R : R > L);
      this.sums[i].userData.draw((g, W, H) => drawSum(g, W, H, `${v} ${tr("kg", "ký")}`, heavy ? '#b45309' : '#475569'));
      this.sums[i].visible = true;
      this.sums[i].userData.baseScale = new THREE.Vector3(1, 1, 1);
      popIn(this, this.sums[i], { delay: 200 });
    });
    await anim;
    if (ok) {
      const pan = L === R ? null : this.pans[L > R ? 0 : 1];
      const p = pan ? pan.position.clone().add(new THREE.Vector3(0, 1.2, 0)) : new THREE.Vector3(0, PIVOT_Y + 0.6, 0);
      burst(this, p, { n: 18, speed: 5 });
      ripple(this, p, { r: 1.6, grow: 1.6, dur: 520 });
    } else {
      await shakeNo(this, this.beam.children[2], { axis: 'z', amt: 0.4 });
    }
    await new Promise((r) => setTimeout(r, ok ? 250 : 700));
  }

  // Chạm gần đĩa cân nào → 'left' | 'right'; chạm xa cả hai (giữa, nền) thì bỏ qua
  sideAt(x, y) {
    const w = this.renderer.domElement.getBoundingClientRect().width;
    const d = this.pans.map((p) => {
      const s = this.toScreen(p.getWorldPosition(new THREE.Vector3()));
      return Math.hypot(s.x - x, s.y - y);
    });
    const i = d[0] <= d[1] ? 0 : 1;
    return d[i] < w * 0.3 ? (i ? 'right' : 'left') : null;
  }

  clear() {
    for (const pan of this.pans) pan.userData.load.clear();
    this.sums.forEach((p) => { p.visible = false; });
    this.tilt = 0;
  }
}
