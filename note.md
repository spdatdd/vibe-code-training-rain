# App rèn luyện não – bản web (Three.js)

Người dùng: người lớn tuổi. Mở `index.html` (nhấp đúp) để chọn game; chạy offline.

## Cấu trúc
- `index.html` + `src/home/main.js`: trang chủ: lưới trò chơi theo thể loại, trò trả phí có ổ khoá.
- `tien-bo.html` + `src/home/progress.js`: 5 thanh kỹ năng + đường điểm 4 tuần.
- `<game>.html` + `dist/<game>.js`: bản đóng gói từng game (gồm Three.js).
- `lib/`: Three.js r187 tải về (MIT, `lib/LICENSE`), không dùng CDN.
- `src/core/`: phần dùng chung
  - `engine.js`: trạng thái ván, staircase (đúng 3 lên / sai 2 xuống, game tự đổi được), điểm = 10 × cấp × hệ số chuỗi (≤1,5), kết quả "gần đúng" (nửa điểm, giữ cấp), tổng kết.
  - `clock.js`: đồng hồ có tạm dừng, chờ nút/phím/hết giờ lượt.
  - `runner.js`: dựng giao diện chung, vòng lượt, màn kết quả. Mỗi game chỉ khai báo levels, makeTrial, buttons, check, present... Game cần nhập liệu riêng (chạm trên cảnh 3D) dùng `collect`; game tính theo lượt dùng `config.maxTrials`.
  - `catalog.js`: màu, hình SVG, kỹ năng, mẹo của 5 game.
  - `stats.js`: số liệu trang Tiến bộ (chỉ số kỹ năng = cấp cao nhất TB 5 ván ×10, điểm 4 tuần, số ngày có chơi).
  - `store.js`: lưu localStorage (khoá `ren-luyen-nao:<game>`), âm báo, kiểm tra WebGL.
- `src/games/quay-trai-cay/`: n-back (1 → 2 từ cấp 7).
- `src/games/mau-hay-chu/`: Stroop, chọn màu mực; nút là hình + số phím, không chữ; cấp 10 xáo nút.
- `src/games/dan-ca-chep/`: flanker, cá giữa; từ cấp 8 cá đỏ = theo hướng cả đàn.
- `src/games/den-long/`: nhớ mẫu đèn, 10 lượt không tính giờ; từ cấp 7 lưới xoay. Thiếu/thừa 1 đèn = gần đúng.
- `src/games/shipper/`: lấy–giao hàng, 3 màn/ván. `logic.js` có `arrive()` (luật đi) dùng chung cho game và bộ giải BFS tối ưu; loại màn mà đi tham lam đã tối ưu (cấp ≥5).
- `src/games/chim-se/`: subitizing, chọn cành nhiều chim hơn; màn dọc xếp cành trên/dưới.
- `src/games/the-bai/`: task switching, nền trời chẵn/lẻ, nền đất lớn/nhỏ hơn 5; cấp ≥6 đổi luật ngẫu nhiên.
- `src/games/cho-phien/`: nhớ tên + món của khách (gặp rồi hỏi), 12 câu, không tính giờ.
- `src/games/nga-tu/`: theo dõi nhiều xe, gạt mũi tên ở ngã rẽ; 5 đợt xe, đúng ≥ nửa = gần đúng.
- `src/games/gach-hoa/`: xếp mảnh polyomino kín khung; `Board` (logic) xử lý đặt/xoay/gợi ý; dùng gợi ý = gần đúng.
- `src/core/scene3d.js`: BaseScene dùng chung cho 5 game mới (renderer, camera tự lùi khi màn dọc, animate, textSprite, toScreen).
- Thêm `#debug` vào URL đèn lồng/shipper/ngã tư/gạch hoa để lộ `window.__scene` khi kiểm thử.

## Build
Sửa `src/` rồi chạy `build.cmd` (cần Node.js). Thêm game mới: thêm tên vào vòng `for` trong `build.cmd`, tạo `<game>.html`, thêm mục vào `src/core/catalog.js`.

Chơi thử "Ví dụ": lần đầu mỗi game (cờ `practiced`), hoặc nút "Xem ví dụ trước"; số lượt `config.practice` (mặc định 3), gợi ý sai qua `game.hint`. Điểm bay: `game.pointAt` (tuỳ chọn), mặc định giữa màn.

## Lịch sử
- 2026-12-06: prototype Quầy Trái Cây; bỏ giọng đọc theo yêu cầu.
- 2026-12-06: tách core, thêm Màu hay Chữ và trang chủ. Test logic cả 2 game đạt; chạy Chromium không lỗi.
- 2026-12-06: thêm Đàn Cá Chép, Đèn Lồng Phố Cổ, Shipper Phố Cổ → đủ 5 game MVP. Test logic đạt; chạy Chromium (desktop + điện thoại) không lỗi.

