// Bộ hoạt cảnh 3D dùng chung cho mọi game: hiện ra có đà, bật nhảy có nhún, lắc đầu, pháo giấy, vòng sóng.
// Mỗi hàm nhận `sc` là cảnh có sc.animate(dur, step) và sc.scene (THREE.Scene).
// Biên độ nhân với motionAmp() (Cài đặt "Hiệu ứng: Ít" → nhẹ hơn, ít hạt hơn).
// Vật đang chạy hoạt cảnh có obj.userData.busy > 0 để vòng lặp chuyển động nền tạm bỏ qua.
import * as THREE from '../../lib/three.module.js';
import { motionAmp } from './settings.js';

export const ease = {
  out: (t) => 1 - (1 - t) ** 3,
  in: (t) => t ** 3,
  inOut: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
  // vượt quá đích một chút rồi lùi về (cảm giác có đà)
  back: (t) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2,
  inBack: (t) => 2.70158 * t ** 3 - 1.70158 * t ** 2,
  // nảy như rơi xuống đất
  bounce: (t) => {
    const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
    return n * (t -= 2.625 / d) * t + 0.984375;
  },
};

export const CONFETTI = [0xffb300, 0xff7043, 0x29b6f6, 0x66bb6a, 0xec407a, 0xab47bc];
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, t) => a + (b - a) * t;

// Đánh dấu vật đang bận (vòng chuyển động nền bỏ qua), trả về hàm gỡ dấu
function hold(obj) {
  obj.userData.busy = (obj.userData.busy || 0) + 1;
  return () => { obj.userData.busy = Math.max(0, obj.userData.busy - 1); };
}
export const isBusy = (obj) => !!obj?.userData.busy;

// Tỉ lệ gốc của vật (ghi nhớ lần đầu để các hoạt cảnh chồng nhau không làm vật to/nhỏ dần)
function baseScale(obj) {
  return (obj.userData.baseScale ??= obj.scale.clone());
}

// Chạy step(t) trong dur ms sau khi chờ delay ms (t từ 0 → 1)
export function after(sc, delay, dur, step) {
  if (!delay) return sc.animate(dur, step);
  const total = delay + dur;
  return sc.animate(total, (t) => step(clamp01((t * total - delay) / dur)));
}

// Hiện ra: phóng từ nhỏ tới kích thước thật, vượt quá chút rồi về (có đà)
export function popIn(sc, obj, { dur = 320, delay = 0, from = 0.01 } = {}) {
  const s = baseScale(obj);
  obj.scale.copy(s).multiplyScalar(from);
  const done = hold(obj);
  return after(sc, delay, dur, (t) => obj.scale.copy(s).multiplyScalar(lerp(from, 1, ease.back(t)))).then(done);
}

// Biến mất: hơi phồng lên rồi thu nhỏ hẳn
export function popOut(sc, obj, { dur = 220, delay = 0 } = {}) {
  const s = baseScale(obj);
  const done = hold(obj);
  return after(sc, delay, dur, (t) => obj.scale.copy(s).multiplyScalar(Math.max(0.001, 1 - ease.inBack(t)))).then(done);
}

// Rơi từ trên xuống rồi nảy (vào sân khấu)
export function dropIn(sc, obj, { h = 3, dur = 480, delay = 0 } = {}) {
  const y0 = obj.position.y;
  obj.position.y = y0 + h;
  const done = hold(obj);
  return after(sc, delay, dur, (t) => { obj.position.y = y0 + h * (1 - ease.bounce(t)); }).then(done);
}

// Phồng nhẹ một nhịp (chạm chọn, sáng đèn)
export function pulse(sc, obj, { amt = 0.18, dur = 260 } = {}) {
  const s = baseScale(obj);
  const done = hold(obj);
  return sc.animate(dur, (t) => obj.scale.copy(s).multiplyScalar(1 + Math.sin(t * Math.PI) * amt * Math.max(motionAmp(), 0.5))).then(done);
}

/**
 * Bật nhảy vui: nhún xuống lấy đà → bay lên (thân vươn dài, xoay) → chạm đất nhún → đứng yên.
 * h: độ cao, spin: số vòng xoay, axis: trục xoay ('y' | 'z' | 'x').
 */
export function hop(sc, obj, { h = 1, spin = 0, axis = 'y', dur = 680 } = {}) {
  const k = motionAmp();
  const s = baseScale(obj);
  const y0 = obj.position.y, r0 = obj.rotation[axis];
  const done = hold(obj);
  const squash = (a) => obj.scale.set(s.x * (1 + a * 0.5), s.y * (1 - a), s.z * (1 + a * 0.5));
  return sc.animate(dur, (t) => {
    if (t < 0.16) { // lấy đà
      squash(0.22 * k * Math.sin((t / 0.16) * Math.PI / 2));
      obj.position.y = y0;
    } else if (t < 0.78) { // trên không
      const u = (t - 0.16) / 0.62;
      obj.position.y = y0 + Math.sin(u * Math.PI) * h * k;
      squash(-0.14 * k * Math.sin(u * Math.PI));
      obj.rotation[axis] = r0 + spin * Math.PI * 2 * ease.inOut(u) * (k < 1 ? 0 : 1);
    } else { // chạm đất nhún rồi đứng yên
      const u = (t - 0.78) / 0.22;
      obj.position.y = y0;
      obj.rotation[axis] = r0;
      squash(0.18 * k * Math.sin(u * Math.PI) * (1 - u));
    }
  }).then(() => { obj.position.y = y0; obj.rotation[axis] = r0; obj.scale.copy(s); done(); });
}

