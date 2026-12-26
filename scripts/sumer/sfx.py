"""Bảng hiệu ứng: mỗi tiếng động gắn vào một CHỮ trong lời đọc hoặc một mốc của cảnh.

Quy tắc của kênh: cắt cảnh nào cũng có tiếng; tiếng của cảnh sau đi trước hình vài khung
(cắt J); chỉ MỘT cú trầm trong cả video, nằm ở con dấu −65%.
"""
import numpy as np

import synth as S
from marks import BAG_HIT, BEAT, BURST, CUT, IMPACT, SHATTER, TOTAL, at
from music import CHORDS, ch
from synth import SR, hz, note

N = int(round(TOTAL * SR))
TAIL = 3 * SR
LOG = []  # (giây, tên) để thống kê mật độ và ghi vào shot list

# Bù theo loại, chỉnh sau khi đo lớp nào bị giọng đọc che mất
GAIN = dict(tick=1.7, stylus=1.8, step=2.0, blip=1.7, gab=2.2, wings=1.8, lift=1.6, eye=1.9, wilt=1.6, line=1.8, whimper=1.5, aww=1.6,
            buzz=1.5, gasp=1.4, yay=1.3, squeak=1.3, shh=2.4, slurp=2.0, brick=1.4, grow=1.4, glug=1.25, whoosh=1.2, pop=1.12, bell=1.4, tock=1.3)


def rnd(k):
    x = np.sin(k * 127.1 + 311.7) * 43758.5453123
    return x - np.floor(x)


def tone(t, lo="D5", k=0):
    """Nốt thứ k của hợp âm nhạc nền đang vang — để tiếng 'bụp' luôn đúng giọng"""
    b = t / BEAT
    c = next((c for c in CHORDS if c[0] <= b < c[0] + c[1]), CHORDS[-1])
    pcs = {m % 12 for m in ch(c[3])}
    m, out = note(lo), []
    while len(out) <= k:
        if m % 12 in pcs:
            out.append(m)
        m += 1
    return hz(out[k])


class Board:
    def __init__(self):
        self.dry = np.zeros((N + TAIL, 2))
        self.verb = np.zeros((N + TAIL, 2))
        self.bed = np.zeros((N + TAIL, 2))    # tiếng nền không gian

    def __call__(self, t, x, v=0.2, pan=0.0, rev=0.25, name=""):
        v = v * GAIN.get(name, 1.0)
        S.put(self.dry, x, t, v, pan)
        if rev:
            S.put(self.verb, x, t, v * rev, pan)
        LOG.append((t, name))

    def bed_(self, t, x, v):
        S.put(self.bed, x, t, v)

    def cut(self, t, d=0.42, f=(500, 2600, 700), peak=0.5, v=0.26, pan=(-0.6, 0.6), bw=0.55, rev=0.2):
        """Tiếng vút có đỉnh rơi đúng điểm cắt t"""
        self(t - d * peak, S.whoosh(d, *f, peak=peak, bw=bw, pan=pan), v, 0, rev, "whoosh")


