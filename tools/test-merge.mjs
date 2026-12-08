// Test gộp tiến trình 2 máy: node tools/test-merge.mjs
import assert from 'node:assert/strict';
import { mergeProgress, mergeGame, mergeDaily } from '../src/core/merge.js';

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
// Ngày tập + bài tập hôm nay
assert.deepEqual(mergeProgress({ days: { list: ['2026-12-01', '2026-12-03'] } }, { days: { list: ['2026-12-02', '2026-12-03'] } }).days.list, ['2026-12-01', '2026-12-02', '2026-12-03']);
const g = ['den-long', 'shipper', 'chim-se'];
assert.deepEqual(mergeDaily({ date: '2026-12-08', games: g, done: ['den-long'] }, { date: '2026-12-08', games: g, done: ['shipper'] }).done, ['den-long', 'shipper']);
assert.equal(mergeDaily({ date: '2026-12-07', games: g, done: [] }, { date: '2026-12-08', games: g, done: [] }).date, '2026-12-08');
console.log('merge: OK');
