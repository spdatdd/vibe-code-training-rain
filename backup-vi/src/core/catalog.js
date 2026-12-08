// Thông tin hiển thị của các game: màu chủ đạo, hình nhỏ (SVG tự vẽ), kỹ năng, mẹo ngắn.
// Không import logic game để bản đóng gói từng game vẫn nhỏ.

const svg = (body) => `<svg viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;

export const GAMES = [
  {
    key: 'quay-trai-cay', short: 'Trái Cây', title: 'Quầy Trái Cây', skill: 'Tốc độ xử lý', color: '#d9661a', levels: 10,
    icon: svg('<circle cx="32" cy="37" r="20" fill="#f59e0b"/><path d="M32 17c0-6 4-10 10-10-1 6-4 10-10 10Z" fill="#2e7d32"/><circle cx="25" cy="31" r="4" fill="#fde68a"/>'),
    tips: ['Đọc tên trái trong đầu ("cam", "xoài") giúp nhớ lâu hơn.', 'Đừng vội: trả lời đúng quan trọng hơn trả lời nhanh.', 'Ở cấp nhớ 2 lượt, hãy lẩm nhẩm hai trái gần nhất.'],
  },
  {
    key: 'mau-hay-chu', short: 'Màu & Chữ', title: 'Màu hay Chữ', skill: 'Sự linh hoạt', color: '#6d4bb0', levels: 10,
    icon: svg('<rect x="6" y="14" width="52" height="36" rx="8" fill="#fff"/><text x="32" y="41" font-size="22" font-weight="700" text-anchor="middle" fill="#1565c0" font-family="Arial">ĐỎ</text>'),
    tips: ['Nhìn vào màu của nét chữ, đừng đọc chữ.', 'Có thể nheo mắt một chút để chữ mờ đi, màu sẽ nổi hơn.', 'Để tay sẵn trên các nút để bấm nhanh hơn.'],
  },
  {
    key: 'den-long', short: 'Đèn Lồng', title: 'Đèn Lồng Phố Cổ', skill: 'Trí nhớ', color: '#c62828', levels: 10,
    icon: svg('<line x1="32" y1="2" x2="32" y2="12" stroke="#fde68a" stroke-width="3"/><rect x="22" y="10" width="20" height="5" rx="2" fill="#fbbf24"/><ellipse cx="32" cy="33" rx="18" ry="19" fill="#ef4444"/><rect x="22" y="50" width="20" height="5" rx="2" fill="#fbbf24"/><line x1="32" y1="55" x2="32" y2="62" stroke="#fde68a" stroke-width="3"/>'),
    tips: ['Nhớ các đèn theo hình (chữ L, đường chéo...) thay vì từng đèn.', 'Chia lưới làm hai nửa trái, phải để nhớ dễ hơn.', 'Không cần vội, cứ từ từ chạm lại cho chắc.'],
  },
  {
    key: 'dan-ca-chep', short: 'Cá Chép', title: 'Đàn Cá Chép', skill: 'Sự chú ý', color: '#00796b', levels: 10,
    icon: svg('<ellipse cx="28" cy="32" rx="18" ry="11" fill="#f97316"/><path d="M44 32l14-10v20Z" fill="#fb923c"/><circle cx="18" cy="29" r="3" fill="#fff"/><circle cx="18" cy="29" r="1.5" fill="#111"/>'),
    tips: ['Nhìn chằm chằm vào dấu + ở giữa trước khi cá hiện ra.', 'Chỉ để ý con cá giữa, các con khác là để đánh lừa.', 'Gặp cá đỏ ở giữa: chọn theo hướng cả đàn.'],
  },
  {
    key: 'shipper', short: 'Shipper', title: 'Shipper Phố Cổ', skill: 'Giải quyết vấn đề', color: '#2e7d32', levels: 10,
    icon: svg('<rect x="12" y="18" width="40" height="32" rx="4" fill="#d6a46a"/><rect x="12" y="18" width="40" height="9" fill="#b9854a"/><rect x="28" y="18" width="8" height="32" fill="#f5deb3"/>'),
    tips: ['Trước khi chạy, nhìn cả bản đồ và tính đường ngắn nhất.', 'Lấy hàng ở quán gần nhau trước rồi giao một lượt.', 'Dùng nút Đi lại thoải mái, không bị trừ điểm.'],
  },
  {
    key: 'chim-se', short: 'Chim Sẻ', title: 'Đàn Chim Sẻ', skill: 'Tốc độ xử lý', color: '#a1662f', levels: 10,
    icon: svg('<rect x="4" y="40" width="56" height="5" rx="2" fill="#6b4a2f"/><ellipse cx="22" cy="32" rx="9" ry="7" fill="#8d5a3b"/><circle cx="29" cy="26" r="5" fill="#6d4028"/><ellipse cx="44" cy="32" rx="9" ry="7" fill="#8d5a3b"/><circle cx="51" cy="26" r="5" fill="#6d4028"/>'),
    tips: ['Đừng đếm từng con, hãy nhìn xem cành nào "dày" hơn.', 'Nhìn vào khoảng giữa hai cành để thấy cả hai cùng lúc.', 'Ở cấp cao chỉ chênh 1 con, chọn theo cảm giác đầu tiên.'],
  },
  {
    key: 'cho-phien', short: 'Chợ Phiên', title: 'Chợ Phiên', skill: 'Trí nhớ', color: '#ad1457', levels: 10,
    icon: svg('<path d="M8 22h48l-4-10H12Z" fill="#2e7d32"/><rect x="12" y="22" width="40" height="26" fill="#f3e9d6"/><circle cx="32" cy="34" r="7" fill="#f1c27d"/><path d="M22 52c0-8 20-8 20 0Z" fill="#d32f2f"/>'),
    tips: ['Ghép tên với màu áo: "Cô Lan áo đỏ".', 'Tưởng tượng người đó đang cầm món họ hay mua.', 'Nhẩm lại tên và món một lần trước khi bấm Tiếp.'],
  },
  {
    key: 'the-bai', short: 'Thẻ Bài', title: 'Thẻ Bài Hai Luật', skill: 'Sự linh hoạt', color: '#3949ab', levels: 10,
    icon: svg('<rect x="10" y="8" width="26" height="40" rx="4" fill="#5fb4ea" stroke="#fff" stroke-width="2"/><rect x="28" y="16" width="26" height="40" rx="4" fill="#a5713f" stroke="#fff" stroke-width="2"/><text x="41" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#fff" font-family="Arial">7</text>'),
    tips: ['Nhìn nền trước, rồi mới nhìn số.', 'Nhẩm luật trong đầu: "trời: chẵn lẻ, đất: lớn nhỏ".', 'Khi đổi luật, chậm lại nửa nhịp là bình thường.'],
  },
  {
    key: 'nga-tu', short: 'Ngã Tư', title: 'Ngã Tư Xe Máy', skill: 'Sự chú ý', color: '#546e7a', levels: 10,
    icon: svg('<path d="M28 60V34L12 10h10l10 16 10-16h10L36 34v26Z" fill="#9e9e9e"/><circle cx="32" cy="34" r="7" fill="#fff" stroke="#1565c0" stroke-width="3"/><rect x="8" y="2" width="10" height="8" fill="#d32f2f"/><rect x="46" y="2" width="10" height="8" fill="#1565c0"/>'),
    tips: ['Nhìn xe sắp tới ngã rẽ nhất, gạt trước cho nó.', 'Gạt xong thì nhìn ngay xe kế tiếp, đừng nhìn theo xe đã qua.', 'Có thể bấm nút số 1, 2, 3 bên dưới thay vì chạm bản đồ.'],
  },
  {
    key: 'gach-hoa', short: 'Gạch Hoa', title: 'Ghép Gạch Hoa', skill: 'Giải quyết vấn đề', color: '#00838f', levels: 10,
    icon: svg('<rect x="6" y="6" width="25" height="25" fill="#c62828"/><rect x="33" y="6" width="25" height="25" fill="#1565c0"/><rect x="6" y="33" width="25" height="25" fill="#f9a825"/><rect x="33" y="33" width="25" height="25" fill="#2e7d32"/><circle cx="18" cy="18" r="6" fill="#fff6e0"/><circle cx="45" cy="18" r="6" fill="#fff6e0"/><circle cx="18" cy="45" r="6" fill="#fff6e0"/><circle cx="45" cy="45" r="6" fill="#fff6e0"/>'),
    tips: ['Đặt mảnh to và mảnh dài vào trước, mảnh nhỏ để sau.', 'Lấp các góc khung trước, phần giữa sẽ dễ hơn.', 'Gợi ý không bị phạt nặng, cứ dùng khi bí.'],
  },
  {
    key: 'thoi-tien', short: 'Thối Tiền', title: 'Thối Tiền Ở Chợ', skill: 'Toán', color: '#2e7d5b', levels: 10,
    icon: svg('<rect x="4" y="16" width="44" height="24" rx="3" fill="#5f9a5a"/><rect x="16" y="26" width="44" height="24" rx="3" fill="#c0587a"/><circle cx="38" cy="38" r="6" fill="#fff" opacity=".85"/><text x="38" y="42" font-size="10" font-weight="700" text-anchor="middle" fill="#c0587a" font-family="Arial">đ</text>'),
    tips: ['Đếm thêm từ giá lên tới số tiền khách đưa: 15 → 20 là 5 nghìn.', 'Tính phần nghìn trước, phần lẻ (500 đồng) sau.', 'Làm tròn giá lên số chẵn chục rồi cộng phần còn lại.'],
  },
  {
    key: 'can-dia', short: 'Cân Đĩa', title: 'Cân Đĩa', skill: 'Toán', color: '#8d6e3f', levels: 10,
    icon: svg('<rect x="30" y="12" width="4" height="40" fill="#6d4c2f"/><rect x="8" y="14" width="48" height="4" rx="2" fill="#8d6e3f"/><path d="M4 36h20l-4 6H8Z" fill="#c9a23a"/><path d="M40 30h20l-4 6H44Z" fill="#c9a23a"/><rect x="20" y="52" width="24" height="5" rx="2" fill="#6d4c2f"/>'),
    tips: ['Cộng từng bên rồi mới so, đừng nhìn số bao.', 'Bỏ các bao giống nhau ở hai bên, chỉ so phần còn lại.', 'Bên nhiều bao chưa chắc đã nặng hơn.'],
  },
  {
    key: 'ghep-tieng', short: 'Ghép Tiếng', title: 'Ghép Tiếng Thành Từ', skill: 'Ngôn ngữ', color: '#b26a00', levels: 10,
    icon: svg('<rect x="4" y="16" width="26" height="32" rx="5" fill="#fff6e0" stroke="#8a5a2b" stroke-width="3"/><rect x="34" y="16" width="26" height="32" rx="5" fill="#fff6e0" stroke="#8a5a2b" stroke-width="3"/><text x="17" y="39" font-size="16" font-weight="700" text-anchor="middle" fill="#5d4037" font-family="Arial">áo</text><text x="47" y="39" font-size="18" font-weight="700" text-anchor="middle" fill="#c62828" font-family="Arial">?</text>'),
    tips: ['Đọc to cả hai tiếng ghép lại xem có quen tai không.', 'Nghĩ đến câu nói hằng ngày có từ đó.', 'Loại trước những tiếng nghe vô nghĩa.'],
  },
  {
    key: 'tuc-ngu', short: 'Tục Ngữ', title: 'Tục Ngữ Khuyết Chữ', skill: 'Ngôn ngữ', color: '#a2342c', levels: 10,
    icon: svg('<rect x="10" y="6" width="44" height="5" rx="2" fill="#6d4c2f"/><rect x="13" y="11" width="38" height="42" fill="#f6ead2"/><rect x="10" y="53" width="44" height="5" rx="2" fill="#6d4c2f"/><rect x="19" y="20" width="26" height="3" fill="#5d4037"/><rect x="19" y="28" width="16" height="3" fill="#5d4037"/><rect x="37" y="27" width="8" height="5" fill="#c62828"/><rect x="19" y="36" width="22" height="3" fill="#5d4037"/>'),
    tips: ['Đọc thầm cả câu, chữ thiếu thường hiện ra ngay.', 'Câu lục bát: chữ cuối câu 6 vần với chữ thứ 6 câu 8.', 'Chưa nhớ thì chọn chữ hợp nghĩa nhất.'],
  },
];

export const gameInfo = (key) => GAMES.find((g) => g.key === key);

// Icon cho từng kỹ năng (dùng thay chữ ở màn bắt đầu, Tiến bộ)
export const SKILL_ICONS = {
  'Tốc độ xử lý': '⚡', 'Trí nhớ': '🧠', 'Sự chú ý': '🎯', 'Sự linh hoạt': '🔀', 'Giải quyết vấn đề': '🧩', 'Toán': '🔢', 'Ngôn ngữ': '📖',
};
export const skillIcon = (skill) => SKILL_ICONS[skill] || '🧠';

// Đổi màu hex sáng/tối hơn (k > 0 sáng hơn)
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k));
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map(f);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

// Icon kiểu ứng dụng iOS 26: ô bo tròn, nền chuyển sắc, lớp kính bóng phía trên, hình chính có bóng đổ
export function appIcon(g) {
  const id = `ai-${g.key}`;
  const glyph = g.icon.replace(/^<svg[^>]*>|<\/svg>$/g, '');
  return `<svg class="app-icon" viewBox="0 0 64 64" aria-hidden="true">
    <defs>
      <linearGradient id="${id}-bg" x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0" stop-color="${shade(g.color, 0.35)}"/><stop offset="1" stop-color="${shade(g.color, -0.25)}"/>
      </linearGradient>
      <linearGradient id="${id}-gl" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
      </linearGradient>
      <filter id="${id}-sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.5" flood-opacity=".35"/></filter>
      <clipPath id="${id}-cl"><rect width="64" height="64" rx="15"/></clipPath>
    </defs>
    <g clip-path="url(#${id}-cl)">
      <rect width="64" height="64" fill="url(#${id}-bg)"/>
      <ellipse cx="32" cy="2" rx="44" ry="26" fill="url(#${id}-gl)"/>
      <g filter="url(#${id}-sh)" transform="translate(9 9) scale(.72)">${glyph}</g>
    </g>
    <rect x=".75" y=".75" width="62.5" height="62.5" rx="14.5" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.5"/>
  </svg>`;
}
