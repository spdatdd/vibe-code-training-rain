# Đặc tả 5 game MVP – web, người lớn tuổi

06/12/2026 · Đạt

App chạy trên web, đồ hoạ bằng Three.js, dành cho người lớn tuổi. Bản MVP gồm 5 game, mỗi nhóm kỹ năng 1 game, mỗi ván khoảng 60–90 giây.

## Quy tắc chung cho cả 5 game

Người lớn tuổi phản xạ chậm hơn, mắt kém hơn và dễ nản khi bị phạt, nên mọi game bắt đầu chậm, chữ to và không có kiểu "thua cuộc".

### Giao diện và trợ năng

- Chữ tối thiểu 22px, nút bấm tối thiểu 64×64px, khoảng cách giữa các nút ≥ 16px.
- Độ tương phản ≥ 4.5:1. Không dùng cặp màu đỏ–xanh lá làm tín hiệu duy nhất, luôn kèm hình dạng hoặc biểu tượng.
- Hướng dẫn bằng giọng nói tiếng Việt (bật/tắt được) và một vòng chơi thử 3–5 lượt có chữ "Ví dụ" trước mỗi ván.
- Hỗ trợ cả chuột, bàn phím (phím mũi tên) và chạm. Không dùng thao tác kéo nhanh hay vuốt phức tạp.
- Nút "Tạm dừng" luôn hiển thị; không có âm thanh dồn dập hay nhấp nháy dưới 3 lần/giây.

### Vòng lượt chuẩn

1. Hiển thị đề (kích thích).
2. Chờ trả lời trong thời gian giới hạn của cấp hiện tại.
3. Chấm đúng/sai, ghi thời gian phản ứng (ms).
4. Phản hồi 600ms: dấu ✓ xanh dương + âm "ting" nhẹ, hoặc dấu ✗ cam + âm trầm nhẹ. Không rung mạnh, không chữ "SAI".
5. Cập nhật cấp, sang lượt kế.

### Độ khó thích ứng

- Mỗi game có 10 cấp. Ván đầu tiên bắt đầu ở cấp 1.
- Đúng 3 lượt liên tiếp: lên 1 cấp. Sai 2 lượt liên tiếp: xuống 1 cấp (nhẹ tay hơn quy tắc 1 sai là xuống, để đỡ nản).
- Ván sau bắt đầu ở cấp trung bình ván trước trừ 1.

### Điểm

```
Điểm lượt = 10 × cấp × min(1 + 0,1 × chuỗi đúng, 1,5)
```

- Sai không trừ điểm, chỉ reset chuỗi.
- Cuối ván hiển thị: điểm, cấp cao nhất, độ chính xác (%), so với lần trước. Luôn có một câu khích lệ, kể cả khi điểm giảm.
- Điểm năng lực mỗi nhóm (0–1000) = trung bình 3 ván tốt nhất trong 14 ngày, quy đổi theo ngưỡng cố định của mỗi game (chưa có dữ liệu so sánh theo độ tuổi).

### Dữ liệu ghi mỗi lượt

`gameId, sessionId, trialIndex, level, stimulus, response, correct, rtMs, timestamp`, lưu trên trình duyệt (IndexedDB) ở bản MVP.

## Game 1 – Quầy Trái Cây (Tốc độ)

Người chơi nhìn từng trái cây đặt lên quầy và trả lời trái này có giống trái trước đó không. Khuôn: 1-back, lên 2-back ở cấp cao. Ván 60 giây.

**Cách chơi**

1. Trái đầu tiên hiện ra kèm câu "Hãy nhớ trái này", người chơi bấm "Tiếp".
2. Trái cũ trượt ra khỏi quầy, trái mới trượt vào. Trái cũ bị che đi, không nhìn lại được.
3. Người chơi bấm nút to **Giống** (phím →) hoặc **Khác** (phím ←).
4. Hết giờ lượt mà chưa bấm thì tính là bỏ qua (không tính sai, không có điểm).

**Sinh đề**: tỉ lệ lượt "Giống" 40–50%, ngẫu nhiên nhưng không quá 3 lượt cùng đáp án liên tiếp. Ở cấp cao, lượt "Khác" dùng trái "dễ nhầm" (cùng màu hoặc cùng dáng với trái trước).

| Cấp | So với | Thời gian trả lời | Số loại trái | Trái dễ nhầm |
| --- | --- | --- | --- | --- |
| 1 | 1 trái trước | 4,0s | 4 (cam, chuối, xoài, dưa hấu) | 0% |
| 3 | 1 trái trước | 3,0s | 6 | 10% |
| 5 | 1 trái trước | 2,2s | 8 | 30% |
| 7 | 2 trái trước | 3,0s | 6 | 20% |
| 10 | 2 trái trước | 2,0s | 8 | 50% |

