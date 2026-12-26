"""Trộn giọng đọc + nhạc + hiệu ứng thành một bản âm thanh duy nhất.

    python mix.py <voice.wav> <thư mục ra> [--render]

--render: tổng hợp lại nhạc và hiệu ứng (bỏ qua thì dùng lại hai file đã có trong thư mục ra).
Ra: soundtrack.wav (bản hoàn chỉnh) và ba lớp rời voice/music/sfx.wav, cộng ba lớp = bản hoàn chỉnh.
"""
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
import soundfile as sf
from scipy.ndimage import maximum_filter1d, minimum_filter1d
from scipy.signal import butter, lfilter, resample_poly, sosfiltfilt

import music
import sfx
import synth as S
from marks import IMPACT, TOTAL
from synth import SR

N = int(round(TOTAL * SR))
DB = lambda x: 20 * np.log10(np.maximum(x, 1e-9))
LIN = lambda d: 10 ** (d / 20)

# cân bằng chung
VOICE_RMS = LIN(-17.0)      # độ to của giọng trong lúc đang nói
MUSIC_UNDER = -15.5         # nhạc so với giọng khi đang nói (dB)
MUSIC_LIFT = 5.0            # nhạc nhô lên bấy nhiêu khi giọng nghỉ
SFX_GAIN = 0.5
TARGET_LUFS = -14.0
CEILING = LIN(-1.2)


def peak_eq(x, f, g, q=1.0):
    a, w = 10 ** (g / 40), 2 * np.pi * f / SR
    al = np.sin(w) / (2 * q)
    b = [1 + al * a, -2 * np.cos(w), 1 - al * a]
    c = [1 + al / a, -2 * np.cos(w), 1 - al / a]
    return lfilter(np.array(b) / c[0], np.array(c) / c[0], x, axis=0)


def shelf(x, f, g, high=True):
    a, w = 10 ** (g / 40), 2 * np.pi * f / SR
    k = 1 if high else -1
    c, al = np.cos(w), np.sin(w) / np.sqrt(2)
    r = 2 * np.sqrt(a) * al
    b = [a * ((a + 1) + k * (a - 1) * c + r), -2 * k * a * ((a - 1) + k * (a + 1) * c), a * ((a + 1) + k * (a - 1) * c - r)]
    d = [(a + 1) - k * (a - 1) * c + r, 2 * k * ((a - 1) - k * (a + 1) * c), (a + 1) - k * (a - 1) * c - r]
    return lfilter(np.array(b) / d[0], np.array(d) / d[0], x, axis=0)


def follow(x, att, rel):
    """Bám đường bao: lên nhanh theo att, xuống chậm theo rel (giây). Chạy ở 1 kHz cho nhẹ."""
    ka, kr = np.exp(-1 / (att * 1000)), np.exp(-1 / (rel * 1000))
    y, s = np.empty_like(x), x[0]
    for i, v in enumerate(x):
        k = ka if v > s else kr
        s = k * s + (1 - k) * v
        y[i] = s
    return y


def slow(x):      # 48 kHz → 1 kHz (RMS từng ms)
    m = x[: len(x) // 48 * 48].reshape(-1, 48)
    return np.sqrt((m ** 2).mean(1))


def fast(g):      # 1 kHz → 48 kHz
    return np.interp(np.arange(N), np.arange(len(g)) * 48 + 24, g)


def voice_chain(v):
    v = S.hp(v, 80, 2)
    v = peak_eq(v, 260, -1.5, 0.9)
    v = peak_eq(v, 3300, 2.0, 0.8)
    v = shelf(v, 8000, 2.5)
    e = DB(follow(slow(v), 0.004, 0.09))
    top = np.percentile(e, 95)
    cut = np.maximum(0, e - (top - 9)) * (1 - 1 / 2.4)      # nén nhẹ: câu nào cũng rõ như nhau
    v = deess(v * fast(LIN(-cut)))
    return v * (VOICE_RMS / spoken_rms(v))


def deess(v, under=-12.5, ratio=6.0):
    """Dịu các âm s, x, kh: dải trên 4,5 kHz không được to hơn mức giọng trung bình trừ `under` dB"""
    hi = sosfiltfilt(butter(4, 4500, "high", fs=SR, output="sos"), v)      # lọc không lệch pha nên phần còn lại = v - hi
    e = DB(follow(slow(hi), 0.0008, 0.03))
    over = np.maximum(0, e - (DB(spoken_rms(v)) + under))
    cut = np.roll(over * (1 - 1 / ratio), -2)                              # mở sớm 2 ms để không lọt đầu âm
    return v - hi + hi * fast(LIN(-cut))


def talking(v):
    """1 khi đang nói, 0 khi nghỉ; mở sớm 0,1 giây, đóng chậm"""
    e = slow(v)
    on = (e > 0.06 * np.percentile(e, 98)).astype(float)
    on = maximum_filter1d(on, 180)                            # nối các khe nhỏ giữa hai chữ
    on = np.roll(on, -60)
    return follow(on, 0.05, 0.22)


def spoken_rms(v):
    e = slow(v)
    return np.sqrt((e[e > 0.06 * np.percentile(e, 98)] ** 2).mean())


def lufs(x):
    """Độ to theo chuẩn ITU-R BS.1770-4"""
    k = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x, axis=0)
    k = lfilter([1.0, -2.0, 1.0], [1, -1.99004745483398, 0.99007225036621], k, axis=0)
    p = np.concatenate([[0], np.cumsum((k ** 2).sum(1))])
    w, h = int(0.4 * SR), int(0.1 * SR)
    i = np.arange(0, len(x) - w, h)
    z = (p[i + w] - p[i]) / w
    z = z[z > 10 ** ((-70 + 0.691) / 10)]
    z = z[z > z.mean() * 0.1]
    return -0.691 + 10 * np.log10(z.mean())


