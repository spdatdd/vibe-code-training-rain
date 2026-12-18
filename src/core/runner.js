// Khung chạy game dùng chung: dựng giao diện, vòng lượt, tạm dừng, màn kết quả.
import { createState, judge, summary, levelCfg, subStep, SUB_STEPS, DEFAULTS } from './engine.js';
import { clock, startClock, wait, waitInput, input } from './clock.js';
import { loadStore, saveStore, hasWebGL } from './store.js';
import { preloadInterstitial, setupBanner, showInterstitial } from './ads.js';
import { sfx } from './sound.js';
import { gameInfo, appIcon, skillIcon, skillName } from './catalog.js';
// Tên game theo ngôn ngữ lấy từ catalog
const titleOf = (game) => gameInfo(game.key)?.title ?? game.title;
import { applySettings, timeScale, lessMotion } from './settings.js';
import { loadDaily, markDailyDone, nextDailyGame } from './daily.js';
import { preloadModels } from './models.js';
import { tr } from './i18n.js';
import { initCloud, scheduleSync } from './cloud.js';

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
  const amount = c.maxTrials ? ico('🔁', tr('Rounds', 'Số lượt')) + ` ${c.maxTrials}` : ico('⏱', tr('Time', 'Thời gian')) + ` ${c.durationSec ?? DEFAULTS.durationSec}″`;
  return `${info ? ico(skillIcon(info.skill), skillName(info.skill)) + ' · ' : ''}${amount}`;
}