def cues(X):
    pop, ting, tick = S.pop, S.ting, S.tick

    def bup(t, k=0, v=0.20, pan=0.0, lo="D5", up=1.7, d=0.075):
        X(t, pop(tone(t, lo, k), up, d), v, pan, 0.25, "pop")

    def salt(t, v=0.10, pan=0.0, k=0):
        """hai nốt pha lê sát nhau: hễ có muối là có tiếng này"""
        X(t, ting(note("E7") + k, v=1), v, pan, 0.45, "ting")
        X(t + 0.075, ting(note("F7") + k, v=1), v * 0.85, pan, 0.45, "ting")

    # ═════════ 1. Tường thành (0 → bếp) ═════════
    X(0, S.thud(210, 0.16, dirt=0.9), 0.30, 0, 0.3, "thud")          # chữ hook đập lên phiến đá
    X(0.03, S.crack(0.05, 5), 0.10, 0, 0.3, "crack")
    X.bed_(0, S.crickets(BURST), 0.022)
    X.bed_(-0.3, S.wind(BURST + 0.5, lo=180, hi=520), 0.030)
    for i in range(11):                                               # hạt muối nhảy lách tách dọc chân tường
        X(0.28 + i * 0.215 + 0.05 * rnd(i), ting(note("A6") + [0, 3, 5, 7, 10][i % 5], 0.2), 0.030, -0.8 + 0.16 * i, 0.4, "ting")
    X(BURST - 0.36, S.crack(0.36, 24), 0.20, 0, 0.3, "crack")
    X(BURST, S.shatter(0.9, 60), 0.34, 0, 0.35, "shatter")
    X(BURST, S.thud(170, 0.26, dirt=0.8, floor=110), 0.42, 0, 0.3, "thud")
    X(BURST + 0.02, S.grains(0.55, 380, shape=lambda u: (1 - u) ** 1.4), 0.16, 0, 0.3, "grains")
    salt(BURST + 0.17, 0.12)
    for k, p in ((0.10, -0.55), (0.17, 0.55)):
        X(BURST + k, S.glide(620, 1050, 0.11, vib=0.02), 0.07, p, 0.3, "squeak")
    # lao vào mặt trắng rồi lùi ra khỏi hũ muối: một tiếng vút dài duy nhất
    X.cut(CUT["kitchen"], 0.95, (300, 3600, 420), peak=0.42, v=0.34, pan=(0, 0), bw=0.7)

    # ═════════ 2. Bếp ═════════
    a = CUT["kitchen"]
    X.bed_(a - 0.1, S.crickets(CUT["desert"] - a + 0.1), 0.012)
    for d, f, p in ((0.16, 1450, -0.5), (0.24, 1820, 0.55), (0.28, 1120, 0.45)):   # chai lọ đặt xuống kệ
        X(a + d, S.tock(f), 0.12, p, 0.35, "tock")
    X(a + 0.42, S.glide(260, 640, 0.17, harm=0.35), 0.14, 0, 0.25, "bloop")       # khối muối trồi lên
    X(a + 0.46, S.grains(0.25, 260), 0.08, 0, 0.2, "grains")
    for d in (0.72, 0.98):                                                          # liếc trái, liếc phải
        X(a + d, S.glide(900, 1250, 0.06), 0.05, -0.3 if d < 0.8 else 0.3, 0.2, "squeak")
    salt(a + 1.42, 0.11)
    # đèn vàng nở kín khung
    X.cut(CUT["desert"], 0.5, (420, 2400, 800), peak=0.72, v=0.27, pan=(0, 0), bw=0.7)

    # ═════════ 3. Tua ngược 5.000 năm ═════════
    a = CUT["desert"]
    X(a + 0.08, S.whoosh(1.15, 2600, 900, 300, peak=0.25, bw=0.5, pan=(0.7, -0.7)), 0.15, 0, 0.2, "whoosh")
    X(a + 0.06, pop(tone(a, "F4"), 1.6, 0.09), 0.18, 0, 0.25, "pop")
    n = 17
    for i in range(n):                                                              # đồng hồ chạy: nhanh giữa, chậm hai đầu
        u = (i + 0.5) / n
        x = u ** (1 / 3) / 2 ** (2 / 3) if u < 0.5 else 1 - (1 - u) ** (1 / 3) / 2 ** (2 / 3)
        X(a + 0.1 + 1.02 * x, tick(3100 - 60 * i), 0.085, 0.4 * (-1) ** i, 0.12, "tick")
    for i in range(6):                                                              # nhà cửa thụt xuống
        X(a + 0.32 + i * 0.09, pop(420 - 38 * i, 0.55, 0.07), 0.09, -0.8 + i * 0.32, 0.2, "pop")
    X(a + 1.12, ting(note("A6"), 0.5), 0.12, 0, 0.4, "ding")
    bup(a + 1.04, 0, 0.20, -0.35, "F4")
    X.bed_(a + 0.7, S.wind(CUT["canal"] - a - 0.6), 0.052)
    rain = at("s03", "mưa")
    X(a + 1.25, S.whoosh(0.9, 380, 620, 420, peak=0.6, bw=0.45, pan=(0.9, 0.2)), 0.07, 0, 0.25, "whoosh")   # mây trôi vào
    X(rain - 0.02, S.glide(520, 980, 0.2, vib=0.05, rate=22), 0.09, 0.25, 0.25, "squeak")                   # mây vắt mình
    X(rain + 0.2, S.glide(1500, 620, 0.36, harm=0.05), 0.055, 0.1, 0.35, "fall")
    X(rain + 0.58, S.drip(900, 0.08), 0.20, -0.1, 0.4, "drip")
    X(rain + 0.66, S.hiss(0.5, lo=2600, hi=8000, tau=0.16), 0.085, -0.1, 0.3, "steam")
    pf = at("s03", "trồng") - 0.12
    X(pf + 0.1, S.whoosh(0.34, 900, 500, 260, peak=0.3, bw=0.6), 0.10, 0.2, 0.3, "puff")
    X(pf + 0.32, S.glide(480, 250, 0.22, harm=0.3), 0.06, -0.3, 0.25, "aww")

    # ═════════ 4. Đào kênh ═════════
    a = CUT["canal"]
    X.cut(a + 0.06, 0.5, (1900, 900, 320), peak=0.45, v=0.27, pan=(0, 0))          # máy quay lật xuống
    dig0, flow0 = at("s04", "đào") - 0.1, at("s04", "dẫn") - 0.02
    for i, (off, p) in enumerate(((0.0, -0.2), (0.11, -0.55), (0.2, 0.35))):
        for k in range(3):
            t = dig0 + off + 0.34 * k + (0.34 if k == 0 and off == 0 else 0)
            if a + 0.1 < t < flow0 + 0.2:
                X(t, S.thud(230 + 30 * i, 0.10, dirt=1.6, floor=140), 0.20, p, 0.18, "chuk")
    X(flow0, S.stream(CUT["city"] - flow0 + 0.1, n=70), 0.13, 0, 0.15, "stream")
    X(flow0 - 0.02, S.whoosh(0.9, 500, 1500, 900, peak=0.35, bw=0.6, pan=(-0.6, 0.7)), 0.12, 0, 0.2, "whoosh")
    for k in range(10):                                                             # từng thửa ruộng bật xanh
        t = flow0 + 0.22 + k * 0.105
        X(t, pop(hz([65, 67, 69, 72, 74, 77, 79, 81, 84, 86][k]), 1.5, 0.06), 0.125, -0.5 + 0.11 * k, 0.25, "pop")
    X(flow0 + 0.3, S.glide(520, 900, 0.14), 0.05, -0.3, 0.3, "yay")
    X.cut(CUT["city"], 0.46, (350, 2300, 900), peak=0.66, v=0.27, pan=(0, 0), bw=0.65)

    # ═════════ 5. Lúa mọc, thành phố mọc ═════════
    a = CUT["city"]
    X.bed_(a, S.birds(CUT["river"] - a), 0.030)
    X(a + 0.08, S.whoosh(0.5, 1300, 3200, 1600, peak=0.5, bw=0.5, pan=(-0.5, 0.5)), 0.08, 0, 0.2, "rustle")
    for k in range(9):                                                              # cả đồng lúa trồi lên
        X(a + 0.08 + k * 0.045, pop(hz([65, 67, 69, 72, 74, 77, 79, 81, 84][k]), 1.35, 0.05), 0.10, -0.7 + 0.17 * k, 0.25, "pop")
    c0 = at("s05", "Rồi") - 0.04
    for k, d in enumerate((0.12, 0.28, 0.44, 0.62)):                                # bốn tầng đền
        X(c0 + d + 0.05, S.thud(200 + 26 * k, 0.16, dirt=0.7, floor=130), 0.25, 0, 0.3, "thud")
        X(c0 + d, pop(hz([65, 69, 72, 77][k]), 1.5, 0.10), 0.16, 0, 0.3, "pop")
    for k in range(6):
        bup(c0 + 0.1 + k * 0.07, k % 3, 0.075, (-0.8, 0.8)[k % 2], "F5")
    for k in range(6):
        X(c0 + 0.62 + k * 0.05, ting(note("C7") + [0, 2, 4, 7, 9, 12][k], 0.35), 0.045, -0.5 + 0.2 * k, 0.5, "ting")
    for k in (0, 1):
        X(c0 + 0.7 + 0.08 * k, S.flutter(0.4, 17), 0.05, -0.5 + k, 0.2, "flag")
        X(at("s05", "thành") + 0.02 + 0.12 * k, S.glide(560 + 90 * k, 980, 0.13), 0.06, -0.5 + k, 0.25, "yay")

    # ═════════ 6. Dưới lòng sông ═════════
    a = CUT["river"]
    X.cut(a + 0.06, 0.85, (240, 1500, 420), peak=0.45, v=0.32, pan=(0, 0), bw=0.8)  # nước nuốt khung hình
    X(a - 0.02, S.stream(0.9, n=60, lo=260, hi=1200, bed=0.3), 0.15, 0, 0.3, "bubbles")
    X.bed_(a, S.stream(CUT["drink"] - a + 0.2, n=9, lo=240, hi=800, bed=0.05), 0.050)
    X.bed_(a, S.wind(CUT["drink"] - a + 0.3, lo=90, hi=300), 0.05)
    for k, d in enumerate((0.10, 0.16, 0.25, 0.34, 0.43)):
        X(a + d + 0.05, S.drip(tone(a + 0.1, "D4", k), 0.10, 1.9), 0.16, (0, -0.6, 0.6, -0.5, 0.6)[k], 0.35, "drip")
    m = at("s06", "muối")
    salt(m - 0.05, 0.16)
    for k in range(6):
        X(m + 0.02 + k * 0.045, ting(note("A6") + [0, 3, 7, 10, 12, 15][k], 0.4), 0.055, -0.6 + k * 0.24, 0.5, "ting")
    X(m, S.grains(0.5, 160), 0.07, 0, 0.3, "grains")

    # ═════════ 6b. Uống mà không nhận ra ═════════
    a = CUT["drink"]
    X.cut(a + 0.06, 0.44, (1500, 700, 1900), peak=0.42, v=0.26, pan=(-0.4, 0.5))
    X(a + 0.30, pop(tone(a, "D4"), 1.8, 0.11), 0.20, 0.35, 0.3, "pop")              # ống soi
    X(a + 0.26, S.drip(620, 0.09), 0.12, 0.35, 0.3, "drip")
    bup(a + 0.5, 1, 0.17, 0.35, "D5")
    sip, yum = at("s06", "uống") - 0.08, at("s06", "không") - 0.02
    X(sip + 0.02, S.slurp(0.32), 0.10, -0.2, 0.15, "slurp")
    X(yum + 0.02, S.glide(300, 190, 0.13, harm=0.4), 0.13, -0.2, 0.2, "gulp")
    X(yum + 0.14, ting(note("D6"), 0.5), 0.09, -0.4, 0.4, "ding")
    X(yum + 0.18, S.hiss(0.3, lo=2800, hi=6500, att=0.05, tau=0.12), 0.055, 0.4, 0.25, "shh")   # "suỵt"
    salt(yum + 0.5, 0.07, 0.4)

    # ═════════ 7. Nắng kéo nước bay đi ═════════
    a = CUT["sun"]
    X.cut(a + 0.06, 0.5, (380, 2900, 1100), peak=0.46, v=0.29, pan=(0.5, -0.5))      # hất máy quay lên trời
    X(a + 0.06, pop(tone(a, "A4"), 1.6, 0.14), 0.20, 0, 0.35, "pop")
    X(a + 0.08, S.hiss(0.6, lo=3800, hi=11000, att=0.12, tau=0.3), 0.05, 0, 0.3, "shimmer")
    pull0, stay = at("s07", "kéo") - 0.1, at("s07", "Muối")
    for k, (d, p) in enumerate(((0.0, -0.6), (0.16, -0.2), (0.06, 0.2), (0.22, 0.6))):
        X(a + 0.12 + d * 0.5, S.drip(560 + 90 * k, 0.08), 0.13, p, 0.3, "drip")
        X(pull0 + d - 0.05, S.flutter(1.0, 13 + k), 0.055, p, 0.25, "wings")
        X(pull0 + d, S.glide(330 + 60 * k, 1150 + 160 * k, 1.05, vib=0.012, rate=7, harm=0.08, shape=0.8), 0.045, p, 0.45, "lift")
    for k in range(12):                                                             # muối rơi lại, từng hạt
        i, j = divmod(k, 3)
        d = (0.0, 0.16, 0.06, 0.22)[i]
        t = stay - 0.18 + d * 0.5 + 0.42 + j * 0.05
        X(t, ting(note("D7") - [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19][k], 0.35), 0.085, -0.8 + (i * 3 + j) * 0.145, 0.4, "ting")
        X(t, tick(1900 + 120 * j), 0.06, -0.8 + (i * 3 + j) * 0.145, 0.1, "tick")

    # ═════════ 8. Nước ngầm dâng ═════════
    a = CUT["ground"]
    X.cut(a + 0.16, 0.62, (2100, 800, 240), peak=0.42, v=0.27, pan=(0, 0), bw=0.6)   # chìm xuống lòng đất
    rise1, rise2, crust = at("s08", "nước") - 0.05, at("s08", "kéo") - 0.05, at("s08", "trồi")
    X(a + 0.12, S.stream(rise2 - a, n=55, lo=500, hi=1700), 0.085, 0.3, 0.2, "stream")
    for k, t in enumerate((rise1 + 0.05, rise1 + 0.6, rise2 + 0.08)):               # ba nấc dâng, mỗi nấc cao hơn
        X(t, S.glide((150, 190, 235)[k], (300, 390, 500)[k], 0.34, harm=0.5, vib=0.03, rate=16), 0.19, 0, 0.35, "glug")
        X(t, S.whoosh(0.5, 240, (520, 700, 1000)[k], 420, peak=0.4, bw=0.6), 0.14, 0, 0.25, "whoosh")
        for q in range(4):
            X(t + 0.05 + q * 0.07, S.drip(420 + 130 * q + 90 * k, 0.07), 0.075, -0.6 + 0.4 * q, 0.35, "drip")
    X(crust + 0.1, S.grains(0.95, 520, shape=lambda u: min(1, 0.25 + u * 1.2)), 0.20, 0, 0.25, "grains")    # vỏ muối loang
    X(crust + 0.12, S.crack(0.7, 26, grow=1.2), 0.09, 0, 0.25, "crack")
    for k in range(8):
        t = crust + 0.24 + k * 0.07
        X(t, pop(hz(note("D4") + [0, 1, 3, 5, 6, 8, 10, 12][k]), 1.7, 0.07), 0.125, -0.8 + 0.22 * k, 0.25, "pop")
    salt(crust + 0.78, 0.10)

    # ═════════ 9. Một mét vuông, một gói muối ═════════
    a = CUT["block"]
    X.cut(a + 0.14, 0.7, (1700, 900, 380), peak=0.42, v=0.25, pan=(0.5, -0.4))
    X(a + 0.40, S.thud(190, 0.2, dirt=0.8, floor=120), 0.26, 0, 0.35, "thud")
    X(a - 0.02, S.stream(0.5, n=40, lo=300, hi=1100), 0.06, 0, 0.3, "stream")
    S3 = (at("s09", "hai") - 0.04, at("s09", "ba") - 0.12, at("s09", "mùa") + 0.06)
    for k, t in enumerate(S3):
        X(t, ting(note(["A5", "D6", "E6"][k]), 0.6), 0.16, -0.5 + 0.5 * k, 0.4, "ding")
        X(t, pop(hz([69, 74, 76][k]), 1.4, 0.07), 0.14, -0.5 + 0.5 * k, 0.25, "pop")
        X(t + 0.07, S.grains(0.3, 420), 0.11, 0, 0.25, "grains")
    for k in (0, 1):
        X(a + 0.52 + 0.14 * k, S.scratch(0.2, f=(1200, 3400)), 0.06, 0.2 * k, 0.15, "line")
        X(a + 0.84 + 0.14 * k, tick(2300), 0.08, 0.3 * k, 0.15, "tick")
    q = at("s09", "mét") - 0.06
    bup(q, 0, 0.20, 0, "E5")
    X(q + 0.02, ting(note("G6"), 0.5), 0.09, 0, 0.4, "ding")
    bup(at("s09", "có") - 0.1, 0, 0.17, 0, "Bb4")
    for k in range(5):
        X(at("s09", "có") + 0.02 + k * 0.06, tick(2500 + 150 * k), 0.055, -0.3 + 0.15 * k, 0.1, "tick")
    X(BAG_HIT - 0.36, S.glide(1500, 420, 0.36, harm=0.08), 0.085, 0, 0.3, "fall")
    X(BAG_HIT - 0.02, S.thud(165, 0.30, dirt=1.1, floor=115), 0.48, 0, 0.3, "thud")
    X(BAG_HIT, S.slap(f=(500, 2600)), 0.20, 0, 0.3, "slap")
    X(BAG_HIT + 0.01, S.grains(0.85, 620, shape=lambda u: (1 - u) ** 1.2), 0.22, 0, 0.3, "grains")

    # ═════════ 10. Lúa mì gục ═════════
    a = CUT["wheat"]
    X.cut(a + 0.18, 0.62, (360, 2700, 900), peak=0.6, v=0.28, pan=(0, 0), bw=0.7)
    X(a + 0.34, S.glide(700, 1100, 0.12, vib=0.04, rate=24), 0.07, -0.2, 0.25, "squeak")
    fall = at("s10", "gục") - 0.08
    X(fall, S.glide(760, 210, 0.32, harm=0.3), 0.11, 0.1, 0.25, "fall")
    X(fall + 0.04, S.whoosh(0.3, 700, 1500, 500, peak=0.8, bw=0.5, pan=(0, 0.5)), 0.13, 0, 0.2, "whoosh")
    X(fall + 0.30, S.thud(170, 0.24, dirt=1.3, floor=115), 0.36, 0.4, 0.3, "thud")
    X(fall + 0.31, S.whoosh(0.4, 3200, 2200, 1200, peak=0.12, bw=0.6), 0.09, 0.4, 0.25, "rustle")
    X(fall + 0.40, S.glide(640, 1000, 0.10), 0.055, -0.6, 0.3, "gasp")
    salt(fall + 0.46, 0.09, 0.2)

    # ═════════ 10b. Từ nửa cánh đồng xuống dưới 2% ═════════
    a = CUT["share"]
    X.cut(a + 0.08, 0.42, (520, 2300, 900), peak=0.5, v=0.26, pan=(0.6, -0.2))
    for k in range(10):
        X(a + 0.12 + k * 0.022, pop(hz([62, 65, 67, 69, 72, 74, 77, 79, 81, 84][k]), 1.3, 0.045), 0.085, -0.7 + 0.155 * k, 0.2, "pop")
    bup(a + 0.32, 1, 0.14, -0.5, "D5")
    for k in range(2):
        X(at("s10", "nửa") + 0.06 + 0.09 * k, pop(hz(74 + 3 * k), 1.5, 0.08), 0.14, -0.4, 0.25, "pop")
    r0, r1 = at("s10", "đồng") + 0.12, at("s10", "hai") - 0.06
    share = lambda k: 49.5 - k
    year = lambda s: 3500 - (1000 * (50 - s)) / 33.3 if s >= 16.7 else 2500 - (400 * (16.7 - s)) / 14.7
    for k in range(48):                                                             # 48 ô lúa mì lần lượt lật sang lúa mạch
        t = r0 + (r1 - r0) * (3500 - year(share(k))) / 1400
        X(t, S.tock(hz(86 - k * 0.42), 1), 0.075, 0.7 * (rnd(k) * 2 - 1) - 0.1, 0.12, "tick")
    X(r1, ting(note("C#6"), 0.7), 0.17, 0, 0.45, "ding")
    X(r1, pop(hz(69), 1.6, 0.11), 0.20, 0, 0.3, "pop")
    for k in range(3):                                                              # hai ô sót lại nháy như radar
        X(r1 + 0.18 + 0.33 * k, S.drip(1250, 0.05, 1.3), 0.075, -0.3, 0.4, "blip")

    # ═════════ 11. Tới lượt lúa mạch ═════════
    a = CUT["barley"]
    X.cut(a, 0.62, (340, 2600, 1100), peak=0.62, v=0.29, pan=(0, 0), bw=0.7)
    bup(a + 0.03, 0, 0.18, 0, "A4")
    for k in range(5):                                                              # đám muối nhảy chân sáo tới
        t = a + 0.10 + k * 0.11
        X(t, tick(1500 + 90 * (k % 2)), 0.07, (-0.7, 0.7)[k % 2] * (1 - k * 0.12), 0.15, "step")
        X(t, S.grains(0.07, 260), 0.05, (-0.7, 0.7)[k % 2], 0.15, "grains")
    salt(a + 0.52, 0.09, -0.4)
    X(at("s11", "mạch") - 0.04, S.glide(360, 170, 0.15, harm=0.45), 0.17, 0, 0.2, "gulp")

    # ═════════ 11b. Sổ sách trên đất sét ═════════
    a = CUT["ledger"]
    X.cut(a + 0.06, 0.46, (420, 1700, 620), peak=0.5, v=0.25, pan=(0, 0))
    X(a + 0.26, S.thud(180, 0.18, dirt=1.0, floor=115), 0.26, 0, 0.3, "thud")
    for k in range(9):
        X(a + 0.04 + k * 0.066, S.scratch(0.04), 0.07, -0.5 + k * 0.12, 0.12, "stylus")
    for k, t in enumerate((at("s11", "sổ") - 0.06, at("s11", "đất") - 0.06, at("s11", "thu") - 0.02)):       # ba cột, thấp dần
        X(t, S.glide((420, 320, 230)[k], (880, 587, 440)[k], 0.24, harm=0.3), 0.10, -0.5 + 0.5 * k, 0.25, "grow")
        X(t + 0.26, ting(note(["A5", "D5", "A4"][k]), 0.5), 0.15, -0.5 + 0.5 * k, 0.4, "ding")
        for q in range((7, 4, 2)[k]):
            X(t + 0.03 + q * 0.04, tick(2100 + 140 * q), 0.075, -0.5 + 0.5 * k, 0.1, "tick")
    X(at("s11", "mất") - 0.04, S.glide(980, 260, 0.36, harm=0.25), 0.10, 0.4, 0.25, "fall")
    X(IMPACT - 0.62, S.riser(0.62, 400, 6500), 0.17, 0, 0.1, "riser")
    # ▼▼▼ CÚ TRẦM DUY NHẤT ▼▼▼
    X(IMPACT, S.impact(), 0.66, 0, 0.16, "IMPACT")
    X(IMPACT, S.slap(), 0.36, 0, 0.35, "slap")
    X(IMPACT + 0.01, S.crack(0.3, 30, grow=0.8), 0.24, 0, 0.35, "crack")
    X(IMPACT + 0.03, S.grains(0.9, 700, shape=lambda u: (1 - u) ** 1.3), 0.22, 0, 0.35, "grains")
    X(IMPACT + 0.42, S.grains(SHATTER - IMPACT - 0.38, 420, shape=lambda u: 0.5 + 0.5 * u), 0.12, 0, 0.25, "grains")    # muối rỉ từ khe nứt
    for k in range(5):
        X(IMPACT + 0.55 + k * 0.17, S.crack(0.06, 4), 0.07, -0.5 + 0.25 * k, 0.3, "crack")

    # ═════════ 12. Có đúng vậy không? ═════════
    X(SHATTER, S.shatter(1.2, 100), 0.42, 0, 0.4, "shatter")
    X.cut(SHATTER + 0.08, 0.5, (700, 3000, 900), peak=0.3, v=0.24, pan=(0, 0))
    m = at("s12", "Muối") - 0.12
    X(m, pop(tone(m, "D4"), 1.8, 0.12), 0.21, -0.5, 0.3, "pop")
    salt(m + 0.16, 0.09, -0.5)
    fall = at("s12", "sập") - 0.04
    X(fall - 0.02, S.glide(210, 120, 0.5, vib=0.10, rate=19, harm=0.8), 0.12, 0.2, 0.35, "creak")
    for k in range(12):                                                             # gạch rơi
        X(fall + 0.28 + k * 0.062, S.tock(520 + 420 * rnd(k)), 0.075, 0.2 + 0.6 * rnd(k + 9), 0.3, "brick")
    ask = at("s12", "cả") + 0.02
    X(ask, S.glide(300, 720, 0.28, vib=0.07, rate=11, harm=0.35), 0.16, 0, 0.4, "boing")
    X(ask + 0.2, ting(note("E6"), 0.6), 0.10, 0, 0.5, "ding")
    X(ask + 0.30, S.glide(780, 980, 0.09), 0.055, -0.5, 0.25, "squeak")

    a = CUT["scholars"]
    X.cut(a + 0.08, 0.66, (2000, 900, 420), peak=0.42, v=0.25, pan=(0, 0), bw=0.6)
    X(a + 0.34, S.thud(200, 0.16, dirt=0.8, floor=130), 0.20, 0, 0.3, "thud")
    talk = ((at("s12", "Giới") - 0.02, 1.0, -0.6), (at("s12", "cứu") - 0.06, 0.75, 0.6), (at("s12", "vẫn") + 0.02, 1.12, -0.6), (at("s12", "còn") + 0.02, 0.84, 0.6))
    for t, k, p in talk:
        X(t, pop(tone(t, "G4") * k, 1.8, 0.10), 0.20, p, 0.3, "pop")
    X(talk[1][0] + 0.10, S.glide(190, 170, 0.15, harm=0.9, vib=0.05, rate=40), 0.07, 0.6, 0.15, "buzz")
    X(talk[3][0] + 0.04, ting(note("B6"), 0.5), 0.09, 0.6, 0.45, "shing")
    X(talk[3][0] + 0.04, S.scratch(0.16, f=(3800, 9500)), 0.07, 0.6, 0.35, "shing")
    s = at("s12", "cãi") - 0.04
    X(s + 0.10, S.slap(), 0.30, 0, 0.3, "stamp")
    X(s + 0.10, S.thud(210, 0.14, dirt=0.6, floor=130), 0.24, 0, 0.3, "thud")
    for k in range(4):
        X(s + 0.36 + k * 0.17, S.glide((520, 300)[k % 2], (640, 250)[k % 2], 0.09, harm=0.5), 0.05, (-0.6, 0.6)[k % 2], 0.2, "gab")

    # ═════════ 13. Người chép sử Babylon ═════════
    a = CUT["scribe"]
    X.cut(a + 0.12, 0.6, (420, 2100, 800), peak=0.56, v=0.26, pan=(-0.7, 0.2), bw=0.65)
    bup(a + 0.10, 0, 0.17, 0.4, "D4")
    bup(a + 0.22, 1, 0.14, -0.3, "D5")
    w0, w1 = at("s13", "người"), at("s13", "kể") + 0.2
    for k in range(15):                                                             # que sậy ấn lách cách
        t = w0 + (w1 - w0) * (k + 0.3 * rnd(k)) / 15
        X(t, S.scratch(0.045), 0.085, 0.15 + 0.35 * rnd(k + 3), 0.15, "stylus")
        if k % 3 == 0:
            X(t + 0.03, S.tock(1500), 0.05, 0.3, 0.15, "tick")

    a = CUT["god"]
    X.cut(a + 0.10, 0.66, (380, 2500, 700), peak=0.5, v=0.36, pan=(0.4, 0), bw=0.75)   # phiến đất sét mở ra thành truyện
    X.bed_(a, S.wind(CUT["delta"] - a - 0.3, lo=140, hi=460), 0.070)
    X(a + 0.12, S.whoosh(1.0, 160, 420, 300, peak=0.6, bw=0.6), 0.16, 0, 0.4, "rise")
    for k in (0, 1):
        bup(a + 0.24 + 0.1 * k, k, 0.10, (-0.5, 0.5)[k], "A4")
    X(a + 0.62, S.glide(420, 330, 0.24, vib=0.09, rate=13), 0.05, -0.4, 0.3, "whimper")
    rage, strike = at("s13", "nổi") - 0.04, at("s13", "trắng") - 0.26
    X(rage - 0.24, S.whoosh(0.5, 260, 900, 500, peak=0.75, bw=0.6, pan=(-0.7, 0.7)), 0.16, 0, 0.3, "whoosh")    # mây kéo tới
    X(rage + 0.02, S.thunder(), 0.27, -0.5, 0.4, "thunder")
    X(rage + 0.05, S.whoosh(0.45, 500, 2600, 1200, peak=0.25, bw=0.7), 0.16, 0, 0.35, "ignite")                  # mắt bùng cháy
    X(rage + 0.40, S.thunder(), 0.22, 0.6, 0.4, "thunder")
    for k in (0, 1):
        X(rage + 0.1 + 0.07 * k, S.glide(700 + 120 * k, 1200, 0.13, vib=0.05, rate=25), 0.06, (-0.5, 0.5)[k], 0.3, "gasp")
    X(strike - 0.14, S.whoosh(0.3, 2200, 1400, 500, peak=0.75, bw=0.55), 0.18, 0, 0.2, "whoosh")
    X(strike + 0.10, S.thud(160, 0.34, dirt=1.0, floor=120), 0.42, 0, 0.4, "slam")
    X(strike + 0.08, S.grains(CUT["delta"] - strike - 0.06, 760, shape=lambda u: 0.15 + 0.85 * u), 0.26, 0, 0.2, "grains")   # trắng tràn tới máy quay
    X(CUT["delta"] - 0.92, S.riser(0.90, 500, 7000), 0.26, 0, 0.12, "riser")
    for k in range(7):
        X(strike + 0.2 + k * 0.075, ting(note("D6") + [0, 1, 4, 5, 7, 8, 12][k], 0.35), 0.06, -0.6 + 0.2 * k, 0.45, "ting")

    # ═════════ 14. Đồng bằng sông Cửu Long ═════════
    a = CUT["delta"]
    X(a - 0.10, S.whoosh(0.72, 5200, 1500, 420, peak=0.10, bw=0.7, pan=(-0.2, 0.8)), 0.27, 0, 0.3, "whoosh")      # màu trắng rút ra biển
    X.bed_(a, S.birds(CUT["eyes"] - a - 0.4, every=0.9), 0.030)
    X.bed_(a, S.stream(CUT["eyes"] - a - 0.2, n=8, lo=400, hi=1100, bed=0.2), 0.040)
    for k in range(5):
        X(a + 0.02 + k * 0.08, ting(note("F7") - [0, 3, 5, 8, 12][k], 0.3), 0.055, -0.4 + 0.25 * k, 0.4, "ting")
    for k in range(6):
        t = a + 0.22 + k * 0.06
        X(t, pop(hz([65, 69, 72, 74, 77, 81][k]), 1.5, 0.065), 0.12, -0.5 + 0.2 * k, 0.25, "pop")
    bup(a + 0.26, 0, 0.16, -0.6, "F4")
    X(a + 0.40, S.drip(480, 0.12, 1.8), 0.13, 0.1, 0.3, "drip")
    flow, sea = at("s14", "tràn") - 0.12, at("s14", "bằng", 2) - 0.08
    X(flow - 0.05, S.grains(1.9, 260, shape=lambda u: np.sin(np.pi * u) ** 0.5), 0.13, 0.4, 0.25, "grains")
    for k, d in enumerate((0, 0.14, 0.2, 0.26, 0.3, 0.36, 0.44)):                   # bảy lưỡi mặn, bảy khối muối
        X(flow + d - 0.08, pop(hz(note("D4") + [0, 1, 3, 5, 6, 8, 10][k]), 1.7, 0.07), 0.13, 0.2 + 0.1 * k, 0.25, "pop")
        X(flow + d, ting(note("E7") + (k % 2), 0.3), 0.055, 0.2 + 0.1 * k, 0.4, "ting")
    X(flow + 0.40, S.glide(560, 1050, 0.13), 0.08, -0.5, 0.3, "gasp")
    for k in range(5):
        X(flow + 0.95 + k * 0.17, S.glide(430 - 30 * k, 300 - 20 * k, 0.12, harm=0.3), 0.045, 0.1 + 0.15 * k, 0.25, "wilt")
    for k in range(3):                                                              # còi báo nhỏ
        X(flow + 1.25 + 0.30 * k, S.drip(1250, 0.05, 1.3), 0.06, 0.5, 0.4, "blip")
    X.cut(sea + 0.12, 0.7, (420, 1500, 600), peak=0.5, v=0.21, pan=(0.7, -0.2), bw=0.6)
    for k in range(3):                                                              # ba mũi tên từ biển vào
        X(sea + 0.06 + k * 0.1, S.whoosh(0.34, 700 + 200 * k, 2400, 1400, peak=0.7, bw=0.4, pan=(0.9, 0.3)), 0.10, 0, 0.2, "zip")
        X(sea + 0.36 + k * 0.1, pop(hz([69, 72, 76][k]), 1.6, 0.07), 0.15, 0.6 - 0.1 * k, 0.25, "pop")
    bup(sea + 0.34, 0, 0.18, -0.2, "F4")
    X(CUT["eyes"] - 0.55, S.whoosh(0.72, 500, 4200, 1600, peak=0.72, bw=0.75), 0.27, 0, 0.25, "whoosh")
    X(CUT["eyes"] - 0.5, S.grains(0.7, 520, shape=lambda u: 0.2 + 0.8 * u), 0.17, 0, 0.25, "grains")

    # ═════════ 15. Nó mở mắt ═════════
    a = CUT["eyes"]
    X(a - 0.02, pop(tone(a, "D4"), 1.6, 0.12), 0.18, 0, 0.35, "pop")
    X(a + 0.16, S.whoosh(0.5, 180, 700, 420, peak=0.5, bw=0.5), 0.17, 0, 0.45, "open")
    for k in range(4):
        X(a + 0.20 + k * 0.05, ting(note("D6") + [0, 3, 7, 11][k], 0.5), 0.055, -0.4 + 0.27 * k, 0.6, "ting")
    down, viewer = at("s15", "kịp") - 0.1, at("s15", "nó") - 0.02
    X(a + 0.44, S.glide(520, 440, 0.10, harm=0.15), 0.055, -0.4, 0.3, "eye")
    X(a + 0.70, S.glide(440, 560, 0.10, harm=0.15), 0.055, 0.4, 0.3, "eye")
    X(down + 0.0, S.glide(560, 300, 0.16, harm=0.2), 0.08, 0, 0.35, "eye")
    X(down + 0.16, S.glide(700, 1150, 0.10, vib=0.03, rate=26), 0.06, 0, 0.3, "gasp")
    X(viewer, ting(note("F5"), 0.9), 0.17, 0, 0.7, "bell")
    X(viewer, ting(note("E6"), 0.9), 0.09, 0, 0.7, "bell")
    X(viewer, S.glide(300, 620, 0.12, harm=0.2), 0.08, 0, 0.35, "eye")
    wink = at("s15", "không") + 0.62
    X(wink + 0.05, S.tock(640), 0.13, -0.2, 0.3, "blink")
    X(wink + 0.17, S.tock(820), 0.11, 0.2, 0.3, "blink")
    X(wink + 0.32, S.glide(380, 760, 0.2, harm=0.35), 0.10, 0, 0.35, "smirk")
    salt(wink + 0.50, 0.10)
    X(wink + 0.30, S.grains(0.7, 90), 0.05, 0, 0.35, "grains")
    # lao vào đồng tử: tiếng dâng dứt đúng khung cuối, nối thẳng vào khung đầu
    X(TOTAL - 0.86, S.riser(0.86, 220, 5200), 0.30, 0, 0.12, "riser")
    X(TOTAL - 0.80, S.glide(160, 900, 0.78, harm=0.25, shape=2.0), 0.08, 0, 0.3, "riser")


def render():
    S.seed(2)
    LOG.clear()
    x = Board()
    cues(x)
    wet = S.reverb(S.hp(x.verb, 220), S.hall(1.25, 0.012, 6000))[: len(x.dry)]
    y = x.dry + 0.60 * wet + x.bed
    y[:TAIL] += y[N : N + TAIL]
    return y[:N]


if __name__ == "__main__":
    import sys

    import soundfile as sf
    y = render()
    sf.write(sys.argv[1], np.clip(y, -1, 1), SR)
    print("hiệu ứng: đỉnh", np.abs(y).max(), "RMS dB", 20 * np.log10(np.sqrt((y ** 2).mean())), "| số tiếng", len(LOG))
