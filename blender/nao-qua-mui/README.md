# Short 3D: lấy não qua đường mũi

Short dọc 9:16 dài 38 giây, dựng bằng Blender (module Python `bpy`) theo phong cách Zack D. Films.
Toàn bộ hình là 3D dựng bằng code, nên có thể sửa từng cảnh rồi render lại.

## Cách dựng lại

Chạy mọi lệnh trong thư mục `src/`.

1. Cài môi trường: `python3 -m venv ../venv && ../venv/bin/pip install bpy shapely trimesh mapbox_earcut scikit-image scipy fonttools brotli matplotlib pillow rtree`
2. Tải ba bộ dữ liệu vào `../dl` và `../mh`:
   - `npm pack @dagno/anatomy-model@0.1.2`, giải nén vào `../dl/dagno/x/`
   - `npm pack @fontsource/noto-sans-egyptian-hieroglyphs@6.0.0`, giải nén vào `../dl/font/`
   - `pip download anny==0.6.2 --no-deps`, giải nén file wheel vào `../mh/`
3. Tạo dữ liệu: `mkdir -p ../data ../work ../out`, rồi chạy `build_section.py`, `facetex.py`, `build2.py torso`, `build2.py resin`, `build2.py mummy`
4. Xem nháp: `bash prev.sh "S1 S2" 20` hoặc `bash prev.sh "S8 S9" 14 shots2.py`
5. Render thật: chạy song song `bash final.sh 0`, `1`, `2`, `3`
6. Âm thanh: `voice.py`, `foley.py`, rồi `bash mix.sh 6`. `foley.py` cần các file WAV trong `../audio/lib/`, tải miễn phí từ thư viện vidIQ theo mã ở `src/foley.txt`. Không có các file này thì chạy `sfx.py` để dùng tiếng tổng hợp.
7. Ghép: `python assemble.py ../out/nao-qua-mui.mp4`

## Đóng gói

- `dong-goi.txt`: tiêu đề, mô tả, bình luận ghim, câu trả lời sẵn.
- `bia/`: ba ảnh bìa 1080×1920.
- Dựng lại bìa: tải `@fontsource/anton@6.0.1` và `@fontsource/be-vietnam-pro@6.0.1` vào `../dl/pf/anton/` và `../dl/pf/be-vietnam-pro/`, tạo `../work/cov/`. Với mỗi bìa A, B, C: chạy `covers.py A 1080,1920,24 ../work/cov/f_A.png` và `covers.py A 1080,1920,6 ../work/cov/m_A.png stick`. Cuối cùng chạy `cover_text.py f` (cần Playwright cho Node).

## Các cảnh

| Mã | Giây | Nội dung | File |
|---|---|---|---|
| S1 | 0–4 | Que đưa vào mũi, đầu trong suốt lộ não | `shots.py` |
| S2 | 4–7,5 | Cận cảnh lỗ mũi | `shots.py` |
| S34 | 7,4–13,3 | Mặt cắt: thủng xương sàng, khuấy não | `shots.py` |
| S5 | 13,3–15,4 | Lật xác | `shots.py` |
| S6 | 15,4–18 | Não chảy ra bát | `shots.py` |
| S7 | 18–21,5 | Đổ nhựa cây | `shots.py` |
| S8 | 21,3–26,7 | Tim đập trong lồng ngực trong suốt | `shots2.py` |
| S9 | 26,6–30,3 | Xác ướp vào máy CT | `shots2.py` |
| S10 | 30,2–35,7 | Lát cắt CT tìm ra cây que | `shots2.py` |
| S12 | 35,6–38 | Xác ướp trong mộ, ánh sáng quét qua | `shots2.py` |

## Giấy phép dữ liệu

- Giải phẫu: BodyParts3D, © The Database Center for Life Science, CC BY 4.0. **Phải ghi nguồn trong phần mô tả video.**
- Cơ thể người: MakeHuman, CC0.
- Chữ tượng hình: Noto Sans Egyptian Hieroglyphs, SIL OFL.
- Hiệu ứng âm thanh: thư viện vidIQ. File gốc không lưu trong repo.
