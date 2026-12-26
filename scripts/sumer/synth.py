"""Nhạc cụ và tiếng động tự tổng hợp bằng numpy.

Không dùng một mẫu thu âm nào, nên không vướng bản quyền. Mọi hàm trả về mảng
float64 ở 48 kHz: 1 chiều là mono, (n, 2) là stereo.
"""
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000
_rng = np.random.default_rng(20)


def seed(k):
    """Đặt lại hạt giống để mỗi lần dựng ra đúng một file như nhau."""
    global _rng
    _rng = np.random.default_rng(k)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


_NAMES = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def note(s):
    """'Bb3' -> 58"""
    p = _NAMES[s[0]]
    i = 1
    while s[i] in "#b":
        p += 1 if s[i] == "#" else -1
        i += 1
    return p + 12 * (int(s[i:]) + 1)


def tt(d):
    return np.arange(int(d * SR)) / SR


def noise(d):
    return _rng.standard_normal(int(d * SR))


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, min(hi, SR * 0.49)], "bandpass", fs=SR, output="sos"), x, axis=0)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, "highpass", fs=SR, output="sos"), x, axis=0)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, "lowpass", fs=SR, output="sos"), x, axis=0)


def fade(x, a=0.002, r=0.012):
    x = x.copy()
    n, m = min(len(x), max(1, int(a * SR))), min(len(x), max(1, int(r * SR)))
    up, dn = np.linspace(0, 1, n), np.linspace(1, 0, m)
    if x.ndim == 2:
        up, dn = up[:, None], dn[:, None]
    x[:n] *= up
    x[-m:] *= dn
    return x


def norm(x, peak=1.0):
    m = np.abs(x).max()
    return x * (peak / m) if m > 0 else x


def stereo(x, pan=0.0):
    """pan -1 (trái) .. 1 (phải), giữ nguyên công suất"""
    if x.ndim == 2:
        return x
    a = (pan + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], 1) * np.sqrt(2) * 0.7071


def partials(f, d, ratios, amps, taus, phase=0.0):
    """Tổng các hoạ âm tắt dần — cách rẻ nhất để có gõ, gảy, chuông."""
    t = tt(d)
    y = np.zeros_like(t)
    for r, a, q in zip(ratios, amps, taus):
        if f * r < 16000 and abs(a) > 1e-4:
            y += a * np.exp(-t / q) * np.sin(2 * np.pi * f * r * t + phase * r)
    return y


# ───────────── nhạc cụ ─────────────

def marimba(m, d=1.0, v=1.0):
    f = hz(m)
    q = 0.40 * (220 / f) ** 0.55
    y = partials(f, max(d, q * 5), [1, 3.97, 9.4], [1, 0.24 * v, 0.06 * v], [q, q * 0.2, q * 0.08])
    k = bp(noise(0.02), 500, 2600) * np.exp(-tt(0.02) / 0.004)
    y[: len(k)] += 0.10 * v * k
    return fade(y, 0.0015, 0.04) * v


def pluck(m, d=0.6, v=1.0, bright=1.0):
    """Synth pluck: bộ lọc khép dần = hoạ âm cao tắt trước"""
    f = hz(m)
    n = np.arange(1, int(min(20, 7500 / f)) + 1)
    a = (1 / n) * np.where(n % 2 == 0, 0.5, 1)
    y = partials(f, d, n, a, 1 / (3.4 + 2.5 / bright * n)) + 0.6 * partials(f * 1.0035, d, n, a, 1 / (3.4 + 2.5 / bright * n))
    return fade(y, 0.002, 0.03) * 0.6 * v


def pizz(m, d=0.45, v=1.0):
    """Dây gảy ngắn, hài hước"""
    f = hz(m)
    n = np.arange(1, int(min(16, 6000 / f)) + 1)
    a = np.abs(np.sin(n * np.pi * 0.23)) / n ** 1.05
    y = partials(f, d, n * (1 + 0.0002 * n * n), a, 1 / (7.5 + 2.4 * n))
    k = bp(noise(0.012), 300, 1800) * np.exp(-tt(0.012) / 0.003)
    y[: len(k)] += 0.16 * v * k
    return fade(y, 0.0015, 0.03) * 1.25 * v


