# SKILL-KURZGESAGT.md
## Style guide phong cách Kurzgesagt — dựng hoàn toàn bằng code trong Remotion

**Mục đích:** dựng khung hình phong cách Kurzgesagt (nền gradient bão hoà, vật thể vector
phẳng, nhân vật tròn có "diễn xuất") **trực tiếp bằng code React/SVG trong Remotion** — không
phụ thuộc AI image gen, không tốn credit, sửa được từng chi tiết và animate được ngay.

Đây là **phong cách thứ hai** của repo, song song với
[`SKILL-FLAT-EXPLAINER.md`](./SKILL-FLAT-EXPLAINER.md):

| | Flat Explainer | Kurzgesagt |
|---|---|---|
| Nguồn hình | ảnh AI-generated / clip Kling đặt trong `public/` | vẽ 100% bằng code, không cần file ảnh |
| Nền | ảnh thật + Ken Burns | gradient dọc 2 màu bão hoà |
| Hậu kỳ | grade + vignette + grain (`postFx: "cinematic"`) | **không grain, không vignette** (`postFx: "clean"`) |
| Chữ | Arial trên dải nền tối | Baloo 2 đậm, viền tối (`paint-order: stroke fill`) |
| Composition | `Infographic` | `Kurzgesagt` |

Toàn bộ demo sống trong `src/scenes/kurzgesagt-sample.ts`, xem preview bằng
`npm run dev` rồi chọn composition **Kurzgesagt**.

-----

## 1. NGUYÊN TẮC THỊ GIÁC (rút từ khung hình thật, không chỉ từ prompt)

**Nền** — một gradient dọc lớn, mượt, giữa **hai màu bão hoà** (vd `#140A3A → #5A2A9E`,
`#12309B → #0A1E72`, vàng → xanh lá). Không bao giờ phẳng chết, cũng không nhiễu: không grain,
không vignette, không sao trời trừ khi chủ đề là vũ trụ.

**Vật thể** — mỗi hình khối mang **một màu phẳng bão hoà duy nhất**. Đổ bóng nhiều nhất là
**một mảng tối hơn của chính màu đó**. Gradient chỉ dành cho nền và những khối cực lớn. Đây là
cách hoà giải nguyên tắc "hạn chế gradient": *vật thể phẳng, nền có gradient*.

**Chiều sâu** — đặt 1–2 bóng người (silhouette) ở lớp trung cảnh, tô **một tông nằm giữa hai
màu của gradient nền**, không chi tiết bên trong. Đây là thủ pháp tạo chiều sâu rẻ nhất và mạnh
nhất của cả phong cách.

> Bẫy đã gặp: bóng người tô **đúng bằng** màu dải nền thì biến mất hoàn toàn vào dải nền đó.
> Trong code, `figures` được tô đậm hơn dải nền một nấc và đứng **trên đường chân trời** để nổi
> lên nền trời.

**Ánh sáng** — các nêm sáng (light wedge) rộng, mềm, toả ra từ phía sau chủ thể, `opacity`
0.06–0.16, cộng thêm một vệt bóng elip phẳng dưới mọi vật thể chạm mặt đất. Viền sáng (rim
light) ấm ở cạnh hướng về nguồn sáng.

> Bẫy đã gặp: nêm sáng hội tụ đúng vào một điểm thì cả khung hình biến thành cái **chong chóng**.
> `LightWedges` dùng mask radial để tan dần quanh tâm và trước mép khung.

**Khuôn mặt** — mắt là elip trắng lớn, tròng đen, **HAI chấm sáng trắng khác cỡ**; lông mày là
thanh bo tròn dày, nghiêng theo cảm xúc; má hồng elip ~55% opacity; miệng/mỏ mở là khối bo tròn
có phần tối bên trong. Mặt thiếu má hồng và lông mày sẽ đọc ra clip-art.

> Quy ước dấu góc: SVG xoay **thuận chiều kim đồng hồ**, nên góc dương ở lông mày trái nâng
> **đuôi ngoài** (thân thiện), góc âm nâng **đầu trong** (lo lắng). Đảo dấu là mặt vui thành mặt
> giận ngay.

**Bố cục** — hành lang một điểm tụ (tường hội tụ, thanh ngang, cột dọc, vật thể nhỏ dần theo
chiều sâu); vật thể isometric; vòng tròn màu tương phản làm khung cho nhân vật; bảng tối bo góc
với các thanh bar dày bo tròn để trình bày số liệu.

