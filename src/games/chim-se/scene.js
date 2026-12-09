// Cảnh 3D Đàn Chim Sẻ: hai cành cây, chim sẻ low-poly đậu rồi bay đi.
import { THREE, BaseScene, mat } from '../../core/scene3d.js';
import { wait } from '../../core/clock.js';
import { getModel } from '../../core/models.js';
import { ease, burst, ripple, swing, worldPos } from '../../core/fx.js';
import { birdRig, addWings, flapAngle } from '../../core/creature.js';

const SLOTS = 12;          // số chỗ đậu trên mỗi cành
const BRANCH_LEN = 6.4;

// Cấu trúc một con chim (hướng đầu = +z trong khung "pose"):
//   g (vị trí trên cành, quay mặt trái/phải) → yaw (xoay chéo 3/4 về người xem)
//   → pose (gốc ở chân: chúi/ngóc, nhún, nhảy) → thân chim + đôi cánh (vỗ khi bay)
function makeBird() {
  const g = new THREE.Group();
  const yaw = new THREE.Group();
  yaw.rotation.y = Math.PI / 4;
  const pose = new THREE.Group();
  pose.position.y = -0.215;               // gốc xoay ở chân chim
  yaw.add(pose);
  g.add(yaw);
  const model = getModel('chim-se', 0.85);
  let rig = null, wings;
  if (model) {
    model.position.y = 0.385;
    pose.add(model);
    rig = birdRig(model);                   // đầu quay / mổ, đuôi vẫy (shader)
    wings = addWings(model.children[0], { shoulder: [0.36, 0.2, 0.14], span: 1 });
  } else {
    const inner = new THREE.Group();
    inner.position.y = 0.215;
    const parts = new THREE.Group();
    parts.rotation.y = -Math.PI / 2;        // hình dựng sẵn hướng +x → +z
    const body = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 0), mat(0x8d5a3b));
    body.scale.set(1.2, 1, 1);
    const belly = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 0), mat(0xe8d5b5));
    belly.position.set(0.03, -0.06, 0.12);
    const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 0), mat(0x6d4028));
    head.position.set(0.22, 0.2, 0);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 4), mat(0xf2b134));
    beak.rotation.z = -Math.PI / 2;
    beak.position.set(0.39, 0.18, 0);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.12), mat(0x5a3522));
    tail.position.set(-0.3, 0.08, 0);
    tail.rotation.z = 0.5;
    parts.add(body, belly, head, beak, tail);
    inner.add(parts);
    pose.add(inner);
    wings = addWings(inner, { shoulder: [0.18, 0.08, 0.02], span: 0.42 });
  }
  wings.set(0, 0);
  const now = performance.now();
  Object.assign(g.userData, {
    yaw, pose, rig, wings,
    mode: 'perch', flapHz: 0, wphase: Math.random() * 6, spread: 0, wingHold: 0,
    headYaw: 0, headTarget: 0, nextHead: now + Math.random() * 300,
    nextPeck: now + 300 + Math.random() * 1500, peckStart: -1,
    nextTail: now + Math.random() * 900, tailStart: -1,
    nextHop: now + 1500 + Math.random() * 4000, hopStart: -1,
  });
  return g;
}

// Hướng đầu chim (trong khung cành) khi g quay góc ry
const forward = (ry) => new THREE.Vector3(Math.sin(ry + Math.PI / 4), 0, Math.cos(ry + Math.PI / 4));

