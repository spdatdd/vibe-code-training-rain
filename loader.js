// Thanh tải của màn chờ trong mỗi trang game (chạy trước file game trong dist/).
// Trong lúc tải file game: thanh tự nhích dần tới ~60%. Sau đó runner.js gọi window.loaderProgress(0..1)
// theo tiến độ nạp model 3D; 1 = xong (runner ẩn màn chờ ngay sau đó).
(function () {
  var el = document.getElementById('loader');
  if (!el) return;
  var vi = true;
  try { var s = JSON.parse(localStorage.getItem('ren-luyen-nao:settings')); if (s && s.lang === 'en') vi = false; } catch (e) {}
  var label = vi ? 'Đang tải…' : 'Loading…';
  var text = el.querySelector('.loader-text');
  var bar = el.querySelector('.loader-bar');
  var fill = bar && bar.firstElementChild;
  if (!text || !fill) return;
  if (bar) bar.setAttribute('aria-label', label);
  var shown = 0, floor = 0, t0 = Date.now(), timer;

  function draw() {
    var v = Math.round(shown);
    text.textContent = label + ' ' + v + '%';
    fill.style.width = v + '%';
    bar.setAttribute('aria-valuenow', v);
  }
  // Tự nhích: nhanh lúc đầu, chậm dần, không vượt quá 60% (hoặc mốc thật + 4%) để còn chỗ cho tiến độ thật
  function tick() {
    var t = (Date.now() - t0) / 1000;
    var creep = Math.min(60 * (1 - Math.exp(-t / 1.2)), floor + 4);
    shown = Math.max(shown, floor, creep);
    draw();
  }
  window.loaderProgress = function (f) {
    floor = Math.max(floor, Math.min(100, f * 100));
    if (f >= 1) { clearInterval(timer); shown = 100; draw(); return; }
    tick();
  };
  draw();
  timer = setInterval(tick, 120);
})();
