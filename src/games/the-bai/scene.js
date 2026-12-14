// Cảnh 3D Thẻ Bài Hai Luật: một thẻ lớn trên bàn, mặt thẻ vẽ bằng canvas (nền trời / nền đất + số).
import { THREE, BaseScene, mat, nextFrame } from '../../core/scene3d.js';
import { ease, hop, swing, burst, ripple } from '../../core/fx.js';
import { fitModel } from '../../core/models.js';

function drawCard(c, num, rule) {
  const g = c.getContext('2d');
  const W = c.width, H = c.height;
  if (!rule) { g.fillStyle = '#7b4bb0'; g.fillRect(0, 0, W, H); return; } // mặt sau
  if (rule === 'sky') {
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#5fb4ea'); gr.addColorStop(1, '#bfe3fa');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = '#fff';
    for (const [x, y, r] of [[110, 110, 50], [170, 100, 60], [230, 115, 45]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.fillStyle = '#ffd54f'; g.beginPath(); g.arc(W - 110, 110, 55, 0, 7); g.fill();
  } else {
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#a5713f'); gr.addColorStop(1, '#6b4423');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = '#4caf50';
    for (let x = 0; x < W; x += 36) { g.beginPath(); g.moveTo(x, 60); g.lineTo(x + 18, 0); g.lineTo(x + 36, 60); g.fill(); }
  }
  g.font = 'bold 380px system-ui, -apple-system, Roboto, "Noto Sans", "Segoe UI", Arial, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 18; g.strokeStyle = '#2b2118'; g.fillStyle = '#fff';
  g.strokeText(String(num), W / 2, H / 2 + 40);
  g.fillText(String(num), W / 2, H / 2 + 40);
}

export class CardScene extends BaseScene {
  constructor(el) {
    super(el, { bg: 0xefe3f7, pos: [0, 1.6, 17], look: [0, 0.9, 0], width: 9, height: 15 });
    this.canvas = document.createElement('canvas');
    this.canvas.width = 640; this.canvas.height = 840;
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.card = new THREE.Group();
    const edge = new THREE.Mesh(new THREE.BoxGeometry(5.2, 6.8, 0.2), mat(0xfffaf0));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 6.3), new THREE.MeshBasicMaterial({ map: this.tex }));
    face.position.z = 0.11;
    this.card.add(edge, face);
    this.card.position.y = 0.8;
    // Bàn gỗ Meshy (mặt bàn y = -2.75) + chậu cây hai bên; chưa có model thì dùng khối hộp
    const table = fitModel('ban-go', { w: 14, top: -2.75, z: -1 }) || new THREE.Mesh(new THREE.BoxGeometry(14, 0.5, 5), mat(0x8a5a2b));
    if (table.isMesh) table.position.set(0, -3, -1);
    this.scene.add(this.card, table);
    for (const x of [-3.75, 3.75]) {
      const plant = fitModel('chau-cay', { h: 1.9, bottom: -2.75, x, z: -1.4 });
      if (plant) { plant.rotation.y = x * 0.3; this.scene.add(plant); }
    }
    drawCard(this.canvas, 0, null);
    this.start();
  }

  // Lật thẻ: nhấc lên, quay đi, đổi mặt, quay lại vượt quá chút rồi đặt xuống (tổng ~240ms)
  async show(trial) {
    const c = this.card;
    await this.animate(110, (t) => { c.rotation.y = (Math.PI / 2) * ease.in(t); c.position.y = 0.8 + 0.35 * t; });
    drawCard(this.canvas, trial.num, trial.rule);
    this.tex.needsUpdate = true;
    await this.animate(130, (t) => { c.rotation.y = (Math.PI / 2) * (1 - ease.back(t)); c.position.y = 1.15 - 0.35 * ease.out(t); });
    c.rotation.y = 0; c.position.y = 0.8;
    await nextFrame();
  }

  // Đúng: thẻ bật lên, pháo giấy hai bên. Sai: thẻ đung đưa như bị gạt nhẹ.
  feedback(ok) {
    const c = this.card;
    c.position.y = 0.8;
    if (ok) {
      for (const x of [-2.4, 2.4]) burst(this, new THREE.Vector3(x, 3.6, 0.5), { n: 12, speed: 5.5 });
      ripple(this, new THREE.Vector3(0, 0.8, 0.3), { r: 3.8, grow: 1.35, width: 0.22, dur: 520 });
      return hop(this, c, { h: 0.7, dur: 560 });
    }
    return swing(this, c, { amt: 0.12, axis: 'z', dur: 650 });
  }

  // Lá bài bồng bềnh nhẹ khi đứng yên
  update(now) {
    if (!this.anims.length) this.card.position.y = 0.8 + Math.sin(now / 700) * 0.08 * this.k;
  }

  clear() {
    drawCard(this.canvas, 0, null);
    this.tex.needsUpdate = true;
  }
}
