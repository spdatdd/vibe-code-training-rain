// Màn "Tiến bộ": 5 thanh ngang cho 5 kỹ năng + đường điểm 4 tuần (SVG tự vẽ).
import { tr, localizeDom } from '../core/i18n.js';
import { GAMES, skillIcon, skillName } from '../core/catalog.js';
import { skillGroupPct, weeklyPct, lastDays } from '../core/daily.js';
import { loadStore } from '../core/store.js';

import { applySettings } from '../core/settings.js';
import { initCloud } from '../core/cloud.js';
import { setupBanner } from '../core/ads.js';

const $ = (id) => document.getElementById(id);
applySettings();
localizeDom();

function renderSkills() {
  const skills = [...new Set(GAMES.map((g) => g.skill))];
  $('skills').innerHTML = skills.map((skill) => {
    const games = GAMES.filter((g) => g.skill === skill);
    const pct = skillGroupPct(skill);
    const n = games.reduce((k, g) => k + (loadStore(g.key).history || []).length, 0);
    return `<div class="skill-row" style="--c:${games[0].color}">
      <span class="ico skill-emoji" aria-hidden="true">${skillIcon(skill)}</span>
      <div class="skill-main">
        <div class="skill-head"><b>${skillName(skill)}</b><span>${pct === null ? '–' : pct}</span></div>
        <div class="track"><div class="fill" style="width:${pct ?? 0}%"></div></div>
        <small title="${tr("Games played", "Số ván đã chơi")}">🎮 ${n}</small>
      </div></div>`;
  }).join('');
}

// Đồ thị đường 4 tuần: trục 0–100, tuần không chơi để trống
function renderWeeks() {
  const vals = weeklyPct(4);
  const W = 560, H = 240, L = 90, B = 40, T = 30, R = 60;
  const x = (i) => L + (i * (W - L - R)) / 3;
  const y = (v) => T + ((100 - v) * (H - T - B)) / 100;
  const labels = ['−3', '−2', '−1', '📍'];
  const grid = [0, 50, 100].map((v) =>
    `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 8}" y="${y(v) + 6}" text-anchor="end">${v}</text>`).join('');
  const pts = vals.map((v, i) => (v === null ? null : [x(i), y(v), v])).filter(Boolean);
  const line = pts.length > 1 ? `<polyline points="${pts.map((p) => p.slice(0, 2).join(',')).join(' ')}" class="line"/>` : '';
  const dots = pts.map(([px, py, v]) => `<circle cx="${px}" cy="${py}" r="8" class="dot"/><text x="${px}" y="${py - 16}" text-anchor="middle" class="val">${v}</text>`).join('');
  const xl = labels.map((t, i) => `<text x="${x(i)}" y="${H - 10}" text-anchor="middle">${t}</text>`).join('');
  $('weeks').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${tr("Average score, last", "Điểm trung bình")} 4 ${tr("weeks", "tuần")}: ${vals.map((v) => v ?? tr('not played', 'chưa chơi')).join(', ')}">${grid}${line}${dots}${xl}</svg>`;
  $('weeks-empty').hidden = pts.length > 0;
  const days = lastDays(28).filter((d) => d.done).length;
  $('days-count').innerHTML = `<span role="img" aria-label="${tr("Workout days completed in", "Số ngày hoàn thành bài tập trong")} 4 ${tr("weeks", "tuần")}" title="${tr("Workout days completed in", "Số ngày hoàn thành bài tập trong")} 4 ${tr("weeks", "tuần")}">✅ 📅</span> ${days}/28`;
}

renderSkills();
renderWeeks();
initCloud({ sync: true, merged: () => { renderSkills(); renderWeeks(); } });
setupBanner(); // banner AdMob dưới thanh tab (chỉ trong app Android)