Các cấp xen giữa nội suy tuyến tính. Khi chuyển sang 2-back (cấp 7), hiện hướng dẫn ngắn và 3 lượt thử.

**Đồ hoạ Three.js**: quầy chợ gỗ nhìn chéo 3/4, trái cây là mô hình low-poly to, chiếm ≥ 25% chiều cao màn hình. Trái trượt vào/ra trong 300ms; đúng thì trái nảy nhẹ, sai thì trái lắc nhẹ.

**Chỉ số ghi thêm**: tỉ lệ đúng riêng cho lượt Giống và Khác, thời gian phản ứng trung vị.

## Game 2 – Đèn Lồng Phố Cổ (Trí nhớ)

Một số đèn lồng trên lưới sáng lên vài giây rồi tắt; người chơi thắp lại đúng những đèn đó. Khuôn: visual pattern span. Ván gồm 10 lượt, không giới hạn thời gian trả lời.

**Cách chơi**

1. Lưới đèn lồng treo trên dây hiện ra, tất cả đang tắt.
2. N đèn sáng vàng trong thời gian ghi nhớ, rồi tắt cùng lúc.
3. Người chơi chạm (hoặc dùng phím mũi tên + Enter) để thắp từng đèn. Chạm lại đèn đang thắp để tắt (cho phép sửa).
4. Khi đủ N đèn, bấm **Xong**. Hệ thống tô xanh dương các đèn đúng, viền cam các đèn bỏ sót.

**Chấm lượt**: đúng hết = lượt đúng. Đúng ≥ N−1 đèn = lượt "gần đúng": vẫn được 50% điểm, không lên/xuống cấp. Còn lại = lượt sai.

| Cấp | Lưới | Số đèn sáng | Thời gian ghi nhớ | Xoay lưới |
| --- | --- | --- | --- | --- |
| 1 | 3×3 | 3 | 3,0s | Không |
| 3 | 4×4 | 4 | 3,0s | Không |
| 5 | 4×4 | 6 | 2,5s | Không |
| 7 | 5×5 | 7 | 2,5s | 90° sau khi tắt |
| 10 | 6×6 | 9 | 2,0s | 90° hoặc 180° |

**Sinh đề**: chọn N ô ngẫu nhiên, tránh mẫu quá dễ (cả hàng, cả cột, đường chéo hoàn chỉnh).

**Đồ hoạ Three.js**: đèn lồng hình trụ low-poly treo trên dây trước nền tường vàng phố cổ, ánh sáng điểm (PointLight) khi thắp. Khi xoay lưới, camera giữ yên, cả lưới quay quanh tâm trong 800ms để người chơi theo dõi được.

**Chỉ số ghi thêm**: số đèn nhớ đúng lớn nhất (span), số lần sửa.

## Game 3 – Đàn Cá Chép (Chú ý)

Một đàn cá chép bơi trong ao; người chơi chỉ trả lời hướng của con cá ở giữa và bỏ qua các con xung quanh. Khuôn: flanker task. Ván 60 giây.

**Cách chơi**

1. Một dấu "+" hiện giữa mặt ao 500ms để kéo mắt vào tâm.
2. Đàn cá xuất hiện, con giữa có vầng sáng nhẹ quanh đầu ở cấp 1–3 (bỏ dần ở cấp cao).
3. Người chơi bấm nút **◀ Trái** hoặc **Phải ▶** (phím ←/→) theo hướng con cá giữa.

**Loại lượt**

- Đồng hướng: cả đàn cùng hướng với con giữa.
- Ngược hướng (nhiễu): các con xung quanh quay ngược con giữa.
- Luật đảo (từ cấp 8): con giữa màu đỏ thì bấm theo hướng **của đàn**, không theo con giữa. Có biểu tượng nhắc luật ở góc màn hình.

| Cấp | Số cá | Tỉ lệ lượt nhiễu | Thời gian trả lời | Đàn bơi | Luật đảo |
| --- | --- | --- | --- | --- | --- |
| 1 | 3 | 20% | 4,0s | Đứng yên | Không |
| 3 | 5 | 35% | 3,0s | Đứng yên | Không |
| 5 | 5 | 50% | 2,5s | Trôi chậm | Không |
| 8 | 5 | 60% | 2,5s | Trôi chậm | 20% lượt |
| 10 | 7 | 70% | 2,0s | Trôi, đổi chỗ đội hình | 30% lượt |

**Đồ hoạ Three.js**: mặt ao nhìn từ trên xuống (camera trực giao), cá chép cam và trắng có đuôi quẫy bằng animation đơn giản. Hướng cá phải rõ: đầu cá to, có mắt; cá dài ≥ 8% chiều rộng màn hình. Sóng nước nhẹ bằng shader, có tuỳ chọn tắt nếu máy yếu.

