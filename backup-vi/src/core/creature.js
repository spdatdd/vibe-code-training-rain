// Chuyển động sinh vật cho model tĩnh (Meshy không có xương): uốn đỉnh lưới ngay trong shader.
// - Cá koi: thân uốn lượn kiểu cá chép (sóng chạy từ đầu ra đuôi, biên độ lớn dần về đuôi),
//   uốn chữ C khi giật mình, cong lưng khi nhảy, vây ngực chèo nhẹ.
// - Chim sẻ: đầu quay / mổ (vùng đầu xoay quanh cổ), đuôi vẫy lên xuống; cánh rời để vỗ khi bay.
// Toạ độ là toạ độ gốc trong file .glb (cạnh dài ≈ 1,9): cá đầu +z, đuôi -z; chim đầu +z, lưng +y, đuôi -z thấp.
import * as THREE from '../../lib/three.module.js';

// Gắn đoạn mã uốn vào vật liệu; trả về uniforms để cập nhật mỗi khung hình
function patch(material, uniforms, code) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    const decl = Object.keys(uniforms).map((k) => `uniform ${typeof uniforms[k].value === 'number' ? 'float' : 'vec3'} ${k};`).join('\n');
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${decl}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${code}`);
  };
  material.customProgramCacheKey = () => code;
  material.needsUpdate = true;
  return uniforms;
}

const FISH_CODE = `
  float s = clamp((0.95 - position.z) / 1.9, 0.0, 1.0);           // 0 = đầu, 1 = đuôi
  float wave = sin(uPhase - 5.5 * s);                              // sóng chạy từ đầu ra đuôi
  transformed.x += uAmp * (0.012 + 0.15 * s * s) * wave + uCurl * s * s;
  transformed.y += uArch * (0.25 - (s - 0.45) * (s - 0.45)) * 0.9; // cong lưng (đầu, đuôi hạ xuống)
  float fin = smoothstep(0.2, 0.36, abs(position.x)) * (1.0 - smoothstep(0.06, 0.24, abs(position.z - 0.1)));
  transformed.y += fin * uFin * sin(uPhase * 0.5 + sign(position.x) * 1.6) * (abs(position.x) - 0.18) * 0.9;
`;

// Áp chuyển động cá cho mọi mesh của model koi. Trả về đối tượng điều khiển.
export function fishRig(model) {
  const u = { uPhase: { value: Math.random() * 6 }, uAmp: { value: 0.6 }, uCurl: { value: 0 }, uArch: { value: 0 }, uFin: { value: 1 } };
  const mats = [];
  model.traverse((o) => { if (o.isMesh) { patch(o.material, u, FISH_CODE); mats.push(o.material); } });
  return {
    u, mats,
    freq: 1.3 + Math.random() * 0.3,    // nhịp quẫy đuôi (lần/giây)
    amp: 0.6,
    // dt giây: tiến pha theo nhịp hiện tại (đổi nhịp không làm giật)
    step(dt) { u.uPhase.value += dt * this.freq * Math.PI * 2; u.uAmp.value += (this.amp - u.uAmp.value) * Math.min(1, dt * 6); },
  };
}

const BIRD_CODE = `
  vec3 p = transformed;
  float hm = smoothstep(0.22, 0.42, position.y) * smoothstep(-0.12, 0.12, position.z);   // vùng đầu
  vec3 hp = p - uNeck;
  float a = uHeadYaw * hm;
  hp = vec3(cos(a) * hp.x + sin(a) * hp.z, hp.y, -sin(a) * hp.x + cos(a) * hp.z);
  float b = uHeadPitch * hm;                                                                // dương = cúi mổ
  hp = vec3(hp.x, cos(b) * hp.y - sin(b) * hp.z, sin(b) * hp.y + cos(b) * hp.z);
  p = hp + uNeck;
  float tm = 1.0 - smoothstep(-0.58, -0.36, position.z);                                   // vùng đuôi
  vec3 tp = p - uTailPivot;
  float c = uTail * tm;                                                                     // dương = đuôi vểnh lên
  tp = vec3(tp.x, cos(c) * tp.y - sin(c) * tp.z, sin(c) * tp.y + cos(c) * tp.z);
  transformed = tp + uTailPivot;
`;

export function birdRig(model) {
  const u = {
    uHeadYaw: { value: 0 }, uHeadPitch: { value: 0 }, uTail: { value: 0 },
    uNeck: { value: new THREE.Vector3(0, 0.3, 0.12) }, uTailPivot: { value: new THREE.Vector3(0, -0.42, -0.42) },
  };
  model.traverse((o) => { if (o.isMesh) patch(o.material, u, BIRD_CODE); });
  return u;
}

// Hình cánh chim (nhìn từ trên): gốc cánh dọc thân, đầu cánh nhọn, mép sau có răng lông vũ
const WING_PTS = [[0, 0.26], [0.42, 0.3], [0.86, 0.14], [1.15, -0.16], [0.98, -0.28], [0.8, -0.2], [0.66, -0.34], [0.5, -0.26], [0.34, -0.4], [0.18, -0.32], [0, -0.4]];
let wingGeo = null;
function getWingGeo() {
  if (wingGeo) return wingGeo;
  const sh = new THREE.Shape();
  WING_PTS.forEach(([x, z], i) => (i ? sh.lineTo(x, z) : sh.moveTo(x, z)));
  wingGeo = new THREE.ShapeGeometry(sh);
  wingGeo.rotateX(Math.PI / 2); // nằm ngang: y của hình → z
  return wingGeo;
}

/**
 * Gắn đôi cánh vào parent (toạ độ model). Cánh xếp gọn (ẩn) khi đậu, xoè ra khi bay.
 * Trả về { set(flapAngle, spread) }: flapAngle radian (dương = cánh lên), spread 0 (xếp) → 1 (xoè).
 */
export function addWings(parent, { shoulder = [0.36, 0.22, 0.12], span = 1, color = 0x7b5034, tip = 0x4e3220 } = {}) {
  const m = new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.9, side: THREE.DoubleSide });
  const mt = new THREE.MeshStandardMaterial({ color: tip, flatShading: true, roughness: 0.9, side: THREE.DoubleSide });
  const wings = [1, -1].map((side) => {
    const pivot = new THREE.Group();
    pivot.position.set(shoulder[0] * side, shoulder[1], shoulder[2]);
    pivot.scale.x = side;
    const w = new THREE.Mesh(getWingGeo(), m);
    // đầu cánh màu đậm (lông cánh sơ cấp)
    const t = new THREE.Mesh(getWingGeo(), mt);
    t.scale.set(0.45, 1, 0.75);
    t.position.set(0.66, 0.005, -0.04);
    const holder = new THREE.Group();
    holder.add(w, t);
    holder.scale.setScalar(span);
    pivot.add(holder);
    parent.add(pivot);
    return { pivot, holder, side };
  });
  return {
    set(flap, spread) {
      for (const { pivot, holder, side } of wings) {
        pivot.visible = spread > 0.02;
        holder.scale.set(span * Math.max(spread, 0.02), span, span * (0.6 + 0.4 * spread));
        pivot.rotation.z = flap * side;
      }
    },
  };
}

// Góc vỗ cánh theo pha: nửa chu kỳ nâng cánh cao, nửa chu kỳ đập xuống dưới thân
export function flapAngle(phase, up = 1.1, down = -0.65) {
  const f = Math.sin(phase);
  return f > 0 ? up * f : down * -f;
}
