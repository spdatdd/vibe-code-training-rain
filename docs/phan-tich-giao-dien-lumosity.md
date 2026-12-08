# Phân tích thiết kế giao diện Lumosity

2026-12-06 · Đạt — Bản gốc: https://claude.ai/artifact/6JjSwQqqjbA4E7p7NPB9Ut

## Phong cách thị giác

Giao diện Lumosity dựa trên bốn tính từ thương hiệu: tươi sáng, dễ chịu, thân thiện và chuyên gia. Màu rực rỡ và hình minh hoạ tạo cảm giác vui, còn chữ sạch, nhiều khoảng trắng và biểu đồ rõ ràng tạo cảm giác "có khoa học". Theo người thiết kế lại thương hiệu, bản cũ trông "lỗi thời, thiếu uy tín, không nhất quán"; bản mới phải giữ được sự ấm áp nhưng đáng tin hơn.

| Yếu tố | Cách Lumosity làm | Mục đích |
|---|---|---|
| Màu | Bảng màu rực, mỗi game có màu chủ đạo riêng; nền chung sáng, sạch | Vui mắt, nhận ra game ngay, phân biệt nhóm kỹ năng |
| Chữ | Kiểu chữ không chân, sạch, cỡ rõ ràng | Hiện đại, dễ đọc |
| Minh hoạ | Mỗi game có tranh minh hoạ phẳng riêng, dùng làm banner trước khi chơi | Tạo hứng thú, mỗi game như một "thế giới" nhỏ |
| Ảnh và hình khoa học | Ảnh người dùng thật và hình ảnh khoa học trên web, email, quảng cáo | Cân bằng giữa vui và đáng tin |
| Biểu tượng | Đơn giản, nét gọn | Không cạnh tranh với tranh minh hoạ game |
| Bố cục | Lề rộng, nhiều khoảng trắng, header tràn viền | Dễ nhìn, tăng khả năng tiếp cận |
| Biểu đồ | Đơn giản, ít chi tiết | Người không chuyên vẫn đọc được tiến bộ của mình |

Các thành phần dùng lại khắp app gồm nút (bản sáng và tối để đặt trên mọi nền), thanh kêu gọi hành động (CTA) dẫn người dùng hoàn thành bài tập, và header tràn viền (loại giới thiệu tính năng và loại banner game dùng tranh minh hoạ). Bộ thành phần được kiểm tra với khoảng 8 người dùng về cỡ chữ, màu và hình dạng trước khi áp dụng.