**Chỉ số ghi thêm**: chênh lệch thời gian phản ứng giữa lượt nhiễu và lượt đồng hướng (hiệu ứng flanker, ms). Chỉ số này giảm dần là dấu hiệu khả năng lọc nhiễu tốt lên.

## Game 4 – Màu hay Chữ (Linh hoạt)

Một chữ tên màu hiện trên tấm biển, viết bằng mực có thể khác màu; người chơi chọn **màu mực**, không chọn theo nghĩa chữ. Khuôn: Stroop cổ điển (chọn màu mực), dễ hiểu hơn biến thể so khớp hai chữ. Ván 60 giây.

**Cách chơi**

1. Chữ hiện giữa màn hình, cỡ ≥ 72px, in hoa, ví dụ "ĐỎ" viết mực xanh dương.
2. Phía dưới là 2–4 nút tròn, mỗi nút tô một màu và có hình ký hiệu riêng (đỏ = trái tim, xanh dương = giọt nước, vàng = mặt trời, đen = than). Nút không có chữ để tránh nhiễu thêm.
3. Người chơi bấm nút đúng màu mực (phím 1–4).

**Màu dùng**: đỏ, xanh dương, vàng, đen. Tránh xanh lá và tím vì người lớn tuổi và người mù màu dễ nhầm. Nên có bài kiểm tra nhận màu 4 câu trước lần chơi đầu.

**Loại lượt**: khớp (chữ "ĐỎ" mực đỏ), xung đột (chữ "ĐỎ" mực vàng), trung tính (chuỗi "XXXX" mực vàng, chỉ dùng ở cấp 1–2 để làm quen).

| Cấp | Số màu | Tỉ lệ lượt xung đột | Thời gian trả lời | Vị trí nút |
| --- | --- | --- | --- | --- |
| 1 | 2 | 20% | 4,0s | Cố định |
| 3 | 3 | 35% | 3,5s | Cố định |
| 5 | 4 | 50% | 3,0s | Cố định |
| 8 | 4 | 65% | 2,5s | Cố định |
| 10 | 4 | 75% | 2,0s | Xáo mỗi ván |

**Đồ hoạ Three.js**: tấm biển gỗ đơn giản, chữ dựng bằng texture canvas (không dùng chữ 3D để đọc rõ). Nền trung tính xám nhạt, không dùng màu nền trùng 4 màu chơi. Biển lật nhẹ khi đổi chữ (200ms).

**Chỉ số ghi thêm**: hiệu ứng Stroop = thời gian phản ứng trung vị lượt xung đột trừ lượt khớp (ms).

## Game 5 – Shipper Phố Cổ (Giải quyết vấn đề)

Người chơi lái xe máy shipper qua các ngã hẻm, nhận hàng ở quán và giao đúng nhà trước khi hết xăng. Khuôn: bài toán lấy–giao hàng (lập kế hoạch đường đi). Chơi theo bước, không tính giờ; ván gồm 3 màn.

**Cách chơi**

1. Bản đồ là lưới các ngã hẻm nối bằng đoạn đường. Mỗi quán có màu + ký hiệu (bát phở, ly cà phê, ổ bánh mì...); nhà nhận có cùng màu + ký hiệu.
2. Người chơi chạm vào ngã kề bên để đi 1 đoạn; mỗi đoạn tốn 1 vạch xăng. Các ngã đi được sáng nhẹ.
3. Đến quán thì tự nhận hàng (nếu thùng còn chỗ); đến đúng nhà thì tự giao.
4. Giao hết đơn = qua màn. Hết xăng khi còn đơn = hiện "Thử lại" kèm gợi ý nhẹ, không phạt.
5. Nút **Đi lại bước trước** không giới hạn (hoàn xăng), để khuyến khích thử nghiệm.

**Sinh màn**: đặt ngẫu nhiên quán và nhà, dùng BFS tính khoảng cách các ngã, rồi duyệt mọi thứ tự lấy–giao hợp lệ (tối đa 5 đơn nên vẫn nhanh) để ra số bước tối ưu. Xăng cấp = số bước tối ưu × (1 + độ dư). Bỏ màn nếu đường đi tham lam (luôn đến điểm gần nhất) đã là tối ưu ở cấp ≥ 5, để màn có suy nghĩ.

| Cấp | Bản đồ | Số đơn | Thùng chứa | Xăng dư so với tối ưu |
| --- | --- | --- | --- | --- |
| 1 | 3×3 ngã | 1 | 1 đơn | +100% |
| 3 | 4×4 | 2 | 2 đơn | +60% |
| 5 | 4×4 | 3 | 2 đơn | +40% |
| 7 | 5×5, có hẻm cụt | 4 | 2 đơn | +20% |
| 10 | 6×5, có hẻm cụt và đường một chiều | 5 | 2 đơn | +0% |