def lyre(m, d=1.6, v=1.0):
    """Đàn lia: gảy lệch tâm, ngân dài, hơi chua — nhạc cụ có thật ở Ur"""
    f = hz(m)
    n = np.arange(1, int(min(22, 9000 / f)) + 1)
    a = np.abs(np.sin(n * np.pi * 0.17)) / n ** 0.9
    y = partials(f, d, n * (1 + 0.00035 * n * n), a, 1 / (1.6 + 0.62 * n * (f / 260) ** 0.35))
    k = bp(noise(0.008), 1200, 5000) * np.exp(-tt(0.008) / 0.002)
    y[: len(k)] += 0.12 * v * k
    return fade(y, 0.001, 0.08) * 0.95 * v


def bell(m, d=1.8, v=1.0, soft=False):
    """Chuông thanh kim loại (hộp nhạc)"""
    f = hz(m)
    q = 0.85 * (880 / f) ** 0.4
    a = [1, 0.18, 0.06, 0.02] if soft else [1, 0.34, 0.15, 0.06]
    y = partials(f, min(d, q * 6), [1, 2.756, 5.404, 8.933], a, [q, q * 0.42, q * 0.18, q * 0.09])
    return fade(y, 0.0012, 0.06) * v


def bass(m, d=0.5, v=1.0):
    f = hz(m)
    t = tt(d + 0.06)
    y = np.sin(2 * np.pi * f * t) + 0.42 * np.sin(4 * np.pi * f * t) * np.exp(-t * 5) + 0.18 * np.sin(6 * np.pi * f * t) * np.exp(-t * 9)
    y *= 0.35 + 0.65 * np.exp(-t * 2.6)
    return fade(np.tanh(1.5 * y) * 0.7, 0.006, 0.06) * v


def spicc(m, d=0.26, v=1.0):
    """Dây kéo ngắn, dồn dập"""
    f = hz(m)
    n = np.arange(1, int(min(26, 9000 / f)) + 1)
    a = (1 / n) * np.exp(-n * f / 4200)
    y = sum(partials(f * c, d, n, a, np.full(len(n), 0.13), p) for c, p in ((0.9965, 0.3), (1, 1.7), (1.0037, 2.9)))
    y += 0.05 * bp(noise(d), 1500, 5000)[: len(y)] * np.exp(-tt(d)[: len(y)] / 0.05)
    return fade(y, 0.012, 0.05) * 0.5 * v


def _sus(notes, d, a, r, amp_of, cents, vib=0.0):
    t = tt(d + r)
    env = np.minimum(1, t / a) ** 1.4 * np.where(t < d, 1, np.clip(1 - (t - d) / r, 0, 1) ** 1.6)
    out = np.zeros((len(t), 2))
    for i, m in enumerate(notes):
        f0 = hz(m)
        for j, c in enumerate(cents):
            f = f0 * 2 ** (c / 1200)
            ph = 2 * np.pi * f * t + (vib * f / 5.1) * np.sin(2 * np.pi * 5.1 * t + j * 2.1 + i)
            y = np.zeros_like(t)
            for n in range(1, 15):
                q = amp_of(n, n * f)
                if n * f > 9000 or q < 1e-3:
                    continue
                y += q * np.sin(n * ph + n * (i * 1.3 + j * 2.4))
            pan = (j / max(1, len(cents) - 1) * 2 - 1) * 0.8
            out += stereo(y, pan)
    return out * env[:, None] / (len(notes) ** 0.6 * len(cents))


def pad(notes, d, v=1.0, bright=850, a=0.35, r=0.7):
    x = _sus(notes, d, a, r, lambda n, f: 1 / n / (1 + (f / bright) ** 2), (-8, 0, 7))
    trem = 1 + 0.10 * np.sin(2 * np.pi * 0.35 * tt(d + r))[: len(x)]
    return x * trem[:, None] * v


def choir(notes, d, v=1.0, a=0.5, r=0.7):
    """Giọng 'a' tổng hợp: hoạ âm đi qua ba formant"""
    def form(n, f):
        return (np.exp(-((f - 680) / 190) ** 2) + 0.55 * np.exp(-((f - 1150) / 230) ** 2) + 0.16 * np.exp(-((f - 2650) / 420) ** 2) + 0.18 * np.exp(-((f - 200) / 160) ** 2)) / n ** 0.35
    return _sus(notes, d, a, r, form, (-11, -3, 4, 12), vib=0.006) * v


