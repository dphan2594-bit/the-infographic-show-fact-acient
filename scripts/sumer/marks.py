"""Mốc thời gian dùng chung cho nhạc và hiệu ứng.

Đọc cùng một file timeline.json với phần hình; các công thức dưới đây phải khớp
với src/sumer/beats.ts — đổi bên này thì đổi cả bên kia.
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "..", ".."))
DATA = json.load(open(os.path.join(ROOT, "src", "sumer", "timeline.json"), encoding="utf-8"))
FPS = DATA["fps"]
TOTAL = DATA["durationInFrames"] / FPS
L = {x["id"]: x for x in DATA["lines"]}


def at(line, word, nth=1):
    hits = [w[1] for w in L[line]["words"] if w[0].lower() == word.lower()]
    return hits[nth - 1]


CUT = dict(
    kitchen=L["s02"]["start"] - 0.08,
    desert=L["s03"]["start"] - 0.14,
    canal=L["s04"]["start"] - 0.1,
    city=L["s05"]["start"] - 0.08,
    river=L["s06"]["start"] - 0.28,
    drink=at("s06", "ít") - 0.08,
    sun=L["s07"]["start"] - 0.16,
    ground=L["s08"]["start"] - 0.1,
    block=L["s09"]["start"] - 0.16,
    wheat=L["s10"]["start"] - 0.2,
    share=at("s10", "từ") - 0.1,
    barley=L["s11"]["start"] - 0.12,
    ledger=at("s11", "Theo") - 0.1,
    doubt=L["s12"]["start"] - 0.34,
    scholars=at("s12", "Giới") - 0.12,
    scribe=L["s13"]["start"] - 0.26,
    god=at("s13", "khi") - 0.12,
    delta=L["s14"]["start"] - 0.2,
    eyes=L["s15"]["start"] - 0.12,
)

BURST = at("s01", "ngăn") - 0.06          # khối muối phá phiến đá
BAG_HIT = at("s09", "muối") - 0.02        # gói muối rơi xuống ruộng
IMPACT = at("s11", "hai") - 0.02          # con dấu −65%: cao trào
SHATTER = CUT["doubt"] - 0.1              # phiến đất sét vỡ

# Nhịp nhạc: đặt cao trào rơi đúng phách 68 (≈107 BPM, và cả video dài đúng 105 phách)
BEAT = IMPACT / 68
