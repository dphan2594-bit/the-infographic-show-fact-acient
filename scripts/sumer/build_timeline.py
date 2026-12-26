"""Ghép các câu đã đọc thành một dải giọng + xuất mốc thời gian cho phần hình.

    python build_timeline.py <thư mục takes> <voice.wav>

Thư mục takes chứa s01.flac ... s15.flac (44,1 kHz mono) và words.json (mốc từng chữ), do voice.py ghi ra.
Kết quả: <voice.wav> (48 kHz) và src/sumer/timeline.json.
"""
import json
import os
import sys

import numpy as np
import soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt, sosfiltfilt

import script_text
from script_text import GAP_AFTER, LEAD_IN, LINES

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
SPOKEN = getattr(script_text, "SPOKEN", {"Sumer": 2, "Babylon": 3})      # chữ nào đọc thành nhiều âm tiết
OUT_JSON = os.path.join(HERE, "..", "..", "src", "sumer", "timeline.json")


def peaking(x, f0, gain_db, q):
    a = 10 ** (gain_db / 40)
    w = 2 * np.pi * f0 / SR
    al = np.sin(w) / (2 * q)
    b = [1 + al * a, -2 * np.cos(w), 1 - al * a]
    c = [1 + al / a, -2 * np.cos(w), 1 - al / a]
    sos = np.array([[b[0] / c[0], b[1] / c[0], b[2] / c[0], 1, c[1] / c[0], c[2] / c[0]]])
    return sosfilt(sos, x)


def compress(x, thr_db=-20.0, ratio=2.6, att=0.006, rel=0.12):
    env = np.abs(x)
    a, r = np.exp(-1 / (SR * att)), np.exp(-1 / (SR * rel))
    out = np.empty_like(env)
    e = 0.0
    for i, v in enumerate(env):
        e = a * e + (1 - a) * v if v > e else r * e + (1 - r) * v
        out[i] = e
    db = 20 * np.log10(np.maximum(out, 1e-5))
    red = np.where(db > thr_db, (thr_db - db) * (1 - 1 / ratio), 0.0)
    return x * 10 ** (red / 20)


def polish(x):
    x = sosfiltfilt(butter(2, 72, "highpass", fs=SR, output="sos"), x)
    x = peaking(x, 240, -1.5, 0.9)
    x = peaking(x, 3300, 2.2, 0.8)
    x = peaking(x, 9000, 1.0, 0.7)
    voiced = x[np.abs(x) > 0.02 * np.abs(x).max()]
    x = x / np.sqrt((voiced ** 2).mean()) * 0.13
    x = compress(x)
    voiced = x[np.abs(x) > 0.02 * np.abs(x).max()]
    x = x / np.sqrt((voiced ** 2).mean()) * 0.13
    n = int(0.008 * SR)
    x[:n] *= np.linspace(0, 1, n)
    m = int(0.03 * SR)
    x[-m:] *= np.linspace(1, 0, m)
    return x


def main(takes, voice_path):
    words = json.load(open(os.path.join(takes, "words.json"), encoding="utf-8"))
    t, parts, lines, caps = LEAD_IN, [], [], []
    for lid, cap, _ in LINES:
        a, sr = sf.read(os.path.join(takes, lid + ".flac"), dtype="float64")
        a = resample_poly(a, 160, 147) if sr == 44100 else a
        a = polish(a)
        dur = len(a) / SR
        parts.append((t, a))
        w = words[lid]["words"]
        lines.append(dict(id=lid, start=round(t, 3), end=round(t + dur, 3),
                          words=[[x[0].strip(".,:?!"), round(t + x[1], 2), round(t + x[2], 2)] for x in w]))
        # phụ đề: đếm âm tiết của văn bản máy đọc cho từng cụm
        i = 0
        chunks = [c.strip() for c in cap.split("|")]
        spans = []
        for c in chunks:
            k = 0
            for tok in c.split():
                k += SPOKEN.get(tok.strip(".,:?!“”"), 1)
            spans.append((c, w[i][1], w[min(i + k, len(w)) - 1][2]))
            i += k
        assert i == len(w), (lid, i, len(w))
        for j, (c, s, e) in enumerate(spans):
            nxt = spans[j + 1][1] if j + 1 < len(spans) else min(dur, e + 0.12)
            e2 = nxt if nxt - e < 0.45 else e + 0.15
            caps.append(dict(text=c, start=round(t + s, 2), end=round(t + e2, 2), line=lid))
        t += dur + GAP_AFTER[lid]
    total = round(t, 3)
    n = int(np.ceil(total * SR))
    v = np.zeros(n)
    for s, a in parts:
        i = int(s * SR)
        v[i:i + len(a)] += a
    os.makedirs(os.path.dirname(os.path.abspath(voice_path)), exist_ok=True)
    sf.write(voice_path, v.astype(np.float32), SR, subtype="FLOAT")
    frames = int(round(total * 30))
    data = dict(fps=30, durationInFrames=frames, total=total, lines=lines, captions=caps)
    json.dump(data, open(OUT_JSON, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("tổng", total, "s =", frames, "frame;", len(caps), "cụm phụ đề")
    for l in lines:
        print(l["id"], l["start"], l["end"])


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
