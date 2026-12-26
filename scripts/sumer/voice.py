"""Đọc lời thoại bằng Supertonic 3 (chạy trên máy, không tốn phí) và tự chấm bằng Whisper.

    python voice.py <thư mục supertonic> <thư mục whisper-small> <thư mục takes> [mã câu ...]

Mỗi câu đọc nhiều bản, giữ bản Whisper nghe ra đúng lời nhất. Ghi <takes>/<mã câu>.flac và
mốc từng chữ vào <takes>/words.json; bỏ trống mã câu thì đọc cả bài. Chạy tiếp build_timeline.py.
"""
import difflib
import json
import os
import re
import sys
import unicodedata

import numpy as np
import sherpa_onnx
import soundfile as sf
from faster_whisper import WhisperModel
from scipy.signal import resample_poly

from script_text import LINES, tts_text

VOICE = 7        # giọng nam của bản đầu tiên
TAKES = 6
STEPS = 20
# tốc độ riêng từng câu: câu chốt thì chậm, câu giải thích thì nhanh
SPEED = dict(s01=1.12, s02=1.0, s03=1.25, s04=1.08, s05=0.95, s06=1.22, s07=1.2, s08=1.28, s09=1.15,
             s10=1.32, s11=1.15, s12=1.18, s13=1.2, s14=1.25, s15=0.9)
DIGITS = {"5.000": "năm nghìn", "2%": "hai phần trăm", "2 phần 3": "hai phần ba", "2/3": "hai phần ba", "2-3": "hai ba",
          "2, 3": "hai ba", " 1 ": " một "}


def load_voice(d):
    p = lambda f: os.path.join(d, f)
    files = [p(f + ".onnx") for f in ("duration_predictor", "text_encoder", "vector_estimator", "vocoder")]
    model = sherpa_onnx.OfflineTtsSupertonicModelConfig(*files, p("tts.json"), p("unicode_indexer.bin"), p("voice.bin"))
    return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(
        model=sherpa_onnx.OfflineTtsModelConfig(supertonic=model, num_threads=4, provider="cpu"), max_num_sentences=1))


def speak(tts, text, speed):
    g = sherpa_onnx.GenerationConfig()
    g.sid, g.speed, g.num_steps, g.silence_scale, g.extra = VOICE, speed, STEPS, 0.2, {"lang": "vi"}
    a = tts.generate(text, g)
    x, sr = np.array(a.samples, dtype=np.float32), a.sample_rate
    w = int(sr * 0.005)                                       # cắt im lặng hai đầu
    r = 20 * np.log10(np.maximum(np.sqrt((x[: len(x) // w * w].reshape(-1, w) ** 2).mean(1)), 1e-6))
    on = np.where(r > r.max() - 42)[0]
    return x[max(0, on[0] * w - int(0.02 * sr)) : (on[-1] + 1) * w + int(0.06 * sr)], sr


def tokens(s):
    return re.sub(r"[^\w\s]", " ", unicodedata.normalize("NFC", s.lower())).split()


def bare(s):      # bỏ dấu thanh: Whisper hay nhầm thanh dù giọng đọc đúng
    return unicodedata.normalize("NFC", "".join(c for c in unicodedata.normalize("NFD", s.lower()) if c not in "\u0300\u0301\u0303\u0309\u0323"))


def align(ref, heard, dur):
    """Gán mốc giờ Whisper nghe được cho từng chữ của kịch bản; chữ nào nghe hụt thì nội suy"""
    sim = lambda a, b: difflib.SequenceMatcher(None, bare(a).strip(".,:?!"), bare(b).strip(".,:?!")).ratio() - 0.2
    n, k = len(ref), len(heard)
    D, B = np.zeros((n + 1, k + 1)), np.zeros((n + 1, k + 1), int)
    D[:, 0], D[0, :], B[:, 0], B[0, :] = -0.4 * np.arange(n + 1), -0.4 * np.arange(k + 1), 1, 2
    for i in range(1, n + 1):
        for j in range(1, k + 1):
            D[i, j], B[i, j] = max((D[i - 1, j - 1] + sim(ref[i - 1], heard[j - 1][0]), 0), (D[i - 1, j] - 0.4, 1), (D[i, j - 1] - 0.4, 2))
    span, i, j = [None] * n, n, k
    while i or j:
        b = B[i, j]
        if b == 0:
            span[i - 1] = heard[j - 1][1:]
        i, j = i - (b != 2), j - (b != 1)
    known = [q for q in range(n) if span[q]]
    for q in range(n):
        if span[q] is None:
            a, z = max((p for p in known if p < q), default=-1), min((p for p in known if p > q), default=n)
            lo, hi = span[a][1] if a >= 0 else 0.02, span[z][0] if z < n else dur - 0.05
            step = max(hi - lo, 0.05 * (z - a - 1)) / (z - a - 1)
            span[q] = (lo + step * (q - a - 1), lo + step * (q - a))
            known = sorted(known + [q])
    return [[w, round(float(s), 2), round(float(e), 2)] for w, (s, e) in zip(ref, span)]


def main(voice_dir, whisper_dir, out, only):
    os.makedirs(out, exist_ok=True)
    book = os.path.join(out, "words.json")
    words = json.load(open(book, encoding="utf-8")) if os.path.exists(book) else {}
    tts, ear = load_voice(voice_dir), WhisperModel(whisper_dir, device="cpu", compute_type="int8", cpu_threads=4)
    for line in LINES:
        lid, text = line[0], tts_text(line)
        if only and lid not in only:
            continue
        best = None
        for k in range(TAKES):
            a, sr = speak(tts, text, SPEED.get(lid, 1.15) * (1 + 0.03 * (k % 3 - 1)))
            x = resample_poly(a, 160, 441).astype(np.float32)     # 44,1 → 16 kHz
            got = list(ear.transcribe(x, language="vi", beam_size=3, temperature=0, condition_on_previous_text=False, word_timestamps=True)[0])
            said = " ".join(s.text for s in got).lower()
            for d, w in DIGITS.items():
                said = said.replace(d, w)
            match = difflib.SequenceMatcher(None, tokens(text), tokens(said)).ratio()
            score = match + 0.25 * (np.mean([s.avg_logprob for s in got]) if got else -9)
            if best is None or score > best[0]:
                best = (score, match, a, sr, [(w.word.strip(), w.start, w.end) for s in got for w in s.words])
        _, match, a, sr, heard = best
        sf.write(os.path.join(out, lid + ".flac"), a, sr)
        words[lid] = dict(words=align(text.replace("-", " ").split(), heard, len(a) / sr))
        json.dump(words, open(book, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print(f"{lid} {len(a) / sr:.2f}s, khớp {100 * match:.0f}% | {' '.join(h[0] for h in heard)}", flush=True)


if __name__ == "__main__":
    main(*sys.argv[1:4], set(sys.argv[4:]))
