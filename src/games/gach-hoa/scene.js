// Cảnh 3D Ghép Gạch Hoa: nhìn từ trên xuống, khung sàn phía trên, khay mảnh gạch bông phía dưới.
import { THREE, BaseScene, mat } from '../../core/scene3d.js';
import { ease, hop, pulse, burst, ripple, popIn, isBusy } from '../../core/fx.js';

const COLORS = ['#c62828', '#1565c0', '#2e7d32', '#f9a825', '#6a1b9a', '#00838f', '#ef6c00', '#5d4037'];
const TRAY_SCALE = 0.75;
const SLOT_W = 3.8, SLOT_H = 3.4;

// Hoạ tiết gạch bông: nền màu + bông hoa 4 cánh + viền
const texCache = new Map();
function tileTexture(color) {
  if (texCache.has(color)) return texCache.get(color);
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = color; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#fff6e0';
  for (const [x, y] of [[64, 34], [94, 64], [64, 94], [34, 64]]) { g.beginPath(); g.ellipse(x, y, 16, 16, 0, 0, 7); g.fill(); }
  g.fillStyle = color; g.beginPath(); g.arc(64, 64, 12, 0, 7); g.fill();
  g.fillStyle = '#fff6e0'; g.beginPath(); g.arc(64, 64, 6, 0, 7); g.fill();
  for (const [x, y] of [[0, 0], [128, 0], [0, 128], [128, 128]]) { g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 6; g.strokeRect(3, 3, 122, 122);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  texCache.set(color, t);
  return t;
}

export class TileScene extends BaseScene {
  constructor(el) {
    super(el, { bg: 0xf3e9d6, fov: 40, pos: [0, 20, 5], look: [0, 0, 0] });
    this.root = new THREE.Group();
    this.scene.add(this.root);
    this.groups = new Map();
    this.onTap = null;
    this.ray = new THREE.Raycaster();
    const cv = this.renderer.domElement;
    cv.style.touchAction = 'none'; // kéo trên màn cảm ứng không cuộn trang
    cv.addEventListener('pointerdown', (e) => this.tap(e));
    cv.addEventListener('pointermove', (e) => this.dragMove(e));
    cv.addEventListener('pointerup', (e) => this.dragEnd(e));
    cv.addEventListener('pointercancel', () => { this.drag = null; });
    this.drag = null;
    this.start();
  }

  // Tự đặt camera để thấy đủ khung + khay, chừa chỗ cho thanh trên và nút dưới
  resize() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    const aspect = w / h;
    this.renderer.setSize(w, h);
    this.camera.aspect = aspect;
    this.cols = aspect < 0.9 ? 3 : 4;
    if (this.trial) this.layout();
    const ext = this.extent || { w: 12, zMin: -5, zMax: 6 };
    const t = Math.tan((this.camera.fov * Math.PI) / 360);
    const distH = ((ext.zMax - ext.zMin) * 1.6) / (2 * t);
    const distW = (ext.w * 1.1) / (2 * t * aspect);
    const d = Math.max(distH, distW);
    const cz = (ext.zMin + ext.zMax) / 2 - 0.6;
    this.camera.position.set(0, d, cz + d * 0.12);
    this.camera.lookAt(0, 0, cz);
    this.camera.updateProjectionMatrix();
  }

  setPuzzle(trial) {
    this.trial = trial;
    this.root.clear();
    this.groups.clear();
    this.prevAt = null;
    this.prevSel = null;
    this.bx0 = -trial.w / 2;
    this.bz0 = -trial.h - 0.6;
    // Khung sàn: viền gỗ + mặt có lưới (và viền gợi ý ở cấp thấp)
    const frame = new THREE.Mesh(new THREE.BoxGeometry(trial.w + 0.6, 0.2, trial.h + 0.6), mat(0x6e4524));
    frame.position.set(0, -0.15, this.bz0 + trial.h / 2);
    const c = document.createElement('canvas');
    const px = 80;
    c.width = trial.w * px; c.height = trial.h * px;
    const g = c.getContext('2d');
    g.fillStyle = '#e8dcc4'; g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = '#c9b9a0'; g.lineWidth = 3;
    for (let x = 0; x <= trial.w; x++) { g.beginPath(); g.moveTo(x * px, 0); g.lineTo(x * px, c.height); g.stroke(); }
    for (let y = 0; y <= trial.h; y++) { g.beginPath(); g.moveTo(0, y * px); g.lineTo(c.width, y * px); g.stroke(); }
    if (trial.outline) this.drawOutline(g, px);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(trial.w, trial.h), new THREE.MeshBasicMaterial({ map: tex }));
    this.boardMesh.rotation.x = -Math.PI / 2;
    this.boardMesh.position.set(0, -0.04, this.bz0 + trial.h / 2);
    this.root.add(frame, this.boardMesh);
    this.layout();
    this.resize();
  }

  // Viền đậm giữa các mảnh của lời giải
  drawOutline(g, px) {
    const own = new Map();
    for (const p of this.trial.pieces) {
      for (const [x, y] of p.solution.cells) own.set(`${x + p.solution.at[0]},${y + p.solution.at[1]}`, p.id);
    }
    g.strokeStyle = '#8a6a48'; g.lineWidth = 7; g.setLineDash([12, 8]);
    for (let y = 0; y < this.trial.h; y++) {
      for (let x = 0; x < this.trial.w; x++) {
        const o = own.get(`${x},${y}`);
        if (x + 1 < this.trial.w && own.get(`${x + 1},${y}`) !== o) { g.beginPath(); g.moveTo((x + 1) * px, y * px); g.lineTo((x + 1) * px, (y + 1) * px); g.stroke(); }
        if (y + 1 < this.trial.h && own.get(`${x},${y + 1}`) !== o) { g.beginPath(); g.moveTo(x * px, (y + 1) * px); g.lineTo((x + 1) * px, (y + 1) * px); g.stroke(); }
      }
    }
  }

  // Vị trí ô khay của từng mảnh + phạm vi cảnh
  layout() {
    const n = this.trial.pieces.length;
    const rows = Math.ceil(n / this.cols);
    const cols = Math.min(n, this.cols);
    this.slots = this.trial.pieces.map((_, i) => ({
      x: ((i % this.cols) - (cols - 1) / 2) * SLOT_W,
      z: 1.6 + Math.floor(i / this.cols) * SLOT_H,
    }));
    this.extent = { w: Math.max(cols * SLOT_W, this.trial.w + 1), zMin: this.bz0 - 0.5, zMax: 1.6 + (rows - 0.5) * SLOT_H };
  }

  // Vẽ lại các mảnh theo trạng thái bàn xếp
  sync(board, selected) {
    this.selGroup = null;
    const prevAt = this.prevAt || new Map();
    const prevSel = this.prevSel;
    this.prevAt = new Map(board.pieces.map((p) => [p.id, p.at ? p.at.join(',') : null]));
    this.prevSel = selected;
    const placed = [], picked = [];
    for (const p of board.pieces) {
      let grp = this.groups.get(p.id);
      if (grp) this.root.remove(grp);
      grp = new THREE.Group();
      const m = new THREE.MeshStandardMaterial({ map: tileTexture(COLORS[p.id % COLORS.length]), roughness: 0.6 });
      for (const [x, y] of p.cells) {
        const cell = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.22, 0.96), m);
        cell.position.set(x + 0.5, 0.11, y + 0.5);
        cell.userData.pid = p.id;
        grp.add(cell);
      }
      if (p.at) {
        grp.position.set(this.bx0 + p.at[0], 0, this.bz0 + p.at[1]);
      } else {
        const w = Math.max(...p.cells.map((c) => c[0])) + 1, h = Math.max(...p.cells.map((c) => c[1])) + 1;
        const slot = this.slots[board.pieces.indexOf(p)];
        grp.scale.setScalar(TRAY_SCALE);
        grp.position.set(slot.x - (w * TRAY_SCALE) / 2, 0, slot.z - (h * TRAY_SCALE) / 2);
      }
      if (p.id === selected) {
        grp.position.y = 0.6;
        this.selGroup = grp;
        grp.scale.multiplyScalar(1.08);
        // khung xanh quanh mảnh đang chọn
        for (const [x, y] of p.cells) {
          const glow = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.1, 1.06), new THREE.MeshBasicMaterial({ color: 0x1565c0 }));
          glow.position.set(x + 0.5, -0.02, y + 0.5);
          grp.add(glow);
        }
      }
      this.groups.set(p.id, grp);
      this.root.add(grp);
      const was = prevAt.get(p.id);
      if (p.at && was !== p.at.join(',') && prevAt.size) placed.push(grp);
      else if (p.id === selected && prevSel !== selected) picked.push(grp);
    }
    // Vừa đặt mảnh: mảnh rơi xuống khung, nảy nhẹ, bụi gạch bay. Vừa chọn: mảnh bật lên.
    for (const grp of placed) {
      grp.position.y = 1.4;
      grp.userData.busy = 1;
      this.animate(380, (t) => { grp.position.y = 1.4 * (1 - ease.bounce(t)); }).then(() => { grp.position.y = 0; grp.userData.busy = 0; });
      const box = new THREE.Box3().setFromObject(grp);
      const c = box.getCenter(new THREE.Vector3()).setY(0.2);
      setTimeout(() => {
        burst(this, c, { colors: [0xe8dcc4, 0xc9b9a0, 0xfff6e0], n: 10, speed: 3, size: 0.12, dur: 550, gravity: 6 });
        ripple(this, c, { color: 0xffffff, r: Math.max(box.max.x - box.min.x, box.max.z - box.min.z) * 0.55, grow: 1.5, flat: true, dur: 450 });
      }, 150);
    }
    for (const grp of picked) pulse(this, grp, { amt: 0.12, dur: 240 });
  }

  // Vào màn: khung sàn hiện ra, các mảnh trong khay bật ra lần lượt
  async intro() {
    const pieces = [...this.groups.values()];
    pieces.forEach((g) => g.scale.multiplyScalar(0.001));
    this.root.scale.set(0.92, 1, 0.92);
    await this.animate(220, (t) => this.root.scale.set(0.92 + 0.08 * ease.back(t), 1, 0.92 + 0.08 * ease.back(t)));
    this.root.scale.set(1, 1, 1);
    pieces.forEach((g) => { g.scale.multiplyScalar(1000); g.userData.baseScale = g.scale.clone(); });
    await Promise.all(pieces.map((g, i) => popIn(this, g, { dur: 300, delay: i * 70 })));
  }

  // Mảnh đang chọn bồng bềnh để dễ nhận ra
  update(now) {
    if (this.selGroup && !isBusy(this.selGroup) && !this.anims.length) this.selGroup.position.y = 0.6 + Math.sin(now / 350) * 0.15 * this.k;
  }

  // Điểm trên mặt phẳng y = h dưới con trỏ
  pointAt(e, h = 0) {
    const r = this.renderer.domElement.getBoundingClientRect();
    const p = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(p, this.camera);
    const pt = new THREE.Vector3();
    return this.ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -h), pt) ? pt : null;
  }

  tap(e) {
    if (!this.onTap || this.drag) return;
    this.pointAt(e);
    const hit = this.ray.intersectObjects([...this.groups.values()], true).find((h) => h.object.userData.pid !== undefined);
    if (hit) {
      // Chạm vào mảnh: chờ xem là chạm (chọn) hay kéo
      const grp = this.groups.get(hit.object.userData.pid);
      const local = grp.worldToLocal(hit.point.clone());
      this.drag = { pid: hit.object.userData.pid, grp, x0: e.clientX, y0: e.clientY, moved: false, grab: [local.x, local.z], at: null };
      this.renderer.domElement.setPointerCapture?.(e.pointerId);
      return;
    }
    const pt = new THREE.Vector3();
    this.ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), pt);
    const cx = Math.floor(pt.x - this.bx0), cy = Math.floor(pt.z - this.bz0);
    if (cx >= -1 && cy >= -1 && cx <= this.trial.w && cy <= this.trial.h) this.onTap({ cell: [cx, cy] });
  }

  // Kéo mảnh: mảnh theo ngón tay, vào khung thì hít vào lưới ô
  dragMove(e) {
    const d = this.drag;
    if (!d) return;
    if (!d.moved) {
      if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 10) return;
      d.moved = true;
      if (this.selGroup === d.grp) this.selGroup = null;
      d.grp.userData.busy = 1;
      d.grp.scale.setScalar(1.04);
    }
    const pt = this.pointAt(e, 0.5);
    if (!pt) return;
    const ax = pt.x - d.grab[0] * 1.04, az = pt.z - d.grab[1] * 1.04; // góc mảnh
    const cx = Math.round(ax - this.bx0), cy = Math.round(az - this.bz0);
    const inside = cx > -2 && cy > -2 && cx < this.trial.w + 1 && cy < this.trial.h + 1;
    d.at = inside ? [cx, cy] : null;
    if (inside) d.grp.position.set(this.bx0 + cx, 0.5, this.bz0 + cy);
    else d.grp.position.set(ax, 0.5, az);
  }

  dragEnd() {
    const d = this.drag;
    if (!d) return;
    this.drag = null;
    d.grp.userData.busy = 0;
    if (!this.onTap) return;
    if (!d.moved) this.onTap({ piece: d.pid });
    else this.onTap({ drop: d.pid, at: d.at });
  }

  // Xong khung: từng mảnh nảy lên như làn sóng từ giữa ra, pháo giấy giữa khung.
  // (Dùng gợi ý: chỉ một làn sóng nhẹ, không pháo giấy)
  async feedback(ok) {
    await new Promise((r) => setTimeout(r, 400)); // chờ mảnh cuối rơi xong
    const cz = this.bz0 + this.trial.h / 2;
    const groups = [...this.groups.values()];
    if (ok) {
      const c = new THREE.Vector3(0, 0.6, cz);
      burst(this, c, { n: 28, speed: 7 });
      ripple(this, c.clone().setY(0.1), { r: 1.2, grow: Math.max(this.trial.w, this.trial.h) * 0.9, flat: true, dur: 800 });
    }
    await Promise.all(groups.map((g) => {
      const p = new THREE.Box3().setFromObject(g).getCenter(new THREE.Vector3());
      const d = Math.hypot(p.x, p.z - cz);
      return new Promise((r) => setTimeout(r, d * 60)).then(() => hop(this, g, { h: ok ? 0.8 : 0.3, dur: 480 }));
    }));
  }

  clear() {
    this.root.clear();
    this.groups.clear();
  }
}
