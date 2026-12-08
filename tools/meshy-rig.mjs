// Gắn xương + hoạt ảnh đi bộ cho model người bằng Meshy Rigging API (5 credit/model).
// Chạy: node tools\meshy-rig.mjs ten1 ten2 ...  (model phải có "taskId" trong tools/models.json)
// Kết quả: assets/models/raw/<ten>-walk.glb (nhân vật có da + xương + clip đi bộ). Có file rồi thì bỏ qua.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = 'https://api.meshy.ai/openapi/v1/rigging';
const OUT = path.join(ROOT, 'assets', 'models', 'raw');

const env = fs.readFileSync(path.join(ROOT, '.env'), 'utf8');
const key = env.match(/^\s*MESHY_API_KEY\s*=\s*(\S+)/m)?.[1]?.replace(/^["']|["']$/g, '');
if (!key) throw new Error('Không thấy MESHY_API_KEY trong .env');
const headers = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function rig(m) {
  const file = path.join(OUT, `${m.name}-walk.glb`);
  if (fs.existsSync(file)) { console.log(`Bỏ qua ${m.name} (đã có file)`); return; }
  let id;
  for (;;) {
    const r = await fetch(API, { method: 'POST', headers, body: JSON.stringify({ input_task_id: m.taskId, height_meters: 1.7 }) });
    const j = await r.json().catch(() => ({}));
    if (r.status === 429) { await sleep(20000); continue; }
    if (!r.ok) throw new Error(`Gắn xương ${m.name} lỗi ${r.status}: ${JSON.stringify(j)}`);
    id = j.result; break;
  }
  console.log(`Đã tạo task gắn xương ${m.name}: ${id}`);
  for (;;) {
    await sleep(10000);
    const j = await (await fetch(`${API}/${id}`, { headers })).json();
    if (j.status === 'SUCCEEDED') {
      const url = j.result?.basic_animations?.walking_glb_url;
      if (!url) throw new Error(`${m.name}: Meshy không tạo được hoạt ảnh đi bộ`);
      const res = await fetch(url);
      fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
      console.log(`Xong ${m.name}`);
      return;
    }
    if (j.status === 'FAILED' || j.status === 'CANCELED') throw new Error(`${m.name} thất bại: ${JSON.stringify(j.task_error || j)}`);
  }
}

const only = process.argv.slice(2);
const list = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'models.json'), 'utf8'))
  .filter((m) => only.includes(m.name) && m.taskId);
await Promise.all(list.map((m) => rig(m).catch((e) => console.error('LỖI:', e.message))));
try {
  const b = await (await fetch('https://api.meshy.ai/openapi/v1/balance', { headers })).json();
  console.log('Số credit còn lại:', b.balance ?? JSON.stringify(b));
} catch { /* bỏ qua */ }
