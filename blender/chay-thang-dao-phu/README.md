# Short 3D: chạy thắng đao phủ thì được sống

Short dọc 9:16 dài 50,4 giây (1210 khung, 24 hình/giây), 16 cảnh nối liền nhau, không cắt thẳng, dựng bằng Blender (module Python `bpy`) theo phong cách Zack D. Films. Đây là bản dựng lại theo kịch bản mới (`loi_doc.txt`); bản đầu nằm trong lịch sử git. Toàn bộ hình là 3D dựng bằng code: người có xương, ngón tay, nét mặt và khớp miệng theo lời; quần áo mô phỏng vải; cảnh vật dựng bằng hàm.

## Cách dựng lại

Chạy mọi lệnh trong thư mục `src/`, với biến `PYTHONHASHSEED=0`.

1. Cài môi trường: `python3 -m venv ../venv && ../venv/bin/pip install bpy numba trimesh shapely scikit-image scipy fonttools brotli pillow opencv-python-headless`
2. Tải dữ liệu vào `../dl` và `../mh`:
   - `npm pack ara3d-data@1.4.0`, giải nén vào `../dl/ara/x/` (da, mắt, răng, lông mày)
   - `npm pack ara3d@0.34.0`, giải nén rồi chạy `node mocap_extract.js <package>/dist/index.js ../data/mocap.json` (động tác chạy, đi, ngồi)
   - `pip download anny==0.6.2 --no-deps`, giải nén file wheel vào `../mh/` (cơ thể MakeHuman)
   - `npm pack @fontsource/anton@6.0.1 @fontsource/be-vietnam-pro@6.0.1`, giải nén vào `../dl/pf/anton/` và `../dl/pf/be-vietnam-pro/`, rồi chạy `python fonts.py`
3. Tạo hoa văn vải: `mkdir -p ../work ../out`, rồi `python patterns.py`
4. Mô phỏng quần áo: `python film.py` (hoặc `python film.py A03` cho một cảnh; chạy lại mỗi khi sửa động tác của cảnh đó)
5. Xem nháp: `bash pv.sh "A01 B02" t.3,1,2.2` (giây tính từ đầu cảnh)
6. Tranh in trong quyển sách: `python plate.py`. Render thật: `bash jobs.sh final 720 1280 3 30` (khoảng 25 giây mỗi khung mỗi nhân, 4 nhân mất hơn 2 tiếng; chạy lại thì chỉ làm khung còn thiếu)
7. Nhãn chữ bám theo nhân vật: `python labels.py`. Ghép hình, nhòe chuyển động, nhãn và chuyển cảnh: `python assemble.py`
8. Âm thanh: `python steps.py`, `python sound.py`, `bash mix.sh`. `sound.py` cần các file WAV trong `../audio/lib/`, tải miễn phí từ thư viện vidIQ theo mã ở `foley.txt`.
9. Phụ đề: `python captions.py`, rồi `bash encode.sh`. `captions.py` tự dừng nếu phụ đề hoặc giọng đọc lệch một từ so với `loi_doc.txt`.

## Thay giọng đọc

Giọng trong bản này là giọng AI, chỉ để dựng nhịp. Muốn thay: đặt file mới vào `../audio/orig.mp3` và `raw16.wav`, sửa mốc câu trong `align.py`, chạy `align.py` để có mốc từng chữ, chạy `voice.py` (hạ giọng ông làm vườn, thêm nhịp nghỉ), rồi chỉnh giây bắt đầu của từng cảnh trong `film.py` (dòng `@shot(...)`).

## Các file chính

| File | Việc |
|---|---|
| `film.py` | 16 cảnh: động tác, máy quay |
| `labels.py` | nhãn tên bám theo đầu nhân vật |
| `props.py` | tường vườn, gươm, sập vua, quyển sách sử, tờ lệnh, nến |
| `acting.py` | thư viện động tác, nét mặt, khớp miệng |
| `people.py`, `cast.py`, `body.py` | bốn vai và người làm nền |
| `garment.py`, `wear.py` | may và mô phỏng quần áo |
| `places.py`, `sets.py`, `room.py` | sân vua, vườn rau, bến thuyền, phòng chờ |
| `shoot.py` | render |
| `assemble.py` | nhòe chuyển động, chỉnh màu, nhãn, chuyển cảnh |
| `cover.py` | ảnh bìa |

`lib.py`, `human.py`, `sfx.py` dùng chung với `../nao-qua-mui/src/`.

## Giấy phép dữ liệu

- Cơ thể, da, mắt: MakeHuman, CC0.
- Động tác: CMU Graphics Lab Motion Capture Database. *The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.*
- Chữ: Anton và Be Vietnam Pro, SIL OFL.
- Hiệu ứng âm thanh: thư viện vidIQ. File gốc không lưu trong repo.
