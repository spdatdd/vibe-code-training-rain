// Cảnh 3D Màu hay Chữ: tấm biển gỗ, chữ vẽ bằng texture canvas cho sắc nét.
import * as THREE from '../../../lib/three.module.js';
import { motionAmp } from '../../core/settings.js';
import { ease, burst, ripple, swing, isBusy } from '../../core/fx.js';

const mat = (color) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.8 });
const SIGN_BG = '#f4ead5';

// Vẽ chữ lên canvas làm texture cho mặt biển
function makeTextCanvas() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  return c;
}
function drawText(canvas, word, color) {
  const g = canvas.getContext('2d');
  g.fillStyle = SIGN_BG;
  g.fillRect(0, 0, canvas.width, canvas.height);
  if (!word) return;
  g.font = 'bold 230px system-ui, -apple-system, Roboto, "Noto Sans", "Segoe UI", Arial, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  // Bóng mờ trung tính giúp chữ vàng dễ đọc, áp dụng như nhau cho mọi màu
  g.shadowColor = 'rgba(0,0,0,0.35)';
  g.shadowBlur = 6;
  g.shadowOffsetY = 4;
  g.fillStyle = color;
  g.fillText(word, canvas.width / 2, canvas.height / 2 + 10, canvas.width - 80);
}

export class SignScene {
  constructor(container) {
    this.container = container;
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xe9e9e9); // nền xám trung tính
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    this.camera.position.set(0, 0.6, 13);
    this.camera.lookAt(0, 0.4, 0);

    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xaaaaaa, 2));
    const sun = new THREE.DirectionalLight(0xffffff, 1.2);
    sun.position.set(3, 6, 8);
    this.scene.add(sun);

    // Tấm biển: khung gỗ + mặt chữ + hai cột
    this.sign = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(8.6, 4.6, 0.4), mat(0x8a5a2b));
    this.canvas = makeTextCanvas();
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 4;
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 4),
      new THREE.MeshBasicMaterial({ map: this.texture }), // không chịu ánh sáng để màu mực giữ đúng
    );
    face.position.z = 0.21;
    this.sign.add(frame, face);
    this.sign.position.y = 0.8;
    // Hai cột đứng hẳn phía sau tầm quét của biển: biển cao 4,6 nên khi lật, mép dưới lùi tới z = -2,3;
    // cột đứng gần hơn thì sẽ hiện chắn ngang mặt chữ
    for (const x of [-3.6, 3.6]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.5, 0.35), mat(0x6e4524));
      post.position.set(x, -1.95, -2.8);
      this.scene.add(post);
    }
    const ground = new THREE.Mesh(new THREE.BoxGeometry(14, 0.3, 5), mat(0xcfc6b5));
    ground.position.set(0, -4.6, -1.5);
    this.scene.add(this.sign, ground);
    drawText(this.canvas, '', '#000');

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
    this.camera.position.z = w / h < 1 ? 13 / Math.max(w / h, 0.5) : 13;
    this.camera.updateProjectionMatrix();
  }

  loop(now) {
    this.anims = this.anims.filter((a) => {
      const t = Math.min((now - a.start) / a.dur, 1);
      a.step(t);
      if (t >= 1) { a.done(); return false; }
      return true;
    });
    if (!isBusy(this.sign)) this.sign.rotation.z = Math.sin(now / 1400) * 0.012 * motionAmp(); // biển treo khẽ đung đưa
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(this.loop);
  }

  animate(dur, step) {
    return new Promise((done) => this.anims.push({ start: performance.now(), dur, step, done }));
  }

  // Lật biển: nửa đầu gập xuống, đổi chữ, nửa sau bật lên vượt quá chút rồi về (tổng ~230ms)
  async show(word, color) {
    await this.animate(100, (t) => { this.sign.rotation.x = (Math.PI / 2) * ease.in(t); });
    drawText(this.canvas, word, color);
    this.texture.needsUpdate = true;
    await this.animate(130, (t) => { this.sign.rotation.x = (Math.PI / 2) * (1 - ease.back(t)); });
    this.sign.rotation.x = 0;
    await new Promise((r) => requestAnimationFrame(() => r())); // chắc chắn chữ đã hiện rồi mới tính giờ
  }

  // Đúng: biển phồng lên một nhịp, pháo giấy bắn ra hai góc trên. Sai: biển lắc lư như bị gió.
  feedback(correct) {
    const sign = this.sign;
    if (correct) {
      const k = motionAmp();
      for (const x of [-3.6, 3.6]) burst(this, new THREE.Vector3(x, 3, 0.5), { n: 12, speed: 5.5 });
      ripple(this, new THREE.Vector3(0, 0.8, 0.3), { r: 4.6, grow: 1.35, width: 0.25, dur: 520 });
      return this.animate(420, (t) => {
        const a = Math.sin(t * Math.PI) * (1 - t * 0.4);
        sign.scale.setScalar(1 + 0.09 * k * a);
        sign.position.y = 0.8 + 0.35 * k * a;
      }).then(() => { sign.scale.setScalar(1); sign.position.y = 0.8; });
    }
    return swing(this, sign, { amt: 0.1, axis: 'z', dur: 650 });
  }

  clear() {
    drawText(this.canvas, '', '#000');
    this.texture.needsUpdate = true;
  }
}
