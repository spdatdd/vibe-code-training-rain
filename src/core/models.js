// Model 3D tạo bằng Meshy (assets/models/*.glb), nhúng thẳng vào bundle để nhấp đúp file vẫn chạy.
// Mỗi game khai báo models: { ten: Uint8Array } trong main.js; runner gọi preloadModels trước khi dựng cảnh.
// Cảnh gọi getModel(ten) để lấy bản sao; trả null nếu model lỗi → cảnh tự dùng hình dựng sẵn.
import * as THREE from '../../lib/three.module.js';
import { GLTFLoader } from '../../lib/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from '../../lib/jsm/utils/SkeletonUtils.js';

const cache = {};
const clips = {}; // hoạt ảnh kèm model (model người đã gắn xương: clip đi bộ)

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
  return new Promise((ok, fail) => new GLTFLoader().parse(buf, '', ok, fail));
}

// Nạp sẵn mọi model của game; model lỗi thì bỏ qua (game dùng hình cũ)
export async function preloadModels(map = {}, onProgress) {
  const list = Object.entries(map);
  let done = 0;
  await Promise.all(list.map(async ([name, bytes]) => {
    try {
      const gltf = await parseOne(bytes);
      cache[name] = normalize(gltf.scene);
      clips[name] = gltf.animations || [];
    } catch (e) { console.warn('Could not load model', name, e); }
    onProgress?.(++done, list.length);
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
  // Model có xương phải sao bằng SkeletonUtils để mỗi bản có bộ xương riêng
  let skinned = false;
  src.traverse((o) => { if (o.isSkinnedMesh) skinned = true; });
  const g = skinned ? cloneSkinned(src) : src.clone(true);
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

// Các clip hoạt ảnh của model (rỗng nếu model tĩnh). Dùng với THREE.AnimationMixer trên bản sao.
export const getClips = (name) => clips[name] || [];

/**
 * Lấy model theo chiều rộng w (hoặc cao h) và đặt mặt trên tại y = top (hoặc đáy tại y = bottom).
 * Dùng khi thay một khối dựng sẵn (bàn, bao...) bằng model mà vẫn giữ đúng chỗ. null nếu chưa có model.
 */
export function fitModel(name, { w, h, top, bottom, x = 0, z = 0, ...opts } = {}) {
  const src = cache[name];
  if (!src) return null;
  const n = src.userData.size;
  const k = w ? w / n.x : h / n.y;
  const m = getModel(name, k, opts);
  const half = (n.y * k) / 2;
  m.position.set(x, top !== undefined ? top - half : bottom !== undefined ? bottom + half : 0, z);
  m.userData.dims = { x: n.x * k, y: n.y * k, z: n.z * k };
  return m;
}