- 2026-12-06: làm 6 việc giao diện (bài tập hôm nay, màu/hình thẻ, kết quả gọn + mẹo, điểm bay, chơi thử, màn Tiến bộ). Test logic + daily đạt; Chromium không lỗi.
- 2026-12-06: thêm 5 game: Đàn Chim Sẻ, Thẻ Bài Hai Luật, Chợ Phiên, Ngã Tư Xe Máy, Ghép Gạch Hoa → đủ 10 game (2 game/kỹ năng). Bài tập hôm nay chọn 3 kỹ năng khác nhau; Tiến bộ gộp theo kỹ năng. Test logic đạt; Chromium không lỗi.
- 2026-12-06: giao diện kiểu iOS 26 (Liquid Glass: lớp .glass mờ nền, nút viên thuốc, thanh tab nổi), icon app cho từng game (`appIcon()` trong catalog.js, tên ngắn `short`), trang chủ thành lưới icon + huy hiệu kỷ lục. Meshy tạm dừng: `tools/meshy-gen.mjs` (tự chạy trong CMD, cần .env).
- 2026-12-06: màn Cài đặt (`cai-dat.html`, `src/core/settings.js`): cỡ chữ (zoom phần giao diện, không zoom canvas), tương phản cao (lớp `hc`), âm thanh, chế độ chậm (`timeScale()` ×1,5 thời gian trả lời, chim/đèn hiện lâu hơn, xe chậm hơn).

## Còn lại
Ẩn số cấp trên HUD (đang cân nhắc); IndexedDB; thử với người lớn tuổi thật để chỉnh thời gian.

## 2026-12-06 – Animation
- Hiệu ứng chung (runner.js + style.css): lấp lánh khi đúng (sparkle), "Lên cấp" có sao, rung #stage khi sai, điểm đếm dần + 1–3 sao ở kết quả (≥85% 3 sao, ≥60% 2 sao).
- Chuyển màn: bảng kính trượt lên, nút trả lời hiện dần, nút lún khi bấm, icon nảy, ô game hiện lần lượt.
- Cài đặt "Hiệu ứng: Nhiều/Ít" (settings.motion, mặc định theo prefers-reduced-motion); html.less-motion tắt hoạt cảnh trang trí; motionAmp() = 1 / 0.3 cho cảnh 3D.
- Chuyển động nền: trái cây bồng bềnh, cá nhấp nhô + lá sen + gợn nước, đèn lồng đung đưa/phập phồng, xe shipper rung, biển Màu hay Chữ khẽ lắc, chim gật đầu + lá rung + mây trôi (BaseScene.addClouds), lá bài bồng bềnh, khách chợ nhún, xe Ngã Tư nảy, mảnh gạch đang chọn nổi lên.

