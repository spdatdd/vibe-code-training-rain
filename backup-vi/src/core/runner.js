// Khung chạy game dùng chung: dựng giao diện, vòng lượt, tạm dừng, màn kết quả.
import { createState, judge, summary, levelCfg, DEFAULTS } from './engine.js';
import { clock, startClock, wait, waitInput, input } from './clock.js';
import { loadStore, saveStore, beep, hasWebGL } from './store.js';
import { gameInfo, appIcon, skillIcon } from './catalog.js';
import { applySettings, timeScale, lessMotion } from './settings.js';
import { loadDaily, markDailyDone, nextDailyGame } from './daily.js';
import { preloadModels } from './models.js';

// Mở từ bài tập hôm nay (trang chủ thêm ?bai-tap=1)
const isDaily = () => new URLSearchParams(location.search).has('bai-tap');

const $ = (id) => document.getElementById(id);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
// Icon thay chữ: vẫn giữ nghĩa cho trình đọc màn hình và khi rê chuột (title)
const ico = (icon, label) => `<span class="ico-t" role="img" aria-label="${esc(label)}" title="${esc(label)}">${icon}</span>`;
// Chú thích ngắn (1–2 từ) dưới icon cho dễ hiểu
const cap = (t) => `<small class="cap">${t}</small>`;

// Dòng phụ màn bắt đầu: icon kỹ năng · thời gian (hoặc số lượt)
function subLine(game) {
  const info = gameInfo(game.key);
  const c = game.config || {};
  const amount = c.maxTrials ? ico('🔁', 'Số lượt') + ` ${c.maxTrials}` : ico('⏱', 'Thời gian') + ` ${c.durationSec ?? DEFAULTS.durationSec}″`;
  return `${info ? ico(skillIcon(info.skill), info.skill) + ' · ' : ''}${amount}`;
}

// ---- Dựng khung HTML chung cho mọi game ----
function mountUI(game) {
  document.title = `${game.title} – Rèn luyện não`;
  document.body.insertAdjacentHTML('beforeend', `
  <div id="stage"></div>
  <section id="screen-start" class="panel glass" hidden>
    <a class="home-link icon-link" href="../index.html" aria-label="Trang chủ" title="Trang chủ">🏠${cap('Trang chủ')}</a>
    ${gameInfo(game.key) ? `<div class="start-icon">${appIcon(gameInfo(game.key))}</div>` : ''}
    <h1>${esc(game.title)}</h1>
    <p class="sub">${subLine(game)}</p>
    <ol id="howto">${game.howto.map((h) => `<li>${h}</li>`).join('')}</ol>
    <p id="start-best" class="sub"></p>
    <button id="btn-start" class="big primary icon-btn" aria-label="Bắt đầu" title="Bắt đầu">▶${cap('Bắt đầu')}</button>
    <button id="btn-practice" class="ghost small center-btn" aria-label="Xem ví dụ trước" title="Xem ví dụ trước">👀 Xem thử</button>
  </section>
  <section id="screen-game" hidden>
    <header class="hud glass">
      <div><span class="lbl" id="hud-time-lbl">${ico('⏱', 'Thời gian')}${cap('Giờ')}</span><span id="hud-time">60</span></div>
      <div><span class="lbl">${ico('⭐', 'Điểm')}${cap('Điểm')}</span><span id="hud-score">0</span></div>
      <div><span class="lbl">${ico('📶', 'Cấp')}${cap('Cấp')}</span><span id="hud-level">1</span></div>
      <button id="btn-pause" class="ghost small" aria-label="Tạm dừng" title="Tạm dừng">⏸${cap('Dừng')}</button>
    </header>
    <p id="practice-badge" hidden></p>
    <p id="prompt"></p>
    <div id="rt-wrap"><div id="rt-bar"></div></div>
    <footer class="controls">
      <div id="answers"></div>
      <button id="btn-next" class="big primary icon-btn" aria-label="Tiếp" title="Tiếp" hidden>▶${cap('Tiếp')}</button>
    </footer>
  </section>
  <section id="screen-pause" class="panel glass" hidden>
    <div class="big-ico" role="img" aria-label="Đang tạm dừng">⏸${cap('Đang dừng')}</div>
    <button id="btn-resume" class="big primary icon-btn" aria-label="Chơi tiếp" title="Chơi tiếp">▶${cap('Chơi tiếp')}</button>
    <a class="home-link icon-link center" href="../index.html" aria-label="Về trang chủ" title="Về trang chủ">🏠${cap('Trang chủ')}</a>
  </section>
  <section id="screen-result" class="panel glass" hidden>
    <div id="res-stars" class="res-stars" aria-hidden="true"></div>
    <div class="score-big"><b id="res-score">0</b><span>${ico('⭐', 'điểm')}</span></div>
    <p id="res-compare" class="sub"></p>
    <p id="res-note" class="note big-emoji"></p>
    <div class="row">
      <a id="btn-next-game" class="big primary btn-link icon-btn" hidden></a>
      <button id="btn-again" class="big primary icon-btn" aria-label="Chơi lại" title="Chơi lại">↻${cap('Chơi lại')}</button>
    </div>
    <details class="more"><summary aria-label="Xem thêm chỉ số" title="Xem thêm chỉ số">📊 Chi tiết</summary>
      <div class="stats" id="res-stats"></div><p id="res-tip" class="tip"></p></details>
    <a class="home-link icon-link center" href="../index.html" aria-label="Về trang chủ" title="Về trang chủ">🏠${cap('Trang chủ')}</a>
  </section>`);
}

