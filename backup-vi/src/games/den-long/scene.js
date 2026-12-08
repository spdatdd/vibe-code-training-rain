// Cảnh 3D Đèn Lồng Phố Cổ: lưới đèn lồng treo trên dây trước nền trời chiều.
import * as THREE from '../../../lib/three.module.js';
import { motionAmp } from '../../core/settings.js';
import { getModel } from '../../core/models.js';
import { hop, shakeNo, pulse, burst, ripple, popIn, dropIn, worldPos, isBusy } from '../../core/fx.js';

const GAP = 1.7;
const COLORS = {
  off: { color: 0x8e2a2a, emissive: 0x000000 },
  lit: { color: 0xffd54f, emissive: 0xffb300 },   // đèn đang sáng / đang chọn
  hit: { color: 0x64b5f6, emissive: 0x1565c0 },   // chọn đúng (xanh dương)
  wrong: { color: 0x9e9e9e, emissive: 0x000000 }, // chọn nhầm (xám)
};

function buildLantern() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.5, ...COLORS.off });
  // Ưu tiên model đèn lồng Meshy (chỉ khối), cả đèn dùng chung vật liệu để đổi màu sáng/tắt
  const model = getModel('den-long', 1.9);
  if (model) {
    model.traverse((o) => { if (o.isMesh) { o.material.dispose(); o.material = bodyMat; } });
    const hit = new THREE.Mesh(new THREE.BoxGeometry(GAP * 0.95, GAP * 0.95, 0.5), new THREE.MeshBasicMaterial({ visible: false }));
    g.add(model, hit);
    g.userData = { bodyMat, hit };
    return g;
  }
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.8, 8), bodyMat);
  body.scale.set(1, 1, 1);
  const bulge = new THREE.Mesh(new THREE.SphereGeometry(0.56, 8, 6), bodyMat);
  bulge.scale.set(1, 0.75, 1);
  const capMat = new THREE.MeshStandardMaterial({ color: 0xd4a017, flatShading: true });
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.14, 8), capMat);
  top.position.y = 0.45;
  const bottom = top.clone();
  bottom.position.y = -0.45;
  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.35, 5), capMat);
  tassel.position.y = -0.7;
  tassel.rotation.x = Math.PI;
  // Vùng bấm vô hình, rộng hơn đèn để dễ chạm
  const hit = new THREE.Mesh(new THREE.BoxGeometry(GAP * 0.95, GAP * 0.95, 0.5), new THREE.MeshBasicMaterial({ visible: false }));
  g.add(body, bulge, top, bottom, tassel, hit);
  g.userData = { bodyMat, hit };
  return g;
}

