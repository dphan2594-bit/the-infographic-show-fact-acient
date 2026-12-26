"""Hiệu ứng "ủ bia": cú cắt nào cũng có tiếng, mỗi hành động trên hình gắn một tiếng; đúng một cú trầm ở số 70."""
import numpy as np

import synth as S
from marks import BEAT, CUT, IMPACT, ORDER, TOTAL, at
from music import chord_at
from synth import SR, hz, note

N, TAIL = int(round(TOTAL * SR)), 3 * SR
LOG = []
GAIN = dict(tick=1.7, stylus=1.8, step=2.0, gab=2.2, eye=1.7, aww=1.6, gasp=1.4, yay=1.3, squeak=1.3, snore=2.0, slurp=2.0, glug=1.4, whoosh=1.2, pop=1.12, bell=1.4, tock=1.3, thud=1.15)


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


# (thời lượng, dải tần, vị trí đỉnh, độ to, hướng trái phải) theo kiểu chuyển cảnh trong Video.tsx
SLIDE, IRIS, SNAP = ((.44, (420, 2600, 700), .5, .27, (.7, -.7)), (.52, (320, 2900, 900), .62, .27, (0, 0)), (.26, (900, 3200, 1500), .5, .25, (0, 0)))
WAY = dict(boss=SLIDE, scorpion=SLIDE, second=SLIDE, shout=SLIDE, stone=SLIDE, feast=SLIDE, moon=SLIDE, crew=SLIDE, tomb=SLIDE, lazy=SLIDE, stack=SLIDE, days=SLIDE, wave=SNAP, wait=SNAP)


