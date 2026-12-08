// Cảnh 3D Đàn Cá Chép: mặt ao nhìn từ trên xuống, cá koi low-poly.
import * as THREE from '../../../lib/three.module.js';
import { motionAmp } from '../../core/settings.js';
import { getModel } from '../../core/models.js';
import { ease, burst, ripple, popIn, isBusy } from '../../core/fx.js';
import { fishRig } from '../../core/creature.js';

const mat = (color) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.6 });
const SPACING = 2.9;
const WATER = new THREE.Color(0x2f6f6a); // màu nước: cá ở sâu nhìn tối, trồi lên thì rõ dần

// Dựng một con cá hướng +x. red = cá luật đảo (đỏ toàn thân)
function buildFish(red) {
  // Ưu tiên model koi Meshy (đầu model hướng +z → xoay về +x); cá luật đảo nhuộm đỏ
  const koi = getModel('ca-koi', 2.7, red ? { tint: 0xff2a2a } : {});
  if (koi) {
    const g = new THREE.Group();
    koi.rotation.y = Math.PI / 2;
    g.add(koi);
    g.userData.rig = fishRig(koi);   // thân uốn lượn bằng shader
    return g;
  }
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), mat(red ? 0xc62828 : 0xfaf7f0));
  body.scale.set(1.25, 0.45, 0.62);
  g.add(body);
  if (!red) {
    // Đốm cam kiểu cá koi
    for (const [x, z, r] of [[0.35, 0.1, 0.42], [-0.45, -0.12, 0.34], [0.85, 0, 0.22]]) {
      const spot = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), mat(0xff7a1a));
      spot.scale.set(1.2, 0.5, 1);
      spot.position.set(x, 0.32, z);
      g.add(spot);
    }
  }
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1, 4), mat(red ? 0xb71c1c : 0xff8a3d));
  tail.rotation.z = Math.PI / 2;     // mũi nhọn chỉ vào thân
  tail.scale.set(1, 1, 0.35);
  tail.position.x = -1.55;
  g.add(tail);
  g.userData.tail = tail;
  // Mắt to để nhìn rõ hướng
  for (const z of [-0.33, 0.33]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), mat(0x111111));
    eye.position.set(0.95, 0.25, z);
    g.add(eye);
  }
  // Vây hai bên
  for (const z of [-0.6, 0.6]) {
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.6, 3), mat(red ? 0xb71c1c : 0xff8a3d));
    fin.rotation.set(Math.PI / 2 * Math.sign(z), 0, -0.6);
    fin.position.set(0.3, 0, z);
    g.add(fin);
  }
  return g;
}

