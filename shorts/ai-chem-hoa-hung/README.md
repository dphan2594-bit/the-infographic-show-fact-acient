# Ai chém Hoa Hùng? (Short 9:16, 56,7 giây)

Fact Tam quốc dựng bằng skill rickclips-pro-3d. Theo *Tam quốc chí* (Ngô thư, Tôn Kiên truyện), người chém Hoa Hùng ở Dương Nhân là Tôn Kiên, không phải Quan Vũ. Một năm trước đó, ở Lương Đông, Tôn Kiên thoát chết nhờ đưa chiếc khăn đỏ cho Tổ Mậu. Kỵ binh Đổng Trác đuổi theo cái khăn, rồi vây chặt một cây cột cháy.

## Tệp
- `ai-chem-hoa-hung.mp4`: bản đăng, 720×1280, 30 fps, H.264 + AAC 48 kHz, −14 LUFS, không có khung đen
- `cover-0-quan-vu.jpg`, `cover-1-khuc-go.jpg`: ảnh bìa 1080×1920
- `ai-chem-hoa-hung.srt`: phụ đề tiếng Việt theo từng câu
- `SEO.md`: tiêu đề A/B, mô tả, chương, thẻ, bình luận ghim
- `source/`: mã cảnh (Three.js), mốc giọng (`voice.json`), lời (`lines.json`), nhạc nền (`mk_bed.py`)

## Dựng lại
Chép `source/` thành thư mục `ep/` nằm trong bộ `templates/` của skill rickclips-pro-3d, chạy `npm i` ở `templates/`, rồi:

```
cd ep && npx vite build
node render.mjs chunk 0 850 out/a.mp4 & node render.mjs chunk 851 1700 out/b.mp4
python3 mk_bed.py src/voice.json bed.wav
```

Giọng đọc: vidIQ, giọng Ninh Đôn (voiceover 02b928c2-382e-4017-abf3-348e8e6cdb6d). Ghép tiếng có ducking theo lệnh trong `references/voice-timed-episode-guide.md` của skill.
