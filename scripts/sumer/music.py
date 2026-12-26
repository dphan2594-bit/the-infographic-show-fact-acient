"""Nhạc nền của "Thứ người Sumer sợ nhất" — viết bằng nốt, tổng hợp bằng synth.py.

Rê thứ, khoảng 107 BPM. Mỗi đoạn một màu riêng, nhưng cùng một mô-típ:
nét bè đi xuống nửa cung (Rê – Đô# – Đô – Si giáng) mở đầu, rồi quay lại bằng hộp nhạc
ở cảnh cuối, để video lặp vòng mà không hụt nhịp.
"""
import numpy as np

import synth as S
from marks import BEAT, TOTAL
from synth import SR, note

N = int(round(TOTAL * SR))
TAIL = 5 * SR


def ch(s):
    return [note(x) for x in s.split()]


# phách bắt đầu, số phách, nốt trầm, hợp âm
CHORDS = [
    (0, 2, "D2", "D4 F4 A4"), (2, 2, "C#2", "C#4 F4 A4"), (4, 2, "C2", "C4 F4 A4"),            # tường thành
    (6, 2, "Bb1", "Bb3 D4 F4 A4"), (8, 2, "A1", "A3 C#4 E4 G4"),                               # bếp
    (10, 2, "F2", "F3 A3 C4 F4"), (12, 2, "E2", "G3 C4 E4"), (14, 2, "D2", "F3 A3 C4 D4"), (16, 2, "Bb1", "F3 Bb3 D4"),
    (18, 2, "F2", "F3 A3 C4 F4"), (20, 2, "C2", "E3 G3 C4 E4"), (22, 2, "Bb1", "F3 Bb3 D4 F4"), (24, 2, "C2", "G3 C4 E4"),
    (26, 2, "D2", "F3 A3 C4 E4"), (28, 2, "Bb1", "F3 A3 C4 D4"), (30, 2, "G1", "F3 Bb3 D4"), (32, 2, "A1", "E3 G3 A3 D4"),
    (34, 2, "Bb1", "D4 F4 A4"), (36, 2, "A1", "C#4 E4 G4"),                                    # nắng
    (38, 2, "D2", "D4 F4 A4"), (40, 2, "E2", "C4 E4 G4"), (42, 2, "F2", "C4 F4 A4"), (44, 1, "G2", "Bb3 D4 G4"), (45, 1, "G#2", "B3 D4 F4"),
    (46, 2, "A2", "A3 C#4 E4 G4"), (48, 2, "Bb1", "Bb3 D4 F4 A4"), (50, 2, "G1", "Bb3 D4 F4 G4"), (52, 2, "A1", "A3 C#4 E4 G4"),
    (54, 2, "D2", "D4 F4 A4"), (56, 2, "Bb1", "D4 F4 Bb4"), (58, 2, "G1", "D4 G4 Bb4"), (60, 2, "A1", "C#4 E4 A4"),
    (62, 2, "D2", "D4 F4 A4"), (64, 2, "Bb1", "D4 F4 Bb4"), (66, 2, "A1", "C#4 G4 Bb4"),
    (68, 2.5, "D2", "D4 A4"), (70.5, 2, "D2", "D4 F4 A4"), (72.5, 2.5, "Bb1", "Bb3 D4 E4 A4"),
    (75, 2, "G1", "Bb3 D4 E4 G4"), (77, 2, "A1", "A3 C#4 E4 G4"),
    (79, 2, "D2", "D4 F#4 A4"), (81, 2, "Eb2", "Eb4 G4 Bb4"),                                  # Babylon
    (83, 2, "D2", "D4 F4 A4"), (85, 2, "Eb2", "Eb4 G4 Bb4"), (87, 2, "D2", "D4 A4 Eb5"),       # thần
    (89, 2, "F2", "F3 A3 C4 F4"), (91, 2, "E2", "G3 C4 E4"), (93, 2, "D2", "F3 A3 C4 D4"), (95, 2, "Bb1", "F3 Bb3 D4"), (97, 1, "C2", "G3 C4 E4"),
    (98, 2, "D2", "D4 F4 A4"), (100, 2, "C#2", "C#4 F4 A4"), (102, 2, "C2", "C4 F4 A4"), (104, 1, "A1", "C#4 E4 G4"),
]