export class BranchScene extends BaseScene {
  constructor(el) {
    super(el, { bg: 0xcfe8f5, pos: [0, 1.5, 15], look: [0, 0.8, 0], width: 16.5 });
    // Mỗi cây là một nhóm: thân ở gốc toạ độ, cành chìa sang phải; cây phải được lật gương
    this.branches = [1, -1].map((mirror) => {
      const group = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 9, 7), mat(0x6b4a2f));
      trunk.position.set(0, -1, -0.5);
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1, 6), mat(0x7a5535));
      br.rotation.z = Math.PI / 2;
      const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6, 0), mat(0x6aa84f));
      leaves.position.set(0, 3.6, -0.8);
      group.add(trunk, br, leaves);
      // Cây Meshy thay thân + tán (cành ngang vẫn dựng sẵn để chim đậu)
      const tree = getModel('cay', 10);
      if (tree) {
        tree.position.set(0, -0.5, -0.8);
        trunk.visible = leaves.visible = false;
        group.add(tree);
      }
      group.scale.x = mirror;
      this.scene.add(group);
      return { group, br, leaves, tree, len: BRANCH_LEN, birds: [] };
    });
    this.grass = new THREE.Mesh(new THREE.BoxGeometry(30, 0.4, 6), mat(0x9ccc65));
    this.grass.position.set(0, -5.4, -1);
    this.scene.add(this.grass);
    this.addClouds([[-9, 6.5, -8, 1.3], [3, 7.5, -9, 1], [12, 5.5, -10, 1.5]], 36);
    this.start();
  }

  // Màn ngang: hai cây hai bên. Màn dọc: cành trái ở trên, cành phải ở dưới, cành dài hơn cho chim to hơn
  resize() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    const portrait = w / h < 0.9;
    const L = portrait ? 8.6 : BRANCH_LEN;
    this.opts.width = portrait ? 11 : 16.5;
    this.opts.height = portrait ? 14 : 0; // màn gần vuông: thấy đủ 2 cành, không lọt dưới thanh thời gian
    this.opts.look = portrait ? [0, 0, 0] : [0, 0.8, 0];
    this.branches.forEach((b, i) => {
      const side = i === 0 ? -1 : 1;
      b.len = L;
      b.group.position.set(side * (portrait ? 5.2 : 8.2), portrait ? (i === 0 ? 2.4 : -2.4) : 0, 0);
      b.br.scale.y = L + 0.6;
      b.br.position.x = (L + 0.6) / 2;
    });
    this.grass.visible = !portrait;
    super.resize();
  }

  // Đặt n chim ngẫu nhiên vào các chỗ đậu của một cành
  fill(branch, n) {
    const slots = [...Array(SLOTS).keys()].sort(() => Math.random() - 0.5).slice(0, n);
    for (const i of slots) {
      const b = makeBird();
      const x = 0.9 + (i * (branch.len - 0.8)) / (SLOTS - 1);
      b.position.set(x + (Math.random() - 0.5) * 0.08, 0.38, (Math.random() - 0.5) * 0.3);
      if (Math.random() < 0.5) b.rotation.y = Math.PI; // quay đầu ngẫu nhiên
      branch.group.add(b);
      branch.birds.push(b);
    }
  }

  // Chim sà xuống: bay tới từ phía sau-trên, vỗ cánh nhanh, chúi đầu khi lao xuống,
  // gần tới thì ngóc đầu + xoè cánh hãm lại (flare), chạm cành thì xếp cánh và nhún.
  // Cả đoạn chỉ 200ms để thời gian nhìn đúng như cấp độ quy định.
  async show(trial) {
    this.clear();
    this.fill(this.branches[0], trial.left);
    this.fill(this.branches[1], trial.right);
    const all = this.branches.flatMap((b) => b.birds);
    for (const b of all) {
      const st = b.userData;
      st.home = b.position.clone();
      st.from = st.home.clone().addScaledVector(forward(b.rotation.y), -1.6 - Math.random() * 0.4).add(new THREE.Vector3(0, 1.2 + Math.random() * 0.5, 0));
      st.mode = 'fly'; st.flapHz = 15 + Math.random() * 3; st.spread = 1;
      b.position.copy(st.from);
    }
    await this.animate(200, (t) => {
      for (const b of all) {
        const st = b.userData;
        const e = ease.out(Math.min(1, t / 0.85));
        b.position.lerpVectors(st.from, st.home, e);
        b.position.y += Math.sin(e * Math.PI) * 0.15; // đường bay hơi võng
        if (t < 0.6) { st.pose.rotation.x = 0.25; }
        else if (t < 0.9) { st.flapHz = 0; st.wingHold = 0.9; st.pose.rotation.x = -0.55 * Math.sin(((t - 0.6) / 0.3) * Math.PI / 2); }
        else { st.spread = 1 - (t - 0.9) / 0.1; st.pose.rotation.x = -0.55 * (1 - (t - 0.9) / 0.1); }
      }
    });
    for (const b of all) {
      const st = b.userData;
      b.position.copy(st.home);
      st.mode = 'perch'; st.spread = 0; st.flapHz = 0; st.pose.rotation.x = 0;
    }
    // chạm cành: nhún một cái (không chặn tính giờ)
    const until = performance.now() + 200;
    all.forEach((b) => { b.userData.squashUntil = until; });
    this.animate(180, (t) => all.forEach((b) => {
      const a = Math.sin(t * Math.PI) * 0.14 * Math.max(this.k, 0.4);
      b.userData.pose.scale.set(1 + a * 0.4, 1 - a, 1 + a * 0.4);
    }));
    await wait(trial.showMs);
    await this.takeOff(all);
    this.clear();
  }

  // Cất cánh: thu người lấy đà, quay về hướng bay, bật lên vỗ cánh dồn dập, bay xiên lên ra xa.
  // Mỗi con lệch nhau vài chục ms như đàn chim thật vụt bay.
  takeOff(all) {
    const D = 440;
    for (const b of all) {
      const st = b.userData;
      st.delay = Math.random() * 90;
      st.dir = new THREE.Vector3(Math.random() * 2 - 1, 0, -0.7 - Math.random() * 0.5).normalize();
      st.ry0 = b.rotation.y;
      st.ry1 = Math.atan2(st.dir.x, st.dir.z) - Math.PI / 4;
      st.ry1 = st.ry0 + Math.atan2(Math.sin(st.ry1 - st.ry0), Math.cos(st.ry1 - st.ry0));
    }
    return this.animate(D + 90, (t) => {
      const ms = t * (D + 90);
      for (const b of all) {
        const st = b.userData;
        const u = Math.max(0, Math.min(1, (ms - st.delay) / D));
        if (u <= 0) continue;
        if (u < 0.18) { // lấy đà: hụp người, quay về hướng bay
          const c = u / 0.18;
          st.mode = 'fly';
          st.pose.scale.set(1.05, 1 - 0.14 * Math.sin(c * Math.PI), 1.05);
          b.rotation.y = st.ry0 + (st.ry1 - st.ry0) * ease.out(c);
          st.spread = c; st.flapHz = 0; st.wingHold = 1;
        } else {
          const v = (u - 0.18) / 0.82;
          st.pose.scale.setScalar(1 - 0.35 * v);
          st.flapHz = 18; st.spread = 1;
          b.rotation.y = st.ry1;
          b.position.copy(st.home).addScaledVector(st.dir, 5 * v ** 1.3);
          b.position.y += 0.6 * v + 4.2 * v * v + Math.sin(v * Math.PI * 3) * 0.08; // bay nhấp nhô
          st.pose.rotation.x = -0.6 * (1 - v) - 0.1;  // ngóc đầu khi bật lên, rồi bay bằng
        }
      }
    });
  }

  // Chuyển động nền: tán lá rung rinh; chim đậu: quay đầu giật cục nhìn quanh, thỉnh thoảng mổ,
  // vẫy đuôi (vểnh nhanh, hạ chậm), thở, đôi khi nhảy tại chỗ và quay đầu ngược lại.
  update(now) {
    const dt = Math.min((now - (this.lastU || now)) / 1000, 0.1);
    this.lastU = now;
    const k = this.k;
    this.branches.forEach((br, i) => {
      br.leaves.rotation.z = Math.sin(now / 1100 + i * 2) * 0.06 * k;
      br.birds.forEach((b, j) => {
        const st = b.userData;
        // Cánh: vỗ theo nhịp khi bay, giữ góc khi lượn/hãm
        if (st.flapHz) st.wphase += dt * st.flapHz * Math.PI * 2;
        st.wings.set(st.flapHz ? flapAngle(st.wphase) : st.wingHold, st.spread);
        if (st.mode !== 'perch') return;
        // quay đầu: chọn hướng mới bất chợt, quay rất nhanh rồi giữ yên
        if (now > st.nextHead) { st.headTarget = (Math.random() * 1.8 - 0.9) * Math.max(k, 0.4); st.nextHead = now + 250 + Math.random() * 1000 / Math.max(k, 0.4); }
        st.headYaw += (st.headTarget - st.headYaw) * Math.min(1, dt * 24);
        // mổ: cúi nhanh rồi ngẩng
        if (now > st.nextPeck && k > 0.5) { st.peckStart = now; st.nextPeck = now + 1400 + Math.random() * 3000; }
        const pk = st.peckStart < 0 ? 1 : (now - st.peckStart) / 240;
        const peck = pk < 1 ? Math.sin(pk * Math.PI) : 0;
        // vẫy đuôi: vểnh lên nhanh, hạ xuống chậm
        if (now > st.nextTail) { st.tailStart = now; st.nextTail = now + 700 + Math.random() * 2200; }
        const tt = st.tailStart < 0 ? 1 : (now - st.tailStart) / 320;
        const tail = tt < 1 ? (tt < 0.2 ? tt / 0.2 : 1 - (tt - 0.2) / 0.8) * 0.55 * k : 0;
        // nhảy tại chỗ (hiếm), có khi quay ngược đầu giữa chừng
        if (now > st.nextHop && k > 0.5) { st.hopStart = now; st.hopTurn = Math.random() < 0.4; st.nextHop = now + 2500 + Math.random() * 5000; }
        const hu = st.hopStart < 0 ? 1 : (now - st.hopStart) / 230;
        if (hu < 1) {
          b.position.y = st.home.y + Math.sin(hu * Math.PI) * 0.14;
          if (st.hopTurn && hu > 0.5) { b.rotation.y += Math.PI; st.hopTurn = false; }
        } else b.position.y = st.home.y;
        if (st.rig) {
          st.rig.uHeadYaw.value = st.headYaw;
          st.rig.uHeadPitch.value = peck * 0.85;
          st.rig.uTail.value = tail;
        }
        st.pose.rotation.x = peck * 0.18;                                   // cả thân chúi theo khi mổ
        if (hu >= 1 && !(now < st.squashUntil)) st.pose.scale.set(1, 1 + Math.sin(now / 170 + j) * 0.012 * k, 1); // thở
      });
    });
  }

  // Đúng: tán lá cây được chọn rung lên, lá xanh + pháo giấy bay ra. Sai: tán lá cây đó lắc lư.
  // Chạm vào màn hình → cành gần chỗ chạm nhất ('left' | 'right')
  sideAt(x, y) {
    const d = this.branches.map((b) => {
      const p = this.toScreen(b.br.getWorldPosition(new THREE.Vector3()));
      return Math.hypot(p.x - x, p.y - y);
    });
    return d[0] <= d[1] ? 'left' : 'right';
  }

  feedback(ok, value) {
    const b = this.branches[value === 'right' ? 1 : 0];
    if (!b) return Promise.resolve();
    const target = b.tree || b.leaves;
    const p = worldPos(b.group, 3.4);
    if (ok) {
      burst(this, p, { colors: [0x6aa84f, 0x8bc34a, 0xffb300, 0xffffff], n: 22, speed: 6, size: 0.2 });
      ripple(this, p, { r: 1.6, grow: 2.2 });
      const s0 = target.scale.clone();
      return this.animate(520, (t) => {
        const a = Math.sin(t * Math.PI * 3) * (1 - t) * 0.08 * Math.max(this.k, 0.4);
        target.scale.set(s0.x * (1 + a), s0.y * (1 - a), s0.z * (1 + a));
      }).then(() => target.scale.copy(s0));
    }
    return swing(this, b.group, { amt: 0.05, axis: 'z', dur: 650 });
  }

  clear() {
    for (const br of this.branches) {
      br.birds.forEach((b) => br.group.remove(b));
      br.birds = [];
    }
  }
}