Nguồn: [thiết kế lại thương hiệu](https://roxannecook.squarespace.com/redesign), [ngôn ngữ thiết kế](https://roxannecook.squarespace.com/designlanguage) (portfolio của một nhà thiết kế sản phẩm từng làm cho Lumosity); [bài đánh giá trên Yahoo](https://www.yahoo.com/news/lumosity-review-062711061.html) gọi app là "sáng sủa, làm rất kỹ". Mình không mở được app thật để chụp màn hình, nên phần mô tả màn hình bên dưới dựa trên tài liệu công khai và trang cửa hàng ứng dụng.

## Luồng màn hình chính

Cả app xoay quanh một việc: hoàn thành bài tập hôm nay. Mọi màn hình đều có một nút chính dẫn về bước tiếp theo của bài tập, và lần thiết kế lại đã cắt bớt nội dung ở các màn trước và sau game để người dùng đi nhanh hơn.

1. **Onboarding + Fit Test**: vài câu hỏi về mục tiêu và thói quen, rồi 3 game ngắn (khoảng 10 phút) để lấy điểm nền và so với người cùng tuổi. Người dùng thấy kết quả cá nhân ngay từ ngày đầu.
2. **Trang chủ (Dashboard)**: khối "Bài tập hôm nay" chiếm phần lớn màn hình, hiện 3 game dạng thẻ có tranh minh hoạ và tiến độ kiểu "1 trên 3". Nút chính luôn là "Chơi" game kế tiếp.
3. **Trước khi chơi (Pre-game)**: banner tranh game tràn viền, tên game, kỹ năng được rèn, kỷ lục cá nhân, nút bắt đầu.
4. **Chơi game**: toàn màn hình, ít thành phần giao diện (chi tiết ở phần sau).
5. **Sau game (Post-game)**: điểm, so với kỷ lục, một mẹo chiến thuật ngắn, nút sang game kế tiếp của bài tập.
6. **Hoàn thành bài tập**: màn chúc mừng, cập nhật chuỗi ngày liên tiếp, gợi ý quay lại ngày mai.
7. **Thống kê / Insights**: điểm từng nhóm kỹ năng, đồ thị theo thời gian, so phân vị với người cùng tuổi. Bản trả phí có phân tích sâu hơn.

Thanh điều hướng dưới cùng thường có các mục: Trang chủ (bài tập), Game (toàn bộ thư viện, lọc theo kỹ năng), Thống kê và Tài khoản. Những game bản miễn phí chưa mở có biểu tượng khoá, bấm vào dẫn sang trang nâng cấp.

Trang chủ, tab Game và màn trước khi chơi là 3 luồng được thiết kế lại đầu tiên ([nguồn](https://roxannecook.squarespace.com/designlanguage)). Các chi tiết như vị trí nút hay tên từng tab là mô tả chung, có thể khác tùy phiên bản app.

## Giao diện trong game

Trong lúc chơi, giao diện lùi hẳn ra sau: game chiếm gần toàn màn hình, chỉ còn một thanh mỏng trên cùng và phản hồi nằm ngay trên đối tượng người chơi đang nhìn.

| Thành phần | Cách làm thường thấy | Vì sao hiệu quả |
|---|---|---|
| Hướng dẫn | Chơi thử có hướng dẫn từng bước ngay trên màn chơi thật, ít chữ; xem lại được bất cứ lúc nào | Học bằng cách làm, không phải đọc đoạn văn dài |
| Thanh trên (HUD) | Đồng hồ đếm ngược, điểm, nút tạm dừng; chữ nhỏ, màu nhẹ | Không tranh sự chú ý với vùng chơi |
| Phản hồi đúng/sai | Âm thanh ngắn + dấu ✓/✗ hoặc hiệu ứng ngay tại đối tượng; điểm "bay" lên | Mắt không phải rời vùng chơi, nhịp chơi không bị ngắt |
| Chuỗi đúng | Hệ số nhân điểm tăng dần, hiển thị nhỏ cạnh điểm | Thưởng sự tập trung liên tục |
| Độ khó | Tăng giảm âm thầm, không báo "lên cấp" rầm rộ | Người chơi không thấy mình bị "hạ cấp" |
| Màn kết quả | Điểm lớn ở giữa, so với kỷ lục, chỉ số phụ (độ chính xác, tốc độ), một mẹo ngắn, nút tiếp tục to | Mỗi ván kết thúc bằng một điều tích cực và một bước tiếp theo rõ ràng |

Một điểm trừ được nhắc tới trong [bài đánh giá trên Yahoo](https://www.yahoo.com/news/lumosity-review-062711061.html): app từng bị thoát ngay sau khi xong game nên không lưu được kết quả. Với game ngắn, mất kết quả là trải nghiệm rất tệ, nên cần lưu ngay sau mỗi lượt.

## Áp dụng cho app của mình

App hiện đã có nền móng giống Lumosity ở phần trong game (giao diện lùi ra sau, phản hồi tại chỗ, sai không trừ điểm). Khoảng cách lớn nhất nằm ở phần ngoài game: chưa có bài tập hôm nay, chưa có bản sắc riêng cho từng game và chưa có màn thống kê.

| Phần | Lumosity | App mình hiện tại | Đề xuất cho người lớn tuổi |
|---|---|---|---|
| Trang chủ | Khối "Bài tập hôm nay" 3 game, tiến độ 1/3 | Lưới 5 thẻ game, chọn tự do | Thêm khối "Hôm nay" ở trên cùng với một nút to "Bắt đầu bài tập", chạy liền 3 game không phải chọn; 5 thẻ để bên dưới |
| Bản sắc game | Mỗi game có màu + tranh banner riêng | Thẻ chỉ có chữ, cùng một màu | Mỗi game một màu chủ đạo + hình minh hoạ nhỏ (lấy từ chính cảnh 3D, ví dụ ảnh chụp trái cây, đèn lồng) |
| Trước khi chơi | Banner tranh, kỹ năng, kỷ lục | Khung hướng dẫn 3 dòng + kỷ lục | Giữ ngắn như hiện tại; thêm 3 lượt chơi thử có chữ "Ví dụ" thay cho đọc hướng dẫn |
| Thanh trên | Nhỏ, màu nhẹ | Chữ to 34px | Giữ chữ to: người lớn tuổi cần đọc được thời gian |
| Phản hồi | Âm + hiệu ứng tại chỗ, điểm bay | Âm + ✓/✗ trên thanh nhắc + vật nảy/lắc | Thêm điểm "+20" bay lên ngay tại vật; giữ âm nhẹ |
| Độ khó | Âm thầm | Hiện số cấp trên thanh trên | Cân nhắc ẩn số cấp (hoặc chỉ hiện khi lên cấp) để không ai thấy mình bị hạ cấp |
| Sau game | Điểm + kỷ lục + mẹo + nút sang game kế | Lưới 5–6 chỉ số + câu khích lệ | Giảm còn 2–3 số lớn (điểm, so lần trước), ẩn chỉ số ms vào "Xem thêm"; thêm một mẹo ngắn cho từng game |
| Hoàn thành ngày | Màn chúc mừng + chuỗi ngày | Chưa có | Màn chúc mừng đơn giản + lịch 7 ngày có dấu tích; không phạt khi bỏ ngày |
| Thống kê | Đồ thị theo thời gian, phân vị theo tuổi | Chưa có | Một màn "Tiến bộ": 5 thanh ngang cho 5 kỹ năng + đường điểm 4 tuần; chưa so với người khác vì chưa có dữ liệu |
| Điều hướng | Thanh dưới 4 tab | Link "← Trang chủ" | Giữ đơn giản: 2 mục (Hôm nay, Tiến bộ), nút to, có chữ kèm biểu tượng |

Những thứ **không nên** chép từ Lumosity cho đối tượng này: cỡ chữ nhỏ trên thanh trên, bảng màu quá rực và nhiều màu cùng lúc, nhiều lớp menu, và game bị khoá hiện ổ khoá gây cảm giác bị chặn. Không dùng tên, tranh minh hoạ hay bố cục cụ thể của họ, chỉ học nguyên tắc.

### Việc nên làm, theo thứ tự ưu tiên

- [ ] Khối "Bài tập hôm nay" trên trang chủ: chọn 3 game (ưu tiên kỹ năng yếu, game lâu chưa chơi), chạy liền mạch, màn chúc mừng cuối.
- [ ] Màu chủ đạo + hình nhỏ cho từng thẻ game.
- [ ] Rút gọn màn kết quả còn 2–3 số lớn + mẹo ngắn + nút "Game tiếp theo".
- [ ] Điểm bay lên tại vật khi trả lời đúng.
- [ ] Màn "Tiến bộ" với 5 kỹ năng và đường điểm theo tuần.
- [ ] 3 lượt chơi thử "Ví dụ" đầu mỗi game.
