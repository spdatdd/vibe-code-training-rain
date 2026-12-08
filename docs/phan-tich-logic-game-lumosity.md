# Phân tích logic game rèn luyện não (tham khảo Lumosity)

06/12/2026 · Đạt

## Tổng quan Lumosity

Lumosity có hơn 40 mini-game ngắn (1–3 phút), mỗi game dựng trên một bài test tâm lý học nhận thức kinh điển rồi "khoác áo" trò chơi. Đây là điểm mấu chốt cần học: logic game = bài test khoa học + vỏ hình ảnh + độ khó thích ứng.

| Mục | Thông tin |
| --- | --- |
| Nhà phát triển | Lumos Labs |
| Lượt tải / đánh giá | 10M+ trên Google Play, 4,7 sao |
| Nhóm kỹ năng | Tốc độ, Trí nhớ, Chú ý, Linh hoạt, Giải quyết vấn đề, cộng thêm Toán và Ngôn ngữ |
| Onboarding | "Fit Test" 3 game ngắn để lấy điểm nền, so sánh với người cùng tuổi |
| Vòng lặp hằng ngày | Bài tập hằng ngày gồm 3 game do hệ thống chọn, chỉnh theo trình độ |
| Kiếm tiền | Freemium: bản miễn phí giới hạn số game/ngày; Premium mở toàn bộ game, chương trình cá nhân hoá và phân tích chi tiết |

