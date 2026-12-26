"""Mốc thời gian cho nhạc và hiệu ứng, đọc cùng timeline.json và cuts.json với phần hình."""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, "..", "..", "src", "ubia"))
DATA = json.load(open(os.path.join(SRC, "timeline.json"), encoding="utf-8"))
SHOTS = json.load(open(os.path.join(SRC, "cuts.json"), encoding="utf-8"))
TOTAL = DATA["durationInFrames"] / DATA["fps"]
L = {x["id"]: x for x in DATA["lines"]}


def at(line, word, nth=1):
    return [w[1] for w in L[line]["words"] if w[0].lower() == word.lower()][nth - 1]


CUT = {n: 0.0 if i == 0 else (at(l, w, k) if w else L[l]["start"]) - e for i, (n, l, w, k, e) in enumerate(SHOTS)}
ORDER = [s[0] for s in SHOTS]
IMPACT = at("s16", "bảy") - 0.02      # con số 70: cú trầm duy nhất của video
BEATS_TO_HIT = 84                     # cao trào rơi đúng phách này, khoảng 114 BPM
BEAT = IMPACT / BEATS_TO_HIT
END = TOTAL / BEAT


def beat(name):
    """Phách gần nhất với điểm cắt vào cảnh"""
    return int(round(CUT[name] / BEAT))
