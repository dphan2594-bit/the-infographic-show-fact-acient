# Ai chém Hoa Hùng? (Short 9:16, 56,7 giây)

Fact Tam quốc dựng bằng skill rickclips-pro-3d. Theo *Tam quốc chí* (Ngô thư, Tôn Kiên truyện), người chém Hoa Hùng ở Dương Nhân là Tôn Kiên, không phải Quan Vũ. Một năm trước đó, ở Lương Đông, Tôn Kiên thoát chết nhờ đưa chiếc khăn đỏ cho Tổ Mậu. Kỵ binh Đổng Trác đuổi theo cái khăn, rồi vây chặt một cây cột cháy.

## Bản v2: Big Hero và camera camDirector
- **Big Hero:** cổng Tỵ Thủy Quan cao 36 m (3 tầng mái, tường thành 30 m, tháp góc, cờ đen "ĐỔNG"), dựng ở cuối đại lộ doanh trại liên quân, hai bên là lều, cờ chư hầu (TÀO, VIÊN, TÔN, LƯU, KHỔNG, HÀN, BÀO) và hàng lính. Mở đầu bằng cú flycam 0–2,35 s từ trên cao lao xuống cổng, cắt cứng vào Quan Vũ. Cảnh kết lùi camera để lộ lại cổng.
- **Camera:** toàn bộ chuyển động chạy qua `makeDirector` của `camDirector.js`, chia 6 phân đoạn (A–F), mỗi phân đoạn là đường cong liền.
  - Đoạn bám ngựa đi theo khung của Tôn Kiên.
  - Đoạn kỵ binh vây cột là một vòng quỹ đạo.
  - Mã chuyển cảnh: K7 (cắt phân đoạn kèm hit hoặc whoosh), K1 (zoom xuyên qua khăn đỏ), K4 (lá cờ quét ngang khung hình), R8 (đẩy vào tấm bảng), R9 (bám ngang tầm vó ngựa).
- **Số đo trên bản v2** (`measure_camera` và `detect_cuts` của skill):

| Chỉ số | v1 | v2 | Mục tiêu skill |
|---|---|---|---|
| Nhịp cắt | 31,7/phút | 16,9/phút | 14–25/phút |
| Cú máy liền dài nhất | 3,3 s | 10,1 s | 8–12 s |
| Chuyển cảnh mềm | ~0% | ~54% | trên 50% |
| Camera đứng yên | 13% | 9% | ~12% |
| Xoay khung hình | 15,7°/s | 12,2°/s | ~7°/s, vẫn cao, chủ yếu do đoạn ngựa phi |

## Tệp
- `ai-chem-hoa-hung.mp4`: bản đăng, 720×1280, 30 fps, H.264 + AAC 48 kHz, −14 LUFS, không có khung đen
- `thumbnails/`: 3 ảnh bìa dọc 1080×1920 (A, B, C) và 2 ảnh ngang 1280×720 (A, B); cách dùng ghi trong `SEO.md`
- `ai-chem-hoa-hung.srt`: phụ đề tiếng Việt theo từng câu
- `SEO.md`: tiêu đề A/B, mô tả, chương, thẻ, bình luận ghim
- `source/`: `thumb_jobs.py` dựng lớp chữ cho ảnh bìa (`CW=1280 CH=720 node cover.mjs "$(python3 thumb_jobs.py w)"`, bỏ `CW`/`CH` và dùng `v` cho ảnh dọc); mã cảnh (Three.js, camera dùng `camDirector.js` có sẵn trong `templates/`), mốc giọng (`voice.json`), lời (`lines.json`), nhạc nền (`mk_bed.py`)

## Dựng lại
Chép `source/` thành thư mục `ep/` nằm trong bộ `templates/` của skill rickclips-pro-3d, chạy `npm i` ở `templates/`, rồi:

```
cd ep && npx vite build
node render.mjs chunk 0 850 out/a.mp4 & node render.mjs chunk 851 1700 out/b.mp4
python3 mk_bed.py src/voice.json bed.wav
```

Giọng đọc: vidIQ, giọng Ninh Đôn (voiceover 02b928c2-382e-4017-abf3-348e8e6cdb6d). Ghép tiếng có ducking theo lệnh trong `references/voice-timed-episode-guide.md` của skill.
