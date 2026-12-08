// Model 3D tạo bằng Meshy (assets/models/*.glb), nhúng thẳng vào bundle để nhấp đúp file vẫn chạy.
// Mỗi game khai báo models: { ten: Uint8Array } trong main.js; runner gọi preloadModels trước khi dựng cảnh.
// Cảnh gọi getModel(ten) để lấy bản sao; trả null nếu model lỗi → cảnh tự dùng hình dựng sẵn.
import * as THREE from '../../lib/three.module.js';
import { GLTFLoader } from '../../lib/jsm/loaders/GLTFLoader.js';

const cache = {};

// Đưa model về tâm gốc toạ độ, đáy chạm y = 0 (nếu base) hoặc tâm ở giữa, cạnh lớn nhất = 1
function normalize(root) {
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const s = 1 / Math.max(size.x, size.y, size.z, 1e-6);
  root.position.sub(center).multiplyScalar(s);
  root.scale.multiplyScalar(s);
  const g = new THREE.Group();
  g.add(root);
  g.userData.size = size.multiplyScalar(s); // kích thước sau chuẩn hoá (cạnh lớn nhất = 1)
  return g;
}

function parseOne(bytes) {
  const buf = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  return new Promise((ok, fail) => new GLTFLoader().parse(buf, '', (gltf) => ok(gltf.scene), fail));
}

// Nạp sẵn mọi model của game; model lỗi thì bỏ qua (game dùng hình cũ)
export async function preloadModels(map = {}) {
  await Promise.all(Object.entries(map).map(async ([name, bytes]) => {
    try { cache[name] = normalize(await parseOne(bytes)); } catch (e) { console.warn('Không nạp được model', name, e); }
  }));
}

/**
 * Lấy bản sao model, cạnh lớn nhất = size.
 * opts.color: tô một màu (dùng cho model không có texture), opts.tint: nhân màu lên texture.
 * Hình học và vật liệu được sao riêng nên cảnh có thể dispose thoải mái.
 */
export function getModel(name, size = 1, opts = {}) {
  const src = cache[name];
  if (!src) return null;
  const g = src.clone(true);
  g.traverse((o) => {
    if (!o.isMesh) return;
    o.geometry = o.geometry.clone();
    const m = o.material.clone();
    if (opts.color !== undefined) { m.map = null; m.color.set(opts.color); m.roughness = 0.6; m.metalness = 0; }
    if (opts.tint !== undefined) m.color.set(opts.tint);
    m.needsUpdate = true;
    o.material = m;
  });
  g.scale.setScalar(size);
  return g;
}

// Đặt màu cho mọi mesh của model (đổi màu khi chơi, ví dụ đèn sáng/tắt, cá đỏ)
export function setModelColor(obj, color, emissive) {
  obj.traverse((o) => {
    if (!o.isMesh) return;
    o.material.color.set(color);
    if (emissive !== undefined && o.material.emissive) o.material.emissive.set(emissive);
  });
}

export const hasModel = (name) => !!cache[name];