**Chrome** — pill có đổ bóng mềm: **pill tiêu đề** trên giữa, **badge năm** trên trái, **nguồn
trích dẫn** dưới phải, tiền tố `►`.

**Type** — Baloo 2, weight 700/800. Nạp **cả subset `vietnamese` lẫn `latin`** thành hai family
riêng rồi xếp chồng (`BalooVN, BalooLat`) để dấu tiếng Việt không rơi thành ô vuông tofu.

-----

## 2. BẢNG MÀU

Preset nền (`src/theme/kurzgesagt.ts` → `SKIES`), `from` là đỉnh khung, `to` là đáy:

| Tên | from → to | Dùng cho |
|---|---|---|
| `deepSpace` | `#140A3A → #5A2A9E` | hook vũ trụ, mở đầu |
| `midnight` | `#0A1E72 → #12309B` | đêm, dữ liệu, suy tư |
| `dusk` | `#3B1257 → #B93A6B` | chuyển chương, cảm xúc |
| `sunrise` | `#FF9E2C → #E23E5B` | kết bài, hy vọng |
| `desert` | `#F2B33D → #D9552B` | sa mạc, cổ đại |
| `steppe` | `#1EA07A → #0B5560` | thảo nguyên, nông nghiệp |
| `ocean` | `#1C74C9 → #08205C` | biển, di cư đường thuỷ |
| `toxic` | `#B8E62E → #0F8F5B` | cảnh báo, sinh học |

Màu vật thể (`PALETTE`): `sun #FFC93C`, `amber #F5A524`, `coral #F2542D`, `magenta #E23E8C`,
`violet #7C4DFF`, `sky #35A7FF`, `mint #35D6A4`, `leaf #2FBF71`, `cream #FFF4D6`, `ink #140A3A`.

Không trộn quá 4 màu vật thể trong một cảnh. Cần tông tối/sáng hơn thì dùng `shade()` / `tint()`
của chính màu đó, đừng lấy màu khác.

-----

## 3. BỘ DỰNG BẰNG CODE

```
src/theme/kurzgesagt.ts             # SKIES, PALETTE, TYPE, CHROME, mix/shade/tint
src/fonts.ts                        # nạp Baloo 2 (VN + latin) từ public/fonts
src/components/kurzgesagt/
  KurzgesagtBackdrop.tsx            # sân khấu: gradient + glow + stars + wedges + ground
  StarField.tsx                     # sao lấp lánh, deterministic theo frame
  LightWedges.tsx                   # nêm sáng có mask radial
  GroundSilhouette.tsx              # dải silhouette: hills | dunes | city | crowd + figures
  Character.tsx                     # nhân vật chim: rig mặt theo mood, bob + chớp mắt
  Motif.tsx                         # đạo cụ phẳng: planet | sun | seed | sparkle
src/components/overlays/
  PillOverlay.tsx                   # chrome: title | year | source
  StatPanelOverlay.tsx              # bảng tối + thanh bar mọc dần
  CharacterOverlay.tsx              # đặt nhân vật theo x/y phần trăm
  MotifOverlay.tsx                  # đặt đạo cụ theo x/y phần trăm
  CaptionOverlay.tsx                # variant "stroke" = chữ viền, "bar" = dải nền tối
```

Mỗi nguyên tắc ở Mục 1 đều có đúng một chỗ chỉnh trong code — sửa token trong
`theme/kurzgesagt.ts` là đổi cả bộ, không phải sửa từng scene.

-----

## 4. ARCHETYPE CẢNH (K1–K6)

| Mã | Cảnh | Công thức |
|---|---|---|
| K1 | **Hook vũ trụ** | `sky: deepSpace` + `stars` + `wedges` + `glow`, `motif: planet` ở 1/3 trên, nhân vật `curious` ở dưới, `yearBadge` |
| K2 | **Chapter card** | `sky: dusk` + `ground: crowd`, `pill` tiêu đề, nhân vật `excited`, `motif: sparkle` |
| K3 | **Bảng số liệu** | `sky: midnight` + `stars` + `ground: hills` + `figures: 2`, `statPanel` giữa khung |
| K4 | **So sánh/đối thoại** | 2 nhân vật đối diện (`flip: true` cho bên phải), đạo cụ ở giữa, `ground: dunes` |
| K5 | **Hành lang một điểm tụ** | `wedges` với `focus` đúng điểm tụ, vật thể nhỏ dần — dùng cho cảnh "đi xuyên thời gian" |
| K6 | **Kết bài** | `sky: sunrise` + `ground: dunes`, `motif: sun`, nhân vật `happy`, `source` pill |