export class LanternScene {
  constructor(container) {
    this.container = container;
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x2e3350); // trời chiều để đèn sáng nổi bật
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x404060, 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 0.9);
    sun.position.set(2, 5, 8);
    this.scene.add(sun);

    // Mái ngói phía trên cho có không khí phố cổ
    const roof = new THREE.Mesh(new THREE.BoxGeometry(40, 1.2, 2), new THREE.MeshStandardMaterial({ color: 0x8d4b2e, flatShading: true }));
    roof.position.set(0, 7.5, -3);
    roof.rotation.x = 0.35;
    this.scene.add(roof);

    this.grid = new THREE.Group();
    this.scene.add(this.grid);
    this.lanterns = [];
    this.size = 0;
    this.selected = new Set();
    this.inputOn = false;
    this.onChange = null;
    this.extra = [];   // vòng cam đánh dấu đèn bỏ sót

    this.raycaster = new THREE.Raycaster();
    this.renderer.domElement.addEventListener('pointerdown', (e) => this.onPointer(e));

    this.anims = [];
    window.addEventListener('resize', () => this.resize());
    this.resize();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  resize() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.fitCamera();
  }

  // Lùi camera để cả lưới vừa vùng giữa (chừa chỗ cho thanh trên và nút dưới)
  fitCamera() {
    const span = Math.max(this.size, 3) * GAP + 1;
    const t = Math.tan((this.camera.fov * Math.PI) / 360);
    const dist = Math.max(span / (2 * t * 0.5), span / (2 * t * this.camera.aspect * 0.9));
    this.camera.position.set(0, -0.4, dist);
    this.camera.lookAt(0, -0.4, 0);
    this.camera.updateProjectionMatrix();
  }

  loop(now) {
    this.anims = this.anims.filter((a) => {
      const t = Math.min((now - a.start) / a.dur, 1);
      a.step(t);
      if (t >= 1) { a.done(); return false; }
      return true;
    });
    // Chuyển động nền: đèn đung đưa như có gió, ánh sáng phập phồng
    const k = motionAmp();
    this.lanterns.forEach((l, i) => {
      if (!isBusy(l)) l.rotation.z = Math.sin(now / 900 + i * 0.7) * 0.06 * k;
      l.userData.bodyMat.emissiveIntensity = 1 + Math.sin(now / 400 + i) * 0.25 * k;
    });
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(this.loop);
  }

  animate(dur, step) {
    return new Promise((done) => this.anims.push({ start: performance.now(), dur, step, done }));
  }

  // Dựng lưới size×size (ô đánh số theo hàng, từ trái sang phải, trên xuống dưới)
  // Lưới mới: các đèn thả xuống lần lượt theo đường chéo rồi nảy như treo trên dây
  async setGrid(size) {
    this.clear();
    if (size === this.size) return;
    this.lanterns.forEach((l) => this.grid.remove(l));
    this.lanterns = [];
    this.size = size;
    const off = ((size - 1) * GAP) / 2;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const l = buildLantern();
        l.position.set(c * GAP - off, off - r * GAP, 0);
        l.userData.cell = r * size + c;
        this.grid.add(l);
        this.lanterns.push(l);
      }
    }
    this.fitCamera();
    await Promise.all(this.lanterns.map((l, i) => {
      const r = Math.floor(i / size), c = i % size;
      return dropIn(this, l, { h: 6, dur: 520, delay: (r + c) * 45 });
    }));
  }

  paint(cell, state) {
    const m = this.lanterns[cell].userData.bodyMat;
    m.color.setHex(COLORS[state].color);
    m.emissive.setHex(COLORS[state].emissive);
  }

  // Sáng các đèn mục tiêu trong showMs, tắt, rồi (nếu có) xoay cả lưới
  async showPattern(targets, showMs, rot) {
    targets.forEach((c) => { this.paint(c, 'lit'); pulse(this, this.lanterns[c], { amt: 0.22, dur: 280 }); });
    await new Promise((r) => setTimeout(r, showMs));
    // Tắt dần thay vì tắt phụt
    const mats = targets.map((c) => this.lanterns[c].userData.bodyMat);
    await this.animate(180, (t) => mats.forEach((m) => {
      m.color.setHex(COLORS.lit.color).lerp(new THREE.Color(COLORS.off.color), t);
      m.emissive.setHex(COLORS.lit.emissive).lerp(new THREE.Color(COLORS.off.emissive), t);
    }));
    targets.forEach((c) => this.paint(c, 'off'));
    if (rot) {
      await new Promise((r) => setTimeout(r, 300));
      await this.animate(800 * (rot / 90), (t) => { this.grid.rotation.z = -(rot * Math.PI / 180) * (1 - (1 - t) ** 2); });
      // Lưới đối xứng và mọi đèn đã tắt nên đặt lại góc 0 trông không đổi
      this.grid.rotation.z = 0;
    }
  }

  enableInput(on) {
    this.inputOn = on;
    if (on) this.selected.clear();
  }

  onPointer(e) {
    if (!this.inputOn) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    const p = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(p, this.camera);
    const hits = this.raycaster.intersectObjects(this.lanterns.map((l) => l.userData.hit));
    if (!hits.length) return;
    const cell = hits[0].object.parent.userData.cell;
    if (this.selected.has(cell)) { this.selected.delete(cell); this.paint(cell, 'off'); }
    else { this.selected.add(cell); this.paint(cell, 'lit'); }
    pulse(this, this.lanterns[cell], { amt: this.selected.has(cell) ? 0.2 : -0.12, dur: 220 });
    this.onChange?.(this.selected.size);
  }

  selection() { return [...this.selected].sort((a, b) => a - b); }

  // Cho xem kết quả: đúng = xanh dương (lần lượt nảy lên, toé sao vàng), nhầm = xám (lắc đầu),
  // bỏ sót = vòng cam bật ra. Đúng cả lưới: pháo giấy bung từ giữa.
  async reveal(targets, selection) {
    const set = new Set(targets);
    const hits = selection.filter((c) => set.has(c));
    const wrong = selection.filter((c) => !set.has(c));
    const missed = targets.filter((c) => !selection.includes(c));
    hits.forEach((c, i) => setTimeout(() => {
      this.paint(c, 'hit');
      const l = this.lanterns[c];
      burst(this, worldPos(l), { colors: [0xffd54f, 0xffffff, 0x90caf9], n: 8, speed: 3, size: 0.1, shape: 'shard', dur: 650, gravity: 4 });
      hop(this, l, { h: 0.35, dur: 420 });
    }, i * 90));
    wrong.forEach((c) => { this.paint(c, 'wrong'); shakeNo(this, this.lanterns[c], { amt: 0.25, dip: 0.15 }); });
    missed.forEach((c, i) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.08, 6, 24), new THREE.MeshBasicMaterial({ color: 0xff9800 }));
      ring.position.copy(this.lanterns[c].position);
      ring.position.z = 0.6;
      this.grid.add(ring);
      this.extra.push(ring);
      popIn(this, ring, { dur: 300, delay: 200 + i * 80 });
    });
    if (!wrong.length && !missed.length) {
      setTimeout(() => {
        const center = new THREE.Vector3(0, -0.4, 1);
        burst(this, center, { n: 26, speed: 7 });
        ripple(this, center, { r: 1.5, grow: 3, dur: 700 });
      }, hits.length * 90);
    }
    await new Promise((r) => setTimeout(r, 1400 + Math.max(0, hits.length - 4) * 90));
  }

  clear() {
    this.lanterns.forEach((l) => this.paint(l.userData.cell, 'off'));
    this.extra.forEach((x) => { this.grid.remove(x); x.geometry.dispose(); x.material.dispose(); });
    this.extra = [];
    this.selected.clear();
  }
}