Nguồn: [Google Play](https://play.google.com/store/apps/details?id=com.lumoslabs.lumosity), [trang Brain Training](https://www.lumosity.com/en/brain-training), [phân tích thiết kế của WPI](https://web.cs.wpi.edu/~rich/courses/imgd4600-c15/analyses/lumosity/index.html).

## Logic game theo từng nhóm kỹ năng

Mỗi nhóm dùng 2–3 "khuôn" bài test nhận thức. Bảng dưới đã rút ra cơ chế chung (không phụ thuộc hình ảnh của Lumosity), cách tăng độ khó và cách chấm điểm hợp lý. Phần độ khó và điểm là suy luận từ cách chơi, Lumosity không công bố công thức.

| Nhóm | Khuôn bài test gốc | Logic cốt lõi | Núm tăng độ khó | Chấm điểm |
| --- | --- | --- | --- | --- |
| Tốc độ | 1-back matching | Mỗi lượt hiện 1 hình, trả lời Có/Không: có giống hình trước không | Ít thời gian hơn, hình dễ nhầm hơn, lên 2-back | Đúng = +điểm × hệ số chuỗi; cả ván có đồng hồ 45–60s |
| Tốc độ | Subitizing (đếm nhanh) | Nhìn nhanh 2 nhóm vật, chọn nhóm nhiều hơn | Chênh lệch số lượng nhỏ hơn, thời gian hiển thị ngắn hơn | Đúng + thưởng phản xạ nhanh |
| Trí nhớ | Visual pattern span | Lưới ô, một số ô sáng vài giây rồi tắt, người chơi bấm lại đúng các ô | Thêm ô sáng, lưới lớn hơn, xoay lưới trước khi trả lời | Điểm theo số ô đúng × cấp; sai thì hạ cấp |
| Trí nhớ | Self-ordered pointing | Chọn mỗi vật đúng 1 lần, vị trí bị xáo sau mỗi lượt | Thêm vật, xáo mạnh hơn | Mỗi lượt đúng +điểm; chọn trùng = kết thúc vòng |
| Trí nhớ | Liên kết tên–mặt / yêu cầu | Nhớ thông tin gắn với nhân vật quay lại nhiều lần | Nhiều nhân vật, yêu cầu dài hơn | Điểm theo số cặp nhớ đúng |
| Chú ý | Flanker task | 5 mũi tên xếp hàng, chỉ trả lời hướng của con ở giữa | Nhiều lượt "nhiễu" ngược hướng, thêm luật đảo (theo màu) | Đúng × chuỗi, trừ khi sai |
| Chú ý | Multiple object tracking | Điều hướng nhiều vật chuyển động về đúng đích bằng cách gạt công tắc | Nhiều vật cùng lúc, nhanh hơn, bản đồ rối hơn | Số vật về đúng đích |
| Chú ý | Useful field of view | Nhìn tâm màn hình, đồng thời bắt một mục tiêu lóe lên ở ngoại vi | Vùng nhìn rộng hơn, thời gian lóe ngắn hơn, thêm mồi nhử | Đúng cả 2 nhiệm vụ mới được điểm |
| Linh hoạt | Stroop | Chữ "ĐỎ" tô màu xanh: trả lời theo nghĩa hay theo màu | Tỉ lệ lượt xung đột cao hơn, ít thời gian hơn | Đúng × chuỗi |
| Linh hoạt | Task switching | Luật đổi theo tín hiệu (ví dụ nền vàng: đoán chẵn/lẻ; nền xanh: đoán nguyên âm/phụ âm) | Đổi luật thường xuyên hơn, bỏ tín hiệu báo trước | Đúng × chuỗi; đo thêm "chi phí chuyển luật" (ms) |
| Giải quyết vấn đề | Bài toán lấy–giao hàng | Đưa vật về đúng đích với số bước/nhiên liệu giới hạn | Thêm vật, giảm nhiên liệu, xe chở ít hơn | Hoàn thành + thưởng số bước dư |
| Giải quyết vấn đề | Tangram / xếp hình | Xếp mảnh vào khung cho khít | Nhiều mảnh, cho phép xoay, không gợi ý | Hoàn thành × thời gian còn lại |
| Giải quyết vấn đề | Logic sắp xếp (kiểu LSAT) | Xếp vật theo các điều kiện "A trước B", "C không cạnh D" | Thêm điều kiện, thêm vật | Đúng toàn bộ mới qua cấp |

Các khuôn này là phương pháp khoa học công khai (Stroop, flanker, n-back...), dùng tự do được. Thứ không được chép là tên game, nhân vật, đồ hoạ và bối cảnh cụ thể của Lumosity.

## Hệ thống chung phía sau các game

Ba hệ thống dùng chung cho mọi game mới là thứ tạo nên "cảm giác Lumosity": độ khó thích ứng, điểm năng lực chuẩn hoá, và vòng lặp hằng ngày.

### 1. Độ khó thích ứng (staircase)

Trong ván: đúng 3 lượt liên tiếp thì lên 1 cấp, sai 1 lượt thì xuống 1 cấp. Quy tắc "3 lên 1 xuống" giữ tỉ lệ đúng quanh 80%, đủ khó để tập trung nhưng không nản. Giữa các ván: cấp bắt đầu = cấp trung bình ván trước trừ 1–2.

Mỗi cấp là một bộ tham số (số ô, thời gian hiển thị, tỉ lệ lượt nhiễu...), lưu dạng bảng cấu hình để chỉnh mà không sửa code.

### 2. Điểm ván và điểm năng lực

Điểm ván thưởng cả độ chính xác, tốc độ và cấp độ:

```
Điểm ván = Σ (lượt đúng) [ 100 × cấp × min(1 + 0,1 × chuỗi, 2) ]
```

Điểm năng lực (tương tự LPI) quy mọi game về một thang chung để so sánh được: chuẩn hoá điểm ván theo phân vị so với người cùng nhóm tuổi, lấy điểm tốt nhất gần đây của mỗi game, trung bình theo nhóm kỹ năng, rồi trung bình 5 nhóm. Khi chưa đủ dữ liệu người dùng, dùng ngưỡng cố định do mình đặt.

### 3. Vòng lặp giữ chân

1. **Fit Test lúc đầu**: 3 game, 5 phút, cho người dùng điểm nền và "biểu đồ não" 5 cạnh.
2. **Bài tập hằng ngày**: 3–5 game do hệ thống chọn, ưu tiên nhóm yếu nhất và game lâu chưa chơi.
3. **Phản hồi tức thì**: âm thanh/rung khi đúng–sai, điểm bay lên, kỷ lục cá nhân.
4. **Tiến bộ nhìn thấy được**: đồ thị điểm năng lực theo tuần, so phân vị với người cùng tuổi.
5. **Chuỗi ngày và nhắc nhở**: streak, thông báo đúng giờ người dùng hay chơi, rồi quay lại bước 2.

Mô hình kiếm tiền đi kèm: bản miễn phí giới hạn 3 game/ngày, trả phí mở toàn bộ game và phân tích sâu.

## Bộ game gốc đề xuất (10 game, 2 game mỗi nhóm)

Bộ game dùng cùng khuôn khoa học nhưng chủ đề, tên và hình ảnh hoàn toàn riêng, lấy bối cảnh đời sống Việt Nam để tạo khác biệt. Tên dưới đây là tên tạm.

| Nhóm | Game (tên tạm) | Khuôn | Cách chơi | Tham số cấp 1 → cấp cao | Điểm |
| --- | --- | --- | --- | --- | --- |
| Tốc độ | Quầy Trái Cây | 1-back → 2-back | Trái cây lăn qua băng chuyền, vuốt phải nếu giống trái trước, trái nếu khác | 1-back, 2,0s/lượt → 2-back, 0,8s/lượt, trái cùng màu khác loại | 60s; đúng × hệ số chuỗi tối đa x2 |
| Tốc độ | Đàn Chim Sẻ | Subitizing | Hai cành cây lóe lên có chim, chạm cành nhiều chim hơn | Chênh 3 con, hiện 1,5s → chênh 1 con, hiện 0,4s | Đúng + thưởng phản xạ dưới 600ms |
| Trí nhớ | Đèn Lồng Phố Cổ | Pattern span | Lưới đèn lồng, một số đèn sáng 2s rồi tắt, thắp lại đúng đèn | Lưới 3x3, 3 đèn → 6x6, 12 đèn, lưới xoay 90° | Đèn đúng × cấp; ván 12 lượt |
| Trí nhớ | Chợ Phiên | Liên kết + nhớ trì hoãn | Khách hàng quen đặt món, lần sau quay lại phải nhớ tên và món quen của họ | 2 khách, 1 món → 8 khách, 3 món | Mỗi chi tiết nhớ đúng +điểm; không tính giờ |
| Chú ý | Đàn Cá Chép | Flanker | Đàn 5 con cá bơi, vuốt theo hướng con cá ở giữa | 20% lượt nhiễu → 70% nhiễu; cấp cao: cá đỏ thì vuốt theo hướng bơi của đàn | 45s; đúng × chuỗi |
| Chú ý | Ngã Tư Xe Máy | Multiple object tracking | Xe máy màu chạy vào giao lộ, gạt đèn hướng để mỗi xe về đúng con hẻm cùng màu | 2 màu, 2 ngã rẽ → 7 màu, 8 ngã rẽ, xe nhanh dần | Số xe về đúng đích / tổng xe |
| Linh hoạt | Màu hay Chữ | Stroop | Chữ tên màu tô màu khác, trả lời "khớp" hay "không khớp" giữa nghĩa chữ bên trái và màu chữ bên phải | 25% xung đột, 3s → 75% xung đột, 1s | 45s; đúng × chuỗi |
| Linh hoạt | Thẻ Bài Hai Luật | Task switching | Thẻ số trên nền trời: đoán chẵn/lẻ; nền đất: đoán lớn/nhỏ hơn 5 | Đổi luật mỗi 6 lượt, có báo trước → đổi ngẫu nhiên, không báo | 60s; đúng × chuỗi; báo cáo chi phí chuyển luật |
| Giải quyết vấn đề | Shipper Phố Cổ | Pickup & delivery | Shipper nhận hàng ở quán, giao đúng nhà trên bản đồ hẻm, xăng giới hạn | 2 đơn, thừa 50% xăng → 7 đơn, thừa 0%, thùng chứa 2 đơn | Qua màn + sao theo xăng còn lại |
| Giải quyết vấn đề | Ghép Gạch Hoa | Tangram / form-board | Xếp mảnh gạch bông vào khung sàn cho khít | 3 mảnh, không xoay → 8 mảnh, có xoay và lật, không viền gợi ý | Qua màn × thời gian còn lại |

Nếu muốn mở rộng sau MVP: thêm nhóm Toán (tính nhẩm có giờ) và Ngôn ngữ (ghép từ tiếng Việt hoặc tiếng Anh), rất hợp nếu đối tượng là học sinh.

## Kế hoạch MVP và câu hỏi cần chốt

MVP nên có 5 game (mỗi nhóm 1), Fit Test, bài tập hằng ngày và biểu đồ 5 kỹ năng; chưa cần tài khoản, xếp hạng hay thanh toán.

**5 game cho MVP** (dễ làm, logic rõ): Quầy Trái Cây, Đèn Lồng Phố Cổ, Đàn Cá Chép, Màu hay Chữ, Shipper Phố Cổ.

**Kiến trúc đề xuất**

- Engine game chung: vòng lặp lượt (hiển thị → nhận input → chấm → cập nhật cấp), mỗi game chỉ cắm vào phần sinh đề và phần vẽ.
- Cấu hình cấp độ dạng JSON cho từng game, chỉnh độ khó không cần build lại.
- Lưu kết quả mỗi lượt (đúng/sai, thời gian phản ứng ms, cấp) để tính điểm năng lực và tinh chỉnh về sau.
- Công nghệ gợi ý: Flutter (một code cho Android và iOS, vẽ 2D tốt) + lưu cục bộ trước, thêm Firebase khi cần tài khoản.

**Lưu ý pháp lý**

- Dùng tự do các bài test khoa học (Stroop, n-back...). Không dùng tên, nhân vật, đồ hoạ, âm thanh của Lumosity.
- Không quảng cáo "chống sa sút trí tuệ" hay "tăng IQ": năm 2016 FTC Mỹ đã phạt Lumos Labs 2 triệu USD vì quảng cáo kiểu này. Nên nói "rèn luyện, giải trí, theo dõi tiến bộ".

**Câu hỏi cho Đạt**

- [ ] Đối tượng chính: học sinh, người đi làm, hay người lớn tuổi?
- [ ] Nền tảng: app di động (Flutter) hay web trước cho nhanh?
- [ ] Bước tiếp theo: làm prototype 1 game để thử cảm giác, hay viết đặc tả chi tiết cả 5 game MVP?

---
Bản gốc (Claude Doc): https://claude.ai/artifact/GEqJiyfRhgTRUFSoa1atcV