-----

## 5. MOTION

- **Entrance**: dùng chung `useEntranceStyle` với phần còn lại của repo — `pop` (spring) cho đạo
  cụ và nhân vật, `slideDown` cho pill tiêu đề, `slideLeft/Right` cho cảnh so sánh. Xếp `delayFrames`
  tăng dần để tạo stagger, đừng cho mọi thứ vào cùng lúc.
- **Idle**: nhân vật tự bob nhẹ theo sin và chớp mắt ~2.7s/lần — có sẵn trong `Character`, không
  cần khai báo.
- **Spin**: vành đai hành tinh, tia mặt trời, sparkle quay chậm (`spin` = độ/frame, 0.1–0.4).
- **Bar chart**: `statPanel` mọc bằng spring + đếm số theo tiến trình mọc.
- **Chuyển cảnh**: `fade` cho cùng chương, `slide`/`wipe` khi đổi chương.
- **Cấm**: grain và vignette. Composition `Kurzgesagt` truyền `postFx: "clean"`; nếu tự tạo
  composition mới, nhớ truyền theo.

-----

## 6. KHAI BÁO TRONG MANIFEST

Scene Kurzgesagt trong `content/manifest.json` chỉ cần trường `sky` là đủ để
`npm run build:scenes` hiểu (xem entry `kurzgesagt-example` trong
`content/manifest.example.json`):

| Trường | Ý nghĩa |
|---|---|
| `sky` | tên preset (`deepSpace`...) hoặc `{ "from": "#...", "to": "#..." }` |
| `stars` / `wedges` / `glow` | bật các lớp sao / nêm sáng / quầng sáng |
| `focus` | `{ "x": 50, "y": 36 }` — tâm nguồn sáng, theo % khung |
| `ground` | `hills` \| `dunes` \| `city` \| `crowd` \| `none` |
| `groundHeightPercent` / `groundColor` | chiều cao dải silhouette / ép màu |
| `figures` | 0–2 bóng người đứng trên đường chân trời |
| `titlePill` / `yearBadge` / `source` | ba pill chrome |
| `caption` | phụ đề — cảnh có `sky` mặc định dùng kiểu viền (`captionVariant` để ép khác) |
| `overlays` | mảng overlay nâng cao: `character`, `motif`, `statPanel` (đúng format `src/scenes/types.ts`) |

Thời lượng vẫn lấy từ độ dài audio thật như phần còn lại của pipeline — không cần đếm frame.

-----

## 7. CHECKLIST TRƯỚC KHI RENDER

```
□ Render still và NHÌN vào ảnh trước khi giao (npx remotion still Kurzgesagt out/frame.png --frame=N)
□ Dấu tiếng Việt hiển thị đủ, không có ô vuông tofu
□ Mọi vật thể đều phẳng — chỉ nền mới có gradient
□ Bóng silhouette có tách khỏi dải nền không, hay chìm mất?
□ Nêm sáng có tạo thành chong chóng ở tâm không?
□ Nhân vật có đủ lông mày + má hồng + 2 chấm sáng trong mắt?
□ Mọi phần tử nằm trọn trong khung, không dính mép, không đè lên phụ đề
□ Không có grain/vignette lọt vào (postFx: "clean")
```

-----

## 8. KHI NÀO KHÔNG DÙNG CODE

Bộ này vẽ được cảnh phẳng 2D. Khi cần vật thể 3D thật (mô hình kiến trúc, chuyển động camera
quanh vật thể), có thể render riêng bằng Blender — ví dụ điều khiển Blender qua
[blender-mcp](https://github.com/ahujasid/blender-mcp) — rồi xuất PNG/MP4 vào `public/images`
hoặc `public/videos` và dùng như `background` kiểu `image`/`video` bình thường. Khi đó vẫn giữ
nguyên tắc Mục 1: shading phẳng, một màu bão hoà mỗi khối, nền để nguyên gradient của scene.