**Chấm**: qua màn = 1 sao; dùng ≤ tối ưu + 2 bước = 2 sao; đúng tối ưu = 3 sao. Điểm = 100 × cấp × số sao. Lên cấp khi được ≥ 2 sao mà không dùng "Đi lại"; xuống cấp khi thử lại 3 lần vẫn hết xăng.

**Đồ hoạ Three.js**: bản đồ 3D nhìn chéo từ trên (camera trực giao, isometric), nhà phố cổ low-poly, xe máy chạy mượt giữa hai ngã trong 400ms. Chọn ngã bằng Raycaster; vùng bấm quanh mỗi ngã ≥ 64px trên màn hình. Thanh xăng là HTML phủ trên canvas cho chữ sắc nét.

**Chỉ số ghi thêm**: số bước thực tế / tối ưu, số lần "Đi lại", thời gian suy nghĩ trước bước đầu tiên.

## Kỹ thuật: web + Three.js

Dùng Vite + TypeScript + Three.js. Phần đồ hoạ chỉ là lớp vẽ; logic game viết thuần TypeScript tách riêng, để test được không cần trình duyệt.

### Cấu trúc thư mục

```
src/
  core/          # vòng lượt, staircase, chấm điểm, lưu IndexedDB
  games/
    fruit-stall/ # logic.ts (sinh đề, chấm) + scene.ts (Three.js) + levels.json
    lanterns/
    koi/
    color-word/
    shipper/
  ui/            # HTML: nút to, đồng hồ, màn kết quả, hướng dẫn
  assets/        # mô hình .glb low-poly, âm thanh
```

### Hợp đồng chung cho mỗi game

```ts
interface GameLogic<Q, A> {
  makeTrial(level: number): Q;          // sinh đề theo cấp
  check(q: Q, a: A): boolean;           // chấm đúng/sai
}
interface GameScene<Q> {
  show(q: Q): Promise<void>;            // vẽ đề bằng Three.js
  feedback(correct: boolean): Promise<void>;
  dispose(): void;                      // giải phóng geometry, texture
}
```

### Cấu hình cấp độ (ví dụ Quầy Trái Cây)

```json
{ "durationSec": 60, "upAfter": 3, "downAfter": 2,
  "levels": [
    { "n": 1, "responseMs": 4000, "fruitKinds": 4, "lureRate": 0 },
    { "n": 1, "responseMs": 3500, "fruitKinds": 5, "lureRate": 0.05 }
  ] }
```

### Hiệu năng và hiển thị

- Mục tiêu 60 khung hình/giây trên laptop cũ và máy tính bảng tầm trung; mỗi cảnh dưới 50 draw call, dùng InstancedMesh cho cá, đèn lồng, nhà.
- `renderer.setPixelRatio(Math.min(devicePixelRatio, 2))` và tự co cảnh theo khung hình.
- Nếu trình duyệt không có WebGL, hiện thông báo dễ hiểu thay vì màn trắng.
- Chữ, nút và đồng hồ vẽ bằng HTML/CSS phủ lên canvas, không vẽ trong Three.js, để sắc nét và phóng to được.
- Đo thời gian phản ứng bằng `performance.now()` tính từ khung hình đề hiện ra (sau `requestAnimationFrame`), không tính từ lúc gọi hàm vẽ.

### Thứ tự làm đề xuất

1. Khung `core` + Quầy Trái Cây (game đơn giản nhất, kiểm chứng cả vòng lượt).
2. Màu hay Chữ và Đàn Cá Chép (dùng lại gần hết khung).
3. Đèn Lồng Phố Cổ (nhập nhiều chạm, xoay lưới).
4. Shipper Phố Cổ (sinh màn + giải tối ưu, phức tạp nhất).
5. Màn hình trang chủ, bài tập hằng ngày và biểu đồ 5 kỹ năng.

### Việc còn mở

- Ngưỡng quy đổi điểm năng lực cần thử với 5–10 người lớn tuổi thật rồi mới chốt.
- Các số thời gian trong bảng cấp độ là ước lượng ban đầu, cần chỉnh sau khi thử.

---
Bản gốc (Claude Doc): https://claude.ai/artifact/8ikCJiDeqLNpCgNDZui59K

Ghi chú khi làm thực tế (06/12/2026): đã dùng JavaScript + esbuild thay cho Vite/TypeScript; bỏ giọng đọc theo yêu cầu; Màu hay Chữ dùng nút hình + số phím, không có chữ; xem `note.md` ở gốc dự án.
