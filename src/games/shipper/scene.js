// Cảnh 3D Shipper Phố Cổ: bản đồ ngã hẻm nhìn chéo (isometric), quán, nhà, xe máy.
import { tr } from '../../core/i18n.js';
import * as THREE from '../../../lib/three.module.js';
import { motionAmp } from '../../core/settings.js';
import { getModel } from '../../core/models.js';
import { bit } from './logic.js';
import { ease, hop, shakeNo, pulse, burst, ripple, popIn, dropIn, worldPos, isBusy } from '../../core/fx.js';

const STEP = 3;   // khoảng cách giữa 2 ngã
const ORDER_COLORS = ['#d32f2f', '#1565c0', '#2e7d32', '#6a1b9a', '#ef6c00', '#00838f'];
const mat = (color) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.8 });

// Nhãn chữ (sprite) luôn quay về phía camera, ví dụ "Quán 1", "Nhà 1"
function makeLabel(text, bg, fg = '#fff') {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 112;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
  sprite.scale.set(2.3, 1.0, 1);
  sprite.renderOrder = 10;
  sprite.userData.draw = (t, b, f = fg) => {
    const g = c.getContext('2d');
    g.clearRect(0, 0, 256, 112);
    g.fillStyle = b;
    g.beginPath();
    g.roundRect(6, 6, 244, 100, 24);
    g.fill();
    g.lineWidth = 6;
    g.strokeStyle = '#ffffff';
    g.stroke();
    g.fillStyle = f;
    g.font = 'bold 56px system-ui, -apple-system, Roboto, "Noto Sans", "Segoe UI", Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(t, 128, 60);
    tex.needsUpdate = true;
  };
  sprite.userData.draw(text, bg);
  return sprite;
}

// Nền tròn màu của cặp quán–nhà (giữ màu ghép cặp khi dùng model Meshy)
function colorPad(color) {
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.08, 20), mat(color));
  pad.position.y = 0.04;
  return pad;
}

// Model Meshy đứng trên nền màu; null nếu chưa có model
function modelOnPad(name, size, color) {
  const m = getModel(name, size);
  if (!m) return null;
  m.position.y = 0.08 + (m.userData.size.y * size) / 2;
  const g = new THREE.Group();
  g.add(colorPad(color), m);
  return g;
}

function buildShop(color) {
  const fromModel = modelOnPad('quan', 1.6, color);
  if (fromModel) return fromModel;
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.1, 1.3), mat(0xf5ecd7));
  base.position.y = 0.55;
  const awning = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.15, 1.5), mat(color));
  awning.position.y = 1.2;
  g.add(base, awning);
  return g;
}

function buildHouse(color) {
  const fromModel = modelOnPad('nha', 1.7, color);
  if (fromModel) return fromModel;
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.4, 1.2), mat(0xfff3e0));
  base.position.y = 0.7;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.05, 0.8, 4), mat(color));
  roof.position.y = 1.8;
  roof.rotation.y = Math.PI / 4;
  g.add(base, roof);
  return g;
}

function buildBike() {
  const g = new THREE.Group();
  // Ưu tiên xe máy Meshy (đầu xe model hướng -x → xoay về +x), tô vàng
  const scooter = getModel('xe-may', 1.4, { color: 0xfbc02d });
  const body = scooter || new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 0.4), mat(0xfbc02d));
  body.position.y = scooter ? (scooter.userData.size.y * 1.4) / 2 : 0.55;
  if (scooter) body.rotation.y = Math.PI;
  const rider = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), mat(0x37474f));
  rider.position.set(0.05, 1.05, 0);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), mat(0x1565c0));
  helmet.position.set(0.1, 1.45, 0);
  g.add(body, rider, helmet);
  if (!scooter) for (const x of [-0.45, 0.45]) {
    const w = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.08, 6, 12), mat(0x212121));
    w.position.set(x, 0.25, 0);
    g.add(w);
  }
  const cargo = new THREE.Group();   // các thùng hàng đang chở
  cargo.position.set(-0.45, 0.85, 0);
  g.add(cargo);
  g.userData.cargo = cargo;
  return g;
}

