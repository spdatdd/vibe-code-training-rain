// Test gộp tiến trình 2 máy: node tools/test-merge.mjs
import assert from 'node:assert/strict';
import { mergeProgress, mergeGame } from '../src/core/merge.js';
import { clearOwner, switchOwner } from '../src/core/owner.js';

const h = (d, score, maxLevel = 3) => ({ date: `2026-12-0${d}T10:00:00.000Z`, score, maxLevel });
// Máy A chơi ngày 1, 3; máy B chơi ngày 2 (trùng ngày 1)
const a = { 'den-long': { best: 50, nextStartLevel: 4, history: [h(1, 50), h(3, 30)], practiced: true } };
const b = { 'den-long': { best: 80, nextStartLevel: 6, history: [h(1, 50), h(2, 80)] }, 'shipper': { best: 10, history: [h(2, 10)] } };
const m = mergeProgress(a, b);
assert.deepEqual(m['den-long'].history.map((x) => x.score), [50, 80, 30]);
assert.equal(m['den-long'].best, 80);
assert.equal(m['den-long'].nextStartLevel, 4); // A có ván mới nhất
assert.equal(m['den-long'].practiced, true);
assert.deepEqual(m.shipper, b.shipper);
// Gộp 2 lần không đổi (ổn định)
assert.deepEqual(mergeProgress(m, b), m);
assert.deepEqual(mergeProgress(m, m), m);
// Lịch sử tối đa 30
const many = (n, off) => Array.from({ length: n }, (_, i) => ({ date: new Date(Date.UTC(2026, 0, 1 + i * 2 + off)).toISOString(), score: i }));
assert.equal(mergeGame({ history: many(25, 0) }, { history: many(25, 1) }).history.length, 30);
// Khoá lạ của bản app cũ (daily, days) không bị mất khi gộp
assert.deepEqual(mergeProgress({}, { days: { list: ['2026-12-01'] } }).days.list, ['2026-12-01']);
console.log('merge: OK');

// Đổi tài khoản trên cùng một máy
const db = new Map();
const load = (k) => JSON.parse(db.get(k) ?? '{}');
const save = (k, v) => { db.set(k, JSON.stringify(v)); };
const keys = ['den-long', 'shipper'];
const sw = (uid, sv = save) => switchOwner(uid, keys, load, sv);
save('den-long', a['den-long']);
assert.equal(sw('A'), false); // lần đầu đăng nhập: nhận tiến trình đang có
assert.deepEqual(load('den-long'), a['den-long']);
assert.equal(sw('A'), false);
assert.equal(sw('B'), true); // B không thấy tiến trình của A
assert.deepEqual(load('den-long'), {});
save('shipper', b.shipper);
assert.throws(() => sw('A', () => {}), /storage full/); // không cất được thì giữ nguyên
assert.deepEqual(load('shipper'), b.shipper);
assert.equal(sw('A'), true); // A quay lại: đủ như cũ, không lẫn của B
assert.deepEqual(load('den-long'), a['den-long']);
assert.deepEqual(load('shipper'), {});
clearOwner(save); // A xoá tài khoản: tiến trình trên máy vẫn còn, người đăng nhập kế tiếp nhận
assert.equal(sw('C'), false);
assert.deepEqual(load('den-long'), a['den-long']);
console.log('owner: OK');
