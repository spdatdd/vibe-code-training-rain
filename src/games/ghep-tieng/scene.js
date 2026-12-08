// Cảnh 3D Ghép Tiếng: hai miếng gỗ đứng trên bàn — miếng trái là tiếng cho sẵn, miếng phải là ô "?".
// Trả lời xong: miếng phải lật ra tiếng đã chọn; đúng thì hai miếng sáp lại thành một từ và nảy lên.
import { THREE, BaseScene, mat, UI_FONT } from '../../core/scene3d.js';
import { ease, dropIn, burst, ripple, shakeNo, hop } from '../../core/fx.js';
import { fitModel } from '../../core/models.js';

const TILE_W = 3.6, TILE_H = 2.4, GAP = 0.5;

function makeTile() {
  const c = document.createElement('canvas');
  c.width = 720; c.height = 480;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const side = mat(0x9c6b3c);
  const face = new THREE.MeshBasicMaterial({ map: tex });
  const tile = new THREE.Mesh(new THREE.BoxGeometry(TILE_W, TILE_H, 0.45), [side, side, side, side, face, side]);
  tile.userData.draw = (text, { color = '#3b2412', bg = '#fbf1dc', ring = '#b0834f' } = {}) => {
    const g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, 720, 480);
    g.strokeStyle = ring; g.lineWidth = 18; g.strokeRect(14, 14, 692, 452);
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `800 ${text.length > 5 ? 150 : 190}px ${UI_FONT}`;
    g.fillText(text, 360, 250, 640);
    tex.needsUpdate = true;
  };
  return tile;
}

export class SyllableScene extends BaseScene {
  constructor(el) {
    super(el, { bg: 0xf3ead8, pos: [0, 2.4, 14], look: [0, 0.1, 0], width: 9.6, height: 12 });
    // Bàn gỗ Meshy (mặt bàn y = -1.5); chưa có model thì dùng khối hộp
    const table = fitModel('ban-go', { w: 12, top: -1.5, z: -0.4 }) || new THREE.Mesh(new THREE.BoxGeometry(12, 0.5, 4), mat(0x8a5a2b));
    if (table.isMesh) table.position.set(0, -1.75, -0.4);
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.06, 3), mat(0xb23a2e));
    cloth.position.set(0, -1.47, -0.4);
    this.scene.add(table, cloth);
    this.left = makeTile();
    this.right = makeTile();
    for (const t of [this.left, this.right]) {
      t.rotation.x = -0.12;
      t.visible = false;
      this.scene.add(t);
    }
    this.place(false);
    this.start();
  }

  // Vị trí hai miếng: tách rời (đang hỏi) hoặc sát nhau (đã ghép thành từ)
  place(joined) {
    const off = (TILE_W + (joined ? 0.05 : GAP)) / 2;
    this.left.position.set(-off, -0.22, 0);
    this.right.position.set(off, -0.22, 0);
  }

  async present(trial) {
    this.place(false);
    this.left.userData.draw(trial.first);
    this.right.userData.draw('?', { color: '#c62828', bg: '#fff8e8', ring: '#d9a35b' });
    this.left.visible = this.right.visible = true;
    this.left.rotation.y = this.right.rotation.y = 0;
    await Promise.all([dropIn(this, this.left, { h: 2.5, dur: 420 }), dropIn(this, this.right, { h: 2.5, dur: 420, delay: 90 })]);
  }

  // Lật miếng phải sang mặt mới (quay quanh trục đứng)
  async flipRight(text, style) {
    const r = this.right;
    await this.animate(110, (t) => { r.rotation.y = (Math.PI / 2) * ease.in(t); });
    r.userData.draw(text, style);
    await this.animate(150, (t) => { r.rotation.y = (Math.PI / 2) * (1 - ease.back(t)); });
    r.rotation.y = 0;
  }

  async feedback(ok, trial, value) {
    if (ok) {
      await this.flipRight(value, { color: '#14532d', bg: '#e3f6df', ring: '#4caf50' });
      this.left.userData.draw(trial.first, { color: '#14532d', bg: '#e3f6df', ring: '#4caf50' });
      // hai miếng sáp lại thành một từ
      const a = (TILE_W + GAP) / 2, b = (TILE_W + 0.05) / 2;
      await this.animate(220, (t) => {
        const x = a + (b - a) * ease.back(t);
        this.left.position.x = -x; this.right.position.x = x;
      });
      const p = new THREE.Vector3(0, 1.6, 0.4);
      burst(this, p, { n: 20, speed: 5.5 });
      ripple(this, new THREE.Vector3(0, 0, 0.3), { r: 3.6, grow: 1.3, dur: 520 });
      await Promise.all([hop(this, this.left, { h: 0.5, dur: 460 }), hop(this, this.right, { h: 0.5, dur: 460 })]);
    } else {
      await this.flipRight(value || '?', { color: '#9a3412', bg: '#ffe7d6', ring: '#f97316' });
      await shakeNo(this, this.right, { axis: 'z' });
      // hiện tiếng đúng để người chơi nhớ
      await this.flipRight(trial.answer, { color: '#14532d', bg: '#fff8e8', ring: '#d9a35b' });
      await new Promise((r) => setTimeout(r, 650));
    }
  }

  clear() {
    this.left.visible = this.right.visible = false;
  }
}
