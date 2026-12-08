// Cảnh 3D Ngã Tư Xe Máy: nhìn từ trên xuống, đường hẻm, cổng hẻm có màu, mũi tên gạt ở ngã rẽ.
import { THREE, BaseScene, mat, textSprite } from '../../core/scene3d.js';
import { COLORS, LAYOUTS } from './logic.js';
import { getModel } from '../../core/models.js';
import { ease, hop, shakeNo, pulse, burst, ripple, popIn, isBusy } from '../../core/fx.js';

function makeBike(hex) {
  const g = new THREE.Group();
  g.scale.setScalar(1.4);
  // Ưu tiên xe máy Meshy tô màu của xe (đầu xe model hướng -x → xoay về +z)
  const scooter = getModel('xe-may', 1.1, { color: hex });
  const body = scooter || new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.35, 0.95), mat(hex));
  body.position.y = scooter ? (scooter.userData.size.y * 1.1) / 2 : 0.35;
  if (scooter) body.rotation.y = Math.PI / 2;
  const rider = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 0), mat(0xf1c27d));
  rider.position.set(0, 0.8, -0.1);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(hex));
  helmet.position.set(0, 0.85, -0.1);
  g.add(body, rider, helmet);
  if (!scooter) for (const z of [-0.4, 0.4]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 10), mat(0x222222));
    w.rotation.z = Math.PI / 2;
    w.position.set(0, 0.2, z);
    g.add(w);
  }
  return g;
}

export class TrafficScene extends BaseScene {
  constructor(el) {
    super(el, { bg: 0xdfeccf, pos: [0, 15, 8.5], look: [0, 0, 0.4], width: 12.5, height: 23, fov: 45 });
    this.map = new THREE.Group();
    this.scene.add(this.map);
    this.bikes = new Map();
    this.markers = [];
    this.onSwitch = null;
    this.ray = new THREE.Raycaster();
    this.renderer.domElement.addEventListener('pointerdown', (e) => this.tap(e));
    this.start();
  }