function show(screenId) {
  for (const id of ['screen-start', 'screen-game', 'screen-result', 'screen-pause']) $(id).hidden = id !== screenId;
}

// ---- Nút trả lời: mỗi game tự khai báo, khung chỉ vẽ lại khi bộ nút đổi ----
let currentButtons = [];
let buttonsSig = '';
function setButtons(list) {
  const sig = list.map((b) => b.value + b.html).join('|');
  currentButtons = list;
  if (sig === buttonsSig) return;
  buttonsSig = sig;
  const box = $('answers');
  box.className = `answers n${list.length}`;
  box.innerHTML = list.map((b, i) =>
    `<button class="big answer ${b.cls || ''}" data-i="${i}" aria-label="${esc(b.label || '')}">${b.html}${b.label && b.label !== b.html ? cap(esc(b.label)) : ''}</button>`).join('');
  box.querySelectorAll('button').forEach((el) => {
    el.onclick = () => input('answer', currentButtons[+el.dataset.i].value);
  });
}

function setMode(mode) { // 'answer' | 'free' (trả lời, không giới hạn giờ) | 'next' | 'none'
  $('answers').hidden = mode !== 'answer' && mode !== 'free';
  $('btn-next').hidden = mode !== 'next';
  $('rt-wrap').style.visibility = mode === 'answer' ? 'visible' : 'hidden';
}

function setPrompt(text, cls = '') {
  $('prompt').textContent = text;
  $('prompt').className = cls;
}

function updateHud(game, s) {
  const max = game.config?.maxTrials;
  if (max) {
    // Game tính theo lượt (không giới hạn giờ cả ván)
    $('hud-time-lbl').innerHTML = ico('🔁', 'Lượt') + cap('Lượt');
    $('hud-time').textContent = `${Math.min(s.trials.length + 1, max)}/${max}`;
  } else {
    const dur = (game.config?.durationSec ?? DEFAULTS.durationSec);
    $('hud-time').textContent = Math.max(0, Math.ceil(dur - clock.game / 1000));
  }
  $('hud-score').textContent = s.score;
  $('hud-level').textContent = s.level;
}

// Các hàm giao diện cho game tự điều khiển (collect)
const ui = {
  setButtons, setMode, setPrompt, waitInput, input,
  bar: () => $('rt-bar'),
};

