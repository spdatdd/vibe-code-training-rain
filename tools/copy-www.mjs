// Chép phần web chạy được (html, style.css, games/, dist/) vào www/ cho Capacitor đóng gói APK.
import { cpSync, rmSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const out = join(root, 'www');
rmSync(out, { recursive: true, force: true });
mkdirSync(out);
for (const f of readdirSync(root)) {
  if (f.endsWith('.html') || f === 'style.css') cpSync(join(root, f), join(out, f));
}
for (const d of ['games', 'dist']) cpSync(join(root, d), join(out, d), { recursive: true });
console.log('www/ sẵn sàng');
