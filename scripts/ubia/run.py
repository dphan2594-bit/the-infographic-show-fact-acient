"""Chạy lại dây chuyền tiếng của scripts/sumer cho tập này.

    python run.py voice <supertonic> <whisper-small> [mã câu ...]
    python run.py timeline <voice.wav>
    python run.py mix <voice.wav> <thư mục ra> [--render]

Lời thoại, mốc, nhạc và hiệu ứng lấy ở thư mục này; phần đọc giọng, ghép, tổng hợp tiếng
và trộn dùng chung với scripts/sumer.
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "..", ".."))
sys.path[:0] = [HERE, os.path.join(HERE, "..", "sumer")]
TAKES = os.path.join(HERE, "takes")


def main(job, *a):
    if job == "voice":
        import script_text
        import voice
        voice.SPEED = script_text.SPEED
        voice.DIGITS = {"40": "bốn mươi", "280": "hai trăm tám mươi", "100": "một trăm", "70": "bảy mươi", "3": "ba"}
        voice.main(a[0], a[1], TAKES, set(a[2:]))
    elif job == "timeline":
        import build_timeline
        build_timeline.OUT_JSON = os.path.join(ROOT, "src", "ubia", "timeline.json")
        build_timeline.main(TAKES, a[0])
    elif job == "mix":
        import mix
        mix.main(a[0], a[1], "--render" in a)


if __name__ == "__main__":
    main(*sys.argv[1:])
