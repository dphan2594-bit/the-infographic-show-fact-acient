"""Hiệu ứng "ủ bia": cú cắt nào cũng có tiếng, mỗi hành động trên hình gắn một tiếng; đúng một cú trầm ở số 70."""
import numpy as np

import synth as S
from marks import BEAT, CUT, IMPACT, ORDER, TOTAL, at
from music import chord_at
from synth import SR, hz, note

N, TAIL = int(round(TOTAL * SR)), 3 * SR
LOG = []
GAIN = dict(tick=1.7, stylus=1.8, step=2.0, gab=2.2, eye=1.7, aww=1.6, gasp=1.4, yay=1.3, squeak=1.3, boing=1.3, crowd=1.5, swish=1.15, strain=1.3, yawn=1.4, inhale=1.5, sprout=1.4, clack=1.2, door=1.2, cloth=1.3, wings=1.2, rip=1.2, snore=2.0, slurp=2.0, glug=1.4, whoosh=1.2, pop=1.12, bell=1.4, tock=1.3, thud=1.15)


def tone(t, lo="D5", k=0):
    """Nốt thứ k của hợp âm đang vang, để tiếng 'bụp' luôn đúng giọng với nhạc"""
    pcs, m, out = {note(x) % 12 for x in chord_at(t / BEAT)[3].split()}, note(lo), []
    while len(out) <= k:
        if m % 12 in pcs:
            out.append(m)
        m += 1
    return hz(out[k])


class Board:
    def __init__(self):
        self.dry, self.verb, self.bed = (np.zeros((N + TAIL, 2)) for _ in range(3))

    def __call__(self, t, x, v=.2, pan=0., rev=.25, name=""):
        v *= GAIN.get(name, 1.)
        t = max(0., t)
        S.put(self.dry, x, t, v, pan)
        if rev:
            S.put(self.verb, x, t, v * rev, pan)
        LOG.append((t, name))

    def bed_(self, a, b, make, v):
        a = max(0., a)
        S.put(self.bed, make(b - a), a, v)


# Tiếng vút của từng chỗ nối, cùng nhịp với JOIN trong Video.tsx:
# (bắt đầu, kết thúc) tính từ điểm cắt, dải tần đầu → đỉnh → cuối, vị trí đỉnh, độ to, hướng trái phải
MOVE = dict(
    boss=[(-.48, .16, (260, 2400, 700), .72, .24, (0, 0)), (.0, .66, (2800, 900, 340), .16, .17, (0, 0))],
    cliff=[(-.34, .30, (480, 3000, 800), .42, .27, (.1, -.9))],
    moon=[(-.46, .50, (300, 1600, 420), .50, .26, (.7, -.6))],
    gap=[(-.44, .22, (220, 3000, 700), .68, .28, (0, 0))],
    party=[(-.12, .38, (420, 3400, 1100), .40, .17, (0, 0))],
    scorpion=[(-.32, .36, (170, 700, 230), .50, .30, (-.9, .9)), (-.22, .34, (900, 3000, 1200), .5, .14, (-.7, .8))],
    wave=[(-.30, .42, (420, 3900, 800), .45, .30, (0, 0))],
    slab=[(-.24, .40, (350, 2300, 700), .42, .22, (.5, 0))],
    crew=[(-.30, .34, (300, 2700, 800), .50, .27, (0, 0))],
    tomb=[(-.34, .95, (900, 260, 150), .28, .24, (0, 0))],
    ink=[(-.32, .20, (2600, 760, 180), .50, .30, (0, 0))],
    lazy=[(-.27, .03, (1100, 4200, 3400), .80, .22, (-.8, .8)), (.0, .48, (1200, 2200, 460), .25, .22, (0, 0))],
    wait=[(-.12, .32, (700, 2800, 500), .40, .26, (0, 0))],
    sick=[(-.28, .28, (240, 3100, 900), .62, .28, (0, 0))],
    second=[(-.22, .02, (420, 1500, 900), .72, .24, (0, 0)), (.05, .62, (600, 1500, 380), .40, .20, (0, 0))],
    chief=[(-.16, .26, (300, 2900, 700), .48, .29, (0, 0))],
    shout=[(-.28, .36, (480, 3700, 650), .45, .31, (.9, -.9))],
    stone=[(-.39, .23, (220, 2500, 800), .70, .28, (.4, 0))],
    scribe=[(-.24, .27, (180, 1600, 240), .48, .31, (0, 0))],
    stack=[(-.14, .32, (900, 460, 170), .60, .27, (0, 0))],
    days=[(-.34, .34, (240, 2700, 1300), .55, .28, (0, 0))],
    king=[(-.32, .42, (1900, 720, 250), .40, .25, (0, 0))],
    feast=[(-.14, .40, (420, 3300, 1200), .45, .27, (0, 0))],
    you=[(-.26, .30, (1700, 760, 280), .55, .25, (0, 0))],
)