// ---- Điểm bay lên tại vật (mặc định giữa màn chơi) ----
function floatPoints(points, pos) {
  const el = document.createElement('div');
  el.className = 'float-pts';
  el.textContent = `+${points}`;
  el.style.left = `${pos?.x ?? innerWidth / 2}px`;
  el.style.top = `${pos?.y ?? innerHeight * 0.45}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1100);
  sparkle(pos);
}

// ---- Hiệu ứng: lấp lánh khi đúng, chữ "Lên cấp" có sao, rung nhẹ khi sai ----
function sparkle(pos, n = 10, glyphs = ['✦', '✧', '•']) {
  if (lessMotion()) n = Math.min(n, 4);
  const x = pos?.x ?? innerWidth / 2, y = pos?.y ?? innerHeight * 0.45;
  for (let i = 0; i < n; i++) {
    const el = document.createElement('div');
    el.className = 'spark';
    el.textContent = glyphs[i % glyphs.length];
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.5, d = 50 + Math.random() * 60;
    el.style.left = `${x}px`; el.style.top = `${y}px`;
    el.style.setProperty('--dx', `${Math.cos(a) * d}px`);
    el.style.setProperty('--dy', `${Math.sin(a) * d}px`);
    el.style.color = ['#ffb300', '#ff7043', '#29b6f6', '#66bb6a'][i % 4];
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 800);
  }
}

function levelUpFx(level) {
  const el = document.createElement('div');
  el.className = 'level-up glass';
  el.innerHTML = `<span class="lu-stars">★ ★ ★</span><b>${ico('📶', 'Lên cấp')} Cấp ${level}</b>`;
  document.body.appendChild(el);
  sparkle({ x: innerWidth / 2, y: innerHeight * 0.3 }, 14, ['★', '✦']);
  setTimeout(() => el.remove(), 1500);
}

function shakeStage() {
  const st = $('stage');
  st.classList.remove('shake');
  void st.offsetWidth; // chạy lại hoạt cảnh
  st.classList.add('shake');
}

// Điểm đếm dần lên ở màn kết quả
function countUp(el, to, ms = 900) {
  if (lessMotion() || to <= 0) { el.textContent = to; return; }
  const t0 = performance.now();
  const step = (now) => {
    const t = Math.min((now - t0) / ms, 1);
    el.textContent = Math.round(to * (1 - (1 - t) ** 3));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Số sao theo độ chính xác: ≥85% 3 sao, ≥60% 2 sao, còn lại 1 sao
const starCount = (acc) => (acc >= 85 ? 3 : acc >= 60 ? 2 : 1);

// ---- Chơi thử "Ví dụ": vài lượt không tính giờ, không tính điểm ----
async function runPractice(game, scene) {
  const total = game.config?.practice ?? 3;
  const s = createState(game, 1);
  game.init?.(s);
  show('screen-game');
  $('screen-game').classList.add('practice');
  game.clear(scene);
  let done = 0;
  while (done < total) {
    $('practice-badge').hidden = false;
    $('practice-badge').innerHTML = `${ico('👀', 'Ví dụ, không tính điểm')} Thử ${done + 1}/${total}`;
    const trial = game.makeTrial(s);
    setMode('none');
    setPrompt(trial.prompt);
    await game.present(scene, trial);
    game.afterShow?.(s, trial);
    if (!trial.needsAnswer) { setMode('next'); await waitInput('next'); continue; }
    let value;
    if (game.collect) ({ value } = await game.collect(scene, trial, s, ui));
    else {
      setButtons(game.buttons(s, trial));
      setMode('free');
      ({ value } = await waitInput('answer'));
    }
    setMode('none');
    const r = judge(game, s, trial, value, 0);
    const ok = r.result === 'correct';
    beep(r.result !== 'wrong');
    const hint = ok ? '' : game.hint?.(trial) ?? '';
    setPrompt(ok ? '✓' : r.result === 'partial' ? '≈' : `✗ ${hint}`, ok ? 'correct' : 'wrong');
    await game.feedback(scene, ok, trial, value, r);
    if (!ok && hint) await wait(1800);
    done++;
  }
  game.clear(scene);
  $('practice-badge').hidden = true;
  $('screen-game').classList.remove('practice');
  setMode('next');
  setPrompt('👀 ✓  ▶', 'notice');
  await waitInput('next');
  saveStore(game.key, { ...loadStore(game.key), practiced: true });
}

// ---- Một ván ----
let running = false;
async function runSession(game, scene) {
  if (running) return;
  running = true;
  if (!loadStore(game.key).practiced) await runPractice(game, scene);
  const store = loadStore(game.key);
  const s = createState(game, store.nextStartLevel || 1);
  game.init?.(s);
  show('screen-game');
  game.clear(scene);
  clock.game = 0;
  clock.paused = false;
  const durMs = (game.config?.durationSec ?? DEFAULTS.durationSec) * 1000;
  const maxTrials = game.config?.maxTrials;
  const finished = () => (maxTrials ? s.trials.length >= maxTrials : clock.game >= durMs);
  const hud = setInterval(() => updateHud(game, s), 200);
  updateHud(game, s);

  while (!finished()) {
    const notice = game.notice?.(s);
    if (notice) {
      game.clear(scene);
      setMode('next');
      setPrompt(notice, 'notice');
      await waitInput('next');
    }
    const trial = game.makeTrial(s);
    setMode('none');
    setPrompt(trial.prompt);
    await game.present(scene, trial);
    game.afterShow?.(s, trial);

    if (!trial.needsAnswer) {
      setMode('next');
      await waitInput('next');
      continue;
    }
    let value, rt;
    if (game.collect) {
      // Game tự thu câu trả lời (chạm trên cảnh 3D, nhiều bước...)
      ({ value, rt } = await game.collect(scene, trial, s, ui));
    } else {
      setButtons(game.buttons(s, trial));
      setMode('answer');
      ({ value, rt } = await waitInput('answer', levelCfg(game, s).responseMs * timeScale(), $('rt-bar')));
    }
    setMode('none');
    const lvBefore = s.level;
    const r = judge(game, s, trial, value, Math.round(rt));
    updateHud(game, s);
    if (r.points > 0) floatPoints(r.points, game.pointAt?.(scene, trial, value));
    if (r.result === 'wrong') shakeStage();
    if (s.level > lvBefore) levelUpFx(s.level);
    if (r.result === 'skip') {
      setPrompt('⌛', 'soft');
      await wait(700);
    } else {
      const ok = r.result === 'correct';
      beep(r.result !== 'wrong');
      const text = { correct: `✓ +${r.points}`, partial: `≈ +${r.points}`, wrong: '✗' };
      setPrompt(game.resultText?.(r, trial, value) ?? text[r.result], r.result === 'partial' ? 'correct' : r.result);
      await game.feedback(scene, ok, trial, value, r);
      await wait(150);
    }
  }
  clearInterval(hud);
  running = false;
  finish(game, s, store);
}

function finish(game, s, store) {
  const sum = summary(game, s);
  const prevBest = store.best || 0;
  const best = Math.max(prevBest, sum.score);
  const history = [...(store.history || []), { date: new Date().toISOString(), ...sum }].slice(-30);
  saveStore(game.key, { ...store, best, nextStartLevel: sum.nextStartLevel, history });

  const prev = (store.history || []).at(-1);
  countUp($('res-score'), sum.score);
  const stars = starCount(sum.accuracy);
  $('res-stars').innerHTML = [1, 2, 3].map((i) => `<span class="${i <= stars ? 'on' : ''}" style="animation-delay:${0.3 + i * 0.25}s">★</span>`).join('');
  $('res-compare').innerHTML = (prev ? `${ico('↩', 'Lần trước')} Trước ${prev.score} · ` : '') + `${ico('🏆', 'Kỷ lục')} Kỷ lục ${best}`;
  let note;
  if (sum.score > prevBest && sum.score > 0) note = ico('🏆🎉', 'Kỷ lục mới!') + cap('Kỷ lục mới!');
  else if (prev && sum.score >= prev.score) note = ico('📈👍', 'Tốt hơn lần trước') + cap('Tiến bộ!');
  else note = ico('💪', 'Mỗi ngày chơi một chút') + cap('Cố lên!');
  $('res-note').innerHTML = note;
  const tips = gameInfo(game.key)?.tips || [];
  $('res-tip').textContent = tips.length ? `💡 ${tips[Math.floor(Math.random() * tips.length)]}` : '';

  const stats = [
    ['📶⬆', 'Cấp cao nhất', sum.maxLevel, 'Cấp cao'],
    ['🎯', 'Độ chính xác', `${sum.accuracy}%`, 'Chính xác'],
    ['⚡', 'Phản xạ (trung vị)', sum.medianRtMs ? `${(sum.medianRtMs / 1000).toFixed(2)}″` : '–', 'Phản xạ'],
    ['✓', 'Số lượt đúng', sum.correct, 'Đúng'],
  ];
  if (sum.extra) stats.push([sum.extra.icon || '➕', sum.extra.label, sum.extra.value]);
  $('res-stats').innerHTML = stats.map(([i, l, v, c]) => `<div><span class="lbl">${ico(i, l)}${cap(c || l)}</span><b>${esc(v)}</b></div>`).join('');
  showNextGame(game);
  show('screen-result');
}

// Nút sang game kế tiếp của bài tập hôm nay
function showNextGame(game) {
  const link = $('btn-next-game');
  const again = $('btn-again');
  if (!isDaily()) { link.hidden = true; again.className = 'big primary'; return; }
  const next = nextDailyGame(markDailyDone(game.key));
  link.hidden = false;
  again.className = 'big ghost';
  if (next) {
    link.href = `${next}.html?bai-tap=1`;
    link.innerHTML = `<span class="next-ico">${appIcon(gameInfo(next))}</span> ▶${cap('Trò tiếp')}`;
    link.setAttribute('aria-label', `Game tiếp theo: ${gameInfo(next).title}`);
    link.title = `Game tiếp theo: ${gameInfo(next).title}`;
  } else {
    link.href = '../index.html?xong=1';
    link.innerHTML = `🎉 ▶${cap('Xong')}`;
    link.setAttribute('aria-label', 'Hoàn thành bài tập');
    link.title = 'Hoàn thành bài tập';
  }
}

// ---- Gắn sự kiện chung ----
function bind(game, scene) {
  const start = () => runSession(game, scene);
  $('btn-start').onclick = $('btn-again').onclick = start;
  $('btn-practice').onclick = () => {
    saveStore(game.key, { ...loadStore(game.key), practiced: false });
    start();
  };
  $('btn-next').onclick = () => input('next', true);
  $('btn-pause').onclick = () => { clock.paused = true; $('screen-pause').hidden = false; };
  $('btn-resume').onclick = () => { clock.paused = false; $('screen-pause').hidden = true; };
  // Rời tab, khoá màn hình, nghe điện thoại... giữa ván: tự tạm dừng, quay lại bấm "Chơi tiếp"
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !$('screen-game').hidden && !clock.paused) $('btn-pause').click();
  });

  window.addEventListener('keydown', (e) => {
    const inGame = !$('screen-game').hidden;
    if (e.key === 'Enter' || e.key === ' ') {
      if (!$('screen-start').hidden || !$('screen-result').hidden) start();
      else if (!input('next', true)) {
        // Không có nút Tiếp đang chờ: dùng Enter cho nút trả lời gán phím Enter (vd: Xong)
        const b = currentButtons.find((x) => x.key === 'Enter');
        if (b && !$('answers').hidden) input('answer', b.value);
      }
      e.preventDefault();
      return;
    }
    if (e.key === 'Escape' && inGame) {
      clock.paused ? $('btn-resume').click() : $('btn-pause').click();
      return;
    }
    const b = currentButtons.find((x) => x.key === e.key);
    if (b && inGame) input('answer', b.value);
  });
}

// ---- Màn chờ (#loader có sẵn trong <game>.html) ----
// Đổi sang icon + tên game ngay khi khung chạy
function loaderShowGame(game) {
  const el = $('loader');
  if (!el) return;
  const info = gameInfo(game.key);
  if (info) el.querySelector('.loader-icon').innerHTML = appIcon(info);
  el.querySelector('.loader-title').textContent = game.title;
}

// Ẩn màn chờ sau khi cảnh 3D đã vẽ khung hình đầu (chờ 2 frame), mờ dần rồi gỡ
function loaderHide() {
  const el = $('loader');
  if (!el) return;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), lessMotion() ? 0 : 500);
  }));
}

// Điểm vào của mỗi game
export async function bootGame(game) {
  if (!hasWebGL()) {
    $('loader')?.remove();
    document.body.innerHTML = '<div class="nogl">Trình duyệt này chưa hỗ trợ đồ hoạ 3D (WebGL).<br>Hãy thử mở bằng Chrome, Edge hoặc Firefox bản mới.</div>';
    return;
  }
  applySettings();
  loaderShowGame(game);
  mountUI(game);
  // Nạp model Meshy (nếu game có) trong lúc màn chờ còn hiện
  await preloadModels(game.models);
  const scene = game.createScene($('stage'));
  startClock();
  bind(game, scene);
  const best = loadStore(game.key).best;
  if (best) $('start-best').innerHTML = `${ico('🏆', 'Kỷ lục của bạn')} Kỷ lục ${best}`;
  if (isDaily()) {
    const d = loadDaily();
    const i = d.games.indexOf(game.key);
    if (i >= 0) document.querySelector('#screen-start .sub').innerHTML = `${ico('📅', 'Bài tập hôm nay')} ${i + 1}/${d.games.length} · ${subLine(game)}`;
  }
  show('screen-start');
  loaderHide();
}