export class MapScene {
  constructor(container) {
    this.container = container;
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xe8dcc2);
    this.camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 200);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x9a8a70, 1.7));
    const sun = new THREE.DirectionalLight(0xffffff, 1.3);
    sun.position.set(6, 14, 4);
    this.scene.add(sun);

    this.root = null;
    this.puzzle = null;
    this.onNode = null;
    this.interactive = false;
    this.raycaster = new THREE.Raycaster();
    this.renderer.domElement.addEventListener('pointerdown', (e) => this.onPointer(e));

    this.anims = [];
    window.addEventListener('resize', () => this.resize());
    this.resize();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  pos(id) {
    const p = this.puzzle;
    const r = Math.floor(id / p.cols), c = id % p.cols;
    return new THREE.Vector3((c - (p.cols - 1) / 2) * STEP, 0, (r - (p.rows - 1) / 2) * STEP);
  }

  resize() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    this.renderer.setSize(w, h);
    this.aspect = w / h;
    this.fitCamera();
  }

  // Camera chéo 45°, khung nhìn vừa bản đồ, chừa chỗ cho thanh trên và nút dưới
  fitCamera() {
    const cols = this.puzzle?.cols ?? 4, rows = this.puzzle?.rows ?? 4;
    const span = (Math.max(cols, rows) - 1) * STEP + 4;
    const half = Math.max(span * 0.8,(span * 0.76) / this.aspect);
    this.camera.left = -half * this.aspect;
    this.camera.right = half * this.aspect;
    // dời khung lên một chút → bản đồ nằm thấp hơn, nhãn "Nhà/Quán" không lọt dưới dòng trạng thái
    const lift = half * 0.14;
    this.camera.top = half + lift;
    this.camera.bottom = -half + lift;
    this.camera.position.set(20, 24, 20);
    this.camera.lookAt(0, 0, 1.2);
    this.camera.updateProjectionMatrix();
  }

  loop(now) {
    this.anims = this.anims.filter((a) => {
      const t = Math.min((now - a.start) / a.dur, 1);
      a.step(t);
      if (t >= 1) { a.done(); return false; }
      return true;
    });
    // Vòng sáng các ngã đi được nhấp nháy nhẹ
    if (this.rings) this.rings.forEach((r) => r.scale.setScalar(1 + Math.sin(now / 250) * 0.08));
    if (this.bike && !isBusy(this.bike)) this.bike.scale.y = 1 + Math.sin(now / 90) * 0.035 * motionAmp(); // máy nổ rung rung
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(this.loop);
  }

  animate(dur, step) {
    return new Promise((done) => this.anims.push({ start: performance.now(), dur, step, done }));
  }

  // Dựng toàn bộ bản đồ cho một màn
  setPuzzle(p) {
    this.clear();
    this.puzzle = p;
    const root = new THREE.Group();
    this.root = root;
    this.scene.add(root);

    // Đường: dải xám nối các ngã; đường một chiều có mũi tên vàng
    for (const [a, b] of p.edges) {
      const A = this.pos(a), B = this.pos(b);
      const road = new THREE.Mesh(new THREE.BoxGeometry(A.distanceTo(B), 0.1, 0.9), mat(0x8d8d8d));
      road.position.copy(A).add(B).multiplyScalar(0.5);
      road.rotation.y = -Math.atan2(B.z - A.z, B.x - A.x);
      root.add(road);
    }
    for (const [a, b] of p.oneWay) {
      const A = this.pos(a), B = this.pos(b);
      const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.8, 3), mat(0xffd600));
      arrow.position.copy(A).add(B).multiplyScalar(0.5).setY(0.2);
      arrow.rotation.z = -Math.PI / 2;  // mũi tên nằm ngang chỉ theo +x
      const holder = new THREE.Group();
      holder.position.copy(arrow.position);
      arrow.position.set(0, 0, 0);
      holder.add(arrow);
      holder.rotation.y = -Math.atan2(B.z - A.z, B.x - A.x);
      root.add(holder);
    }

    // Ngã rẽ + vùng bấm vô hình (rộng để dễ chạm)
    this.hits = [];
    const n = p.cols * p.rows;
    for (let id = 0; id < n; id++) {
      const node = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.16, 12), mat(0xcfc3ad));
      node.position.copy(this.pos(id));
      const hit = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.8, 8), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.copy(this.pos(id));
      hit.userData.id = id;
      root.add(node, hit);
      this.hits.push(hit);
    }

    // Quán và nhà đặt chéo phía sau ngã của nó, có nhãn số
    this.labels = [];
    p.orders.forEach((o, i) => {
      const color = ORDER_COLORS[i];
      const shop = buildShop(color);
      shop.position.copy(this.pos(o.shop)).add(new THREE.Vector3(-1.05, 0, -1.05));
      const house = buildHouse(color);
      house.position.copy(this.pos(o.house)).add(new THREE.Vector3(-1.05, 0, -1.05));
      const shopLabel = makeLabel(`${tr("Shop", "Quán")} ${i + 1}`, color);
      shopLabel.position.copy(shop.position).setY(2.3);
      const houseLabel = makeLabel(`${tr("Home", "Nhà")} ${i + 1}`, color);
      houseLabel.position.copy(house.position).setY(2.9);
      root.add(shop, house, shopLabel, houseLabel);
      this.labels.push({ shopLabel, houseLabel, color, i, shop, house });
    });

    this.bike = buildBike();
    this.bike.userData.baseScale = new THREE.Vector3(1, 1, 1);
    root.add(this.bike);
    this.rings = [];
    this.prev = null;
    this.fitCamera();
  }

  // Vào màn: bản đồ trồi lên, quán và nhà mọc lên lần lượt, xe rơi xuống điểm xuất phát
  async intro() {
    const root = this.root;
    if (!root) return;
    root.scale.set(1, 0.01, 1);
    const props = this.labels.flatMap(({ shop, house, shopLabel, houseLabel }) => [shop, house, shopLabel, houseLabel]);
    props.forEach((o) => o.scale.multiplyScalar(0.001));
    this.bike.visible = false;
    await this.animate(260, (t) => root.scale.set(1, 0.01 + 0.99 * ease.out(t), 1));
    root.scale.set(1, 1, 1);
    props.forEach((o) => { o.scale.multiplyScalar(1000); o.userData.baseScale = o.scale.clone(); });
    await Promise.all(props.map((o, i) => popIn(this, o, { dur: 320, delay: Math.floor(i / 2) * 70 })));
    this.bike.visible = true;
    await dropIn(this, this.bike, { h: 4, dur: 480 });
  }

  // Cập nhật vị trí xe, thùng hàng, nhãn đã lấy / đã giao
  setState(st) {
    const prev = this.prev;
    this.prev = st;
    if (!isBusy(this.bike)) this.bike.position.copy(this.pos(st.pos));
    const cargo = this.bike.userData.cargo;
    cargo.clear();
    let k = 0;
    this.puzzle.orders.forEach((o, i) => {
      if ((st.picked & bit(i)) && !(st.delivered & bit(i))) {
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), mat(ORDER_COLORS[i]));
        box.position.y = k++ * 0.42;
        box.userData.order = i;
        cargo.add(box);
      }
    });
    this.labels.forEach(({ shopLabel, houseLabel, color, i }) => {
      const picked = !!(st.picked & bit(i)), delivered = !!(st.delivered & bit(i));
      shopLabel.userData.draw(picked ? `${tr("Shop", "Quán")} ${i + 1} ✓` : `${tr("Shop", "Quán")} ${i + 1}`, picked ? '#9e9e9e' : color);
      houseLabel.userData.draw(delivered ? `${tr("Home", "Nhà")} ${i + 1} ✓` : `${tr("Home", "Nhà")} ${i + 1}`, delivered ? '#43a047' : color);
    });
    // Vừa lấy hàng: thùng bật lên trên xe, nhãn quán phồng. Vừa giao: nhà nảy lên, pháo giấy màu đơn.
    // (Đi lại / làm lại không có hiệu ứng)
    if (!prev || st.pos === prev.pos) return;
    this.labels.forEach(({ shopLabel, houseLabel, house, color, i }) => {
      if ((st.picked & bit(i)) && !(prev.picked & bit(i))) {
        pulse(this, shopLabel, { amt: 0.3, dur: 320 });
        const box = cargo.children.find((b) => b.userData.order === i);
        if (box) popIn(this, box, { dur: 300 });
      }
      if ((st.delivered & bit(i)) && !(prev.delivered & bit(i))) {
        pulse(this, houseLabel, { amt: 0.3, dur: 320 });
        hop(this, house, { h: 0.6, dur: 520 });
        const p = worldPos(house, 1.4);
        burst(this, p, { colors: [new THREE.Color(color).getHex(), 0xffffff, 0xffd54f], n: 14, speed: 5 });
        ripple(this, worldPos(house, 0.1), { color: new THREE.Color(color).getHex(), r: 1.1, grow: 2, flat: true });
      }
    });
  }

  // Vòng xanh quanh các ngã có thể chạy tới; from = null để tắt
  setReachable(from) {
    this.rings.forEach((r) => { this.root.remove(r); r.geometry.dispose(); r.material.dispose(); });
    this.rings = [];
    this.interactive = from !== null;
    if (from === null) return;
    this.reachable = new Set(this.puzzle.adj[from]);
    for (const id of this.reachable) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.13, 6, 24), new THREE.MeshBasicMaterial({ color: 0x1565c0 }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.copy(this.pos(id)).setY(0.15);
      this.root.add(ring);
      this.rings.push(ring);
    }
  }

  onPointer(e) {
    if (!this.interactive || !this.hits) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    const p = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(p, this.camera);
    const hit = this.raycaster.intersectObjects(this.hits)
      .map((h) => h.object.userData.id)
      .find((id) => this.reachable.has(id));   // ưu tiên ngã đi được nếu vùng bấm chồng nhau
    if (hit !== undefined) this.onNode?.(hit);
  }

  // Xe chạy từ ngã hiện tại tới ngã kế bên (420ms): quay đầu mượt, chồm lên khi rồ ga, nghiêng khi cua, xóc nhẹ
  async moveTo(fromId, toId) {
    const A = this.pos(fromId), B = this.pos(toId);
    const bike = this.bike;
    const r0 = bike.rotation.y;
    let r1 = -Math.atan2(B.z - A.z, B.x - A.x);
    r1 = r0 + Math.atan2(Math.sin(r1 - r0), Math.cos(r1 - r0)); // quay theo góc ngắn nhất
    const turn = r1 - r0;
    const k = motionAmp();
    const done = (bike.userData.busy = (bike.userData.busy || 0) + 1, () => { bike.userData.busy--; });
    await this.animate(420, (t) => {
      bike.position.lerpVectors(A, B, ease.inOut(t));
      bike.rotation.y = r0 + turn * Math.min(1, t / 0.3);
      bike.rotation.x = -Math.sign(turn) * Math.sin(Math.min(1, t / 0.3) * Math.PI) * 0.25 * k; // nghiêng khi cua
      bike.rotation.z = Math.sin(t * Math.PI) * 0.12 * k;                                       // chồm đầu xe
      bike.position.y = Math.abs(Math.sin(t * Math.PI * 3)) * 0.08 * k;                         // xóc đường
    });
    bike.position.copy(B);
    bike.rotation.set(0, r1, 0);
    done();
  }

  // Xong màn: xe bốc đầu xoay một vòng + pháo giấy. Hết lượt thử: xe lắc đầu.
  feedback(ok) {
    if (!this.bike) return Promise.resolve();
    if (ok) {
      const p = worldPos(this.bike, 1.2);
      burst(this, p, { n: 24, speed: 7 });
      ripple(this, worldPos(this.bike, 0.15), { r: 1.2, grow: 2.6, flat: true, dur: 750 });
      return hop(this, this.bike, { h: 1.4, spin: 1, axis: 'y', dur: 720 });
    }
    return shakeNo(this, this.bike, { amt: 0.35, axis: 'y', dip: 0 });
  }

  clear() {
    if (!this.root) return;
    this.scene.remove(this.root);
    this.root.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) { o.material.map?.dispose(); o.material.dispose(); }
    });
    this.root = null;
    this.rings = [];
    this.hits = null;
    this.interactive = false;
  }
}
