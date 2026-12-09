// Phần logic dùng chung cho mọi game: trạng thái ván, staircase, chấm điểm, tổng kết.
// Không phụ thuộc DOM hay Three.js để test được bằng Node.

export const DEFAULTS = { durationSec: 60, upAfter: 3, downAfter: 2 };

export const clampLevel = (l, max) => Math.max(1, Math.min(max, Math.round(l)));

// Tạo trạng thái ván mới. game.levels: mảng cấu hình từng cấp.
export function createState(game, startLevel = 1, rnd = Math.random) {
  const level = clampLevel(startLevel, game.levels.length);
  return {
    rnd, level, maxLevel: level,
    upStreak: 0, downStreak: 0, combo: 0,
    warmup: true, // khởi động: chưa sai lần nào thì mỗi lần đúng lên 1 cấp
    score: 0, correct: 0, wrong: 0, skipped: 0, partial: 0,
    levelSum: 0, trials: [],
  };
}

export const levelCfg = (game, s) => game.levels[s.level - 1];

// Điểm một lượt đúng: 10 × cấp × hệ số chuỗi (tối đa 1,5)
export const pointsFor = (level, combo) => Math.round(10 * level * Math.min(1 + 0.1 * combo, 1.5));

// Khởi động: đầu ván, khi chưa sai/bỏ lượt nào, mỗi lần đúng lên ngay 1 cấp (để người chơi giỏi
// không phải qua nhiều câu quá dễ); sai, gần đúng hoặc hết giờ một lần là về nhịp lên cấp bình thường.
// Chấm một lượt. answer = null nghĩa là hết giờ (bỏ qua, không tính sai).
// game.check trả về true / false / 'partial' (gần đúng: nửa điểm, không lên/xuống cấp).
// game.points (tuỳ chọn) thay cách tính điểm mặc định.
// Trả về { result: 'correct'|'partial'|'wrong'|'skip', points, levelChange }
export function judge(game, s, trial, answer, rtMs) {
  const cfg = { ...DEFAULTS, ...game.config };
  const before = s.level;
  let result, points = 0;
  if (answer === null) {
    result = 'skip';
    s.skipped++;
    s.upStreak = 0; s.combo = 0; s.warmup = false;
  } else {
    const verdict = game.check(trial, answer);
    result = verdict === 'partial' ? 'partial' : verdict ? 'correct' : 'wrong';
  }
  if (result === 'correct') {
    s.correct++;
    points = game.points ? game.points(trial, answer, s, result) : pointsFor(s.level, s.combo);
    s.combo++; s.upStreak++; s.downStreak = 0;
    if (s.warmup || s.upStreak >= cfg.upAfter) { s.level = clampLevel(s.level + 1, game.levels.length); s.upStreak = 0; }
  } else if (result === 'partial') {
    s.partial++;
    s.warmup = false;
    points = game.points ? game.points(trial, answer, s, result) : Math.round(pointsFor(s.level, 0) / 2);
    s.combo = 0; s.upStreak = 0;
  } else if (result === 'wrong') {
    result = 'wrong';
    s.wrong++;
    s.combo = 0; s.upStreak = 0; s.downStreak++; s.warmup = false;
    if (s.downStreak >= cfg.downAfter) { s.level = clampLevel(s.level - 1, game.levels.length); s.downStreak = 0; }
  }
  s.score += points;
  s.maxLevel = Math.max(s.maxLevel, s.level);
  s.levelSum += before;
  s.trials.push({ level: before, type: trial.type ?? null, answer, result, rtMs });
  if (s.level !== before) game.onLevelChange?.(s, before);
  return { result, points, levelChange: s.level - before };
}

export function median(arr) {
  if (!arr.length) return null;
  const a = [...arr].sort((x, y) => x - y);
  return a[Math.floor(a.length / 2)];
}

// Tổng kết ván + cấp bắt đầu ván sau (trung bình cấp trừ 1)
export function summary(game, s) {
  const answered = s.correct + s.wrong + s.partial;
  const avgLevel = s.trials.length ? s.levelSum / s.trials.length : s.level;
  const rt = median(s.trials.filter((t) => t.result === 'correct').map((t) => t.rtMs));
  return {
    score: s.score,
    maxLevel: s.maxLevel,
    accuracy: answered ? Math.round((100 * s.correct) / answered) : 0,
    correct: s.correct, wrong: s.wrong, skipped: s.skipped, partial: s.partial,
    medianRtMs: rt === null ? null : Math.round(rt),
    nextStartLevel: clampLevel(avgLevel - 1, game.levels.length),
    extra: game.extraStat?.(s) ?? null,   // { label, value } riêng của từng game
  };
}