def swell(notes, d, v=1.0):
    """Kèn đồng dồn lên: càng về cuối càng sáng"""
    t = tt(d)
    p = (t / d) ** 1.8
    out = np.zeros((len(t), 2))
    for i, m in enumerate(notes):
        for j, c in enumerate((-6, 0, 6)):
            f = hz(m) * 2 ** (c / 1200)
            y = np.zeros_like(t)
            for n in range(1, int(min(18, 7000 / f)) + 1):
                cut = 260 + 2600 * p
                y += (1 / n) / (1 + (n * f / cut) ** 3) * np.sin(2 * np.pi * n * f * t + i + 2 * j)
            out += stereo(y, (j - 1) * 0.7)
    return fade(out * (0.12 + 0.88 * p)[:, None], 0.05, 0.02) * v / (3 * len(notes) ** 0.6)


def kick(v=1.0):
    t = tt(0.26)
    f = 47 + 95 * np.exp(-t / 0.028)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.085)
    y[: int(0.004 * SR)] += 0.10 * noise(0.004)
    return fade(y, 0.0008, 0.05) * v


def tom(m=45, v=1.0):
    t = tt(0.42)
    f = hz(m) * (1 + 0.55 * np.exp(-t / 0.03))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.13) + 0.10 * lp(noise(0.42), 1800) * np.exp(-t / 0.03)
    return fade(y, 0.001, 0.08) * v


def snap(v=1.0):
    t = tt(0.2)
    y = np.zeros_like(t)
    for o, g in ((0, 0.6), (0.011, 0.8), (0.023, 1.0)):
        k = int(o * SR)
        y[k:] += g * noise(0.2)[: len(y) - k] * np.exp(-t[: len(y) - k] / (0.006 if g < 1 else 0.045))
    return fade(bp(y, 1100, 4200), 0.0005, 0.04) * 0.5 * v


def shaker(v=1.0):
    t = tt(0.09)
    return fade(hp(noise(0.09), 6200) * np.minimum(1, t / 0.012) * np.exp(-t / 0.024), 0.001, 0.02) * 0.30 * v


def hat(v=1.0):
    t = tt(0.05)
    return fade(hp(noise(0.05), 7600) * np.exp(-t / 0.010), 0.0005, 0.01) * 0.30 * v


# ───────────── hiệu ứng ─────────────

def whoosh(d, f0, f1, f2=None, peak=0.5, bw=0.55, pan=(0, 0), air=0.25):
    """Tiếng vút: nhiễu trắng đi qua khe lọc trượt theo thời gian (nhân trên phổ STFT).

    peak: vị trí đỉnh âm lượng trong khoảng 0..1 của độ dài d
    """
    n, hop, win = int(d * SR), 256, 1024
    x = noise(d + 2 * win / SR)
    w = np.hanning(win)
    frames = (len(x) - win) // hop
    fr = np.fft.rfftfreq(win, 1 / SR)
    lf = np.log2(np.maximum(fr, 20))
    out = np.zeros(len(x))
    f2 = f1 if f2 is None else f2
    for i in range(frames):
        u = min(1.0, i * hop / n)
        c = f0 * (f1 / f0) ** (u / peak) if u < peak else f1 * (f2 / f1) ** ((u - peak) / (1 - peak))
        g = np.exp(-0.5 * ((lf - np.log2(c)) / bw) ** 2) + air * np.exp(-0.5 * ((lf - np.log2(min(9000, c * 3.2))) / 0.7) ** 2)
        s = i * hop
        out[s : s + win] += np.fft.irfft(np.fft.rfft(x[s : s + win] * w) * g, win) * w
    y = out[win // 2 : win // 2 + n]
    u = np.linspace(0, 1, n)
    up, dn = np.clip(u / peak, 0, 1), np.clip((u - peak) / (1 - peak), 0, 1)
    env = np.where(u < peak, np.sin(up * np.pi / 2) ** 2.2, np.clip(np.cos(dn * np.pi / 2), 0, 1) ** 1.8)
    y = norm(y * env)
    a = (np.linspace(pan[0], pan[1], n) + 1) * np.pi / 4
    return fade(np.stack([y * np.cos(a), y * np.sin(a)], 1), 0.004, 0.02)


def pop(f=520, up=1.9, d=0.075, v=1.0):
    """Tiếng 'bụp' tròn: cao độ vọt lên rồi tắt"""
    t = tt(d)
    g = f * up ** np.minimum(1, t / (d * 0.55))
    y = np.sin(2 * np.pi * np.cumsum(g) / SR) * np.exp(-t / (d * 0.32))
    return fade(y, 0.002, 0.012) * v


def drip(f=700, d=0.07, up=2.4, v=1.0):
    """Giọt nước / bọt khí"""
    t = tt(d)
    g = f * (1 + (up - 1) * (t / d) ** 1.4)
    return fade(np.sin(2 * np.pi * np.cumsum(g) / SR) * np.exp(-t / (d * 0.36)) * np.minimum(1, t / 0.004), 0.001, 0.01) * v


def tick(f=2600, v=1.0):
    t = tt(0.022)
    return fade(np.sin(2 * np.pi * f * t) * np.exp(-t / 0.0042) + 0.35 * hp(noise(0.022), 3500) * np.exp(-t / 0.0018), 0.0004, 0.004) * v


def tock(f=880, v=1.0):
    t = tt(0.06)
    return fade((np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.71 * t)) * np.exp(-t / 0.011), 0.0005, 0.01) * 0.8 * v


