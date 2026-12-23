// Tiến trình trên máy thuộc về một tài khoản. Đăng nhập tài khoản khác thì cất tiến trình người trước
// vào ngăn riêng (không gộp nhầm, không mất) và lấy lại ngăn của người mới nếu có.
// Hàm thuần: load/save truyền vào nên test được bằng Node (tools/test-merge.mjs).
const OWNER_KEY = 'cloud-owner';
const stashKey = (uid) => `cloud-stash:${uid}`;

// Trả true nếu tiến trình trên máy vừa được đổi sang của uid
export function switchOwner(uid, keys, load, save) {
  const owner = load(OWNER_KEY).uid;
  if (owner === uid) return false;
  if (owner) {
    const mine = {};
    for (const k of keys) {
      const v = load(k);
      if (Object.keys(v).length) mine[k] = v;
    }
    save(stashKey(owner), mine);
    // Bộ nhớ đầy thì save bỏ qua lỗi: chưa cất được thì không xoá gì
    if (JSON.stringify(load(stashKey(owner))) !== JSON.stringify(mine)) throw new Error('storage full');
    const theirs = load(stashKey(uid));
    for (const k of keys) if (mine[k] || theirs[k]) save(k, theirs[k] || {});
    save(stashKey(uid), {});
  }
  // Chưa có chủ (chơi trước khi đăng nhập lần đầu): tiến trình trên máy là của người vừa đăng nhập
  save(OWNER_KEY, { uid });
  return !!owner;
}

// Đã xoá tài khoản: tiến trình trên máy giữ lại, không còn thuộc tài khoản nào
export const clearOwner = (save) => save(OWNER_KEY, {});
