# The Infographics Show — Fact Ancient (Remotion)

Video pipeline dựng bằng [Remotion](https://www.remotion.dev) cho video infographic
phong cách "Flat Vector Explainer" (tham chiếu The Infographics Show). Xem
[`docs/SKILL-FLAT-EXPLAINER.md`](docs/SKILL-FLAT-EXPLAINER.md) cho toàn bộ style guide
(archetype ảnh E1-E10, bảng màu, nguyên tắc tĩnh vs animate).

## Kiến trúc

Remotion đóng vai trò lớp **hậu kỳ / compositing / motion graphics**: ảnh nền
(AI-generated, đặt trong `public/images`) hoặc clip animate (Kling, đặt trong
`public/videos`) được ghép với hiệu ứng Ken Burns, overlay chữ tiếng Việt render
trực tiếp bằng HTML/CSS (không phụ thuộc AI image gen để sinh chữ — Mục 2 style
guide), và toàn bộ motion graphics ở Mục 8 của style guide (scale-in "pop",
slide-in, stagger reveal, line-draw chart, chuyển cảnh wipe/slide) được dựng
bằng code thay vì CapCut.

```
content/
  manifest.example.json  # định dạng manifest — xem "Khớp audio/ảnh/phụ đề tự động"
  manifest.json           # manifest thật của bạn (không commit sẵn, tự tạo)
scripts/
  build-scenes.mjs         # manifest + audio thật → src/scenes/generated.ts
src/
  scenes/
    types.ts     # định nghĩa Scene, Background, Overlay, SceneTransition
    sample.ts     # kịch bản mẫu (Kim Tự Tháp Giza) minh hoạ các archetype
    active.ts     # switch điểm duy nhất: sample.ts hay generated.ts đang render
    generated.ts  # sinh tự động bởi build-scenes.mjs, đừng sửa tay
  animation/
    useEntranceStyle.ts   # hook entrance dùng chung: pop / slideX / fade / none
  components/
    Background.tsx        # ảnh tĩnh + Ken Burns / video / màu nền
    KenBurnsImage.tsx      # pan/zoom cho ảnh tĩnh
    Scene.tsx              # ghép background + overlays + audio 1 scene
    overlays/
      ChapterTitleOverlay.tsx   # E3 chapter card (badge + title + subtitle stagger)
      DataBadgeOverlay.tsx      # E9 data callout badge (+ callout line vẽ dần)
      IconLabelOverlay.tsx      # nhãn cho E2 icon badge
      DateHudOverlay.tsx        # widget mốc năm/ngày (Mục 4.1)
      CaptionOverlay.tsx        # phụ đề/voiceover caption
      StaggerBadgesOverlay.tsx  # checklist/so sánh — stagger reveal
      ChartLineOverlay.tsx      # biểu đồ đường tự vẽ (depletion/growth curve)
      ProcessFlowOverlay.tsx    # E8 process flow — box pop-in + mũi tên tự vẽ
  InfographicVideo.tsx    # nối scene bằng <TransitionSeries> (fade/slide/wipe)
  Composition.tsx          # đăng ký composition "Infographic" (1920x1080, 30fps)
```

## Khớp audio/ảnh/phụ đề tự động

Khi bạn có sẵn ảnh (AI-generated), audio TTS từng scene và kịch bản chữ, không cần
tự đếm frame để khớp thời lượng — script `build-scenes.mjs` đo **độ dài thật của
từng file audio** rồi tự tính `durationInFrames`, gắn phụ đề đúng thời lượng đó.

**Quy trình:**

1. Thả ảnh vào `public/images/`, audio TTS vào `public/audio/` (mỗi scene 1 file)
2. Tạo `content/manifest.json` (copy từ `content/manifest.example.json`), mỗi phần tử là 1 scene:
   ```json
   {
     "id": "hook",
     "motion": "animate",
     "image": "images/scene-01.png",
     "audio": "audio/scene-01.mp3",
     "caption": "Câu phụ đề khớp với voiceover của scene này.",
     "kenBurns": "zoom-in",
     "transitionIn": { "type": "none" }
   }
   ```
   Scene dạng chapter card thì dùng `chapterTitle`/`chapterSubtitle`/`backgroundColor`
   thay cho `image`. Cần dữ liệu overlay nâng cao (`dataBadge`, `chartLine`,
   `processFlow`, `staggerBadges`...) thì thêm mảng `overlays` (đúng format trong
   `src/scenes/types.ts`) — script sẽ giữ nguyên, ghép thêm vào sau `caption`/`chapterTitle`.
3. Chạy:
   ```console
   npm run build:scenes
   ```
   Script đọc `content/manifest.json`, đo thời lượng từng audio (dùng
   `@remotion/media-parser`, không cần ffmpeg hệ thống), rồi ghi ra
   `src/scenes/generated.ts`.
4. Sửa `src/scenes/active.ts`, đổi dòng export sang:
   ```ts
   export { generatedScenes as activeScenes } from "./generated";
   ```
5. `npm run dev` để xem preview, hoặc render như bình thường — audio giờ phát đúng
   khớp với scene chứa nó (`<Audio>` tự giới hạn trong `durationInFrames` của scene).

Mỗi lần sửa manifest hoặc thay audio, chạy lại `npm run build:scenes` là đủ, không cần
sửa tay `generated.ts`.

### Ảnh đã có chữ/số liệu in sẵn (chart, bản đồ hoàn chỉnh...)

Nhiều ảnh AI-generated (đặc biệt chart/bản đồ số liệu) đã có tiêu đề, chú thích, số
liệu in sẵn ngay trong ảnh — không "sạch chữ" như style guide khuyến nghị cho nhân vật.
Với loại ảnh này, KHÔNG dùng `chapterTitle` (sẽ chồng chữ), chỉ dùng `caption` làm phụ đề
lồng tiếng, và thêm các field sau trong manifest để tránh cắt/đè nội dung ảnh:

- `"kenBurns": "none"` — giữ tĩnh, không zoom/pan làm crop mất số liệu ở rìa ảnh
- `"fit": "contain"` — hiển thị trọn vẹn ảnh, không crop theo kiểu "cover" mặc định
- `"letterboxColor": "#..."` — màu nền lấp khoảng trống khi contain (nên lấy đúng màu nền của ảnh gốc)
- `"captionBar": { "color": "#...", "heightPercent": 14, "position": "bottom" }` — dành
  riêng 1 dải màu đặc (không đè lên ảnh) để đặt phụ đề, ảnh tự thu nhỏ nhường chỗ

Xem ví dụ đầy đủ trong `content/manifest.example.json` (entry `finished-chart-example`).
Nếu tiêu đề ảnh nằm ở rìa còn lại (vd ảnh có chữ sát đáy nhưng đỉnh trống), có thể bỏ
`captionBar` và chỉ set `"caption": {"position": "top"}`-style bằng field `captionPosition`
trên chính entry manifest thay vì dùng dải màu riêng.

## Thêm scene mới thủ công

Chỉnh `src/scenes/sample.ts` (hoặc tạo file scene mới và trỏ `src/scenes/active.ts`
sang đó). Mỗi scene gồm:

- `background`: `{ type: "image" | "video" | "color", ... }` — ảnh đặt trong
  `public/images/...`, video đặt trong `public/videos/...`
- `overlays`: mảng các lớp chữ/badge overlay bên trên background (xem các loại bên dưới)
- `transitionIn`: `{ type: "fade" | "slide" | "wipe" | "none", direction?, durationInFrames? }`
  — cách cắt cảnh VÀO scene này từ scene trước, mặc định fade 12 frame
- `motion`: `"static" | "animate"` — chỉ để truy vết theo Mục 8 của style guide,
  không ảnh hưởng render
- `durationInFrames`: số frame ở fps 30 (vd 90 frames = 3s)

Ảnh trong `public/images/scene-*.svg` hiện là **placeholder hình học** đứng thay
cho ảnh AI-generated thật — cứ thay `background.src` bằng file ảnh/video thật khi có,
không cần sửa logic overlay.

### Overlay có animation

| `type` | Hiệu ứng | Tương ứng Mục 8 |
|---|---|---|
| `chapterTitle` | badge trượt xuống → title pop/scale → subtitle trượt lên, nền có pattern chéo trôi nhẹ | Text animation chapter card |
| `dataBadge` | số liệu pop-in + đường callout tự vẽ tới vị trí liên quan | Scale-in "pop" |
| `iconLabel` | nhãn trượt lên + fade | — |
| `staggerBadges` | danh sách icon/checklist bật lên lần lượt (`staggerFrames` giữa mỗi item) | Stagger reveal |
| `chartLine` | đường biểu đồ tự vẽ tới `drawEndFrame`, có chấm tròn dẫn đầu | Đường vẽ rơi/tăng |
| `processFlow` | các ô process pop-in lần lượt, mũi tên nối tự vẽ ngay sau | E8 Process Flow |
| `dateHud` / `caption` | trượt vào / fade | — |

Hầu hết overlay nhận thêm `entrance` (`"pop" \| "slideLeft" \| "slideRight" \|
"slideUp" \| "slideDown" \| "fade" \| "none"`) và `delayFrames` để tự phối
stagger nhiều overlay trong cùng 1 scene (vd 2 `dataBadge` với
`entrance: "slideLeft"` / `"slideRight"` cùng lúc = so sánh đối xứng).

## Short dựng hoàn toàn bằng mã: `SumerSalt`

Short dọc 58,9 giây "Thứ Người Sumer Sợ Nhất Không Phải Quân Thù". Hình là SVG vẽ bằng
mã, không dùng ảnh AI hay clip. Tiếng gồm giọng máy cùng nhạc và hiệu ứng tự tổng hợp.
Hình, phụ đề và âm thanh cùng chạy theo `src/sumer/timeline.json`, nên đổi lời đọc thì
cả ba tự dời theo.

```
src/sumer/
  timeline.json        # mốc từng câu, từng chữ, từng cụm phụ đề (tự sinh, đừng sửa tay)
  beats.ts             # mốc cảnh tính từ timeline.json, phải khớp scripts/sumer/marks.py
  Video.tsx            # xếp cảnh, chuyển cảnh, phụ đề, âm thanh
  scenes/              # 20 cảnh, chia sáu tệp theo mạch truyện
  characters.tsx       # nhân vật dùng lại được: khối muối, giọt nước, người, thần
  Thumb.tsx            # ảnh bìa (still SumerThumb)
scripts/sumer/
  script_text.py       # lời thoại, chỗ ngắt phụ đề, khoảng nghỉ
  takes/               # từng câu đã đọc và mốc từng chữ
  fetch_models.py      # tải mô hình giọng và mô hình nghe kiểm tra
  voice.py             # đọc lời bằng Supertonic 3, tự chấm bằng Whisper
  build_timeline.py    # ghép các câu thành một dải giọng và timeline.json
  music.py sfx.py      # nhạc và hiệu ứng, tổng hợp bằng numpy (synth.py)
  mix.py               # trộn ba lớp, ra −14 LUFS
  export_text.py       # phụ đề .srt và hồ sơ kịch bản .txt
```

**Xuất video, ảnh bìa, phụ đề**

```console
npx remotion render SumerSalt out/sumer-salt.mp4 --image-format=png --pixel-format=yuv420p --color-space=bt709 --crf=15
npx remotion still SumerThumb out/sumer-salt-bia.png
python3 scripts/sumer/export_text.py out
```

**Sửa lời một câu** (ví dụ câu `s03`, sau khi sửa trong `script_text.py`)

```console
pip install numpy scipy soundfile sherpa-onnx faster-whisper
python3 scripts/sumer/fetch_models.py models
python3 scripts/sumer/voice.py models/supertonic models/whisper-small scripts/sumer/takes s03
python3 scripts/sumer/build_timeline.py scripts/sumer/takes out/voice.wav
python3 scripts/sumer/mix.py out/voice.wav out/audio --render
ffmpeg -y -i out/audio/soundtrack.wav -b:a 192k public/sumer/soundtrack.mp3
```

Chỉ chỉnh nhạc, hiệu ứng hay cân bằng âm lượng thì chạy từ `build_timeline.py` trở xuống.
Nhịp nhạc tự co giãn để cao trào rơi đúng phách 68; sửa lời nhiều thì nên nghe lại nhạc.

Ghi công khi đăng: giọng đọc Supertonic 3, © 2026 Supertone Inc. (OpenRAIL-M). Phông
Baloo 2 theo giấy phép SIL OFL.

## Short `UBia`

Short dọc 53,9 giây "Vua chờ lăng, thợ nghỉ ủ bia", cùng cách làm với `SumerSalt`: hình ở
`src/ubia/`, tiếng ở `scripts/ubia/`, phần tổng hợp tiếng và trộn dùng chung `scripts/sumer/`.
Điểm cắt của cả hình lẫn tiếng nằm trong `src/ubia/cuts.json`.

- `anim.ts`: đường tăng giảm tốc, lò xo, độ trễ của tóc và váy, nhịp nhún theo nhạc
- `stage.tsx`: máy quay nhiều tầng sâu, các kiểu mở cảnh, hạt bắn
- `world.tsx`: kho bối cảnh (trời, núi, sông Nile, làng, đền, tường chạm chữ), lớp nào cũng tự nhúc nhích
- `scenes/`: 25 cảnh; `Video.tsx`: bảng `JOIN`, mỗi chỗ đổi cảnh là một vật ở cảnh trước biến thành cảnh sau

```console
npx remotion render UBia out/xem.mp4                                             # xem nhanh, 30 hình/giây
python3 scripts/ubia/render.py out/tam out/audio/soundtrack.wav out/u-bia.mp4    # bản giao, 60 hình/giây có nhoè chuyển động
npx remotion still UBiaThumb out/u-bia-bia-1.png --props='{"cover":"bia"}'    # bia, vua, da
python3 scripts/ubia/export_text.py out

python3 scripts/ubia/run.py voice models/supertonic models/whisper-small s03   # đọc lại một câu
python3 scripts/ubia/run.py timeline out/voice.wav
python3 scripts/ubia/run.py mix out/voice.wav out/audio --render
ffmpeg -y -i out/audio/soundtrack.wav -b:a 192k public/ubia/soundtrack.mp3
```

Bộ tiêu đề, mô tả, thẻ tag: `content/u-bia-dong-goi.txt`.

## Commands

**Cài dependencies**

```console
npm i
```

**Xem preview (Remotion Studio)**

```console
npm run dev
```

**Render video**

```console
npx remotion render Infographic out/video.mp4
```

**Render 1 frame để kiểm tra nhanh**

```console
npx remotion still Infographic out/frame.png --frame=30
```

### Lưu ý môi trường sandbox này

Sandbox này chặn tải Chrome headless mặc định của Remotion
(`remotion.media` không nằm trong allowlist mạng). Dùng Chromium headless shell
đã cài sẵn của Playwright bằng cách set biến môi trường trước khi render:

```console
export REMOTION_BROWSER_EXECUTABLE=/opt/pw-browsers/chromium_headless_shell
npx remotion render Infographic out/video.mp4
```

(`remotion.config.ts` tự đọc biến này nếu có.) Ở môi trường khác có thể tải được
Chrome bình thường thì bỏ qua bước này.

## Docs

- Style guide ảnh AI: [`docs/SKILL-FLAT-EXPLAINER.md`](docs/SKILL-FLAT-EXPLAINER.md)
- Remotion fundamentals: https://www.remotion.dev/docs/the-fundamentals