def cues(X):
    pop, tick = S.pop, S.tick
    bup = lambda t, k=0, v=.20, pan=0., lo="D5": X(t, pop(tone(t, lo, k), 1.7, .075), v, pan, .25, "pop")
    nib = lambda a, b, v=.16, pan=.3: [X(a + i * .085, S.scratch(.06, 1, (1500, 4800)), v * (1 if i % 2 else .7), pan, .12, "stylus") for i in range(max(1, int((b - a) / .085)))]
    gab = lambda t, n, f, v=.05, pan=0.: [X(t + i * .11, S.glide(f * (1 + .22 * ((i * 7) % 3 - 1)), f * 1.15, .09, harm=.4), v, pan, .15, "gab") for i in range(n)]
    drop = lambda t, f=170, v=.36, pan=0.: X(t, S.thud(f, .22, dirt=.9, floor=115), v, pan, .3, "thud")
    yell = lambda t, a=520, b=1150, d=.3, v=.12, pan=0.: X(t, S.glide(a, b, d, vib=.03, rate=14, harm=.35), v, pan, .3, "gasp")
    vut = lambda a, b, f=(500, 2000, 700), pk=.5, v=.12, pan=(0, 0), name="swish": X(a, S.whoosh(b - a, *f, peak=pk, bw=.55, pan=pan), v, 0, .2, name)
    ding = lambda t, m, v=.12, pan=0., d=.6: X(t, S.ting(note(m), d), v, pan, .5, "ding")
    boing = lambda t, a=240, b=760, d=.26, v=.09, pan=0.: X(t, S.glide(a, b, d, vib=.05, rate=22, harm=.3), v, pan, .25, "boing")
    crowd = lambda a, n, step, lo=260, v=.035: [X(a + i * step, S.glide(lo * (1 + .5 * ((i * 5) % 7) / 7), lo * (1.4 + .5 * ((i * 3) % 5) / 5), .2, vib=.03, harm=.5), v, -.8 + 1.6 * ((i * 4) % 9) / 8, .45, "crowd") for i in range(n)]

    for n in ORDER[1:]:
        for a, b, f, pk, v, pan in MOVE[n]:
            X(CUT[n] + a, S.whoosh(b - a, *f, peak=pk, bw=.6, pan=pan), v, 0, .22, "whoosh")

    # 1 · ủ bia: vò sôi lục bục, chữ "ủ" bật bọt, bọt dâng kín khung
    b, e = at("s01", "ủ") - .04, CUT["boss"]
    drop(0, 230, .26)
    bup(.02, 1, .2)
    X.bed_(0, e, lambda d: S.stream(d, n=26, lo=300, hi=1100, bed=.12), .06)
    for i in range(6):
        X(.15 + i * .18, S.drip(420 + 70 * (i % 4), .09, 2.0), .11, -.4 + .13 * i, .3, "glug")
    X(b, S.hiss(.7, lo=2400, hi=8500, att=.02, tau=.22), .15, 0, .3, "foam")
    X(b, pop(tone(b, "D4"), 2.1, .13), .28, 0, .3, "pop")
    boing(b + .08, 420, 980, .22, .07)
    X(e - .52, S.hiss(.70, lo=1300, hi=8000, att=.42, tau=.5), .15, 0, .2, "foam")
    for i in range(9):
        X(e - .46 + i * .05, S.drip(340 + 62 * i, .07, 2.3), .10, -.7 + .17 * i, .25, "glug")
    # 2 · ghi sổ
    g, w0, w1 = at("s02", "gật") - .02, at("s02", "ghi") - .1, at("s02", "sổ") + .12
    for k in (.10, .40):
        X(g + k, S.tock(620), .16, -.3, .2, "tock")
    nib(w0, w1)
    drop(w1 + .04, 260, .2, .3)
    ding(w1 + .06, "A6", .07, .3, .4)
    # 3 · bỏ lăng: bước chân, ném cuốc xoay ba vòng, nhảy vọt sang đêm
    a, h, m = CUT["cliff"], at("s03", "bỏ") - .02, CUT["moon"]
    X.bed_(a, m, S.birds, .03)
    for i in range(5):
        X(a + .22 + i * .25, S.thud(260 + 20 * (i % 2), .06, dirt=1.6, floor=150), .11, -.3 + .1 * i, .15, "step")
    for i, q in enumerate("A5 B5 D6 B5 A5".split()):
        X(a + .45 + i * .2, S.glide(hz(note(q)), hz(note(q)) * 1.03, .15, vib=.02, harm=.03), .04, .3, .4, "whistle")
    vut(h - .04, h + .22, (600, 2600, 900), .4, .14, (.2, -.2))
    for i in range(3):
        vut(h + .14 + i * .13, h + .25 + i * .13, (700, 1700, 700), .5, .07, (-.1, .1))
    X(h + .30, pop(tone(h, "D4"), 2.0, .10), .18, .3, .3, "pop")
    yell(h + .10, 330, 560, .26, .07, -.6)
    drop(h + .57, 240, .24, .1)
    X(h + .57, S.tock(1500), .13, .1, .4, "tock")
    boing(m - .40, 220, 820, .34, .10, .3)
    # 4 · đáp xuống quầy, cạn ly
    c = at("s03", "Khon") - .02
    X.bed_(m, CUT["gap"], S.crickets, .03)
    drop(m + .37, 210, .30, -.3)
    X(m + .39, S.grains(.16, 160, lo=1800, hi=5200), .06, -.2, .3, "clink")
    for i, q in enumerate(("D6", "A6", "F#6")):
        X(c + i * .03, S.ting(note(q), .6), .15, .1 * i, .5, "clink")
    X(c + .02, S.hiss(.3, lo=3000, hi=9000, tau=.12), .07, 0, .3, "foam")
    X(c + .26, S.slurp(.34), .10, .2, .15, "slurp")
    # 5 · Khonsu đâu: gạch bật ra, hai bạn trồi lên, chỉ vào chỗ trống
    a, w = CUT["gap"], at("s04", "đâu") - .05
    for i in range(8):
        X(a + .05 + i * .035, pop(hz(note("D5") + [0, 4, 7, 12][i % 4]), 1.4, .05), .08, -.7 + .2 * i, .15, "pop")
    drop(a + .20, 420, .18, .1)
    vut(a + .02, a + .3, (400, 1500, 700), .6, .10, (-.6, -.3))
    X(w, S.glide(420, 800, .24, harm=.2), .10, 0, .3, "squeak")
    for k in (.0, .16):
        X(w + k, S.tock(1900), .13, -.6 if not k else .6, .3, "tock")
    # 6 · tiệc
    a = CUT["party"]
    for i, q in enumerate("D5 F#5 A5 D6".split()):
        X(a + .04 + i * .06, S.marimba(note(q)), .10, -.3 + .2 * i, .4, "yay")
    k0 = int(np.ceil((a + .1) / BEAT * 2))
    for i in range(int((CUT["scorpion"] - .3) / BEAT * 2) - k0):
        X((k0 + i) * BEAT / 2, S.snap(.8), .10, .5 * (-1) ** i, .3, "clap")
    crowd(a + .1, 12, .11, 300, .028)
    X(a, S.crack(.3, 18), .05, 0, .4, "confetti")
    for i, q in enumerate(("Nhà", "có", "tiệc")):
        bup(at("s04", q) - .03, i, .19, -.3 + .3 * i)
    # 7 · bọ cạp khổng lồ bò ngang ống kính, rồi con nhỏ chích một phát
    a, h = CUT["scorpion"], at("s05", "chích") - .02
    for i in range(15):
        X(a - .30 + i * .042, S.tock(360 + 90 * (i % 3)), .17, -.9 + .13 * i, .25, "tick")
    for i in range(int((h - a - .45) / .075)):
        X(a + .36 + i * .075, tick(1700 + 300 * (i % 3)), .07, -.6 + .05 * i, .1, "tick")
    for i, q in enumerate("F#5 A5 B5 A5".split()):
        X(a + .3 + i * .17, S.glide(hz(note(q)), hz(note(q)) * 1.03, .13, vib=.02, harm=.03), .035, .4, .4, "whistle")
    vut(h - .2, h, (700, 3400, 3400), .95, .16, (-.3, 0), "sting")
    X(h, S.slap(), .30, .1, .3, "slap")
    yell(h + .04, 480, 1700, .44, .16, .2)
    ding(h + .1, "F#7", .07, .1, .4)
    # 8 · quản đốc há hốc, rồi ghi luôn
    a, w = CUT["wave"], at("s05", "cho") - .06
    X(at("s05", "Thôi"), S.glide(300, 210, .2, harm=.4), .09, -.4, .25, "aww")
    nib(w, w + .3, .16, .4)
    X(w + .32, S.grains(.12, 120, lo=900, hi=2600), .06, .5, .3, "splat")
    # 9 · phiến đá trong bảo tàng
    a, land = CUT["slab"], at("s06", "đá") - .02
    X(a + .1, S.bell(note("A5"), 1.6), .10, 0, .6, "bell")
    X(a + .1, S.hiss(.8, lo=5000, hi=11000, att=.2, tau=.4), .035, 0, .4, "shimmer")
    vut(land - .3, land - .02, (400, 1100, 500), .5, .08)
    drop(land, 185, .32)
    ding(land + .12, "D7", .10, .2, .5)
    # 10 · bốn mươi người mọc lên, hai trăm tám mươi ngày chạy số
    a, d = CUT["crew"], at("s07", "hai") - .05
    for i in range(20):
        X(a + .06 + i * .026, pop(hz(note("D5") + [0, 1, 4, 5, 7, 8, 10, 12][i % 8]), 1.4, .045), .085, -.8 + .08 * i, .15, "pop")
    drop(a + .32, 330, .22, 0)
    vut(d - .11, d + .22, (600, 2000, 900), .5, .12)
    for i in range(18):
        X(d + .95 * (i + .5) / 18, tick(2400 + 45 * i), .075, .1, .1, "tick")
    bup(d + .97, 2, .16)
    crowd(d + .02, 7, .1, 280, .03)
    # 11 · đào lăng: mười nhát cuốc, cửa đá mở
    a, v0 = CUT["tomb"] - .02, at("s07", "vua") - .08
    for i in range(10):
        t, pan = a + (at("s07", "vua") - .12 - a) * i / 10 + .02, (-.5, .5, -.3)[i % 3]
        X(t, S.tock(1500 + 260 * (i % 3)), .17, pan, .45, "tock")
        X(t + .02, S.grains(.12, 200, lo=900, hi=4000), .05, pan, .3, "grains")
    X(v0, S.scratch(.34, 1, (260, 1400)), .14, .4, .4, "grind")
    ding(v0 + .06, "D6", .13, .3, .8)
    X(at("s07", "Ai"), S.glide(620, 900, .12), .07, .3, .3, "eye")
    # 12 · mực đỏ: giọt mực rơi, ba lần ghi, một nhát cọ dài
    a, r = CUT["ink"], at("s08", "lý") + .02
    X(a - .02, S.drip(300, .16, 2.6), .20, 0, .35, "glug")
    for i in range(3):
        nib(at("s08", "nghỉ") - .12 + i * .12, at("s08", "nghỉ") + .06 + i * .12, .08, -.2)
        nib(r + i * .5, r + .34 + i * .5, .19, -.2 + .2 * i)
        bup(r + .36 + i * .5, i, .17)
    X(CUT["lazy"] - .26, S.scratch(.28, 1, (1200, 6000)), .24, 0, .2, "stylus")
    # 13 · giấy rách đôi, chiếc võng, lười
    a = CUT["lazy"]
    X(a, S.crack(.34, 60, grow=.8), .12, 0, .2, "rip")
    X(a + .5, S.thud(240, .2, dirt=.5, floor=130), .20, 0, .3, "thud")
    boing(a + .5, 330, 190, .34, .09)
    for k in (.72, 1.62):
        X(a + k, S.glide(120, 92, .5, vib=.10, rate=26, harm=.7), .085, -.3, .2, "snore")
        X(a + k + .5, S.glide(520, 340, .3, harm=.05), .04, -.3, .3, "snore")
    X.bed_(a, CUT["wait"], S.crickets, .03)
    bup(at("s09", "nghĩ") - .08, 0, .16)
    bup(at("s09", "lười") - .05, 1, .24)
    # 14 · bàn tay đập vào ống kính, kính lúp soi ba chữ
    a, d = CUT["wait"] + .04, at("s10", "Đếm") - .08
    X(a, S.slap(), .36, 0, .3, "slap")
    X(a, S.scratch(.16, 1, (900, 3600)), .18, 0, .1, "scratch")
    drop(a + .01, 240, .3)
    X(a + .05, S.glide(900, 860, .3, vib=.02, rate=30, harm=.1), .03, 0, .4, "ring")
    vut(d - .12, d + .26, (500, 1700, 800), .5, .14, (0, .6))
    for i, t in enumerate((26.72, 27.0, 27.25)):
        vut(t - .16, t, (700, 1900, 1200), .8, .08, ((-.4, .3), (.3, -.3), (-.3, 0))[i])
        ding(t, ("D6", "F#6", "A6")[i], .10, (-.3, .5, -.1)[i], .4)
        nib(t + .04, t + .14, .10, 0)
    # 15 · tường chữ ốm, đếm quá một trăm, hắt xì bay sạch chữ
    a, c, g = CUT["sick"], at("s10", "Hơn") - .02, at("s10", "ốm") - .04
    for i in range(20):
        X(c + .58 * i / 20, pop(hz(note("D5") + (i // 3)), 1.3, .04), .10, -.7 + .07 * i, .1, "pop")
    X(c + .6, S.tock(700), .20, 0, .3, "tock")
    ding(c + .6, "D7", .09, 0, .5)
    X(g - .38, S.glide(300, 560, .32, harm=.12), .09, .2, .2, "inhale")
    X(g - .34, S.hiss(.32, lo=1800, hi=5200, att=.28, tau=.4), .06, .2, .1, "inhale")
    X(g, S.hiss(.34, lo=900, hi=6500, tau=.09), .26, 0, .3, "sneeze")
    X(g, S.slap(1, (500, 2400)), .20, 0, .3, "sneeze")
    vut(g, g + .5, (900, 2600, 500), .2, .18)
    X(g + .04, S.crack(.42, 34, grow=.7), .09, 0, .3, "letters")
    # 16 · hạng nhì là ai: màn khép, màn mở, bục cao, đèn rọi
    a, h = CUT["second"], at("s11", "đứng") - .03
    X(a - .16, S.flutter(.5, 11), .09, 0, .3, "cloth")
    drop(a + .30, 190, .30, -.3)
    X(a + .30, S.crack(.26, 16), .09, -.3, .4, "confetti")
    X(a + .24, S.tock(420), .16, -.4, .4, "clack")
    X(h, S.tock(380), .20, .4, .4, "clack")
    crowd(a + .34, 9, .13, 240, .03)
    r0 = h + .06
    for i in range(int((CUT["chief"] - .16 - r0) / .058)):
        X(r0 + i * .058, S.tom(57, .4), .05 + .005 * i, .1 * (-1) ** i, .25, "roll")
    X(at("s11", "nhì") - .05, S.glide(300, 620, .25, harm=.2), .09, .4, .3, "squeak")
    # 17 · sếp nhảy thẳng ra ống kính, cánh vàng xoè, nháy răng
    a, s = CUT["chief"], at("s11", "cho") - .06
    drop(a + .20, 185, .32)
    X(a + .2, S.flutter(.45, 13), .10, 0, .35, "wings")
    X(a + .22, S.hiss(.7, lo=5000, hi=11000, att=.05, tau=.3), .04, 0, .5, "shimmer")
    for i, q in enumerate("D6 F#6 A6".split()):
        ding(a + .22 + i * .05, q, .08, -.3 + .3 * i, .6)
    nib(s, s + .32, .17, 0)
    ding(at("s11", "sếp") + .21, "D7", .14, .2, .5)
    # 18 · quản đốc gọi cửa: mỗi chữ cửa rung một cái, rồi cửa bật mở
    o = at("s12", "lăng") + .02
    for i, q in enumerate(("Sao", "hôm", "nay", "không", "đi", "đào")):
        t = at("s12", q)
        X(t + .02, S.glide(190 + 24 * (i % 3), 250, .12, harm=.5), .06, -.4, .2, "gab")
        X(t + .06, S.tock(240 + 30 * (i % 2)), .12, .6, .25, "door")
    X(o, S.scratch(.3, 1, (300, 1500)), .15, .5, .35, "door")
    drop(o + .16, 260, .30, .6)
    # 19 · khiêng đá: bốn bước nặng, chùng gối rồi ném vào ống kính
    a, stop = CUT["stone"], at("s13", "ký") + .1
    for i in range(3):
        drop(a + i * .502, 160 + 12 * (i % 2), .28, -.1 + .1 * i)
        X(a + i * .502 + .02, S.grains(.14, 150, lo=700, hi=2600), .05, 0, .2, "grains")
    X(a + .1, S.glide(240, 190, .5, vib=.05, rate=18, harm=.5), .055, 0, .2, "strain")
    X.bed_(a + .3, stop, lambda d: S.birds(d, every=.5), .03)
    X(stop, S.glide(230, 150, .22, vib=.05, rate=18, harm=.6), .09, 0, .2, "strain")
    yell(stop + .24, 260, 620, .22, .11)
    # 20 · phiến đá rơi rầm xuống bàn thư ký, tên hiện ra, khoanh đỏ
    a, m, k = CUT["scribe"], at("s14", "nằm") - .06, at("s14", "Mực") - .05
    drop(a + .27, 150, .40)
    X(a + .27, S.grains(.3, 220, lo=1200, hi=5200), .08, .3, .3, "clink")
    X(a + .40, S.ting(note("A5"), .5), .09, 0, .5, "plate")
    nib(m, m + .42, .19, 0)
    X(k - .06, S.glide(980, 420, .28, harm=.2), .065, 0, .3, "gasp")
    ding(k + .06, "Eb6", .09, -.2, .7)
    for i in range(3):
        X(k + .24 + i * .09, S.tock(1700 - 200 * i), .10, .5, .3, "tock")
    nib(k + .08, k + .52, .17, .1)
    # 21 · tường đổ, đá chất từng tảng, cả chồng bật lên trời
    a = CUT["stack"]
    D = (a + .26, a + .34, a + .74, at("s15", "miễn") + .12, at("s15", "quá"))
    up = at("s15", "tay") + .26
    X(a - .12, S.scratch(.4, 1, (220, 1100)), .12, 0, .3, "grind")
    drop(D[0], 220, .30)
    for i, t in enumerate(D[1:]):
        X(t - .2, S.glide(900, 420, .19, harm=.05), .05, -.2, .1, "fall")
        drop(t, 205 - 13 * i, .34, -.2)
        X(t + .06, S.glide(500 + 90 * i, 640 + 110 * i, .11), .07, -.2, .25, "squeak")
    X(up - .26, S.glide(300, 210, .24, vib=.06, rate=24, harm=.6), .09, -.2, .2, "strain")
    boing(up, 180, 900, .38, .13)
    yell(up + .05, 520, 1250, .36, .09, .3)
    # 22 · đá vỡ thành 280 ô, cuộn trong lốc, xếp vào tường, lật đỏ, còn bảy mươi
    a, c0, f0, so = CUT["days"], at("s16", "hai") - .08, at("s16", "chỉ") - .05, at("s16", "làm") - .06
    for i in range(5):
        X(a + .1 + i * .045, S.crack(.16, 12, grow=.6), .13, -.6 + .3 * i, .35, "burst")
        X(a + .1 + i * .045, pop(tone(a, "D4", i), 1.8, .09), .12, -.6 + .3 * i, .3, "pop")
    vut(a + .24, a + 1.0, (500, 1500, 900), .4, .12, (-.7, .7))
    drop(a + .58, 200, .26)
    for i in range(34):
        X(c0 + .03 + i * .030, tick(1800 + 46 * i), .09, -.6 + 1.2 * ((i * 7) % 10) / 9, .1, "tick")
    X(c0 + .05, S.grains(1.0, 130, lo=1500, hi=4600), .05, 0, .2, "grains")
    bup(c0 + 1.08, 2, .20)
    for i in range(16):
        X(f0 + .06 + .052 * i, pop(640 - 21 * i, .6, .05), .08, .6 * (-1) ** i, .2, "pop")
    X(IMPACT - .75, S.riser(.75), .18, 0, .2, "riser")
    X(IMPACT, S.impact(), .75, 0, .3, "impact")
    for i, q in enumerate("D6 F#6 A6 D7".split()):
        X(IMPACT + .06 + i * .07, S.ting(note(q), .7), .10, -.4 + .27 * i, .6, "ding")
    vut(so, so + .5, (500, 1900, 700), .5, .12, (.7, -.7))
    for i in range(12):
        X(so + .12 + i * .034, tick(2600 - 70 * i), .08, .6 - .1 * i, .1, "tick")
    bup(so + .54, 1, .18, -.4)
    # 23 · vua chờ: ô lịch rơi lộp độp, đồng hồ gõ, ngáp, cây cọ mọc từng nấc
    a = CUT["king"]
    X(a - .12, S.grains(.55, 210, lo=900, hi=3400), .10, 0, .3, "grains")
    for i in range(9):
        X(a + .24 + i * .21, S.tock(1250 if i % 2 else 980), .13, .3, .4, "tock")
    y = at("s17", "vẫn") - .06
    X(y, S.glide(250, 420, .22, harm=.35), .08, -.3, .3, "yawn")
    X(y + .2, S.glide(420, 190, .36, harm=.35), .09, -.3, .3, "yawn")
    for i, t in enumerate((46.76, 47.54, 48.32)):
        X(t, S.glide(300 + 80 * i, 560 + 130 * i, .16, harm=.15), .08, .6, .3, "sprout")
    X(at("s17", "lăng") - .05, S.glide(300, 160, .42, harm=.35), .085, -.2, .3, "aww")
    # 24 · ngày lễ: nắng nở thành đền, nâng vò, đoán rồi lật bảng
    a, u, g, q, l = CUT["feast"], at("s18", "anh") - .1, at("s18", "Giới") - .08, at("s18", "đoán") - .06, at("s18", "ngày") - .06
    X(a + .04, S.bell(note("G5"), 1.5), .10, 0, .6, "bell")
    X(a + .22, S.flutter(.5, 12), .09, 0, .4, "wings")
    X(a + .06, S.hiss(.8, lo=5000, hi=11000, att=.15, tau=.35), .035, 0, .5, "shimmer")
    X.bed_(a, CUT["you"], lambda d: S.wind(d, lo=150, hi=500), .03)
    vut(u, u + .3, (400, 1800, 900), .6, .10)
    X(u + .2, S.hiss(.42, lo=2400, hi=8500, tau=.14), .08, 0, .3, "foam")
    X(u + .2, S.drip(420, .12, 2.2), .12, 0, .3, "glug")
    vut(g - .02, g + .32, (500, 1600, 700), .55, .13, (-.9, -.3))
    bup(g + .22, 1, .22, -.3)
    X(q, S.glide(420, 760, .2, harm=.15), .09, .6, .3, "squeak")
    vut(l - .06, l + .24, (700, 2400, 900), .5, .13)
    nib(l + .08, l + .40, .17, -.2)
    X(l + .02, S.crack(.3, 18), .10, 0, .4, "confetti")
    crowd(l + .04, 9, .07, 320, .04)
    # 25 · vò bia đáp xuống bàn, còn bạn
    a, v0 = CUT["you"], at("s19", "vô") - .04
    drop(a + .27, 200, .30)
    X(a + .28, S.hiss(.4, lo=2400, hi=8500, tau=.13), .10, 0, .3, "foam")
    vut(a + .02, a + .3, (600, 2000, 900), .5, .10, (-.4, .1))
    nib(a + .52, a + .84, .09, .2)                                   # bàn tay kẻ dòng để trống
    X(v0, S.glide(560, 900, .12), .07, 0, .25, "eye")
    for i in range(5):
        X(a + .5 + i * .3, S.drip(430 + 60 * (i % 4), .09, 2.), .10, -.2 + .1 * i, .3, "glug")
    X(TOTAL - .40, S.whoosh(.40, 500, 2400, 1600, peak=.8), .17, 0, .1, "whoosh")


def render():
    S.seed(2)
    LOG.clear()
    x = Board()
    cues(x)
    wet = S.reverb(S.hp(x.verb, 220), S.hall(1.25, .012, 6000))[: len(x.dry)]
    y = x.dry + .60 * wet + x.bed
    y[:TAIL] += y[N:N + TAIL]
    return y[:N]