def ting(m, d=0.5, v=1.0):
    """Pha lê — chữ ký âm thanh của muối"""
    f = hz(m)
    y = partials(f, d, [1, 2.32, 4.25, 6.1], [1, 0.45, 0.26, 0.1], [0.16, 0.09, 0.05, 0.03])
    return fade(y, 0.0008, 0.04) * 0.7 * v


def grains(d, rate=300, lo=2600, hi=8500, shape=None, v=1.0):
    """Hạt muối rơi lạo xạo: hàng trăm tiếng gõ li ti"""
    n = int(d * SR)
    y = np.zeros((n + 800, 2))
    for _ in range(int(rate * d)):
        u = _rng.random()
        g = shape(u) if shape else np.sin(np.pi * u) ** 0.6
        if _rng.random() > g:
            continue
        f = lo * (hi / lo) ** _rng.random()
        q = _rng.uniform(0.0009, 0.0036)
        k = int(q * 6 * SR)
        t = np.arange(k) / SR
        s = int(u * n)
        p = (_rng.uniform(-0.8, 0.8) + 1) * np.pi / 4
        z = np.sin(2 * np.pi * f * t + _rng.random() * 6) * np.exp(-t / q) * _rng.random() ** 1.7
        e = min(k, len(y) - s)
        y[s : s + e, 0] += z[:e] * np.cos(p)
        y[s : s + e, 1] += z[:e] * np.sin(p)
    return fade(norm(y), 0.001, 0.01) * v


def thud(f=150, d=0.22, v=1.0, dirt=0.5, floor=95):
    """Cú rơi mềm — cố ý cắt bỏ phần siêu trầm, để dành cho cao trào"""
    t = tt(d)
    g = f * (0.55 + 0.75 * np.exp(-t / 0.03))
    y = np.sin(2 * np.pi * np.cumsum(g) / SR) * np.exp(-t / (d * 0.26))
    y += dirt * bp(noise(d), 250, 1700) * np.exp(-t / 0.022)
    return fade(norm(hp(y, floor)), 0.001, 0.03) * v


def slap(v=1.0, f=(700, 3600)):
    t = tt(0.13)
    y = bp(noise(0.13), *f) * np.exp(-t / 0.019) + 0.8 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.03)
    return fade(norm(y), 0.0006, 0.02) * v


def crack(d=0.35, n=26, v=1.0, grow=2.2):
    """Đất sét nứt: những tiếng tách dày dần"""
    y = np.zeros(int((d + 0.06) * SR))
    for i in range(n):
        s = int(d * ((i + _rng.random()) / n) ** (1 / grow) * SR)
        f = _rng.uniform(900, 3400)
        k = int(0.03 * SR)
        t = np.arange(k) / SR
        z = (np.sin(2 * np.pi * f * t) * 0.6 + bp(_rng.standard_normal(k), 900, 5200)) * np.exp(-t / _rng.uniform(0.002, 0.006))
        e = min(k, len(y) - s)
        y[s : s + e] += z[:e] * (0.35 + 0.65 * i / n) * _rng.uniform(0.4, 1)
    return fade(norm(y), 0.0005, 0.02) * v


def shatter(d=1.1, n=90, v=1.0):
    """Phiến đất sét vỡ tan"""
    y = np.zeros((int(d * SR), 2))
    t0 = tt(0.12)
    b = bp(noise(0.12), 500, 6500) * np.exp(-t0 / 0.022)
    y[: len(b)] += stereo(b * 0.9)
    for _ in range(n):
        s = int(d * 0.85 * _rng.random() ** 2.3 * SR)
        f = 850 * 6.2 ** _rng.random()
        q = _rng.uniform(0.006, 0.045)
        k = int(min(q * 6, 0.22) * SR)
        t = np.arange(k) / SR
        z = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.73 * t)) * np.exp(-t / q) * _rng.uniform(0.05, 0.32)
        e = min(k, len(y) - s)
        y[s : s + e] += stereo(z[:e], _rng.uniform(-0.9, 0.9))
    return fade(norm(y), 0.0005, 0.05) * v