// ---- Dựng khung HTML chung cho mọi game ----
function mountUI(game) {
  document.title = `${titleOf(game)} – ${tr("Brain Training", "Rèn luyện não")}`;
  document.body.insertAdjacentHTML('beforeend', `
  <div id="stage"></div>
  <section id="screen-start" class="panel glass" hidden>
    <a class="home-link icon-link" href="../index.html" aria-label="${tr("Home", "Trang chủ")}" title="${tr("Home", "Trang chủ")}">🏠${cap(tr('Home', 'Trang chủ'))}</a>
    ${gameInfo(game.key) ? `<div class="start-icon">${appIcon(gameInfo(game.key))}</div>` : ''}
    <h1>${esc(titleOf(game))}</h1>
    <p class="sub">${subLine(game)}</p>
    <ol id="howto">${game.howto.map((h) => `<li>${h}</li>`).join('')}</ol>
    <p id="start-best" class="sub"></p>
    <button id="btn-start" class="big primary icon-btn" aria-label="${tr("Start", "Bắt đầu")}" title="${tr("Start", "Bắt đầu")}">▶${cap(tr('Start', 'Bắt đầu'))}</button>
    <button id="btn-practice" class="ghost small center-btn" aria-label="${tr("Try an example first", "Xem ví dụ trước")}" title="${tr("Try an example first", "Xem ví dụ trước")}">👀 ${tr("Try it", "Xem thử")}</button>
  </section>
  <section id="screen-game" hidden>
    <header class="hud glass">
      <div><span class="lbl" id="hud-time-lbl">${ico('⏱', tr('Time', 'Thời gian'))}${cap(tr('Time', 'Giờ'))}</span><span id="hud-time">60</span></div>
      <div><span class="lbl">${ico('⭐', tr('Score', 'Điểm'))}${cap(tr('Score', 'Điểm'))}</span><span id="hud-score">0</span></div>
      <div><span class="lbl">${ico('📶', tr('Level', 'Cấp'))}${cap(tr('Level', 'Cấp'))}</span><span id="hud-level">1</span></div>
      <button id="btn-pause" class="ghost small" aria-label="${tr("Pause", "Tạm dừng")}" title="${tr("Pause", "Tạm dừng")}">⏸${cap(tr('Pause', 'Dừng'))}</button>
    </header>
    <p id="practice-badge" hidden></p>
    <p id="prompt"></p>
    <div id="rt-wrap"><div id="rt-bar"></div></div>
    <footer class="controls">
      <div id="answers"></div>
      <button id="btn-next" class="big primary icon-btn" aria-label="${tr("Next", "Tiếp")}" title="${tr("Next", "Tiếp")}" hidden>▶${cap(tr('Next', 'Tiếp'))}</button>
    </footer>
  </section>
  <section id="screen-pause" class="panel glass" hidden>
    <div class="big-ico" role="img" aria-label="${tr("Paused", "Đang tạm dừng")}">⏸${cap(tr('Paused', 'Đang dừng'))}</div>
    <button id="btn-resume" class="big primary icon-btn" aria-label="${tr("Resume", "Chơi tiếp")}" title="${tr("Resume", "Chơi tiếp")}">▶${cap(tr('Resume', 'Chơi tiếp'))}</button>
    <a class="home-link icon-link center" href="../index.html" aria-label="${tr("Back to home", "Về trang chủ")}" title="${tr("Back to home", "Về trang chủ")}">🏠${cap(tr('Home', 'Trang chủ'))}</a>
  </section>
  <section id="screen-result" class="panel glass" hidden>
    <div id="res-stars" class="res-stars" aria-hidden="true"></div>
    <div class="score-big"><b id="res-score">0</b><span>${ico('⭐', tr('points', 'điểm'))}</span></div>
    <p id="res-compare" class="sub"></p>
    <p id="res-note" class="note big-emoji"></p>
    <div class="row">
      <a id="btn-next-game" class="big primary btn-link icon-btn" hidden></a>
      <button id="btn-again" class="big primary icon-btn" aria-label="${tr("Play again", "Chơi lại")}" title="${tr("Play again", "Chơi lại")}">↻${cap(tr('Again', 'Chơi lại'))}</button>
    </div>
    <details class="more"><summary aria-label="${tr("More stats", "Xem thêm chỉ số")}" title="${tr("More stats", "Xem thêm chỉ số")}">📊 ${tr("Details", "Chi tiết")}</summary>
      <div class="stats" id="res-stats"></div><p id="res-tip" class="tip"></p></details>
    <a class="home-link icon-link center" href="../index.html" aria-label="${tr("Back to home", "Về trang chủ")}" title="${tr("Back to home", "Về trang chủ")}">🏠${cap(tr('Home', 'Trang chủ'))}</a>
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
    $('hud-time-lbl').innerHTML = ico('🔁', tr('Rounds', 'Lượt')) + cap(tr('Rounds', 'Lượt'));
    $('hud-time').textContent = `${Math.min(s.trials.length + 1, max)}/${max}`;
  } else {
    const dur = (game.config?.durationSec ?? DEFAULTS.durationSec);
    $('hud-time').textContent = Math.max(0, Math.ceil(dur - clock.game / 1000));
  }
  $('hud-score').textContent = s.score;
  // Chấm nhỏ dưới số cấp: đang ở nấc mấy trong cấp (game lên cấp mỗi lần đúng thì không cần)
  const upAfter = game.config?.upAfter ?? DEFAULTS.upAfter;
  const sub = subStep(s);
  $('hud-level').innerHTML = upAfter > 1
    ? `${s.level}<i class="lv-pips" aria-label="${tr('Step', 'Nấc')} ${sub + 1}/${SUB_STEPS}">${Array.from({ length: SUB_STEPS }, (_, i) => `<b${i <= sub ? ' class="on"' : ''}></b>`).join('')}</i>`
    : String(s.level);
}

// Chạm thẳng vào vật trên cảnh cũng là trả lời (ngoài hàng nút bên dưới).
// Game bảng vẽ khai báo tapValue(trial, x, y, W, H) theo pixel mặt bảng;
// game 3D khai báo pickAt(scene, trial, clientX, clientY). Trả về giá trị đáp án hoặc null.
function armDirectTap(game, scene, trial) {
  const pick = (v) => { if (v !== null && v !== undefined) { scene.tick?.(); input('answer', v); } };
  if (game.tapValue && 'onTap' in scene) {
    scene.onTap = (x, y) => pick(game.tapValue(trial, x, y, scene.W, scene.H));
    return () => { scene.onTap = null; };
  }
  if (game.pickAt && scene.renderer) {
    const el = scene.renderer.domElement;
    const h = (e) => pick(game.pickAt(scene, trial, e.clientX, e.clientY));
    el.addEventListener('pointerdown', h);
    return () => el.removeEventListener('pointerdown', h);
  }
  return () => {};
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
  el.innerHTML = `<span class="lu-stars">★ ★ ★</span><b>${ico('📶', tr('Level up', 'Lên cấp'))} ${tr("Level", "Cấp")} ${level}</b>`;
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
  s.warmup = false; // phần chơi thử giữ cấp 1
  game.init?.(s);
  show('screen-game');
  $('screen-game').classList.add('practice');
  game.clear(scene);
  let done = 0;
  while (done < total) {
    $('practice-badge').hidden = false;
    $('practice-badge').innerHTML = `${ico('👀', tr('Example, not scored', 'Ví dụ, không tính điểm'))} ${tr("Try", "Thử")} ${done + 1}/${total}`;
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
      const offTap = armDirectTap(game, scene, trial);
      ({ value } = await waitInput('answer'));
      offTap();
    }
    setMode('none');
    const r = judge(game, s, trial, value, 0);
    const ok = r.result === 'correct';
    sfx[r.result]?.();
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
  let lastTick = null;
  const hud = setInterval(() => {
    updateHud(game, s);
    // Tiếng tích 5 giây cuối (game tính giờ)
    if (!maxTrials && !clock.paused) {
      const left = Math.ceil((durMs - clock.game) / 1000);
      if (left <= 5 && left >= 1 && left !== lastTick) { lastTick = left; sfx.tick(left === 1); }
    }
  }, 200);
  sfx.start();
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
      const offTap = armDirectTap(game, scene, trial);
      ({ value, rt } = await waitInput('answer', levelCfg(game, s).responseMs * timeScale(), $('rt-bar')));
      offTap();
    }
    setMode('none');
    const lvBefore = s.level;
    const r = judge(game, s, trial, value, Math.round(rt));
    updateHud(game, s);
    if (r.points > 0) floatPoints(r.points, game.pointAt?.(scene, trial, value));
    if (r.result === 'wrong') shakeStage();
    if (s.level > lvBefore) { levelUpFx(s.level); setTimeout(sfx.levelUp, 380); }
    if (r.result === 'skip') {
      sfx.timeout();
      setPrompt('⌛', 'soft');
      await wait(700);
    } else {
      const ok = r.result === 'correct';
      sfx[r.result]?.();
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
  scheduleSync(); // đã đăng nhập Google thì gửi kết quả lên cloud (gom sau 1 giây, kể cả bài tập hôm nay)

  const prev = (store.history || []).at(-1);
  countUp($('res-score'), sum.score);
  const stars = starCount(sum.accuracy);
  sfx.finish();
  // Mỗi ngôi sao "keng" đúng lúc nó bật lên (khớp animation-delay bên dưới)
  for (let i = 1; i <= stars; i++) setTimeout(() => sfx.star(i), (0.3 + i * 0.25 + 0.2) * 1000);
  if (sum.score > prevBest && sum.score > 0) setTimeout(sfx.record, 1900);
  $('res-stars').innerHTML = [1, 2, 3].map((i) => `<span class="${i <= stars ? 'on' : ''}" style="animation-delay:${0.3 + i * 0.25}s">★</span>`).join('');
  $('res-compare').innerHTML = (prev ? `${ico('↩', tr('Last time', 'Lần trước'))} ${tr("Last", "Trước")} ${prev.score} · ` : '') + `${ico('🏆', tr('Best', 'Kỷ lục'))} ${tr("Best", "Kỷ lục")} ${best}`;
  let note;
  if (sum.score > prevBest && sum.score > 0) note = ico('🏆🎉', tr('New record!', 'Kỷ lục mới!')) + cap(tr('New record!', 'Kỷ lục mới!'));
  else if (prev && sum.score >= prev.score) note = ico('📈👍', tr('Better than last time', 'Tốt hơn lần trước')) + cap(tr('Improving!', 'Tiến bộ!'));
  else note = ico('💪', tr('Play a little every day', 'Mỗi ngày chơi một chút')) + cap(tr('Keep going!', 'Cố lên!'));
  $('res-note').innerHTML = note;
  const tips = gameInfo(game.key)?.tips || [];
  $('res-tip').textContent = tips.length ? `💡 ${tips[Math.floor(Math.random() * tips.length)]}` : '';
  preloadInterstitial(); // nạp sẵn quảng cáo xen giữa cho lần sau

  const stats = [
    ['📶⬆', tr('Highest level', 'Cấp cao nhất'), sum.maxLevel, tr('Top level', 'Cấp cao')],
    ['🎯', tr('Accuracy', 'Độ chính xác'), `${sum.accuracy}%`, tr('Accuracy', 'Chính xác')],
    ['⚡', tr('Reaction time (median)', 'Phản xạ (trung vị)'), sum.medianRtMs ? `${(sum.medianRtMs / 1000).toFixed(2)}″` : '–', tr('Reaction', 'Phản xạ')],
    ['✓', tr('Correct answers', 'Số lượt đúng'), sum.correct, tr('Correct', 'Đúng')],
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
    link.innerHTML = `<span class="next-ico">${appIcon(gameInfo(next))}</span> ▶${cap(tr('Next game', 'Trò tiếp'))}`;
    link.setAttribute('aria-label', `${tr("Next game", "Game tiếp theo")}: ${gameInfo(next).title}`);
    link.title = `${tr("Next game", "Game tiếp theo")}: ${gameInfo(next).title}`;
  } else {
    link.href = '../index.html?xong=1';
    link.innerHTML = `🎉 ▶${cap(tr('Done', 'Xong'))}`;
    link.setAttribute('aria-label', tr('Workout complete', 'Hoàn thành bài tập'));
    link.title = tr('Workout complete', 'Hoàn thành bài tập');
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
  // Rời màn kết quả sang trang khác / chơi lại: hiện quảng cáo xen giữa nếu đã đủ giãn cách
  $('btn-next-game').addEventListener('click', (e) => {
    if (!e.currentTarget.href || e.currentTarget.hidden) return; // để trình duyệt xử lý như thường
    e.preventDefault();
    const href = e.currentTarget.href;
    showInterstitial(true).finally(() => { location.href = href; });
  });
  $('btn-again').addEventListener('click', () => showInterstitial(), true);
  setupBanner(true); // trang chơi game: ẩn banner cho đỡ phân tâm
  $('btn-pause').onclick = () => { clock.paused = true; $('screen-pause').hidden = false; sfx.pause(); };
  $('btn-resume').onclick = () => { clock.paused = false; $('screen-pause').hidden = true; sfx.resume(); };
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
  el.querySelector('.loader-title').textContent = titleOf(game);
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
    document.body.innerHTML = tr('<div class="nogl">This browser does not support 3D graphics (WebGL).<br>Please try a recent version of Chrome, Edge or Firefox.</div>', '<div class="nogl">Trình duyệt này chưa hỗ trợ đồ hoạ 3D (WebGL).<br>Hãy thử mở bằng Chrome, Edge hoặc Firefox bản mới.</div>');
    return;
  }
  applySettings();
  initCloud();
  loaderShowGame(game);
  mountUI(game);
  // Nạp model Meshy (nếu game có) trong lúc màn chờ còn hiện
  // Thanh tải (loader.js): file game đã chạy = 60%, nạp từng model đẩy dần tới 95%, sẵn sàng = 100%
  const prog = (f) => globalThis.loaderProgress?.(f);
  prog(0.6);
  await preloadModels(game.models, (d, n) => prog(0.6 + (0.35 * d) / n));
  const scene = game.createScene($('stage'));
  startClock();
  bind(game, scene);
  const best = loadStore(game.key).best;
  if (best) $('start-best').innerHTML = `${ico('🏆', tr('Your best', 'Kỷ lục của bạn'))} ${tr("Best", "Kỷ lục")} ${best}`;
  if (isDaily()) {
    const d = loadDaily();
    const i = d.games.indexOf(game.key);
    if (i >= 0) document.querySelector('#screen-start .sub').innerHTML = `${ico('📅', tr("Today's workout", 'Bài tập hôm nay'))} ${i + 1}/${d.games.length} · ${subLine(game)}`;
  }
  show('screen-start');
  prog(1);
  loaderHide();
}