- 2026-12-06: Chuyển sang làm việc trực tiếp trên thư mục máy (C:\Users\dat\Documents\Vibe code\app rèn luyện trí não). Đã chép bản mới nhất (iOS 26 + Cài đặt + animation) vào máy; giữ nguyên .env, lib/, docs/, tools/.
- 2026-12-06: Màn chờ khi mở game: #loader có sẵn trong 10 <game>.html (🧠 + "Đang chuẩn bị…", script nhỏ trong <head> bật less-motion/hc sớm), style .loader* cuối style.css, runner.js loaderShowGame() đổi sang icon+tên game, loaderHide() mờ dần sau 2 frame.
- 2026-12-06: Sắp xếp thư mục: 10 trang game chuyển vào games\ (dùng ../style.css, ../dist/), link trong runner.js và home/main.js đã sửa; TAI-LIEU.md vào docs\; xoá quay-trai-cay\ (prototype cũ) và tools\ (Meshy). Chạy thử 13 trang không lỗi.
- 2026-12-07: Model Meshy: tools\meshy-gen.mjs (tự chờ khi gặp giới hạn 10 task, 429) + tools\models.json (17 model). File gốc ở assets\models\raw\, bản nén (texture 512px JPEG) ở assets\models\*.glb, nhúng vào bundle bằng esbuild --loader:.glb=binary (file:// không fetch được). src\core\models.js: preloadModels/getModel/setModelColor, GLTFLoader ở lib\jsm\ (three r187, alias three=./lib/three.module.js). runner.bootGame nạp model khi màn chờ còn hiện; thiếu model thì cảnh dùng hình dựng sẵn. Đã thay: trái cây + quầy (Quầy Trái Cây), quầy (Chợ Phiên), koi + lá sen, đèn lồng, quán/nhà/xe (Shipper), xe (Ngã Tư), chim sẻ + cây. Thanh long đã làm lại (thanh-long.glb).

## 2026-12-07 – Làm lại animation 10 game (sống động hơn)
- `src/core/fx.js`: bộ hoạt cảnh chung — `popIn/popOut` (hiện ra có đà), `dropIn` (rơi + nảy), `pulse`, `hop` (nhún lấy đà → bay lên vươn người, xoay → chạm đất nhún), `shakeNo` (lắc đầu nhẹ), `swing` (đung đưa), `burst` (pháo giấy / tia nước, có trọng lực), `ripple` (vòng sóng), `celebrate`. Biên độ theo `motionAmp()`; "Hiệu ứng: Ít" thì ít hạt, không xoay vòng. Vật đang chạy hoạt cảnh có `userData.busy` → vòng chuyển động nền bỏ qua (`isBusy`).
- Từng game: Trái Cây (trái rơi xuống đĩa nảy, trái cũ lăn đi; đúng nhảy xoay + pháo giấy, sai lắc đầu) · Màu hay Chữ (lật có đà; đúng phồng + pháo giấy 2 góc, sai đung đưa) · Cá Chép (dấu + bật ra, cá trồi lên có gợn nước; đúng cá giữa nhảy lộn + té nước, đàn bơi đi; sai lắc đầu, đàn giật lùi) · Đèn Lồng (lưới mới thả xuống theo đường chéo, đèn sáng phồng, tắt dần; kết quả nảy lần lượt + sao, nhầm lắc, sót vòng cam bật ra; đúng hết pháo giấy) · Shipper (bản đồ trồi lên, quán/nhà mọc lần lượt, xe rơi xuống; xe quay đầu mượt, nghiêng khi cua; lấy hàng thùng bật lên, giao hàng nhà nảy + pháo giấy màu đơn) · Chim Sẻ (chim sà xuống đậu, bay tán loạn vỗ cánh; phản hồi ở cây được chọn) · Thẻ Bài (lật nhấc lên có đà; đúng bật lên + pháo giấy, sai đung đưa) · Chợ Phiên (khách bước vào quay mặt chào, bảng tên/bong bóng bật ra, quay người bước đi; đúng nhảy xoay, sai lắc đầu) · Ngã Tư (bản đồ trồi lên, nhà/mũi tên bật ra; mũi tên quay mượt; xe chạy vào nhà; mái nhà nảy/lắc) · Gạch Hoa (khay bật ra lần lượt, mảnh đặt rơi xuống + bụi gạch, xong khung làn sóng từ giữa ra).
- Giữ công bằng tính giờ: phần hiện kích thích ngắn (cá 140ms, chim 170ms, biển/thẻ ~230ms) và present chỉ resolve khi đã nhìn rõ.
- Đã cho 10 game tự chơi ~15 giây trong Chromium (server tĩnh): không lỗi.

## 2026-12-07 – Chuyển động cá, chim giống thật
- `src/core/creature.js`: model Meshy là khối tĩnh (không xương) nên uốn đỉnh lưới trong shader (`onBeforeCompile`), toạ độ gốc .glb (cạnh dài ≈ 1,9, đầu hướng +z).
  - `fishRig(model)`: sóng uốn chạy từ đầu ra đuôi, biên độ tăng dần về đuôi (kiểu cá chép); `freq`/`amp` = nhịp/độ quẫy; uniform `uCurl` (uốn chữ C), `uArch` (cong lưng khi nhảy), `uFin` (vây ngực chèo).
  - `birdRig(model)`: vùng đầu xoay quanh cổ (`uHeadYaw`, `uHeadPitch` = mổ), vùng đuôi vểnh (`uTail`).
  - `addWings(parent, …)`: đôi cánh rời (hình lông vũ, đầu cánh đậm) gắn ở vai, ẩn khi đậu, xoè/vỗ khi bay; `flapAngle(phase)`.
- Đàn Cá Chép: cá luôn uốn lượn + đầu lắc theo nhịp đuôi, trôi tới lui nhẹ; đàn trôi thì quẫy nhanh hơn; trồi lên từ đáy (màu đục → rõ). Đúng: quẫy lấy đà → vọt khỏi nước theo parabol (ngóc đầu rồi chúi, lưng cong) → té nước 2 lần → lặn xuống tối dần; đàn quay đi bơi nhanh. Sai: cả đàn giật mình kiểu cá thật (uốn chữ C rồi phóng đi, chậm dần).
- Đàn Chim Sẻ: khung chim g → yaw (3/4) → pose (gốc ở chân). Sà xuống 200ms: vỗ cánh, chúi đầu, gần tới ngóc đầu xoè cánh hãm, chạm cành xếp cánh + nhún. Đậu: quay đầu giật cục, mổ, vẫy đuôi (vểnh nhanh hạ chậm), thở, thỉnh thoảng nhảy tại chỗ quay ngược đầu. Cất cánh: hụp lấy đà, quay về hướng bay, vỗ cánh dồn dập, bay xiên lên nhấp nhô, lệch nhau vài chục ms.
- Mẹo kiểm thử: chạy trang game trong iframe có script làm chậm `performance.now`/`requestAnimationFrame`/`setTimeout` (×0,15) để chụp được từng pha.

## Icon thay chữ + chú thích ngắn (07/12/2026)
- Phần lớn chữ đã thay bằng icon (HUD, nút, màn kết quả, tab, cài đặt). Mỗi icon vẫn có `aria-label` và `title`.
- Dưới icon có thêm chú thích 1–2 từ: `<small class="cap">` (helper `cap()` trong runner.js).
  - Nút trả lời tự lấy chú thích từ `label` của game, nên `label` cần ngắn (vd. 'Lùi', 'Xoay', 'Nhỏ').
- Câu nhắc của mỗi game là icon kèm vài chữ, vd. '🎨 Chữ màu gì?'.
- Màn hẹp (≤600px): `#prompt` dùng chữ 20px để không che bàn chơi. Trạng thái Shipper bỏ thanh ▮▯, chỉ còn '⛽ a/b'.
- Vẫn để chữ: hướng dẫn cách chơi, mẹo, tên game, tên kỹ năng.

## Đồng hồ (clock.js)
- Mỗi khung hình vẫn được tính đủ thời gian, trừ khi hai khung cách nhau quá 1,5 giây (lúc ẩn tab hoặc máy ngủ) thì bỏ qua.
- Trước đây mỗi khung bị giới hạn tối đa 100ms, nên ở 1–3 hình/giây đồng hồ chạy chậm hơn thật.
- Khi tab bị ẩn, game tự tạm dừng (visibilitychange trong runner.js).

## Chống che màn chơi (quét 10 game, 07/12/2026)
- Thêm tuỳ chọn `height` trong BaseScene (scene3d.js) để camera lùi đủ xa, thấy hết chiều cao cảnh khi màn gần vuông. Trước đây camera chỉ căn theo chiều rộng.
  - Đang dùng ở: the-bai (15), cho-phien (16), chim-se (14, chỉ màn dọc), nga-tu (23).
- den-long: lưới đèn chiếm 50% chiều cao (trước 62%).
- shipper: bản đồ thu nhỏ (0.8) và hạ thấp một chút (`lift`).
- Chế độ thử: HUD chỉ còn nút Dừng và dồn sang phải, không đè nhãn "Thử".
- Màn hẹp: nút trả lời không xuống dòng (26px); câu nhắc được rút ngắn cho vừa một dòng.

## Gạch Hoa: kéo thả (07/12/2026)
- Nhấn giữ một mảnh rồi kéo (trên 10px) để kéo. Lúc kéo, mảnh hiện đúng cỡ ô và hít vào lưới khi ở gần khung. Thả ra sẽ gọi `onTap({drop, at})`.
- `Board.placeAt(id, at)`: đặt theo góc mảnh, cho lệch 1 ô.
- Thả trong khung mà không vừa: kêu "bíp", mảnh về chỗ cũ.
- Kéo mảnh đã đặt ra ngoài khung: lấy mảnh ra. Thả ngoài khung một mảnh đang ở khay: không có gì xảy ra.
- Nhấn rồi thả mà không kéo vẫn là chạm như cũ (chạm chọn mảnh, chạm ô để đặt).
- Canvas đặt `touch-action: none` để kéo trên điện thoại không cuộn trang.
- Đã tắt viền nét đứt gợi ý (`outline: false`) ở mọi cấp.

## 4 game mới: Toán + Ngôn ngữ (07/12/2026)
App có 14 game và 7 kỹ năng: thêm 🔢 Toán và 📖 Ngôn ngữ (catalog.js, SKILL_ICONS). Trang chủ, Tiến bộ và bài tập hằng ngày tự lấy danh sách từ GAMES.
- **thoi-tien (Thối Tiền Ở Chợ)**, 90 giây: thẻ giá và tờ tiền khách đưa, chọn số tiền thối lại.
  - Cấp 1–2: giá chẵn 5 nghìn. Cấp 6 và 10: có 500 đồng. Cấp 9–10: mua 2 món.
  - Đáp án nhiễu lệch 500 / 1 nghìn / 5 nghìn / 10 nghìn.
- **can-dia (Cân Đĩa)**, 60 giây: so tổng số ký hai đĩa.
  - Cân giữ thăng bằng tới khi trả lời, rồi nghiêng và hiện tổng.
  - Từ cấp 6 có nút "= Bằng".
  - 50% số lượt bên ít bao lại nặng hơn, để người chơi phải cộng chứ không đoán theo số bao.
- **ghep-tieng (Ghép Tiếng)**, 60 giây: 50 từ hai tiếng.
  - 3 tiếng sai mỗi từ được chọn tay; đã loại các cặp vô tình thành từ thật (cây sữa, xe cơm, bánh gối).
  - Không lặp từ trong một ván.
- **tuc-ngu (Tục Ngữ Khuyết Chữ)**, 90 giây: 41 câu tục ngữ, ca dao, chia 3 độ khó.
  - Chữ sai tránh các chữ đồng nghĩa hoặc dị bản.
  - Chữ trên cuốn thư tự co để mỗi câu thơ nằm một dòng.
- Dùng chung:
  - `canvasPlane()` và `wrapWords()` trong scene3d.js.
  - runner gọi `game.buttons(s, trial)` (thêm trial), để nút thay đổi theo từng lượt.
- Các game mới đều có `#debug` (window.__scene) để thử cảnh.

## Chuyển sang tiếng Anh (07/12/2026)
- Toàn bộ chữ người chơi nhìn thấy (trang chủ, Tiến bộ, Cài đặt, khung game, 14 game) đã chuyển sang tiếng Anh; `lang="en"`.
- Bản tiếng Việt trước khi chuyển (thư mục `backup-vi/`) đã xoá khỏi repo; xem lại bằng `git show 5c7b0ab:backup-vi/<file>`.
- Chú thích trong code vẫn là tiếng Việt. Tên file / key game / khoá localStorage giữ nguyên nên điểm cũ không mất.
- Thối Tiền → "Making Change": tính bằng cent (đô la Mỹ), fmt 1550 → "$15.50"; tờ $10/$20/$50/$100; cấp 8 lẻ 25 cent.
- Cân Đĩa → "Balance Scale": "ký" → "kg".
- Ghép Tiếng → "Compound Words": 50 từ ghép tiếng Anh (sun + flower...), chữ sai là danh từ không ghép thành từ.
- Tục Ngữ → "Finish the Proverb": 41 câu tục ngữ tiếng Anh, 3 mức khó.
- Kỹ năng: Speed, Memory, Attention, Flexibility, Problem Solving, Math, Language. Thứ: Su Mo Tu We Th Fr Sa.

## Phân nhóm trò chơi (07/12/2026)
- Trang chủ: mục Games chia theo 7 kỹ năng (Speed, Flexibility, Memory, Attention, Problem Solving, Math, Language), mỗi nhóm là một thẻ có icon, tên, số game và viền màu; màn ≥900px xếp 2 cột (src/home/main.js `renderCards`, style.css `.group`).

## Model Meshy đợt 2 (07/12/2026)
- 4 model mới (tools/models.json, tạo bằng `node tools\meshy-gen.mjs <ten>`, tốn 60 credit, còn 161): bao-gao (bao tải), ban-go (bàn gỗ), may-tinh-tien (máy tính tiền), chau-cay (chậu cây).
- Nén: `npx @gltf-transform/cli resize assets/models/raw/<ten>.glb assets/models/<ten>.glb --width 512 --height 512`. (Thư mục `assets/models/raw/` đã xoá khỏi repo 2026-12-10 và nằm trong .gitignore; lấy lại file gốc bằng `git checkout 5c7b0ab -- assets/models/raw`. Thiếu raw thì meshy-gen/meshy-rig sẽ tải lại và tốn credit.)
- src/core/models.js thêm `fitModel(name, { w|h, top|bottom, x, z })`: thay khối dựng sẵn bằng model mà giữ đúng chỗ; null nếu thiếu model → cảnh dùng khối cũ.
- Cân Đĩa: bàn gỗ + bao tải cao 1.2 có nhãn số kg. Thẻ Bài: bàn gỗ + 2 chậu cây. Ghép Từ: bàn gỗ. Thối Tiền: máy tính tiền góc phải quầy.
- Không thay: thẻ bài, cuốn thư, biển chữ, gạch hoa, miếng gỗ chữ (chữ/hình thay đổi khi chơi). Màu hay Chữ không thêm cây/vật màu để không gây nhiễu màu.

## Người Meshy cho Chợ Phiên (Market Regulars, trước là Market Faces)
- 4 model: nguoi-nonla, nguoi-mu, nguoi-toc-den, nguoi-toc-bac (mỗi kiểu mũ/tóc một model), 60 credit, còn 101.
- Áo được tạo màu vàng chanh; `recolorShirt` trong cho-phien/scene.js dùng shader thay vùng vàng-xanh bằng màu áo của người (6 màu SHIRTS).
- Thiếu model thì makePerson tự dựng khối như cũ. Lời nói đổi thành "Buys: ...". Có `#debug` → window.__scene.
- Đi bộ: 4 người đã gắn xương bằng `node tools/meshy-rig.mjs <ten...>` (5 credit/model, cần "taskId" trong tools/models.json; còn 81 credit). File gốc raw/<ten>-walk.glb, nén thành assets/models/<ten>.glb. (Đã xoá tools meshy-gen/meshy-rig/models.json 2026-12-10; lấy lại bằng `git checkout 5d7a28e -- tools/meshy-gen.mjs tools/meshy-rig.mjs tools/models.json`.)
- models.js: model có xương được sao bằng SkeletonUtils; `getClips(ten)` trả clip hoạt ảnh. Chợ Phiên dùng AnimationMixer: khách bước vào (1,5 giây), chậm dần, quay mặt ra; lúc đi thì quay trái bước ra. Đứng yên = trọng số clip 0 (tư thế gốc).
- Sửa lỗi trượt chân: vị trí đi theo `walkPath` (tăng tốc → đi đều 5 đơn vị/giây → giảm tốc), tốc độ phát clip = vận tốc / tốc độ bước. Tốc độ bước đo tự động cho từng model (`measureStride`, mũi chân lúc chạm đất). Đo lại: chân trụ trượt ~0.15 đv/s so với 0.5–18 trước đó.

## 28 game mới – đủ 42 game như Lumosity (07/12/2026)
Lumosity ghi "40+ games" → thêm 28 game, tổng 42. Mỗi game dựa trên một bài test nhận thức công khai, không chép game của Lumosity.
- Khung chung (mới):
  - `src/core/board.js`: `BoardScene` là bảng giá vẽ có mặt canvas. Có `paint`, `flip`, chạm → toạ độ pixel và feedback. `boardGame(game)` tạo sẵn createScene/present/feedback/clear.
  - `src/core/draw2d.js`: hàm vẽ 2D (txt, shape, arrow, grid, hit…) và hàm ngẫu nhiên nhận `rnd`, nên test được bằng Node.
  - `src/core/collect.js`: `tapOnce` / `tapMany` chờ chạm ô hoặc bấm nút.
- Danh sách game:
  - Tốc độ: dom-dom, khac-biet, bat-den, cap-doi.
  - Trí nhớ: chen-tra, so-dien-thoai, buoc-da, da-thay, lat-the.
  - Chú ý: tim-do, tam-nhin, dem-hat, doi-khac.
  - Linh hoạt: so-lon, luat-an, chi-huong, nguoc-chieu.
  - Giải quyết vấn đề: truot-o, ai-cao, tiep-theo, chong-dia.
  - Toán: dung-sai, dau-phep, tong-dich.
  - Ngôn ngữ: xao-chu, dong-nghia, chinh-ta, lac-loai.
- Mỗi game có `src/games/<key>/logic.js` (thuần, test bằng Node) và `main.js`, cộng với `games/<key>.html`. Key đã thêm vào catalog.js và build.cmd.
- Kiểm tra:
  - Script test logic chơi đúng hết → phải lên level 10, và chơi sai ở mọi level → phải bị chấm sai.
  - Truot-o dùng bảng BFS từ đích (sâu 24) lưu cache, nên không chậm.
  - Đã mở cả 28 trang trên trình duyệt: không lỗi console.

## Song ngữ: tiếng Việt mặc định + English (08/12/2026)
- `src/core/i18n.js`: `LANG` đọc 1 lần lúc tải trang từ `settings.lang` (mặc định `'vi'`), `VI`, `tr(en, vi)`, `localizeDom()`.
  Đổi ngôn ngữ ở Cài đặt (nhóm 🌐 Ngôn ngữ) → trang tải lại. Test node đặt `globalThis.__LANG = 'en'|'vi'` trước khi import.
- Chuỗi ngắn: `tr('English', 'Tiếng Việt')` ngay tại chỗ. Dữ liệu dài: `X = VI ? X_VI : X_EN`
  (thoi-tien ITEMS/LEVELS tiền VND, tuc-ngu PROVERBS, ghep-tieng WORDS, xao-chu WORDS, dong-nghia SYN/ANT/FILL/NEAR,
  chinh-ta PAIRS (s/x, ch/tr, d/gi/r, l/n, hỏi/ngã), lac-loai CATS/NAME).
- HTML tĩnh: `data-vi` (thay innerHTML), `data-vi-label` (aria-label + title), `data-vi-title`; `localizeDom()` áp khi VI.
- `catalog.js`: `GAMES_EN` + `VI_TEXT[key] = [short, title, tips]`; `ICON_VI` đổi chữ trong icon (ĐỎ, đ, áo, È-O-M, to/lớn).
  Tên tiêu đề game lấy từ catalog (`titleOf` trong runner) nên `title` trong logic chỉ là dự phòng.
- Khoá kỹ năng giữ tiếng Anh nội bộ, hiển thị qua `skillName()`.
- xao-chu tiếng Việt: từ có dấu cách (BÚP BÊ); chữ cái = ký tự có dấu, dấu cách không tính, ô trống hiện chỗ cách; `bare()` bỏ dấu cách khi so.
- Game mới: nhớ bọc mọi chữ người chơi thấy bằng `tr()` và thêm dòng vào `VI_TEXT`.

## APK Android (Capacitor 9, 08/12/2026)
- `package.json` + `capacitor.config.json` (appId `com.renluyennao.app`, webDir `www`). `tools/copy-www.mjs` chép *.html, style.css, games/, dist/ vào `www/` (không commit).
- `android/app/src/main/java/com/renluyennao/app/MainActivity.java`:
  - Toàn màn hình: ẩn thanh trạng thái + điều hướng (vuốt mép hiện tạm), ẩn lại khi quay về app/đóng hộp thoại. Phần tai thỏ do SystemBars của Capacitor chừa ra (nền đen). Phải đặt `plugins.SystemBars.hidden: true` trong `capacitor.config.json`, nếu không plugin này sẽ hiện lại thanh trạng thái sau `onCreate`.
  - Vào nền: bấm Dừng ván đang chơi + `webView.onPause()` (dừng vẽ, âm thanh; KHÔNG dùng `pauseTimers()` vì nó dừng cả WebView quảng cáo, nút đóng không hiện); quay lại vẫn ở màn Tạm dừng.
  - Nút Back: đang chơi → tạm dừng; trang chủ → hộp thoại "Thoát ứng dụng?" (theo ngôn ngữ trong Cài đặt); trang khác → quay lại.
- Icon: nguồn ở `assets/icon/` (art.svg.part). `python assets/icon/build-icon.py` vẽ lại PNG bằng Chrome rồi tạo mipmap + splash; `--android-only` chỉ tạo mipmap + splash từ PNG có sẵn (notebook Colab chạy bước này trước khi build). Web dùng `icon.svg`/`icon-512.png` (favicon, tiêu đề trang chủ, màn chờ game).
- Build: cần Android Studio (JDK + SDK). `build.cmd` → `npm run apk` → `android/app/build/outputs/apk/release/app-release.apk` (bản release: R8 thu gọn code + tài nguyên, ký bằng debug.keystore nên SHA-1 không đổi). Hoặc `npm run open` rồi Build > Build APK.
eleasepp-release.apk` (bản release: R8 thu gọn code + tài nguyên, ký bằng debug.keystore nên SHA-1 không đổi). Hoặc `npm run open` rồi Build > Build APK.

## Khoá game trả phí + Google web (17/12/2026)
- `src/core/premium.js`: mỗi kỹ năng mở 2 trò đầu trong catalog, còn lại `isLocked()` → thẻ có 🔒, chạm mở `showPaywall()`. Mở thẳng `games/<key>.html` của trò khoá thì runner đưa về `index.html?khoa=<key>`.
- `src/core/billing.js`: gói tháng 49.000đ qua Google Play Billing (`@capgo/native-purchases`). Mã sản phẩm `premium_monthly`, gói cơ bản `monthly`, phải tạo trùng trên Play Console. Trạng thái lưu `store('premium')` = { active, checkedAt }, hỏi lại Google Play mỗi lần mở trang chủ/Cài đặt; quá 35 ngày không hỏi được thì khoá lại. Kiểm tra trên máy, chưa có máy chủ xác minh. Web không mua được, nút dẫn sang Google Play. Có gói thì `ads.js` không hiện quảng cáo nào.
- Trang chủ tiêu đề nhóm ghi "· mở 2/N"; CSS thẻ khoá + bảng thanh toán ở cuối `style.css`.
- `src/core/googleWeb.js` + `google-web-client.json` (clientId Web, để trống = ẩn thẻ; chỉ hiện tên, không đồng bộ tiến trình): trang Cài đặt bản web có thẻ "Tài khoản Google" (Google Identity Services, lưu `store('google-user')` trên máy); app Android vẫn dùng thẻ Firebase cũ.


- Plugin `@capacitor-firebase/authentication` + `firestore` 8.7 (dùng được với Capacitor 9). `android/variables.gradle`: `rgcfaIncludeGoogle = true`.
- `src/core/cloud.js`: gọi plugin native bằng `registerPlugin` (không kéo Firebase Web SDK vào bundle). Chỉ chạy trong app Android; trên trình duyệt thẻ tài khoản ẩn, app vẫn offline như cũ.
  - Document `brainTraining/{uid}` = { email, displayName, progress, updatedAt }; progress = mọi khoá game (bỏ tiền tố `ren-luyen-nao:`). Cài đặt không đồng bộ (mỗi máy một kiểu).
  - Đồng bộ = đọc cloud → gộp (`src/core/merge.js`) → lưu máy → ghi đè cloud. Khi: mở trang chủ / Tiến bộ / Cài đặt, 1 giây sau khi xong ván, bấm "Đồng bộ ngay", vừa đăng nhập.
  - Gộp: lịch sử theo `date` (≤30), kỷ lục cao nhất, cấp bắt đầu theo bên có ván mới nhất. Test: `npm run test:merge`.
  - Lỗi Credential Manager "No credentials" → thử lại `useCredentialManager: false`.
- Cài đặt: thẻ "☁️ Tài khoản Google & đồng bộ" (đăng nhập, avatar/tên/email, lần đồng bộ cuối, Đồng bộ ngay, Đăng xuất).
- `firestore.rules` + `firebase.json`: chỉ chủ tài khoản đọc/ghi. Dùng chung project với app khác → chỉ chép khối `match /brainTraining`.
- Build: `tools/build.mjs` (esbuild, danh sách game lấy từ games/*.html) thay vòng for trong build.cmd; `npm run build`. `package.json` có `"type": "module"`.
- 2026-12-10: Three.js đóng riêng một lần vào `dist/three.js` (gán `window.__three`), gói game trỏ tới đó thay vì nhúng lại (plugin `shared-three` trong tools/build.mjs). `dist/` từ 44 MB còn 14 MB. Mỗi `games/<key>.html` phải có `<script src="../dist/three.js">` trước gói game; game mới import thêm module trong `lib/` thì thêm vào `SHARED`.
- `build_apk_colab.ipynb`: clone repo `spdatdd/vibe-code-training-rain`, cài SDK theo variables.gradle, giữ `debug.keystore` trên Drive (`MyDrive/ren-luyen-nao/`) để SHA-1 cố định, lấy `google-services.json` từ repo/Drive/tải lên.
- 2026-12-10: Google Play: đã tạo ứng dụng "Rèn luyện não" (com.renluyennao.app, Trò chơi, miễn phí) trên Play Console. Colab bước 3b tạo/lấy khoá tải lên `MyDrive/ren-luyen-nao/upload.jks` (alias `upload`, mật khẩu nhập bằng getpass, không lưu ở đâu) rồi bước 4 build thêm `RenLuyenNao.aab` (`bundleRelease`, ký bằng khoá tải lên qua biến UPLOAD_KEYSTORE/UPLOAD_KEYSTORE_PASSWORD). APK vẫn ký bằng debug.keystore để cài thử. `versionCode` lấy từ VERSION_CODE (yyMMddHH lúc build). Sau khi bật Play App Signing: thêm SHA-1 của khoá ký ứng dụng (Play Console → Kiểm tra tính toàn vẹn) vào Firebase, nếu không Đăng nhập Google lỗi trên bản tải từ Play.
- Cần làm trên Firebase Console: app Android `com.renluyennao.app`, bật Google sign-in, thêm SHA-1, tải `google-services.json`, tạo Firestore + publish rules.
cách

- 2026-12-17: AdMob: `src/core/ads.js` (banner thích ứng dưới thanh tab ở index/tien-bo/cai-dat; không có quảng cáo toàn màn hình hay video tự bật; chỉ chạy app Android, web không làm gì). Plugin `@capacitor-community/admob` 9.1 + SDK `ads-mobile-sdk` 1.7. App ID tạm dùng mã TEST trong `android/app/src/main/AndroidManifest.xml` (meta-data com.google.android.gms.ads.APPLICATION_ID) - thay mã thật rồi đổi `initializeForTesting:false` trong `src/core/ads.js`. CSS: `body.has-banner` nâng thanh tab bằng biến `--ad-offset`. Trang chơi game gỡ banner (`setupBanner(true)` → `removeBanner`; banner native sống qua các lần chuyển trang). Mở trang là chừa chỗ banner ngay theo chiều cao đã nhớ (`store('ad-height')`), banner còn từ trang trước thì dùng tiếp; đừng chờ `SizeChanged` rồi mới nâng thanh tab. Xin đồng ý UMP trước khi khởi tạo: cần tạo thông báo ở AdMob → Quyền riêng tư và thông báo trước khi đặt `TESTING = false`, nếu không quảng cáo thật sẽ không chạy.
- 2026-12-23: Màn bắt đầu chỉ hiện một câu (`src/core/brief.js`, thêm trò mới thì thêm dòng ở đây); `howto` đầy đủ nằm trong mục gập "Cách chơi". Cỡ chữ Lớn/Rất lớn: phóng 1.1/1.2 (trước 1.15/1.3). App Android đặt `textZoom = 100`, không nhân cỡ chữ hệ thống.
- 2026-12-23: Đã bỏ tính năng bài tập "Hôm nay" (khối trang chủ, `?bai-tap=1`, lịch 7 ngày, màn chúc mừng); tab đầu đổi tên thành Trang chủ. Các dòng cũ nhắc `daily` ở trên chỉ còn là lịch sử.
- 2026-12-23: Sửa theo đánh giá production:
  - Bảng mở khoá: Back (Android), Escape đóng bảng; giá trong app luôn lấy từ Google Play, không lấy được thì ẩn; có liên kết tới `cai-dat.html#dieu-khoan` / `#quyen-rieng-tu`. MainActivity đóng bảng qua nút `#pay-close`, đừng đổi id.
  - `src/core/owner.js`: tiến trình trên máy gắn với một tài khoản (`cloud-owner`). Đăng nhập tài khoản khác thì cất tiến trình cũ vào `cloud-stash:<uid>` và lấy lại khi người đó quay lại. Test chung trong `npm run test:merge`.
  - Cỡ chữ mặc định theo cỡ chữ hệ thống Android (`sys-font` do MainActivity ghi: ≥1,15 Lớn, ≥1,3 Rất lớn); vẫn giữ `textZoom = 100`. Chữ giao diện nhỏ nhất 14px.
  - Trượt Ô: số bước tối ưu tính bằng IDA* thay bảng BFS (hết khựng ở câu đầu).
