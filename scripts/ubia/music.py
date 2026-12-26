"""Nhạc nền "ủ bia": thang âm Hijaz trên Rê (Rê – Mi giáng – Fa# – Sol – La – Si giáng – Đô).

Đàn lia và marimba đuổi nhau, trống tay, bè trầm gảy. Câu nhạc mở đầu quay lại ở cảnh cuối để lặp vòng.
"""
import numpy as np

import synth as S
from marks import BEAT, BEATS_TO_HIT as HIT, END, TOTAL, beat
from synth import SR, note

N = int(round(TOTAL * SR))
TAIL = 5 * SR
E = int(np.ceil(END))
SLAB, LAZY, WAIT, SICK, CHIEF, SHOUT, DAYS, KING, FEAST, YOU = map(beat, "slab lazy wait sick chief shout days king feast you".split())

LOOP = [("D2", "D4 F#4 A4"), ("D2", "D4 F#4 A4"), ("Eb2", "Eb4 G4 Bb4"), ("D2", "D4 F#4 A4"),
        ("G1", "D4 G4 Bb4"), ("C2", "C4 Eb4 G4"), ("Eb2", "Eb4 G4 Bb4"), ("A1", "C#4 E4 G4")]
MELLOW = [("G1", "D4 G4 Bb4"), ("F2", "C4 F4 A4"), ("Eb2", "Eb4 G4 Bb4"), ("D2", "D4 F#4 A4")]