def impact(v=1.0):
    """Cú trầm DUY NHẤT của cả video"""
    t = tt(2.4)
    sub = np.sin(2 * np.pi * np.cumsum(34 + 62 * np.exp(-t / 0.055)) / SR) * np.exp(-t / 0.52)
    punch = np.sin(2 * np.pi * np.cumsum(70 + 190 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.10)
    dirt = lp(noise(2.4), 2300) * np.exp(-t / 0.07)
    air = bp(noise(2.4), 300, 1500) * np.exp(-t / 0.42) * 0.10
    return fade(norm(np.tanh(1.6 * (sub + 0.7 * punch + 0.45 * dirt + air))), 0.0006, 0.3) * v


def glide(f0, f1, d=0.3, v=1.0, vib=0.0, rate=9, harm=0.25, shape=1.0):
    """Tiếng trượt cao độ: rơi, vút, giật mình, nuốt nước bọt"""
    t = tt(d)
    f = f0 * (f1 / f0) ** ((t / d) ** shape) * (1 + vib * np.sin(2 * np.pi * rate * t))
    p = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(p) + harm * np.sin(2 * p) + harm * 0.5 * np.sin(3 * p)
    return fade(y * np.sin(np.pi * np.minimum(1, t / d * 0.96 + 0.04)) ** 0.7, 0.004, 0.02) * 0.7 * v


def hiss(d=0.35, v=1.0, lo=3200, hi=9500, att=0.01, tau=None):
    t = tt(d)
    return fade(norm(bp(noise(d), lo, hi) * np.minimum(1, t / att) * np.exp(-t / (tau or d * 0.35))), 0.002, 0.02) * v


def riser(d, f0=300, f1=5200, v=1.0, power=2.4):
    """Nhiễu dâng dần rồi tắt phụt đúng điểm cắt"""
    x = whoosh(d, f0, f1, f1 * 1.05, peak=0.985, bw=0.8, air=0.35)
    u = np.linspace(0, 1, len(x))[:, None]
    return fade(norm(x * u ** (power - 1)), 0.01, 0.012) * v


def stream(d, v=1.0, n=60, lo=420, hi=1900, bed=0.16):
    """Nước chảy: bọt khí liên tục trên một lớp nhiễu mỏng"""
    y = stereo(bp(noise(d), 500, 2600)) * bed * 0.35
    for _ in range(int(n * d)):
        z = drip(lo * (hi / lo) ** _rng.random(), _rng.uniform(0.03, 0.09), _rng.uniform(1.3, 2.3)) * _rng.uniform(0.1, 0.55)
        s = int(_rng.random() * max(1, len(y) - len(z)))
        y[s : s + len(z)] += stereo(z, _rng.uniform(-0.8, 0.8))
    t = np.linspace(0, 1, len(y))
    y *= np.minimum(1, np.minimum(t / 0.06, (1 - t) / 0.12))[:, None]
    return norm(y) * v


def wind(d, v=1.0, lo=260, hi=900):
    x = np.stack([bp(noise(d), lo, hi), bp(noise(d), lo, hi)], 1)
    t = tt(d)
    m = 0.55 + 0.28 * np.sin(2 * np.pi * 0.31 * t + 1) + 0.17 * np.sin(2 * np.pi * 0.83 * t)
    return fade(norm(x * m[: len(x), None]), 0.25, 0.35) * v


def crickets(d, v=1.0):
    """Dế đêm"""
    y = np.zeros((int(d * SR), 2))
    for f, per, off, p in ((4150, 0.72, 0.10, -0.6), (4480, 0.93, 0.41, 0.65)):
        t0 = off
        while t0 < d - 0.2:
            for k in range(3):
                t = tt(0.034)
                z = np.sin(2 * np.pi * f * t) * np.sin(np.pi * t / 0.034) ** 1.5
                s = int((t0 + k * 0.047) * SR)
                if s + len(z) < len(y):
                    y[s : s + len(z)] += stereo(z, p)
            t0 += per * _rng.uniform(0.94, 1.08)
    return norm(y) * v


def birds(d, v=1.0, every=0.7):
    """Chim đồng ruộng: vài tiếng chiếp ngắn"""
    y = np.zeros((int(d * SR), 2))
    t0 = 0.05
    while t0 < d - 0.35:
        f = _rng.uniform(2700, 3900)
        p = _rng.uniform(-0.8, 0.8)
        for k in range(_rng.integers(2, 5)):
            t = tt(0.06)
            g = f * (1 + 0.22 * np.sin(np.pi * t / 0.06) * (1 if k % 2 else -1))
            z = np.sin(2 * np.pi * np.cumsum(g) / SR) * np.sin(np.pi * t / 0.06) ** 1.3
            s = int((t0 + k * 0.085) * SR)
            if s + len(z) < len(y):
                y[s : s + len(z)] += stereo(z, p) * (0.6 + 0.4 * (k == 0))
        t0 += every * _rng.uniform(0.6, 1.5)
    return norm(y) * v


def flutter(d=0.8, rate=15, v=1.0):
    """Đập cánh"""
    t = tt(d)
    y = bp(noise(d), 350, 1900) * (0.5 - 0.5 * np.cos(2 * np.pi * rate * t * (1 + 0.25 * t / d))) ** 2.2
    return fade(norm(y * np.sin(np.pi * t / d) ** 0.7), 0.01, 0.05) * v


def thunder(v=1.0):
    t = tt(1.3)
    y = bp(noise(1.3), 900, 6000) * np.exp(-t / 0.035) + 1.1 * bp(noise(1.3), 130, 620) * np.exp(-t / 0.33) * (1 + 0.5 * np.sin(2 * np.pi * 7 * t))
    return fade(norm(hp(y, 110)), 0.0008, 0.2) * v


def scratch(d=0.05, v=1.0, f=(1700, 5200)):
    """Que sậy ấn vào đất sét"""
    t = tt(d)
    return fade(norm(bp(noise(d), *f) * np.sin(np.pi * t / d) ** 0.8), 0.002, 0.01) * v


def slurp(d=0.34, v=1.0):
    t = tt(d)
    c = whoosh(d, 900, 2300, 1500, peak=0.6, bw=0.35, air=0.1).mean(1)
    n = min(len(c), len(t))
    return fade(norm(c[:n] * (0.45 + 0.55 * np.abs(np.sin(2 * np.pi * 13 * t[:n])))), 0.01, 0.03) * v


# ───────────── không gian ─────────────

def hall(t60=1.7, pre=0.018, hf=5200):
    """Phòng vang nhân tạo: nhiễu tắt dần, dải cao tắt nhanh hơn"""
    r = np.random.default_rng(99)
    n = int(t60 * 1.15 * SR)
    t = np.arange(n) / SR
    ir = []
    for _ in range(2):
        w = r.standard_normal(n)
        lo = lp(w, 1100) * np.exp(-6.91 * t / t60) * 1.5
        hi = lp(hp(w, 1100), hf) * np.exp(-6.91 * t / (t60 * 0.6))
        x = hp(lo + hi, 190)
        for k in range(7):
            s = int(r.uniform(0.004, 0.05) * SR)
            x[s] += r.choice([-1, 1]) * r.uniform(2, 5)
        ir.append(np.concatenate([np.zeros(int(pre * SR)), x]))
    ir = np.stack(ir, 1)
    return ir / np.sqrt((ir ** 2).sum(0).mean())


def reverb(x, ir):
    return np.stack([fftconvolve(x[:, c], ir[:, c]) for c in (0, 1)], 1)


def echo(x, time, fb=0.36, taps=5, cut=3200):
    """Dội trái-phải"""
    k = int(time * SR)
    out = np.zeros((len(x) + k * taps, 2))
    y = lp(hp(x, 250), cut)
    for i in range(1, taps + 1):
        z = y if i % 2 == 0 else y[:, ::-1]
        out[k * i : k * i + len(x)] += z * fb ** i * np.array([1.0, 0.55] if i % 2 else [0.55, 1.0])
    return out


def put(buf, x, t, v=1.0, pan=0.0):
    """Đặt âm x vào băng buf tại giây t (âm trước giây 0 thì cắt phần đầu)"""
    y = stereo(x, pan) if x.ndim == 1 else x
    s = int(round(t * SR))
    if s < 0:
        y, s = y[-s:], 0
    e = min(len(y), len(buf) - s)
    if e > 0:
        buf[s : s + e] += y[:e] * v