export class PondScene {
  constructor(container) {
    this.container = container;
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x2f7f7a);
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
    this.camera.up.set(0, 0, -1);

    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x335555, 1.8));
    const sun = new THREE.DirectionalLight(0xffffff, 1.4);
    sun.position.set(-4, 10, -3);
    this.scene.add(sun);

    // Mặt ao + lá sen trang trí ở rìa
    this.pads = [];
    const water = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), mat(0x3b8f89));
    water.rotation.x = -Math.PI / 2;
    water.position.y = -0.6;
    this.scene.add(water);
    for (const [x, z, r] of [[-10, -6, 1.6], [11, -5.5, 1.3], [-11.5, 5.5, 1.4], [10, 6, 1.8], [0, -7.5, 1.1]]) {
      const pad = getModel('la-sen', r * 2, { color: 0x4caf50 })
        || new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.1, 10, 1, false, 0.3, Math.PI * 1.85), mat(0x4caf50));
      pad.position.set(x, -0.4, z);
      this.scene.add(pad);
      this.pads.push(pad);
    }

    // Dấu + để kéo mắt vào giữa
    this.plus = new THREE.Group();
    for (const [w, d] of [[1.4, 0.22], [0.22, 1.4]]) {
      this.plus.add(new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), new THREE.MeshBasicMaterial({ color: 0xffffff })));
    }
    this.plus.visible = false;
    this.scene.add(this.plus);

    // Vòng gợn nước ở rìa ao (chuyển động nền)
    this.ripples = [[-8, -3], [8.5, 3.5], [-7, 6.5], [6, -6]].map(([x, z], i) => {
      const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.05, 32),
        new THREE.MeshBasicMaterial({ color: 0xbfe9e4, transparent: true, depthWrite: false }));
      r.rotation.x = -Math.PI / 2;
      r.position.set(x, -0.55, z);
      r.userData.phase = i * 0.25;
      this.scene.add(r);
      return r;
    });
    this.school = null;   // nhóm cá hiện tại
    this.driftV = 0;
    this.anims = [];
    this.last = performance.now();
    window.addEventListener('resize', () => this.resize());
    this.resize();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  resize() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    this.renderer.setSize(w, h);
    const aspect = w / h;
    this.camera.aspect = aspect;
    // Vừa khít hàng cá hiện tại (ít cá thì cá to hơn), cả trên màn hình dọc
    const t = Math.tan((this.camera.fov * Math.PI) / 360);
    const needW = (this.count || 5) * SPACING + 2;
    const height = Math.max(needW / (2 * t * aspect), 10 / (2 * t));
    this.camera.position.set(0, height, 1.2);
    this.camera.lookAt(0, 0, 1.2);
    this.camera.updateProjectionMatrix();
  }

  loop(now) {
    const dt = Math.min((now - this.last) / 1000, 0.1);
    this.last = now;
    this.anims = this.anims.filter((a) => {
      const t = Math.min((now - a.start) / a.dur, 1);
      a.step(t);
      if (t >= 1) { a.done(); return false; }
      return true;
    });
    const k = motionAmp();
    if (this.school) {
      this.school.position.x += this.driftV * dt;
      this.school.children.forEach((f, i) => {
        const st = f.userData;
        if (!st.fish) return;
        // Nhịp quẫy đuôi: cá koi lượn chậm, đàn trôi thì quẫy nhanh hơn
        if (st.rig) st.rig.step(dt);
        else if (st.tail) { st.phase = (st.phase || 0) + dt * (st.freq || 1.4) * Math.PI * 2; st.tail.rotation.y = Math.sin(st.phase) * 0.4; }
        // Bơi theo hướng đầu (rotation.y = θ → hướng (cos θ, -sin θ))
        if (st.speed) {
          st.baseX += Math.cos(f.rotation.y) * st.speed * dt;
          st.baseZ -= Math.sin(f.rotation.y) * st.speed * dt;
        }
        if (!isBusy(f)) {
          // Lượn: đầu lắc nhẹ theo nhịp đuôi, thân trôi tới lui một chút như đang giữ chỗ trong nước
          const ph = st.rig ? st.rig.u.uPhase.value : (st.phase || 0);
          f.rotation.y = st.baseYaw + Math.sin(ph) * 0.03 * k + Math.sin(now / 1900 + i * 1.3) * 0.04 * k;
          f.position.set(st.baseX + Math.sin(now / 1300 + i) * 0.07 * k * st.dir, 0, st.baseZ);
        }
      });
    }
    this.pads.forEach((p, i) => { p.rotation.y = Math.sin(now / 1500 + i) * 0.15 * k; p.position.y = -0.4 + Math.sin(now / 900 + i) * 0.04 * k; });
    this.ripples.forEach((r) => {
      const t = ((now / 3000 + r.userData.phase) % 1);
      r.scale.setScalar(0.6 + t * 2.2);
      r.material.opacity = (1 - t) * 0.6 * k;
    });
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(this.loop);
  }

  animate(dur, step) {
    return new Promise((done) => this.anims.push({ start: performance.now(), dur, step, done }));
  }

  // Dấu + bật ra giữa ao 500ms, rồi cả đàn trồi lên mặt nước cùng lúc (gợn nước dưới mỗi con).
  // Resolve ngay khi cá đã nhìn rõ (~140ms) để tính giờ công bằng.
  async show(trial) {
    this.clear();
    this.plus.visible = true;
    popIn(this, this.plus, { dur: 220 });
    await new Promise((r) => setTimeout(r, 500));
    this.plus.visible = false;

    if (this.count !== trial.count) { this.count = trial.count; this.resize(); }
    const g = new THREE.Group();
    const mid = Math.floor(trial.count / 2);
    for (let i = 0; i < trial.count; i++) {
      const isCenter = i === mid;
      const fish = buildFish(isCenter && trial.type === 'flip');
      const dir = isCenter ? trial.center : trial.flank;
      fish.rotation.y = dir === 'left' ? Math.PI : 0;
      fish.position.x = (i - mid) * SPACING;
      if (trial.zigzag && !isCenter) fish.position.z = i % 2 ? 0.9 : -0.9;
      Object.assign(fish.userData, {
        fish: true, dir: dir === 'left' ? -1 : 1, baseYaw: fish.rotation.y,
        baseX: fish.position.x, baseZ: fish.position.z, speed: 0, freq: 1.4,
      });
      if (fish.userData.rig && trial.drift) { fish.userData.rig.freq = 2.3; fish.userData.rig.amp = 0.9; }
      g.add(fish);
      if (isCenter && trial.halo) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.09, 6, 32), new THREE.MeshBasicMaterial({ color: 0xffe082 }));
        ring.rotation.x = -Math.PI / 2;
        ring.position.x = fish.position.x;
        ring.position.y = -0.3;
        g.add(ring);
      }
    }
    g.userData.center = g.children.find((c, idx) => idx === mid);
    g.userData.fish = g.children.filter((c) => c.userData.fish);
    this.driftV = trial.drift ? (Math.random() < 0.5 ? -0.45 : 0.45) : 0;
    this.school = g;
    this.scene.add(g);
    // Trồi lên: từ dưới nước lên, hơi nhỏ → đủ cỡ
    for (const f of g.userData.fish) ripple(this, new THREE.Vector3(f.position.x, -0.5, f.position.z), { color: 0xd8f3ef, r: 1.1, grow: 1.9, flat: true, dur: 600 });
    // Trồi lên: từ đáy ao nổi lên, màu từ đục (màu nước) thành rõ
    const tints = g.userData.fish.flatMap((f) => (f.userData.rig?.mats || []).map((m) => ({ m, c: m.color.clone() })));
    g.userData.fish.forEach((f) => { f.userData.busy = 1; });
    await this.animate(140, (t) => {
      const e = ease.out(t);
      for (const f of g.userData.fish) { f.position.y = -0.9 * (1 - e); f.scale.setScalar(0.85 + 0.15 * e); }
      for (const { m, c } of tints) m.color.copy(WATER).lerp(c, 0.35 + 0.65 * e);
    });
    g.userData.fish.forEach((f) => { f.userData.busy = 0; f.position.y = 0; });
    await new Promise((r) => requestAnimationFrame(() => r()));
  }

  // Đúng: cá giữa quẫy mạnh lấy đà, vọt khỏi mặt nước (đầu ngóc lên rồi chúi xuống, lưng cong),
  // té nước lúc nhảy và lúc rơi, rồi lặn xuống; các con khác quay đi bơi nhanh.
  // Sai: cả đàn giật mình kiểu cá thật (thân uốn chữ C rồi phóng đi một đoạn ngắn).
  feedback(correct) {
    const g = this.school;
    if (!g) return Promise.resolve();
    this.driftV = 0;
    const c = g.userData.center;
    return correct ? this.leap(g, c) : this.startle(g, c);
  }

  async leap(g, c) {
    const k = motionAmp();
    const st = c.userData, r = st.rig;
    st.busy = 1;
    const wp = () => c.getWorldPosition(new THREE.Vector3());
    // lấy đà: quẫy rất nhanh, lướt tới
    if (r) { r.freq = 5; r.amp = 1.6; }
    const x0 = c.position.x;
    await this.animate(170, (t) => { c.position.x = x0 + st.dir * 0.35 * ease.in(t); });
    const p0 = wp();
    burst(this, p0.clone().setY(0), { colors: [0xffffff, 0xbfe9e4, 0x8fd3cc], n: 14, speed: 4.5, shape: 'shard', size: 0.13 });
    ripple(this, p0.clone().setY(-0.5), { color: 0xffffff, r: 1.2, grow: 2.4, flat: true, dur: 800 });
    // bay: quỹ đạo parabol, đầu theo hướng bay, lưng cong, đuôi gần như đứng yên
    if (r) { r.freq = 2; r.amp = 0.4; }
    const x1 = c.position.x, H = 2.2 * Math.max(k, 0.5), D = 2.4 * st.dir;
    await this.animate(560, (t) => {
      c.position.x = x1 + D * t;
      c.position.y = H * Math.sin(Math.PI * t);
      c.rotation.z = Math.cos(Math.PI * t) * 0.75 * Math.max(k, 0.5);
      if (r) r.u.uArch.value = Math.sin(Math.PI * t) * 0.45;
    });
    const p1 = wp();
    burst(this, p1.clone().setY(0), { colors: [0xffffff, 0xbfe9e4], n: 18, speed: 5, shape: 'shard', size: 0.14, dur: 700 });
    ripple(this, p1.clone().setY(-0.5), { color: 0xffffff, r: 1.1, grow: 2.8, flat: true, dur: 900 });
    // lặn xuống: tối dần như chìm vào nước, vẫn bơi tới
    if (r) { r.freq = 3; r.amp = 1; r.u.uArch.value = 0; }
    const tints = (r?.mats || []).map((m) => ({ m, c0: m.color.clone() }));
    const x2 = c.position.x;
    await this.animate(260, (t) => {
      c.position.x = x2 + st.dir * 0.6 * t;
      c.position.y = -0.9 * ease.out(t);
      c.rotation.z = -0.75 * Math.max(k, 0.5) * (1 - t);
      for (const { m, c0 } of tints) m.color.copy(c0).lerp(WATER, 0.6 * t);
    });
    return this.flee(g, c);
  }

  // Các con còn lại quay đi một chút rồi bơi nhanh khỏi chỗ
  flee(g, skip) {
    g.userData.fish.forEach((f, i) => {
      if (f === skip) return;
      const st = f.userData;
      setTimeout(() => {
        if (st.rig) { st.rig.freq = 4 + Math.random(); st.rig.amp = 1.4; }
        st.freq = 4;
        st.baseYaw += (Math.random() - 0.5) * 0.6;
        st.speed = 6 + Math.random() * 3;
      }, 60 + i * 40);
    });
    return new Promise((r) => setTimeout(r, 200));
  }

  async startle(g, c) {
    const k = Math.max(motionAmp(), 0.5);
    const fish = g.userData.fish;
    const side = fish.map(() => (Math.random() < 0.5 ? -1 : 1));
    // uốn chữ C thật nhanh (con giữa uốn mạnh nhất)
    await this.animate(90, (t) => fish.forEach((f, i) => {
      const a = (f === c ? 0.55 : 0.3) * side[i] * k * ease.out(t);
      if (f.userData.rig) f.userData.rig.u.uCurl.value = a;
      else f.rotation.y = f.userData.baseYaw + a * 0.6;
    }));
    // bung ra: quẫy mạnh, quay hướng một chút và phóng đi, chậm dần
    fish.forEach((f, i) => {
      const st = f.userData;
      st.baseYaw -= side[i] * 0.35 * k;
      st.speed = f === c ? 3.2 : 2;
      if (st.rig) { st.rig.freq = 6; st.rig.amp = 1.5; }
    });
    await this.animate(420, (t) => fish.forEach((f) => {
      const st = f.userData;
      if (st.rig) st.rig.u.uCurl.value *= 0.75;
      st.speed *= 0.9;
      if (t > 0.6 && st.rig) { st.rig.freq = 1.6; st.rig.amp = 0.7; }
    }));
    fish.forEach((f) => { f.userData.speed = 0; if (f.userData.rig) f.userData.rig.u.uCurl.value = 0; });
  }

  clear() {
    if (!this.school) return;
    this.scene.remove(this.school);
    this.school.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    });
    this.school = null;
  }
}