def _chords():
    out, b, start = [], 0, 0
    while b < E:
        for m in (SLAB, SICK, SHOUT, KING, YOU):      # mỗi đoạn bắt đầu lại vòng hợp âm từ đầu
            if b == m or b - 1 == m - 1 == b:
                start = b
        nxt = min([m for m in (SLAB, SICK, SHOUT, HIT, KING, YOU, E) if m > b])
        n = min(2, nxt - b)
        src = MELLOW if SLAB <= b < LAZY or FEAST <= b < YOU else LOOP
        lo, c = src[((b - start) // 2) % len(src)]
        if DAYS <= b < HIT:
            lo, c = [("D2", "D4 G4 A4"), ("Eb2", "Eb4 G4 Bb4"), ("F2", "F4 A4 C5"), ("A2", "C#4 G4 Bb4")][min(3, (b - DAYS) // 2)]
        if HIT <= b < KING:
            lo, c = "D2", "D4 F#4 A4 D5"
        out.append((b, n, lo, c))
        b += n
    return out


CHORDS = _chords()


def ch(s):
    return [note(x) for x in s.split()]


def chord_at(b):
    return next((c for c in CHORDS if c[0] <= b < c[0] + c[1]), CHORDS[-1])


def tones(b, lo, n):
    pcs = sorted({m % 12 for m in ch(chord_at(b)[3])})
    out, m = [], lo
    while len(out) < n:
        if m % 12 in pcs:
            out.append(m)
        m += 1
    return out


# tám phách: câu hỏi, rồi tám phách trả lời
ASK = [(0, "D5", .5), (.5, "Eb5", .5), (1, "F#5", .75), (1.75, "Eb5", .25), (2, "D5", 1), (3, "A4", .5), (3.5, "Bb4", .5),
       (4, "A4", .5), (4.5, "G4", .5), (5, "F#4", .75), (5.75, "G4", .25), (6, "A4", 1.5)]
SAY = [(0, "G5", .5), (.5, "F#5", .5), (1, "Eb5", .5), (1.5, "D5", .5), (2, "C5", .5), (2.5, "D5", .5), (3, "Eb5", 1),
       (4, "D5", .5), (4.5, "C5", .5), (5, "Bb4", .5), (5.5, "A4", .5), (6, "D5", 1), (7, "D4", .5)]
SONG = [(0, "Bb4", 1), (1, "D5", 1), (2, "C5", 1.5), (3.5, "A4", .5), (4, "G4", 1), (5, "Bb4", 1), (6, "A4", 2)]


class Desk:
    def __init__(self):
        self.dry, self.duck, self.verb, self.echo = (np.zeros((N + TAIL, 2)) for _ in range(4))
        self.kicks = []

    def play(self, x, b, v=1.0, pan=0.0, rev=0.2, dly=0.0, duck=False):
        t = b * BEAT
        if t >= TOTAL:
            return
        S.put(self.duck if duck else self.dry, x, t, v, pan)
        if rev:
            S.put(self.verb, x, t, v * rev, pan)
        if dly:
            S.put(self.echo, x, t, v * dly, pan)


def score(d):
    P, fr = d.play, np.arange

    def hat(a, b, v=1.0):
        for x in fr(a, b - 1e-6, .5):
            P(S.shaker(1 if x % 1 else .55), x, .42 * v, .35, .05)

    def drum(a, b, v=1.0):
        """trống tay kiểu maqsum: đùm-tắc-x-tắc-đùm-x-tắc-x"""
        for x in fr(a, b - 1e-6, .5):
            k = int(round((x - a) * 2)) % 8
            if k in (0, 4):
                d.kicks.append((x, .8 * v))
                P(S.tom(45, .7), x, .13 * v, 0, .2)
            if k in (1, 3, 6):
                P(S.snap(.8), x, .20 * v, .15, .3)
                P(S.tom(62, .5), x, .09 * v, .25, .2)

    def low(a, b, v=.34, step=1.0, up=True):
        for x in fr(a, b - 1e-6, step):
            m = note(chord_at(x)[2])
            P(S.bass(m, .42 * BEAT), x, v, rev=.02, duck=True)
            if up:
                P(S.pizz(m + 12, .6), x + step / 2, v * .55, 0, .1)

    def tune(notes, b0, inst, v, shift=0, pan=0.0, rev=.3, dly=.12, stop=E):
        for b, m, n in notes:
            if b0 + b < stop:
                P(inst(note(m) + shift), b0 + b, v, pan, rev, dly)

    def arp(a, b, v, br, lo="D4", step=.25, pat=(0, 2, 1, 3, 2, 4, 3, 1)):
        for i, x in enumerate(fr(a, b - 1e-6, step)):
            m = tones(x, note(lo), 6)[pat[i % len(pat)]]
            P(S.pluck(m, .4, 1 if i % 4 == 0 else .55, br), x, v, .5 * np.sin(i * .7), .16, .2, duck=True)

    lyre = lambda m: S.lyre(m)
    mar = lambda m: S.marimba(m)

    for b, n, lo, c in CHORDS:                               # nền hoà âm suốt bài: không có chỗ lặng
        quiet = .055 if LAZY <= b < SICK or KING <= b < FEAST else .08
        P(S.pad(ch(c), n * BEAT, 1, 700 if SLAB <= b < LAZY or b >= FEAST else 520, a=.05 if b == 0 else .2, r=.4), b, quiet, rev=.4, duck=True)

    # ── mở đầu: ba lý do nghỉ ──
    for k, b0 in enumerate(range(0, SLAB, 8)):
        tune(ASK if k % 2 == 0 else SAY, b0, lyre, .20, 0, .1, stop=SLAB)
        tune(ASK if k % 2 == 0 else SAY, b0, mar, .22, 0 if k else -12, -.2, stop=SLAB)
    low(0, SLAB)
    drum(0, SLAB, .9)
    hat(0, SLAB)

    # ── phiến đá, lăng vua: rộng và sáng ──
    P(S.bell(note("D6"), soft=True), SLAB, .12, 0, .8, .4)
    arp(SLAB, LAZY, .14, 1.9)
    low(SLAB, LAZY, .32)
    drum(SLAB + 4, LAZY, .8)
    hat(SLAB, LAZY, .9)
    for k, b0 in enumerate(range(SLAB, LAZY, 8)):
        tune(SONG, b0, mar, .27, 0, -.1, .35, .15, stop=LAZY)
        tune(SONG, b0, lambda m: S.bell(m, soft=True), .06, 12, .25, .5, .2, stop=LAZY)

    # ── lười: chậm, lê từng bước ──
    for i, m in enumerate(("D3", "C#3", "C3", "B2")):
        P(S.pizz(note(m), .7), LAZY + i, .42, -.1, .2)
        P(S.marimba(note(m) + 24), LAZY + i + .5, .22, .25, .4, .2)
    for i in range(3):
        P(S.shaker(.5), LAZY + i + .5, .3, .3, .1)
    # ── khoan ──
    P(S.pizz(note("D2"), .8), WAIT, .45, 0, .3)
    for x in fr(WAIT + .5, SICK - 1e-6, .5):
        P(S.hat(.9 if x % 1 else .6), x, .5, -.3, .05)
        P(S.pizz(note("D4") + (1 if x % 1 else 0)), x, .22, .2, .2)
    # ── đếm chữ đỏ → lộ mặt sếp ──
    for i, x in enumerate(fr(SICK, CHIEF, .25)):
        g = .6 + .4 * i / max(1, 4 * (CHIEF - SICK))
        lo = note(chord_at(x)[2]) + 24
        P(S.spicc([lo, lo + 7, lo + 12, lo + 7][i % 4], .2, 1 if i % 4 == 0 else .6), x, .16 * g, -.4 if i % 2 else .4, .2)
    low(SICK, CHIEF, .33, up=False)
    for x in fr(SICK, CHIEF, 1):
        d.kicks.append((x, .8))
    for i, x in enumerate(fr(CHIEF - 1, CHIEF, .25)):
        P(S.tom(50 + i, .6 + .1 * i), x, .13 + .03 * i, .2 * (-1) ** i, .3)
    for i, m in enumerate(("D4", "F#4", "A4", "D5")):          # kèn chào sếp
        P(S.swell([note(m), note(m) - 12], 1.4 * BEAT), CHIEF + (.0, .25, .5, .75)[i], .20, 0, .35)
        P(S.bell(note(m) + 12), CHIEF + (.0, .25, .5, .75)[i], .10, .2, .5, .25)
    low(CHIEF, SHOUT, .34)
    # ── cãi nhau, khiêng đá, chất đá: vui, dồn hơn ──
    for k, b0 in enumerate(range(SHOUT, DAYS, 8)):
        tune(SAY if k % 2 == 0 else ASK, b0, mar, .26, 0, -.15, stop=DAYS)
        tune(SAY if k % 2 == 0 else ASK, b0, lambda m: S.pizz(m), .20, -12, .25, stop=DAYS)
    low(SHOUT, DAYS, .35)
    drum(SHOUT, DAYS, 1.0)
    hat(SHOUT, DAYS)
    # ── 280 ngày → 70 ──
    for i, x in enumerate(fr(DAYS, HIT, .25)):
        g = .55 + .45 * (x - DAYS) / (HIT - DAYS)
        lo = note(chord_at(x)[2]) + 24
        P(S.spicc([lo, lo + 7, lo + 12, lo + 7][i % 4], .2, 1 if i % 4 == 0 else .6), x, .17 * g, -.4 if i % 2 else .4, .2)
        P(S.hat(.8), x, .4 * g, .3, .05)
    low(DAYS, HIT - .5, .35, .5, up=False)
    for x in fr(DAYS, HIT - .6, 1):
        d.kicks.append((x, .85))
        P(S.snap(), x + .5, .18, .1, .3)
    for x, n, c in ((DAYS, 2, "D3 A3 D4"), (DAYS + 2, 2, "Eb3 Bb3 Eb4"), (DAYS + 4, HIT - DAYS - 4, "F3 C4 F4")):
        P(S.swell(ch(c), max(.5, n) * BEAT), x, .24, 0, .35)
    P(S.bass(note("D2"), 2.2 * BEAT), HIT, .28, rev=.1)
    for i, m in enumerate("D6 A5 F#5 D5 A4 F#4".split()):
        P(S.bell(note(m)), HIT + i * .5, .12 - .01 * i, -.4 + i * .16, .8, .5)
    # ── vua chờ: tích tắc, thở dài ──
    for i, x in enumerate(fr(KING, FEAST, 1)):
        P(S.pizz(note(("D3", "A2")[i % 2]), .7), x, .40, 0, .15)
        P(S.tick(2300 if i % 2 else 2800), x + .5, .20, .3, .2)
    for b, m in ((0, "A4"), (1, "G4"), (2, "F#4"), (3, "Eb4")):
        if KING + b < FEAST:
            P(S.lyre(note(m), v=.9), KING + b, .24, .1, .5, .3)
    # ── ngày lễ ──
    P(S.choir(ch("G3 D4 G4 Bb4"), 2.2 * BEAT, a=.2), FEAST, .22, rev=.7)
    P(S.choir(ch("Eb3 Bb3 Eb4 G4"), 2.2 * BEAT, a=.2), FEAST + 3, .2, rev=.7)
    arp(FEAST, YOU, .15, 2.2)
    tune(SONG, FEAST, lyre, .24, 12, .1, .45, .2, stop=YOU)
    low(FEAST, YOU, .33)
    drum(FEAST, YOU, .85)
    hat(FEAST, YOU, .9)
    # ── câu hỏi cuối: mô-típ mở đầu, lấy đà về khung đầu ──
    tune(ASK[:7], YOU, lyre, .22, 0, .1, stop=END)
    tune(ASK[:7], YOU, mar, .22, 0, -.2, stop=END)
    low(YOU, END, .34)
    drum(YOU, END, .9)
    hat(YOU, END)


def render():
    S.seed(1)
    d = Desk()
    score(d)
    env, k0 = np.ones(len(d.dry)), S.kick()
    for b, v in sorted(d.kicks):
        t = b * BEAT
        if t >= TOTAL:
            continue
        S.put(d.dry, k0, t, .42 * v)
        s, n = int(t * SR), int(.32 * SR)
        env[s:s + n] = np.minimum(env[s:s + n], (1 - .42 * v * np.exp(-np.arange(n) / SR / .10))[: len(env) - s])
    dly = S.echo(d.echo, BEAT * .75)[: len(d.echo)]
    wet = S.reverb(S.hp(d.verb + .35 * dly, 160), S.hall())[: len(d.dry)]
    y = d.dry + d.duck * env[:, None] + .62 * dly + .55 * wet * (.55 + .45 * env[:, None])
    y[:TAIL] += y[N:N + TAIL]                                # đuôi vang chảy về đầu bài để lặp liền mạch
    y = y[:N]
    pts = [(0, 0), (SLAB, 0), (LAZY, 0), (LAZY + 1, 0), (SICK, 1), (CHIEF, 2), (SHOUT, 0), (DAYS, .5), (HIT - .2, 3), (HIT + .2, 0), (KING, 1), (FEAST, 0), (END, 0)]
    g = np.interp(np.arange(N) / SR / BEAT, [p[0] for p in pts], [p[1] for p in pts])
    return S.hp(y * 10 ** (g / 20)[:, None], 34)
