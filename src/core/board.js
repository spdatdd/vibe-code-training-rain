// Cảnh "bảng vẽ" dùng chung cho nhóm game mới: một tấm bảng đứng trên giá, mặt bảng vẽ bằng canvas 2D.
// Game chỉ cần vẽ (paint) và, nếu cần chạm, khai báo onTap(x, y) theo toạ độ pixel của canvas.
import { THREE, BaseScene, mat, canvasPlane, nextFrame } from './scene3d.js';
import { ease, hop, swing, burst, ripple, pulse } from './fx.js';
import { paper } from './draw2d.js';

export class BoardScene extends BaseScene {
  /**
   * opts: bg (màu nền cảnh), frame (màu khung), w/h (cỡ bảng), paperColor (màu giấy),
   *       px (độ phân giải canvas mỗi đơn vị), legs (có giá đỡ hay không)
   */
  constructor(el, opts = {}) {
    const o = { bg: 0xf3e7d3, frame: 0x8a5a2b, w: 10, h: 6.4, px: 128, paperColor: '#fffaf0', legs: true, ...opts };
    super(el, { bg: o.bg, pos: [0, 0.4, 16], look: [0, 0.4, 0], width: o.w + 1.6, height: o.h + 5.6 });
    this.o = o;
    this.board = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(o.w + 0.5, o.h + 0.5, 0.3), mat(o.frame));
    this.face = canvasPlane(o.w, o.h, { px: o.px });
    this.face.position.z = 0.16;
    this.board.add(frame, this.face);
    this.board.position.y = 0.8;
    this.scene.add(this.board);
    const cv = this.face.material.map.image;
    this.W = cv.width; this.H = cv.height;

    if (o.legs) { // giá vẽ: hai chân trước, một chân sau, thanh đỡ
      const legM = mat(0x6d4c2f);
      for (const x of [-o.w * 0.32, o.w * 0.32]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, o.h + 3.4, 6), legM);
        leg.position.set(x, -0.6, -0.4);
        leg.rotation.z = x > 0 ? -0.06 : 0.06;
        this.scene.add(leg);
      }
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(o.w * 0.9, 0.18, 0.6), legM);
      shelf.position.set(0, 0.8 - o.h / 2 - 0.38, 0);
      this.scene.add(shelf);
    }
    // Sàn gỗ mờ phía dưới cho có chiều sâu
    const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 40), new THREE.MeshStandardMaterial({ color: 0xd8c3a0, roughness: 1 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.8 - o.h / 2 - 2.3;
    this.scene.add(floor);

    this.raycaster = new THREE.Raycaster();
    this.onTap = null;
    this.renderer.domElement.addEventListener('pointerdown', (e) => this.pointer(e));
    this.clear();
    this.start();
  }

  // Vẽ lại mặt bảng: fn(g, W, H). Luôn trải giấy trước.
  paint(fn) {
    this.face.userData.draw((g, W, H) => { paper(g, W, H, this.o.paperColor); fn?.(g, W, H); });
  }

  clear() { this.paint(); }

  // Lật bảng (≈240ms) và vẽ mặt mới ở giữa chừng — dùng để đổi lượt
  async flip(fn) {
    const b = this.board;
    await this.animate(110, (t) => { b.rotation.y = (Math.PI / 2) * ease.in(t); });
    this.paint(fn);
    await this.animate(130, (t) => { b.rotation.y = (Math.PI / 2) * (1 - ease.back(t)); });
    b.rotation.y = 0;
    await nextFrame();
  }

  // Vẽ ngay rồi chờ 1 khung hình để chắc chắn người chơi đã thấy
  async show(fn) { this.paint(fn); await nextFrame(); await nextFrame(); }

  // Chạm trên bảng → onTap(x, y) theo pixel canvas
  pointer(e) {
    if (!this.onTap) return;
    const r = this.renderer.domElement.getBoundingClientRect();
    const p = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(p, this.camera);
    const hit = this.raycaster.intersectObject(this.face)[0];
    if (!hit?.uv) return;
    this.onTap(hit.uv.x * this.W, (1 - hit.uv.y) * this.H);
  }

  // Toạ độ màn hình của một điểm trên bảng (pixel canvas) — cho điểm bay
  screenAt(x = this.W / 2, y = this.H * 0.3) {
    const v = new THREE.Vector3((x / this.W - 0.5) * this.o.w, (0.5 - y / this.H) * this.o.h, 0.2);
    return this.toScreen(this.board.localToWorld(v));
  }

  // Đúng: bảng nảy + pháo giấy hai góc. Sai: bảng đung đưa.
  feedback(ok) {
    const b = this.board;
    if (ok) {
      const top = 0.8 + this.o.h / 2;
      for (const x of [-this.o.w / 2, this.o.w / 2]) burst(this, new THREE.Vector3(x, top, 0.5), { n: 12, speed: 5 });
      ripple(this, new THREE.Vector3(0, 0.8, 0.3), { r: this.o.w * 0.45, grow: 1.25, width: 0.2, dur: 500 });
      return hop(this, b, { h: 0.45, dur: 520 });
    }
    return swing(this, b, { amt: 0.06, axis: 'z', dur: 600 });
  }

  // Nháy nhẹ khi chạm chọn
  tick() { return pulse(this, this.board, { amt: 0.02, dur: 160 }); }

  update(now) {
    if (!this.anims.length) this.board.position.y = 0.8 + Math.sin(now / 900) * 0.04 * this.k;
  }
}

// Bộ hàm boot chung cho game dùng bảng: present/feedback/clear mặc định
export function boardGame(game, sceneOpts = {}) {
  return {
    createScene(el) {
      const scene = new BoardScene(el, sceneOpts);
      if (location.hash === '#debug') window.__scene = scene; // chỉ dùng khi kiểm thử
      return scene;
    },
    present: (scene, trial) => scene.flip((g, W, H) => game.draw(g, W, H, trial)),
    feedback: async (scene, ok, trial, value) => {
      if (game.drawResult) scene.paint((g, W, H) => game.drawResult(g, W, H, trial, value, ok));
      await scene.feedback(ok);
      if (game.drawResult) await new Promise((r) => setTimeout(r, ok ? 300 : game.wrongWait ?? 900));
    },
    clear: (scene) => scene.clear(),
    pointAt: (scene) => scene.screenAt(),
    ...game,
  };
}