class Desk:
    """Bàn trộn nhỏ: một đường khô, một đường gửi vang, một đường gửi dội"""

    def __init__(self):
        self.dry = np.zeros((N + TAIL, 2))
        self.duck = np.zeros((N + TAIL, 2))   # các lớp nhún theo trống
        self.verb = np.zeros((N + TAIL, 2))
        self.echo = np.zeros((N + TAIL, 2))
        self.kicks = []

    def play(self, x, beat, v=1.0, pan=0.0, rev=0.2, dly=0.0, duck=False):
        t = beat * BEAT
        S.put(self.duck if duck else self.dry, x, t, v, pan)
        if rev:
            S.put(self.verb, x, t, v * rev, pan)
        if dly:
            S.put(self.echo, x, t, v * dly, pan)


def chord_at(b):
    for c in CHORDS:
        if c[0] <= b < c[0] + c[1]:
            return c
    return CHORDS[-1]


def tones(b, lo, n):
    """n nốt của hợp âm đang vang, xếp từ nốt lo trở lên"""
    pcs = sorted({m % 12 for m in ch(chord_at(b)[3])})
    out, m = [], lo
    while len(out) < n:
        if m % 12 in pcs:
            out.append(m)
        m += 1
    return out


def score(d):
    P, fr = d.play, np.arange

    # ── nền hoà âm ──
    level = lambda b: (0.085 if b < 10 else 0.075 if b < 26 else 0.10 if b < 38 else 0.075 if b < 54 else 0.06 if b < 68 else
                       0.09 if b < 79 else 0.06 if b < 83 else 0.05 if b < 89 else 0.08 if b < 98 else 0.085)
    bright = lambda b: 480 if b < 10 else 950 if b < 26 else 420 if b < 34 else 800 if b < 68 else 420 if b < 83 else 500 if b < 89 else 1000 if b < 98 else 430
    for b, n, lo, c in CHORDS:
        P(S.pad(ch(c), n * BEAT, 1, bright(b), a=0.05 if b == 0 else 0.22, r=0.45), b, level(b), rev=0.45, duck=True)

    # ── 0-6: tường thành, bí ẩn ──
    for i in range(12):
        b = i / 2
        if 4.9 < b:                      # khựng lại một nhịp cho khối muối phá ra
            continue
        top = {0: "D5", 1: "C#5", 2: "C5"}[int(b // 2)]
        m = [note(top), note("A4"), note("F4"), note("A4")][i % 4]
        P(S.marimba(m, v=1 if i % 4 == 0 else 0.72), b, 0.30, -0.25 + 0.16 * (i % 4), 0.28)
        if i % 2 == 0:
            P(S.pizz(m - 12, v=0.8), b, 0.16, 0.3, 0.25)
        P(S.shaker(1 if i % 2 else 0.6), b, 0.42, 0.35, 0.05)
    for b, m in ((0, "D5"), (1.5, "A5"), (3, "F5"), (4, "E5")):
        P(S.lyre(note(m), v=0.9), b, 0.17, 0.2, 0.5, 0.35)
    P(S.bell(note("D6"), soft=True), 0, 0.10, -0.2, 0.6, 0.3)
    for b, m, n in ((0, "D2", 1.4), (1.5, "D2", 0.45), (2, "C#2", 1.4), (3.5, "C#2", 0.45), (4, "C2", 0.9)):
        P(S.bass(note(m), n * BEAT), b, 0.34, rev=0.02, duck=True)
    for b in (0, 2, 4):
        d.kicks.append((b, 0.85))

    # ── 6-10: bếp, rón rén ──
    for b, m in ((6, "Bb2"), (7, "F2"), (8, "A2"), (9, "E2")):
        P(S.pizz(note(m), 0.6), b, 0.42, 0, 0.12)
    for b, m in ((6.5, "D4"), (6.75, "F4"), (7.5, "A4"), (8.5, "C#4"), (8.75, "E4"), (9.5, "G4"), (9.75, "Bb4")):
        P(S.pizz(note(m)), b, 0.30, -0.3 if int(b * 4) % 2 else 0.3, 0.22)
    for b, m in ((7.75, "A5"), (8, "C#6"), (9.5, "Bb5")):
        P(S.bell(note(m), soft=True), b, 0.07, 0.4, 0.5, 0.3)
    for i in range(8):
        P(S.hat(1 if i % 2 else 0.5), 6 + i / 2, 0.55, -0.3, 0.05)

    # ── vòng gảy 16 cho các đoạn sáng ──
    def arp(b0, b1, v, br, lo="F4", step=0.25, dly=0.25, pat=(0, 2, 1, 3, 2, 4, 3, 5)):
        for i, b in enumerate(fr(b0, b1 - 1e-6, step)):
            m = tones(b, note(lo), 6)[pat[i % len(pat)]]
            acc = 1 if i % 4 == 0 else 0.62 if i % 2 == 0 else 0.48
            P(S.pluck(m, 0.42, acc, br), b, v, 0.55 * np.sin(i * 0.7), 0.16, dly, duck=True)

    def groove(b0, b1, snap=True, v=1.0, half=False):
        for b in fr(b0, b1 - 1e-6, 1):
            i = int(round(b - b0))
            if not half or i % 2 == 0:
                d.kicks.append((b, v))
            if snap and i % 2 == 1:
                P(S.snap(), b, 0.30 * v, 0.05, 0.35)
            for k, g in ((0, 0.45), (0.25, 0.3), (0.5, 1.0), (0.75, 0.35)):
                P(S.shaker(g), b + k, 0.46 * v, 0.35, 0.04)

    def bassline(b0, b1, v=0.34):
        for b in fr(b0, b1 - 1e-6, 1):
            m = note(chord_at(b)[2])
            P(S.bass(m, 0.42 * BEAT), b, v, rev=0.02, duck=True)
            P(S.bass(m + 12, 0.3 * BEAT), b + 0.5, v * 0.55, rev=0.02, duck=True)

    THEME = [  # mười sáu phách, sáng và hát được
        (0, "A4", 1), (1, "C5", 0.5), (1.5, "D5", 0.5), (2, "C5", 1.5), (3.5, "G4", 0.5),
        (4, "A4", 1), (5, "D5", 0.5), (5.5, "E5", 0.5), (6, "D5", 1.5), (7.5, "C5", 0.5),
        (8, "A4", 0.5), (8.5, "C5", 0.5), (9, "F5", 1), (10, "E5", 1), (11, "C5", 0.5), (11.5, "D5", 0.5),
        (12, "D5", 1), (13, "F5", 0.5), (13.5, "G5", 0.5), (14, "G5", 1), (15, "E5", 0.5), (15.5, "C5", 0.5),
    ]

    # ── 10-26: Sumer nảy nở ──
    arp(10, 18, 0.13, 1.4)
    arp(18, 26, 0.16, 2.2)
    groove(10, 18, snap=False, v=0.75)
    groove(18, 26, v=0.95)
    bassline(10, 26)
    for b, m, n in THEME:
        P(S.marimba(note(m)), 10 + b, 0.30, -0.12, 0.3, 0.12)
        if b >= 8:
            P(S.bell(note(m) + 12, soft=True), 10 + b, 0.055, 0.25, 0.5, 0.2)
            P(S.marimba(note(m) - 12, v=0.7), 10 + b, 0.13, 0.2, 0.25)

    # ── 26-34: dưới nước ──
    arp(26, 34, 0.12, 0.42, "F4", 0.5, 0.5, (0, 2, 4, 3, 1, 3, 5, 2))
    for b, n, lo, c in CHORDS:
        if 26 <= b < 34:
            P(S.bass(note(lo), 1.7 * BEAT), b, 0.36, rev=0.05, duck=True)
            d.kicks.append((b, 0.6))
            for k, m in enumerate(tones(b, note("D5"), 3)):
                P(S.bell(m, soft=True), b + 0.5 + k * 0.5, 0.05, -0.5 + k * 0.5, 0.8, 0.5)
    for b in fr(26, 34, 1):
        P(S.shaker(0.6), b + 0.5, 0.34, 0.3, 0.1)

    # ── 34-38: nắng kéo nước bay lên ──
    arp(34, 38, 0.15, 2.0, "D5")
    bassline(34, 38, 0.30)
    for b in (34, 35, 36, 37):
        d.kicks.append((b, 0.6))
    for i, m in enumerate("D5 F5 A5 C#6".split()):
        P(S.bell(note(m), soft=True), 34.5 + i * 0.5, 0.08, -0.4 + i * 0.27, 0.5, 0.3)
    for i, m in enumerate("G5 E5 C#5 A4".split()):   # muối rơi lại
        P(S.marimba(note(m)), 36.5 + i * 0.25, 0.24, 0.3 - i * 0.2, 0.3)

    # ── 38-46: nước ngầm dâng, bè trầm leo từng bậc ──
    for i, b in enumerate(fr(38, 46, 0.5)):
        g = 0.55 + 0.45 * i / 15
        lo = note(chord_at(b)[2])
        P(S.bass(lo, 0.36 * BEAT), b, 0.34 * g, rev=0.02, duck=True)
        P(S.spicc(lo + 24, 0.22), b, 0.13 * g, -0.35, 0.22)
        P(S.spicc(tones(b, lo + 26, 2)[i % 2], 0.2), b + 0.25, 0.09 * g, 0.35, 0.22)
    arp(38, 46, 0.11, 1.2, "D4")
    for i, b in enumerate(fr(38, 46, 1)):
        d.kicks.append((b, 0.6 + 0.04 * i))
        P(S.shaker(0.8), b + 0.5, 0.42, 0.3, 0.05)
    for b, m in ((38, "D5"), (40, "E5"), (42, "F5"), (44, "G5"), (45, "G#5"), (46, "A5")):
        P(S.marimba(note(m)), b, 0.28, 0, 0.35, 0.3)

    # ── 46-54: đếm mùa, chờ gói muối rơi ──
    for b in fr(46, 52.6, 1):
        P(S.pizz(note(chord_at(b)[2]) + (12 if chord_at(b)[2] != "A2" else 0), 0.6), b, 0.40, 0, 0.12)
        c = tones(b, note("A3"), 3)
        P(S.pizz(c[1]), b + 0.5, 0.24, -0.3, 0.2)
        P(S.pizz(c[2]), b + 0.5, 0.20, 0.3, 0.2)
        P(S.hat(0.9), b + 0.5, 0.55, -0.3, 0.05)
        P(S.hat(0.5), b, 0.5, 0.3, 0.05)
    for b, m in ((46.5, "E5"), (47, "C#5"), (47.5, "A4"), (48.5, "D5"), (49, "F5"), (49.5, "A5"), (50.5, "G5"), (51, "F5"), (51.5, "D5"), (52, "C#5")):
        P(S.marimba(note(m), v=0.85), b, 0.24, 0.1, 0.3, 0.15)
    for b in (46, 48, 50):
        d.kicks.append((b, 0.6))

    # ── 54-68: lúa gục, dồn dập tới cao trào ──
    for i, b in enumerate(fr(54, 68, 0.25)):
        if 62 <= b < 64 and i % 2:       # thở một nhịp khi lúa mạch bước ra
            continue
        g = 0.7 + 0.3 * (b - 54) / 14
        lo = note(chord_at(b)[2])
        lo = lo + 24 if lo < 36 else lo + 12
        m = [lo, lo + 7, lo + 12, lo + 7][i % 4]
        P(S.spicc(m, 0.2, 1 if i % 4 == 0 else 0.6), b, 0.17 * g, -0.4 if i % 2 else 0.4, 0.2)
    for b in fr(54, 68, 0.5):
        g = 0.8 + 0.2 * (b - 54) / 14
        P(S.bass(note(chord_at(b)[2]), 0.34 * BEAT), b, 0.36 * g * (1 if b % 1 == 0 else 0.7), rev=0.02, duck=True)
    for b in fr(54, 67.6, 1):
        if not 62 <= b < 64:
            d.kicks.append((b, 0.95))
            P(S.snap(), b + 0.5, 0.20, 0.1, 0.35)
        P(S.shaker(0.9), b + 0.25, 0.44, 0.35, 0.05)
        P(S.shaker(0.9), b + 0.75, 0.44, -0.35, 0.05)
    for i, (b, m, n) in enumerate([(54, "D4", 2), (56, "F4", 2), (58, "G4", 2), (60, "A4", 2), (64, "Bb4", 2), (66, "C#5", 2)]):
        P(S.swell([note(m), note(m) - 12], n * BEAT), b, 0.20 + 0.03 * i, 0, 0.4)
        P(S.bell(note(m) + 12), b, 0.09, 0.2, 0.5, 0.25)
    for b, m in ((62, "D5"), (62.5, "C#5"), (63, "D5"), (63.5, "A4")):
        P(S.pizz(note(m)), b, 0.30, 0, 0.3)
    for i, b in enumerate(fr(66, 68, 0.25)):
        P(S.snap(0.4 + 0.08 * i), b, 0.05 + 0.018 * i, 0, 0.3)
        P(S.tom(50 + (i % 4), 0.5 + 0.06 * i), b, 0.10 + 0.018 * i, 0.3 * (-1) ** i, 0.25)

    # ── 68-70,5: sau cú giáng, chỉ còn một nốt trầm và bụi muối ──
    P(S.bass(note("D2"), 2.3 * BEAT), 68, 0.26, rev=0.1)
    for i, m in enumerate("A5 F5 D5 A4".split()):
        P(S.bell(note(m)), 68.5 + i * 0.5, 0.11 - 0.012 * i, -0.3 + i * 0.2, 0.9, 0.6)

    # ── 70,5-79: có đúng vậy không? hai bên cãi nhau ──
    for b in fr(70.5, 74.9, 1):
        P(S.pizz(note(chord_at(b)[2]) + 12, 0.6), b, 0.38, 0, 0.15)
        P(S.hat(0.7), b + 0.5, 0.5, 0.3, 0.05)
    for b, m in ((71, "A4"), (71.5, "D5"), (72.5, "E5"), (73, "A5"), (74, "G#5")):
        P(S.marimba(note(m)), b, 0.26, 0.1, 0.45, 0.4)
    for b, m, p in ((75, "D5", -0.6), (75.25, "E5", -0.6), (75.5, "G5", -0.6), (76, "Bb2", 0.6), (76.25, "A2", 0.6), (76.5, "G2", 0.6),
                    (77, "E5", -0.6), (77.25, "G5", -0.6), (77.5, "Bb5", -0.6), (78, "C#3", 0.6), (78.25, "Bb2", 0.6), (78.5, "A2", 0.6)):
        P(S.pizz(note(m), 0.4), b, 0.36 if p > 0 else 0.30, p, 0.2)
    for b in fr(75, 79, 0.5):
        P(S.shaker(0.8 if b % 1 else 0.5), b, 0.42, 0.2, 0.05)
    for b in (75, 77):
        P(S.bass(note(chord_at(b)[2]), 0.6 * BEAT), b, 0.24, rev=0.05)

    # ── 79-83: đàn lia Babylon ──
    for b, m, v in ((79, "D4", 1), (79.5, "F#4", 0.8), (79.75, "G4", 0.7), (80, "A4", 1), (80.5, "Bb4", 0.8), (80.75, "A4", 0.7),
                    (81, "G4", 1), (81.5, "F#4", 0.8), (81.75, "Eb4", 0.8), (82, "D4", 1), (82.5, "Eb4", 0.8), (82.75, "D4", 0.7)):
        P(S.lyre(note(m) + 12, v=v), b, 0.24, 0.15, 0.45, 0.2)
    for b in (79, 80, 81, 82):
        P(S.lyre(note("D3")), b, 0.26, -0.3, 0.3)
        P(S.lyre(note("A3"), v=0.8), b + 0.5, 0.16, -0.1, 0.3)
    for b, m, v in ((79, 45, 0.9), (79.75, 55, 0.5), (80.5, 55, 0.6), (81, 45, 0.9), (81.75, 55, 0.5), (82.5, 55, 0.6)):
        P(S.tom(m, v), b, 0.15, 0.1, 0.3)

    # ── 83-89: thần nổi giận ──
    P(S.choir(ch("D3 A3 D4 F4"), 2.1 * BEAT, a=0.25), 83, 0.30, rev=0.7)
    P(S.choir(ch("Eb3 Bb3 Eb4 G4"), 2.1 * BEAT, a=0.10), 85, 0.42, rev=0.7)
    P(S.choir(ch("D3 A3 D4 A4 Eb5"), 2.0 * BEAT, a=0.10, r=0.25), 87, 0.44, rev=0.7)
    P(S.swell(ch("D3 A3 D4"), 1.95 * BEAT), 87, 0.34, 0, 0.35)
    for b, n in ((83, 2), (85, 2), (87, 2)):
        P(S.bass(note(chord_at(b)[2]), n * BEAT * 0.95), b, 0.28, rev=0.05)
    for i, b in enumerate(fr(83, 89, 0.5)):
        P(S.tom(43 if i % 2 == 0 else 48, 0.55 + 0.03 * i), b, 0.17, 0.25 * (-1) ** i, 0.35)
    for i, b in enumerate(fr(85, 89, 0.25)):
        P(S.spicc(note("D4") + (1 if (i // 8) == 0 else 0) + 12 * (i % 2), 0.2, 0.6), b, 0.06 + 0.005 * i, 0.4 * (-1) ** i, 0.25)

    # ── 89-98: hôm nay, chủ đề trở lại ──
    arp(89, 98, 0.16, 2.3)
    groove(89, 97, v=0.95)
    bassline(89, 98)
    for b, m in ((0, "A4"), (1, "C5"), (1.5, "D5"), (2, "C5"), (3.5, "G4"), (4, "A4"), (5, "D5"), (5.5, "E5"), (6, "F5"), (7, "D5"), (7.5, "C5"), (8, "E5"), (8.5, "G5")):
        P(S.marimba(note(m)), 89 + b, 0.30, -0.12, 0.3, 0.12)
        P(S.bell(note(m) + 12, soft=True), 89 + b, 0.06, 0.25, 0.5, 0.2)

    # ── 98-105: nó mở mắt — mô-típ mở đầu bằng hộp nhạc ──
    for i in range(13):
        b = 98 + i / 2
        k = int((b - 98) // 2)
        top = ["D6", "C#6", "C6", "Bb5"][k]
        m = [note(top), note("A5"), note("F5"), note("A5")][i % 4]
        P(S.bell(m, soft=True, v=1 if i % 4 == 0 else 0.7), b, 0.17, -0.3 + 0.2 * (i % 4), 0.7, 0.35)
    for b, m, n in ((98, "D2", 1.9), (100, "C#2", 1.9), (102, "C2", 1.9), (104, "A1", 0.9)):
        P(S.bass(note(m), n * BEAT), b, 0.24, rev=0.08)
    for i, m in enumerate("A4 C#5 E5 G5".split()):   # lấy đà quay về khung đầu tiên
        P(S.marimba(note(m), v=0.7 + 0.1 * i), 104 + i * 0.25, 0.24, -0.3 + 0.2 * i, 0.3)
    P(S.lyre(note("E5")), 101.5, 0.10, 0.3, 0.6, 0.4)


def render():
    S.seed(1)
    d = Desk()
    score(d)
    # trống nền và độ nhún
    env = np.ones(len(d.dry))
    k0 = S.kick()
    for b, v in sorted(d.kicks):
        t = b * BEAT
        S.put(d.dry, k0, t, 0.42 * v)
        s = int(t * SR)
        n = int(0.32 * SR)
        x = np.arange(n) / SR
        env[s : s + n] = np.minimum(env[s : s + n], (1 - 0.42 * v * np.exp(-x / 0.10))[: len(env) - s])
    ir = S.hall()
    dly = S.echo(d.echo, BEAT * 0.75)[: len(d.echo)]
    wet = S.reverb(S.hp(d.verb + 0.35 * dly, 160), ir)[: len(d.dry)]
    y = d.dry + d.duck * env[:, None] + 0.62 * dly + 0.55 * wet * (0.55 + 0.45 * env[:, None])
    y[:TAIL] += y[N : N + TAIL]           # đuôi vang của khung cuối chảy sang khung đầu: lặp vòng liền mạch
    y = y[:N]
    # đường cong âm lượng theo đoạn (phách, dB)
    pts = [(0, 0), (5, 0), (6, -1.5), (10, -1), (18, 0), (26, -1), (34, 0), (38, -2), (46, 0), (52.6, 0.5), (54, 0.5), (62, 0), (64, 1), (67.9, 3),
           (68.2, 0), (70.5, -0.5), (79, 0), (83, 0), (85, 1.5), (88.9, 3), (89.1, 0), (98, 0), (99, -0.5), (105, 0)]
    g = np.interp(np.arange(N) / SR / BEAT, [p[0] for p in pts], [p[1] for p in pts])
    return S.hp(y * 10 ** (g / 20)[:, None], 34)


if __name__ == "__main__":
    import sys

    import soundfile as sf
    y = render()
    sf.write(sys.argv[1], y / np.abs(y).max() * 0.9, SR)
    print("nhạc", y.shape, "đỉnh", np.abs(y).max(), "RMS dB", 20 * np.log10(np.sqrt((y ** 2).mean())))