def true_peak(x):
    return np.abs(resample_poly(x, 4, 1, axis=0)).max()


def limit(x, ceil):
    """Chặn đỉnh có nhìn trước 4 ms, đo trên tín hiệu lấy mẫu gấp bốn"""
    p = np.abs(resample_poly(x, 4, 1, axis=0)).max(1)[: 4 * len(x)].reshape(-1, 4).max(1)
    g = np.minimum(1, ceil / np.maximum(p, 1e-9))
    w = int(0.004 * SR)
    g = minimum_filter1d(g, 2 * w + 1)
    r = np.exp(-1 / (0.06 * SR))                              # nhả 60 ms
    s, out = 1.0, np.empty_like(g)
    for a in range(0, len(g), 16):                            # bước 16 mẫu là đủ mịn trước khi làm trơn
        s = min(g[a : a + 16].min(), 1 - (1 - s) * r ** 16)
        out[a : a + 16] = s
    h = np.hanning(2 * w + 1)
    return np.convolve(np.pad(out, w, mode="edge"), h / h.sum(), "valid")


def _part(which):
    return (music.render(), None) if which == "music" else (sfx.render(), sorted(sfx.LOG))


def main(voice_path, out, render):
    os.makedirs(out, exist_ok=True)
    raw = {k: os.path.join(out, f"_{k}_raw.wav") for k in ("music", "sfx")}
    if render or not all(map(os.path.exists, raw.values())):
        with ProcessPoolExecutor(2) as ex:
            for k, (y, cues) in zip(raw, ex.map(_part, raw)):
                sf.write(raw[k], y, SR, subtype="FLOAT")
                if cues:
                    json.dump(cues, open(os.path.join(out, "cues.json"), "w"), ensure_ascii=False)
    m, x = sf.read(raw["music"])[0][:N], sf.read(raw["sfx"])[0][:N]
    v = sf.read(voice_path)[0]
    v = np.pad(v, (0, max(0, N - len(v))))[:N]

    v = voice_chain(v)
    talk = fast(talking(v))
    v = v * limit(v[:, None], VOICE_RMS * LIN(14))            # gọt phụ âm bật ngay trên lớp giọng, để nhạc không bị thụt theo

    # nhạc: bớt ù, nhường chỗ cho giọng cả về độ to lẫn dải 1-4 kHz
    m = shelf(m, 110, -3.0, high=False)
    m = shelf(m, 6000, 3.0)
    body = np.sqrt((m[talk > 0.9] ** 2).sum(1).mean() / 2)
    m *= VOICE_RMS * LIN(MUSIC_UNDER + MUSIC_LIFT) / body
    mid = S.bp(m, 1000, 4000, 1)
    m = m - mid * (0.30 * talk)[:, None]
    m *= LIN(-MUSIC_LIFT * talk)[:, None]
    # hụt hơi ngay trước cao trào để cú trầm có chỗ rơi
    t = np.arange(N) / SR
    m *= np.interp(t, [IMPACT - 0.16, IMPACT - 0.05, IMPACT + 0.02, IMPACT + 0.5], [1, 0.25, 0.25, 1])[:, None]

    x = x * LIN(SFX_GAIN) * LIN(-2.0 * talk)[:, None]
    vv = np.stack([v, v], 1)

    parts = dict(voice=vv, music=m, sfx=x)
    bus = sum(parts.values())
    gain = 1.0
    for _ in range(6):                                        # dò độ to: chặn đỉnh làm nhỏ đi nên phải lặp
        g = limit(bus * gain, CEILING)
        gain *= LIN(TARGET_LUFS - lufs(bus * gain * g[:, None]))
    g = limit(bus * gain, CEILING)
    done = bus * gain * g[:, None]
    sf.write(os.path.join(out, "soundtrack.wav"), done, SR, subtype="PCM_24")
    for k, y in parts.items():
        sf.write(os.path.join(out, k + ".wav"), y * gain * g[:, None], SR, subtype="PCM_24")

    print(f"độ to {lufs(done):.2f} LUFS | đỉnh thật {DB(true_peak(done)):.2f} dBTP | khuếch đại {DB(gain):+.1f} dB")
    print(f"chặn đỉnh: sâu nhất {DB(g.min()):.1f} dB, quá 1 dB trong {100 * (g < LIN(-1)).mean():.1f}% thời lượng, quá 3 dB trong {100 * (g < LIN(-3)).mean():.2f}%")
    on, off = talk > 0.9, talk < 0.1
    rms = lambda y, k: DB(np.sqrt((y[k] ** 2).sum(1).mean() / 2))
    print(f"đang nói:  giọng {rms(vv, on):.1f}  nhạc {rms(m, on):.1f}  hiệu ứng {rms(x, on):.1f} dB")
    print(f"khi nghỉ:  nhạc {rms(m, off):.1f}  hiệu ứng {rms(x, off):.1f} dB  ({100 * off.mean():.0f}% thời lượng)")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], "--render" in sys.argv)
