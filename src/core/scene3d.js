// Khung cảnh 3D dùng chung cho các game mới: renderer, ánh sáng, vòng vẽ, hoạt cảnh, chữ sprite.
import * as THREE from '../../lib/three.module.js';
import { motionAmp } from './settings.js';

export { motionAmp };

export { THREE };
export const mat = (color) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.8 });
export const easeOut = (t) => 1 - (1 - t) ** 3;
export const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));

// Sprite chữ (bảng tên, bong bóng lời nói). w = chiều rộng trong cảnh.
export function textSprite(text, { w = 3, bg = '#fffaf0', color = '#2b2118', font = 'bold 72px "Segoe UI", Arial' } = {}) {
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  g.font = font;
  const tw = Math.ceil(g.measureText(text).width) + 80;
  c.width = tw; c.height = 128;
  g.font = font;
  g.fillStyle = bg;
  g.beginPath(); g.roundRect(4, 4, tw - 8, 120, 36); g.fill();
  g.lineWidth = 6; g.strokeStyle = '#2b2118'; g.stroke();
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, tw / 2, 68);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
  sp.scale.set(w, (w * 128) / tw, 1);
  sp.renderOrder = 10;
  return sp;
}

export class BaseScene {
  // opts: { bg, fov, pos: [x,y,z], look: [x,y,z], width: bề rộng cảnh cần thấy đủ khi màn dọc }
  constructor(container, opts = {}) {
    this.opts = { bg: 0xf6ead2, fov: 40, pos: [0, 2, 16], look: [0, 0, 0], width: 14, ...opts };
    this.container = container;
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(this.opts.bg);
    this.camera = new THREE.PerspectiveCamera(this.opts.fov, 1, 0.1, 200);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a66, 2));
    const sun = new THREE.DirectionalLight(0xffffff, 1.3);
    sun.position.set(4, 8, 6);
    this.scene.add(sun);
    this.anims = [];
    window.addEventListener('resize', () => this.resize());
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  // Gọi sau khi dựng xong cảnh ở lớp con
  start() { this.resize(); }

  resize() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    const aspect = w / h;
    this.renderer.setSize(w, h);
    this.camera.aspect = aspect;
    const [x, y, z] = this.opts.pos;
    const [lx, ly, lz] = this.opts.look;
    // Màn dọc: lùi camera để thấy đủ bề rộng cảnh
    const need = this.opts.width / (2 * Math.tan((this.opts.fov * Math.PI) / 360) * aspect);
    // height (tuỳ chọn): chiều cao cảnh cần thấy đủ — cho màn gần vuông, chừa chỗ HUD và nút
    const needH = this.opts.height ? this.opts.height / (2 * Math.tan((this.opts.fov * Math.PI) / 360)) : 0;
    const k = Math.max(1, Math.max(need, needH) / Math.hypot(x - lx, y - ly, z - lz));
    this.camera.position.set(lx + (x - lx) * k, ly + (y - ly) * k, lz + (z - lz) * k);
    this.camera.lookAt(lx, ly, lz);
    this.camera.updateProjectionMatrix();
  }

  loop(now) {
    this.anims = this.anims.filter((a) => {
      const t = Math.min((now - a.start) / a.dur, 1);
      a.step(t);
      if (t >= 1) { a.done(); return false; }
      return true;
    });
    this.k = motionAmp();
    this.driftClouds(now);
    this.update?.(now);
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(this.loop);
  }

  // Mây trôi chậm phía sau (trang trí). list = [[x, y, z, cỡ], ...]
  addClouds(list, span = 30) {
    const m = new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true, roughness: 1 });
    this.cloudSpan = span;
    this.clouds = list.map(([x, y, z, s]) => {
      const g = new THREE.Group();
      for (const [dx, dy, r] of [[0, 0, 1], [0.9, -0.15, 0.75], [-0.9, -0.2, 0.7], [0.4, 0.4, 0.65]]) {
        const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), m);
        b.position.set(dx, dy, 0);
        g.add(b);
      }
      g.scale.set(s * 1.4, s * 0.8, s * 0.6);
      g.position.set(x, y, z);
      this.scene.add(g);
      return g;
    });
    this.lastT = performance.now();
  }

  driftClouds(now) {
    if (!this.clouds) return;
    const dt = Math.min((now - this.lastT) / 1000, 0.1);
    this.lastT = now;
    const half = this.cloudSpan / 2;
    for (const c of this.clouds) {
      c.position.x += dt * 0.35 * this.k;
      if (c.position.x > half) c.position.x = -half;
    }
  }

  animate(dur, step) {
    return new Promise((done) => this.anims.push({ start: performance.now(), dur, step, done }));
  }

  // Nảy (đúng) hoặc lắc (sai) một vật
  bounce(obj, ok) {
    const { x, y } = obj.position;
    return this.animate(450, (t) => {
      if (ok) obj.position.y = y + Math.sin(t * Math.PI) * 0.4;
      else obj.position.x = x + Math.sin(t * Math.PI * 6) * 0.3 * (1 - t);
    });
  }

  // Toạ độ màn hình (px) của một điểm trong cảnh, dùng cho điểm bay
  toScreen(v) {
    const p = v.clone().project(this.camera);
    const r = this.renderer.domElement.getBoundingClientRect();
    return { x: r.left + ((p.x + 1) / 2) * r.width, y: r.top + ((1 - p.y) / 2) * r.height };
  }
}

export const UI_FONT = 'system-ui, -apple-system, Roboto, "Noto Sans", "Segoe UI", Arial, sans-serif';

// Mặt phẳng vẽ bằng canvas (chữ, thẻ giá, tờ tiền, cuộn thư...). Kích thước w×h trong cảnh.
// mesh.userData.draw((g, W, H) => {...}) để vẽ lại. Mặc định không chịu ánh sáng để chữ giữ đúng màu.
export function canvasPlane(w, h, { px = 256, lit = false } = {}) {
  const c = document.createElement('canvas');
  c.width = Math.round(w * px); c.height = Math.round(h * px);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const material = lit
    ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, transparent: true })
    : new THREE.MeshBasicMaterial({ map: tex, transparent: true });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  m.userData.draw = (fn) => {
    const g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    fn(g, c.width, c.height);
    tex.needsUpdate = true;
  };
  return m;
}

// Chia chữ thành các dòng vừa bề rộng maxW (giữ xuống dòng có sẵn bằng \n)
export function wrapWords(g, text, maxW) {
  const lines = [];
  for (const para of text.split('\n')) {
    let line = [];
    for (const word of para.split(' ').filter(Boolean)) {
      const test = [...line, word].join(' ');
      if (line.length && g.measureText(test).width > maxW) { lines.push(line); line = [word]; } else line.push(word);
    }
    lines.push(line);
  }
  return lines;
}