// Lắc đầu nhẹ nhàng (sai): xoay qua lại tắt dần, hơi trùng xuống
export function shakeNo(sc, obj, { amt = 0.32, axis = 'z', dip = 0.12, dur = 560 } = {}) {
  const k = Math.max(motionAmp(), 0.4);
  const r0 = obj.rotation[axis], y0 = obj.position.y;
  const done = hold(obj);
  return sc.animate(dur, (t) => {
    obj.rotation[axis] = r0 + Math.sin(t * Math.PI * 5) * amt * k * (1 - t);
    obj.position.y = y0 - Math.sin(t * Math.PI) * dip * k;
  }).then(() => { obj.rotation[axis] = r0; obj.position.y = y0; done(); });
}

// Đung đưa như biển treo (sai ở biển / thẻ): lắc lư dài, tắt dần
export function swing(sc, obj, { amt = 0.14, axis = 'z', dur = 900 } = {}) {
  const k = Math.max(motionAmp(), 0.4);
  const r0 = obj.rotation[axis];
  const done = hold(obj);
  return sc.animate(dur, (t) => { obj.rotation[axis] = r0 + Math.sin(t * Math.PI * 4) * amt * k * (1 - t) ** 1.5; })
    .then(() => { obj.rotation[axis] = r0; done(); });
}

// Dùng chung hình học cho hạt pháo giấy (không phải tạo lại mỗi lần)
const SHARD = new THREE.TetrahedronGeometry(1, 0);
const CHIP = new THREE.BoxGeometry(1, 0.25, 0.7);

/**
 * Pháo giấy / tia nước bung ra từ một điểm (toạ độ thế giới), rơi theo trọng lực rồi nhỏ dần.
 * up: hướng bung chính (mặc định lên trên +y); dùng [0,0,1] cho cảnh nhìn từ trên xuống.
 */
export function burst(sc, pos, { colors = CONFETTI, n = 18, speed = 5, size = 0.16, dur = 900, up = [0, 1, 0], gravity = 9, shape = 'chip' } = {}) {
  const k = motionAmp();
  const count = Math.max(3, Math.round(n * (k < 1 ? 0.35 : 1)));
  const grp = new THREE.Group();
  grp.position.copy(pos);
  const U = new THREE.Vector3(...up).normalize();
  const parts = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(shape === 'shard' ? SHARD : CHIP, new THREE.MeshBasicMaterial({ color: colors[i % colors.length], transparent: true }));
    m.scale.setScalar(size * (0.7 + Math.random() * 0.6));
    const dir = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(0.8).add(U).normalize();
    const v = dir.multiplyScalar(speed * (0.55 + Math.random() * 0.6) * (k < 1 ? 0.6 : 1));
    const spin = new THREE.Vector3(Math.random() * 12 - 6, Math.random() * 12 - 6, Math.random() * 12 - 6);
    grp.add(m);
    parts.push({ m, v, spin, s0: m.scale.x });
  }
  sc.scene.add(grp);
  let last = 0;
  const G = U.clone().multiplyScalar(-gravity);
  return sc.animate(dur, (t) => {
    const dt = ((t - last) * dur) / 1000;
    last = t;
    for (const p of parts) {
      p.v.addScaledVector(G, dt);
      p.m.position.addScaledVector(p.v, dt);
      p.m.rotation.x += p.spin.x * dt; p.m.rotation.y += p.spin.y * dt; p.m.rotation.z += p.spin.z * dt;
      p.m.scale.setScalar(p.s0 * (t > 0.6 ? 1 - (t - 0.6) / 0.4 : 1));
      p.m.material.opacity = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
    }
  }).then(() => {
    sc.scene.remove(grp);
    parts.forEach((p) => p.m.material.dispose());
  });
}

// Vòng sóng lan ra rồi mờ dần (đúng: vàng; nước: trắng). flat = nằm trên mặt đất (cảnh nhìn từ trên)
export function ripple(sc, pos, { color = 0xffd54f, r = 1, grow = 2.2, dur = 650, flat = false, width = 0.12 } = {}) {
  const ring = new THREE.Mesh(new THREE.RingGeometry(r - width, r, 40),
    new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  if (flat) ring.rotation.x = -Math.PI / 2;
  ring.position.copy(pos);
  ring.renderOrder = 5;
  sc.scene.add(ring);
  return sc.animate(dur, (t) => {
    ring.scale.setScalar(1 + (grow - 1) * ease.out(t));
    ring.material.opacity = (1 - t) * 0.9;
  }).then(() => { sc.scene.remove(ring); ring.geometry.dispose(); ring.material.dispose(); });
}

// Vị trí thế giới của một vật (cộng thêm lệch dy theo trục y)
export function worldPos(obj, dy = 0) {
  const v = new THREE.Vector3();
  obj.getWorldPosition(v);
  v.y += dy;
  return v;
}

// Mừng đúng gọn một dòng: nhảy + pháo giấy + vòng sóng
export function celebrate(sc, obj, { h = 1, spin = 1, axis = 'y', dy = 0.5, ringFlat = false, up } = {}) {
  const p = worldPos(obj, dy);
  burst(sc, p, up ? { up } : {});
  ripple(sc, p, { flat: ringFlat });
  return hop(sc, obj, { h, spin, axis });
}
