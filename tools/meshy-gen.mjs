// Tạo model 3D bằng Meshy API (rẻ: meshy-6-lite, 15 credit có màu / 5 credit chỉ khối khi "texture": false). Chạy: node tools\meshy-gen.mjs [ten1 ten2 ...]
// Đọc key từ .env (MESHY_API_KEY=...). Danh sách model trong tools/models.json.
// Model đã tải về (assets/models/raw/<ten>.glb) sẽ bỏ qua, không tốn credit lần nữa.
// Task đang chạy được ghi vào tools/meshy-tasks.json để chạy lại thì đợi tiếp, không tạo task mới.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = 'https://api.meshy.ai/openapi/v2';
const OUT = path.join(ROOT, 'assets', 'models', 'raw');
const TASKS = path.join(ROOT, 'tools', 'meshy-tasks.json');

function readKey() {
  const env = fs.readFileSync(path.join(ROOT, '.env'), 'utf8');
  const m = env.match(/^\s*MESHY_API_KEY\s*=\s*(\S+)/m);
  if (!m) throw new Error('Không thấy MESHY_API_KEY trong .env');
  return m[1].replace(/^["']|["']$/g, '');
}
const KEY = readKey();
const headers = { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const loadTasks = () => (fs.existsSync(TASKS) ? JSON.parse(fs.readFileSync(TASKS, 'utf8')) : {});
const saveTasks = (t) => fs.writeFileSync(TASKS, JSON.stringify(t, null, 2));

async function create(m) {
  const body = {
    prompt: m.prompt,
    ai_model: 'meshy-6-lite',
    should_remesh: true,
    topology: 'triangle',
    target_polycount: m.polycount || 4000,
    should_texture: m.texture !== false,
    target_formats: ['glb'],
  };
  if (body.should_texture) body.texture_model = 'meshy-6-lite';
  for (;;) {
    const r = await fetch(`${API}/text-to-3d`, { method: 'POST', headers, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    // Gói Meshy giới hạn số task chờ cùng lúc (429): đợi task cũ xong rồi gửi lại, không tốn thêm credit
    if (r.status === 429) { console.log(`  ${m.name}: đang đủ task chờ, đợi 20 giây rồi gửi lại...`); await sleep(20000); continue; }
    if (!r.ok) throw new Error(`Tạo ${m.name} lỗi ${r.status}: ${JSON.stringify(j)}`);
    return j.id || j.result;
  }
}

async function waitTask(id, name) {
  for (;;) {
    const r = await fetch(`${API}/tasks/${id}`, { headers });
    const j = await r.json();
    console.log(`  ${name}: ${j.status} ${j.progress ?? 0}%`);
    if (j.status === 'SUCCEEDED') return j;
    if (j.status === 'FAILED' || j.status === 'CANCELED') throw new Error(`${name} thất bại: ${JSON.stringify(j.task_error || j)}`);
    await sleep(10000);
  }
}

async function download(url, file) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Tải ${file} lỗi ${r.status}`);
  fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
}

async function main() {
  const only = process.argv.slice(2);
  const list = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'models.json'), 'utf8'))
    .filter((m) => !only.length || only.includes(m.name));
  fs.mkdirSync(OUT, { recursive: true });
  const tasks = loadTasks();
  // Tạo task cho model chưa có file và chưa có task
  for (const m of list) {
    if (fs.existsSync(path.join(OUT, `${m.name}.glb`))) { console.log(`Bỏ qua ${m.name} (đã có file)`); continue; }
    if (!tasks[m.name]) { tasks[m.name] = await create(m); saveTasks(tasks); console.log(`Đã tạo task ${m.name}: ${tasks[m.name]}`); }
  }
  // Đợi và tải về
  for (const m of list) {
    const id = tasks[m.name];
    if (!id || fs.existsSync(path.join(OUT, `${m.name}.glb`))) continue;
    const j = await waitTask(id, m.name);
    await download(j.output.model_urls.glb, path.join(OUT, `${m.name}.glb`));
    if (j.output.thumbnail_url) await download(j.output.thumbnail_url, path.join(OUT, `${m.name}.png`));
    // Ghi lại id task (để gắn xương bằng tools/meshy-rig.mjs)
    const all = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'models.json'), 'utf8'));
    const e = all.find((x) => x.name === m.name); if (e) { e.taskId = id; fs.writeFileSync(path.join(ROOT, 'tools', 'models.json'), JSON.stringify(all, null, 1)); }
    delete tasks[m.name]; saveTasks(tasks);
    console.log(`Xong ${m.name}`);
  }
  try {
    const b = await (await fetch('https://api.meshy.ai/openapi/v1/balance', { headers })).json();
    console.log('Số credit còn lại:', b.balance ?? JSON.stringify(b));
  } catch { /* không đọc được số dư thì thôi */ }
}

main().catch((e) => { console.error('LỖI:', e.message); process.exit(1); });