def cues(X):
    pop, tick = S.pop, S.tick
    bup = lambda t, k=0, v=.20, pan=0., lo="D5": X(t, pop(tone(t, lo, k), 1.7, .075), v, pan, .25, "pop")
    nib = lambda a, b, v=.16, pan=.3: [X(a + i * .085, S.scratch(.06, 1, (1500, 4800)), v * (1 if i % 2 else .7), pan, .12, "stylus") for i in range(max(1, int((b - a) / .085)))]
    gab = lambda t, n, f, v=.05, pan=0.: [X(t + i * .11, S.glide(f * (1 + .22 * ((i * 7) % 3 - 1)), f * 1.15, .09, harm=.4), v, pan, .15, "gab") for i in range(n)]
    drop = lambda t, f=170, v=.36, pan=0.: X(t, S.thud(f, .22, dirt=.9, floor=115), v, pan, .3, "thud")
    yell = lambda t, a=520, b=1150, d=.3, v=.12, pan=0.: X(t, S.glide(a, b, d, vib=.03, rate=14, harm=.35), v, pan, .3, "gasp")

    for n in ORDER[1:]:
        d, f, pk, v, pan = WAY.get(n, IRIS)
        X(CUT[n] - d * pk, S.whoosh(d, *f, peak=pk, bw=.6, pan=pan), v, 0, .2, "whoosh")
        bup(CUT[n] + .10, 0, .13, 0, "D4")

    # 1 · ủ bia
    b = at("s01", "ủ") - .04
    drop(0, 230, .26)
    bup(.02, 1, .2)
    X.bed_(0, CUT["boss"], lambda d: S.stream(d, n=26, lo=300, hi=1100, bed=.12), .06)
    for i in range(7):
        X(.15 + i * .2, S.drip(420 + 70 * (i % 4), .09, 2.0), .11, -.4 + .13 * i, .3, "glug")
    X(b, S.hiss(.75, lo=2400, hi=8500, att=.02, tau=.26), .15, 0, .3, "foam")
    X(b, pop(tone(b, "D4"), 2.1, .13), .28, 0, .3, "pop")
    X(b + .1, S.glide(520, 980, .2, vib=.03), .07, 0, .3, "yay")
    # 2 · ghi sổ
    g = at("s02", "gật")
    for k in (0, .31):
        X(g + k, S.tock(620), .16, -.3, .2, "tock")
    nib(at("s02", "ghi") - .1, at("s02", "sổ") + .16)
    drop(at("s02", "sổ") + .18, 260, .2, .3)
    # 3 · bỏ lăng
    a = CUT["cliff"]
    X.bed_(a, CUT["moon"], S.birds, .03)
    for i in range(7):
        X(a + .35 + i * .27, S.thud(260 + 20 * (i % 2), .06, dirt=1.6, floor=150), .11, -.2 + .1 * i, .15, "step")
    for i, m in enumerate("A5 B5 D6 B5".split()):
        X(a + .5 + i * .22, S.glide(hz(note(m)), hz(note(m)) * 1.03, .16, vib=.02, harm=.03), .045, .3, .4, "whistle")
    for i in range(6):
        X(a + .9 + i * .21, tick(1500), .07, -.6, .1, "tick")
    # 4 · cạn ly
    c = at("s03", "Khon")
    X.bed_(CUT["moon"], CUT["gap"], S.crickets, .03)
    for i, m in enumerate(("D6", "A6", "F#6")):
        X(c - .02 + i * .03, S.ting(note(m), .6), .15, .1 * i, .5, "clink")
    X(c + .12, S.slurp(.3), .10, .2, .15, "slurp")
    # 5 · Khonsu đâu
    a = CUT["gap"]
    drop(a + .16, 420, .18, .2)
    X(a + .42, S.glide(420, 760, .24, harm=.2), .10, 0, .3, "squeak")
    for k in (.22, .5):
        X(a + k, S.tock(1900), .13, -.6 if k < .3 else .6, .3, "tock")
    # 6 · tiệc
    a = CUT["party"]
    for i, m in enumerate("D5 F#5 A5 D6".split()):
        X(a + .04 + i * .06, S.marimba(note(m)), .22, -.3 + .2 * i, .4, "yay")
    for i in range(9):
        X(a + .12 + i * .16, S.snap(.8), .10, .5 * (-1) ** i, .3, "clap")
    for i in range(6):
        X(a + .1 + i * .13, S.glide(480 + 90 * (i % 3), 900 + 80 * i, .18, vib=.03), .04, -.6 + .24 * i, .4, "yay")
    X(a, S.crack(.3, 18), .10, 0, .4, "confetti")
    # 7 · bọ cạp
    a, h = CUT["scorpion"], at("s05", "chích") - .02
    for i in range(int((h - a - .2) / .07)):
        X(a + .05 + i * .07, tick(1700 + 300 * (i % 3)), .07, -.6 + .05 * i, .1, "tick")
    X(h - .2, S.whoosh(.2, 700, 3400, 3400, peak=.95), .16, -.2, .1, "sting")
    X(h, S.slap(), .30, .1, .3, "slap")
    yell(h + .04, 480, 1500, .42, .16, .2)
    X(h + .1, S.ting(note("F#7"), .4), .07, .1, .4, "ding")
    # 8 · thôi cho nghỉ
    a = CUT["wave"]
    nib(a + .1, a + .6, .12, .5)
    for i in range(4):
        X(a + .1 + i * .3, S.whoosh(.2, 500, 900, 600), .07, -.5, .1, "wave")
    # 9 · phiến đá
    a = CUT["slab"]
    X(a + .1, S.bell(note("A5"), 1.6), .10, 0, .6, "bell")
    drop(a + .7, 190, .28)
    X(a + .1, S.hiss(.8, lo=5000, hi=11000, att=.2, tau=.4), .035, 0, .4, "shimmer")
    # 10 · bốn mươi người, hai trăm tám mươi ngày
    a, d = CUT["crew"], at("s07", "hai") - .05
    for i in range(20):
        X(a + .06 + i * .026, pop(hz(note("D5") + [0, 1, 4, 5, 7, 8, 10, 12][i % 8]), 1.4, .045), .085, -.8 + .08 * i, .15, "pop")
    drop(a + .12, 330, .2, -.4)
    drop(d, 330, .2, .4)
    for i in range(18):
        X(d + .95 * (i + .5) / 18, tick(2400 + 45 * i), .075, .4, .1, "tick")
    # 11 · đào lăng
    a = CUT["tomb"]
    for i in range(10):
        t = a + .15 + i * .26
        X(t, S.tock(1500 + 260 * (i % 3)), .17, (-.5, .5, -.3)[i % 3], .45, "tock")
        X(t + .02, S.grains(.12, 200, lo=900, hi=4000), .05, (-.5, .5, -.3)[i % 3], .3, "grains")
    X(at("s07", "vua") - .1, S.ting(note("D6"), .8), .14, .3, .6, "ding")
    # 12 · mực đỏ
    r = at("s08", "lý")
    for i in range(3):
        nib(r + .05 + i * .5, r + .46 + i * .5, .19, -.2 + .2 * i)
        bup(r + .48 + i * .5, i, .17)
    # 13 · lười
    a = CUT["lazy"]
    for k in (.15, 1.15):
        X(a + k, S.glide(120, 92, .55, vib=.10, rate=26, harm=.7), .085, -.3, .2, "snore")
        X(a + k + .6, S.glide(520, 340, .3, harm=.05), .04, -.3, .3, "snore")
    X.bed_(a, CUT["wait"], S.crickets, .03)
    bup(at("s09", "lười") - .05, 1, .24)
    # 14 · khoan
    a, d = CUT["wait"], at("s10", "Đếm") - .08
    X(a, S.slap(), .34, 0, .3, "slap")
    X(a, S.scratch(.16, 1, (900, 3600)), .20, 0, .1, "scratch")
    drop(a + .01, 240, .3)
    X(d - .05, S.whoosh(.45, 400, 1700, 800, pan=(.8, 0)), .16, 0, .2, "whoosh")
    X(d + .42, S.ting(note("A6"), .4), .10, 0, .4, "ding")
    # 15 · ốm ốm ốm
    a = CUT["sick"]
    for i in range(24):
        X(a + .95 * i / 24, pop(hz(note("D5") + (i // 3)), 1.3, .04), .10, -.7 + .06 * i, .1, "pop")
    drop(a + .36, 260, .28)
    X(at("s10", "ốm"), S.hiss(.12, lo=1200, hi=6000, tau=.05), .16, 0, .2, "cough")
    X(at("s10", "ốm") + .2, S.glide(420, 260, .3, harm=.3), .08, 0, .3, "aww")
    # 16 · hạng nhì là ai
    a, h = CUT["second"], at("s11", "nhì") - .05
    for i in range(int((CUT["chief"] - a - .1) / .062)):
        X(a + .1 + i * .062, S.tom(57, .4), .04 + .0035 * i, .1 * (-1) ** i, .25, "roll")
    X(h, S.glide(300, 620, .25, harm=.2), .09, .4, .3, "squeak")
    # 17 · sếp
    a, s = CUT["chief"], at("s11", "sếp") - .04
    drop(a + .05, 200, .26)
    nib(s - .12, s + .2, .15, 0)
    X(s, S.ting(note("D7"), .5), .13, .2, .5, "ding")
    # 18-19 · quản đốc hỏi, thợ đáp
    gab(CUT["shout"] + .16, 9, 210, .055, -.3)
    a = CUT["stone"]
    for i in range(6):
        drop(a + .12 + i * .225, 150 + 12 * (i % 2), .24, 0)
    X(a + .1, S.glide(260, 190, .5, vib=.05, rate=18, harm=.5), .06, 0, .2, "strain")
    # 20 · thư ký có tên trong sổ
    s, m = at("s14", "sổ") - .1, at("s14", "Mực") - .05
    nib(s - .25, s + .3, .19, .1)
    X(m, S.glide(980, 420, .28, harm=.2), .12, 0, .3, "gasp")
    nib(m, m + .4, .16, .2)
    X(m + .06, S.ting(note("Eb6"), .7), .12, -.2, .5, "ding")
    # 21 · chất thêm đá
    a = CUT["stack"]
    for i, t in enumerate((a + .35, a + .72, at("s15", "miễn") + .17, at("s15", "quá") + .05)):
        X(t - .17, S.glide(900, 420, .16, harm=.05), .05, -.2, .1, "fall")
        drop(t, 200 - 14 * i, .34, -.2)
        X(t + .06, S.glide(500 + 90 * i, 640 + 110 * i, .11), .07, -.2, .25, "squeak")
    # 22 · hai trăm tám mươi → bảy mươi
    c0, f0 = at("s16", "hai") - .08, at("s16", "chỉ") - .05
    for i in range(28):
        X(c0 + i * .036, tick(1900 + 50 * i), .09, -.6 + .043 * i, .1, "tick")
    for i in range(16):
        X(f0 + .05 * i, pop(620 - 20 * i, .6, .05), .08, .6 * (-1) ** i, .2, "pop")
    X(IMPACT - .75, S.riser(.75), .18, 0, .2, "riser")
    X(IMPACT, S.impact(), .75, 0, .3, "impact")
    for i, m in enumerate("D6 F#6 A6 D7".split()):
        X(IMPACT + .06 + i * .07, S.ting(note(m), .7), .10, -.4 + .27 * i, .6, "ding")
    # 23 · vua chờ
    a = CUT["king"]
    for i in range(5):
        X(a + .2 + i * .4, S.tock(1250 if i % 2 else 980), .17, .2, .4, "tock")
    X(at("s17", "chờ"), S.glide(340, 170, .5, harm=.35), .09, -.1, .3, "aww")
    # 24 · ngày lễ
    a, g, l = CUT["feast"], at("s18", "Giới") - .06, at("s18", "ngày") - .06
    X(a + .12, S.bell(note("G5"), 1.5), .10, 0, .6, "bell")
    X.bed_(a, CUT["you"], lambda d: S.wind(d, lo=150, hi=500), .03)
    X(g, S.whoosh(.35, 500, 1500, 700, pan=(.9, .4)), .13, 0, .2, "whoosh")
    bup(g + .2, 1, .22, -.3)
    nib(l, l + .3, .17, -.2)
    # 25 · còn bạn
    a = CUT["you"]
    X(a + .15, S.whoosh(.45, 400, 1300, 600, pan=(.9, .2)), .12, 0, .2, "whoosh")
    X(at("s19", "vô") - .02, S.glide(560, 900, .12), .07, 0, .25, "eye")
    for i in range(4):
        X(a + .4 + i * .3, S.drip(430 + 60 * i, .09, 2.), .10, 0, .3, "glug")
    X(TOTAL - .30, S.whoosh(.30, 500, 2400, 2400, peak=.95), .16, 0, .1, "whoosh")


def render():
    S.seed(2)
    LOG.clear()
    x = Board()
    cues(x)
    wet = S.reverb(S.hp(x.verb, 220), S.hall(1.25, .012, 6000))[: len(x.dry)]
    y = x.dry + .60 * wet + x.bed
    y[:TAIL] += y[N:N + TAIL]
    return y[:N]