  // Dựng bản đồ: đường, cổng hẻm, mũi tên ở ngã rẽ
  setLayout(dests) {
    this.clearMap();
    const L = LAYOUTS[dests];
    this.layout = L;
    const road = (a, b) => {
      const len = Math.hypot(b.x - a.x, b.z - a.z);
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.1, len + 1.2), mat(0x8d8d8d));
      m.position.set((a.x + b.x) / 2, 0.05, (a.z + b.z) / 2);
      m.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
      this.map.add(m);
    };
    for (const node of Object.values(L)) {
      for (const k of node.kids || (node.next ? [node.next] : [])) road(node, L[k]);
      if (node.leaf !== undefined) {
        const c = COLORS[node.leaf].hex;
        const pad = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.14, 1.2), mat(c));
        pad.position.set(node.x, 0.08, node.z);
        const house = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.2, 1), mat(0xf3e9d6));
        house.position.set(node.x, 0.6, node.z - 1.2);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(1.4, 0.9, 4), mat(c));
        roof.rotation.y = Math.PI / 4;
        roof.position.set(node.x, 1.65, node.z - 1.2);
        this.map.add(pad, house, roof);
        node.gate = roof;
      }
      if (node.kids) {
        const m = new THREE.Group();
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.2, 20), mat(0xffffff));
        // Mũi tên phẳng, mũi hướng +z sau khi đặt nằm
        const sh = new THREE.Shape();
        [[-0.18, 0.45], [0.18, 0.45], [0.18, 0], [0.42, 0], [0, -0.6], [-0.42, 0], [-0.18, 0]].forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
        const arrow = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: 0x1565c0, side: THREE.DoubleSide }));
        arrow.rotation.x = -Math.PI / 2;
        arrow.position.y = 0.12;
        const pivot = new THREE.Group();
        pivot.add(arrow);
        const label = textSprite(String(node.sw + 1), { w: 0.8 });
        label.position.set(-1.2, 0.8, 0.4);
        m.add(disc, pivot, label);
        m.position.set(node.x, 0.6, node.z);
        m.userData = { sw: node.sw, node, pivot };
        this.map.add(m);
        this.markers.push(m);
      }
    }
    this.angles = null;
  }

  // Vào đợt mới: bản đồ trồi lên, nhà các hẻm mọc lên, mũi tên bật ra
  async intro() {
    this.map.scale.set(1, 0.01, 1);
    await this.animate(240, (t) => this.map.scale.set(1, 0.01 + 0.99 * ease.out(t), 1));
    this.map.scale.set(1, 1, 1);
    const gates = Object.values(this.layout).filter((n) => n.gate).map((n) => n.gate);
    await Promise.all([
      ...gates.map((g, i) => popIn(this, g, { dur: 320, delay: i * 70 })),
      ...this.markers.map((m, i) => popIn(this, m, { dur: 300, delay: 120 + i * 70 })),
    ]);
  }

  // Xoay mũi tên về phía nhánh đang được gạt
  // Xoay mũi tên về phía nhánh đang được gạt (lần đầu đặt ngay, sau đó quay mượt + đĩa phồng)
  setSwitches(sw) {
    const first = !this.angles;
    this.angles ??= [];
    this.markers.forEach((m, i) => {
      const { node, pivot } = m.userData;
      const to = this.layout[node.kids[sw[node.sw]]];
      const target = Math.atan2(to.x - node.x, to.z - node.z);
      if (first) { pivot.rotation.y = target; this.angles[i] = target; return; }
      if (Math.abs(target - this.angles[i]) < 1e-6) return;
      const from = pivot.rotation.y;
      this.angles[i] = target;
      pulse(this, m, { amt: 0.18, dur: 220 });
      this.animate(200, (t) => { if (this.angles[i] === target) pivot.rotation.y = from + (target - from) * ease.back(t); });
    });
  }

  tap(e) {
    if (!this.onSwitch) return;
    const r = this.renderer.domElement.getBoundingClientRect();
    const p = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(p, this.camera);
    // Dễ chạm: lấy mũi tên gần điểm chạm nhất trên mặt đất (bán kính 1,6)
    const hit = new THREE.Vector3();
    this.ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.6), hit);
    let best = null, bd = 1.6;
    for (const m of this.markers) {
      const d = Math.hypot(m.position.x - hit.x, m.position.z - hit.z);
      if (d < bd) { bd = d; best = m; }
    }
    if (best) this.onSwitch(best.userData.sw);
  }

  // Cập nhật vị trí các xe: list = [{ id, color, x, z, dir }]
  syncBikes(list) {
    for (const b of list) {
      let g = this.bikes.get(b.id);
      if (!g) { g = makeBike(COLORS[b.color].hex); this.bikes.set(b.id, g); this.map.add(g); popIn(this, g, { dur: 260 }); }
      g.position.set(b.x, 0, b.z);
      g.rotation.y = b.dir;
    }
  }

  // Xe máy nảy nhẹ khi chạy
  update(now) {
    let i = 0;
    for (const g of this.bikes.values()) g.position.y = Math.abs(Math.sin(now / 110 + i++)) * 0.07 * this.k;
    this.markers.forEach((m, j) => {
      if (!isBusy(m)) m.position.y = 0.6 + Math.sin(now / 500 + j) * 0.05 * this.k;
    });
  }

  // Xe tới hẻm: xe chạy vào nhà rồi nhỏ dần; đúng → mái nhà nảy + pháo giấy màu hẻm, sai → mái lắc đầu
  arrive(id, leaf, ok) {
    const g = this.bikes.get(id);
    const gate = this.layout[Object.keys(this.layout).find((k) => this.layout[k].leaf === leaf)].gate;
    const mark = textSprite(ok ? '✓' : '✗', { w: 0.9, color: ok ? '#1b5e20' : '#c2410c' });
    mark.position.set(gate.position.x, 2.2, gate.position.z + 2.4);
    this.map.add(mark);
    popIn(this, mark, { dur: 260 });
    const top = gate.position.clone().setY(2);
    if (ok) {
      burst(this, top, { colors: [gate.material.color.getHex(), 0xffffff, 0xffd54f], n: 12, speed: 4.5, size: 0.14 });
      ripple(this, gate.position.clone().setY(0.2).add(new THREE.Vector3(0, 0, 1.2)), { color: gate.material.color.getHex(), r: 0.9, grow: 2, flat: true });
      hop(this, gate, { h: 0.6, dur: 480 }).then(() => setTimeout(() => this.map.remove(mark), 300));
    } else {
      shakeNo(this, gate, { amt: 0.4, axis: 'y', dip: 0 }).then(() => setTimeout(() => this.map.remove(mark), 300));
    }
    if (g) {
      this.bikes.delete(id);
      const p0 = g.position.clone(), p1 = gate.position.clone().setY(0);
      this.animate(260, (t) => {
        g.position.lerpVectors(p0, p1, ease.in(t) * 0.6);
        g.scale.setScalar(1.4 * (1 - ease.in(t)) + 0.001);
      }).then(() => this.map.remove(g));
    }
  }

  // Hết đợt xe: đúng (≥ nửa) → pháo giấy giữa bản đồ
  feedback(ok) {
    if (!ok) return Promise.resolve();
    const c = new THREE.Vector3(0, 2, -1.2);
    ripple(this, c.clone().setY(0.3), { r: 1.5, grow: 3, flat: true, dur: 700 });
    return burst(this, c, { n: 26, speed: 7 });
  }

  clearMap() {
    this.map.clear();
    this.bikes.clear();
    this.markers = [];
  }

  clear() {
    for (const g of this.bikes.values()) this.map.remove(g);
    this.bikes.clear();
  }
}
