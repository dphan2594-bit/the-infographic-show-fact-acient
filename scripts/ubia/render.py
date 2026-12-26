"""Xuất bản giao: 60 hình/giây, có vệt nhoè chuyển động như máy quay thật.

    python scripts/ubia/render.py <thư mục tạm> <soundtrack.wav> <ra.mp4> [--giu]

1. gói dự án, xuất một bản nhỏ bằng 1/4 (30 hình/giây);
2. đo từng khung xem mảng màu bị đổi dày bao nhiêu điểm ảnh, tức là vật chạy nhanh cỡ nào;
3. khung lặng vẽ một lần, khung lia nhanh chồng tới 12 thời điểm (UBiaFine trong src/ubia/Video.tsx);
4. xuất bốn phần song song, chia đều theo khối lượng vẽ;
5. bù màu cho khung nhiều lớp (trình duyệt cắt phần lẻ nên chồng càng nhiều càng tối), nén bản cuối, ghép với tiếng.

--giu: dùng lại gói và bản nhỏ đã có trong thư mục tạm. Trình duyệt lấy từ REMOTION_BROWSER_EXECUTABLE nếu có đặt.
"""
import json
import os
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from scipy.ndimage import distance_transform_edt

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
FRAMES, PARTS = 1617, 4          # số khung ở 30 hình/giây, số phần chạy song song
W, H = 270, 480                  # cỡ bản nhỏ
STEP, CAP = 12, 12               # hai thời điểm liền nhau cách tối đa 12 điểm ảnh, một hình chồng tối đa 12 lần
# bàn tay cầm cọ ở cảnh cuối: vật nhỏ vút nhanh nên phép đo đếm thiếu lớp. (khung đầu, khung cuối, số lớp tối thiểu)
LEAST = [(3111, 3114, 9), (3115, 3118, 6), (3119, 3123, 4), (3136, 3147, 4), (3201, 3209, 6)]
COMMON = ["--muted", "--concurrency=1", "--color-space=bt709"]
X264 = ["-c:v", "libx264", "-preset", "slow", "-tune", "animation", "-aq-mode", "3", "-crf", "22"]    # đo 24 khung của tập này: trung vị 44 dB, thấp nhất 39 dB, cả video khoảng 46 MB
SWS = "accurate_rnd+full_chroma_int+full_chroma_inp+bicubic"


def remotion(tmp, jobs):
    """jobs: (composition, file ra, khung đầu, khung cuối, tham số thêm), chạy cùng lúc"""
    run = []
    for comp, out, a, b, extra in jobs:
        log = open(out + ".log", "w")
        cmd = ["npx", "remotion", "render", os.path.join(tmp, "bundle"), comp, out, f"--frames={a}-{b}", *COMMON, *extra]
        run.append((out, subprocess.Popen(cmd, cwd=ROOT, stdout=log, stderr=log)))
    bad = [out for out, p in run if p.wait()]
    if bad:
        sys.exit(f"xuất hỏng: {bad}, xem file .log cạnh nó")


def gray(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "rawvideo", "-pix_fmt", "gray", "-s", f"{W}x{H}", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W)


def travel(a):
    """Quãng đi của mép hình giữa hai khung liền nhau, tính ở cỡ thật: hình phẳng nên bề dày dải đổi màu = quãng đi"""
    out = []
    for p, q in zip(a[:-1], a[1:]):
        m = np.abs(q.astype(np.int16) - p) > 14
        m[int(H * 0.73) : int(H * 0.80)] = False                     # bỏ dải phụ đề
        out.append(8 * float(np.partition(distance_transform_edt(np.pad(m, 1)).ravel(), -60)[-60]))
    return out


def undo(n):
    """Bảng bù màu 16 bit cho khung chồng n lớp.

    Chrome chồng lớp bằng số nguyên 8 bit và bỏ phần lẻ ở mỗi lớp: xanh đêm (16, 11, 74) qua 12 lớp còn (11, 6, 70),
    nên cảnh tối nháy theo tốc độ chuyển động. Công thức dưới đây cho ra đúng cả 256 mức đo được với n từ 1 tới 12.
    """
    v = np.arange(256)
    acc = v.copy()
    for i in range(1, n):
        a = 255 // (i + 1)
        acc = (v * (a + 1) >> 8) + (acc * (256 - a) >> 8)
    seen = np.unique(acc)
    want = np.array([v[acc == w].mean() for w in seen])
    x = np.arange(65536) / 257
    return np.clip(np.round(257 * (x + np.interp(x, seen, want - seen))), 0, 65535).astype("<u2")


def finish(job):
    src, dst, n = job
    size, table = 1080 * 1920 * 6, {k: undo(k) for k in sorted(set(n))}
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-threads", "1", "-i", src, "-vf", f"scale=in_color_matrix=bt709:in_range=tv:flags={SWS}", "-pix_fmt", "rgb48le", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    enc = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb48le", "-s", "1080x1920", "-r", "60", "-i", "-",
                            "-vf", f"scale=out_color_matrix=bt709:out_range=tv:flags={SWS}", "-pix_fmt", "yuv420p", *X264, "-threads", "2",
                            "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", dst], stdin=subprocess.PIPE)
    for k in n:
        raw = dec.stdout.read(size)
        assert len(raw) == size, f"{src} thiếu hình"
        enc.stdin.write(table[k][np.frombuffer(raw, "<u2")].tobytes())
    enc.stdin.close()
    assert not dec.stdout.read(1), f"{src} thừa hình"
    assert enc.wait() == 0 and dec.wait() == 0, dst


def main(tmp, wav, dst, keep):
    low, part = os.path.join(tmp, "low"), os.path.join(tmp, "part")
    os.makedirs(low, exist_ok=True)
    os.makedirs(part, exist_ok=True)
    k = -(-FRAMES // PARTS)
    small = [os.path.join(low, f"{i}.mp4") for i in range(PARTS)]
    if not keep:
        subprocess.run(["npx", "remotion", "bundle", f"--out-dir={os.path.join(tmp, 'bundle')}", "--log=error"], cwd=ROOT, check=True)
        remotion(tmp, [("UBia", f, i * k, min(FRAMES, (i + 1) * k) - 1, ["--scale=0.25", "--image-format=jpeg", "--pixel-format=yuv420p"]) for i, f in enumerate(small)])

    a = np.concatenate([gray(f) for f in small])
    assert len(a) == FRAMES, len(a)
    with ProcessPoolExecutor(PARTS) as ex:
        d = sum(ex.map(travel, [a[max(0, i * k - 1) : (i + 1) * k] for i in range(PARTS)]), [])
    d = np.array(d + d[-1:])                                         # d[i]: quãng đi từ khung i sang i+1
    n = np.clip(np.ceil(np.repeat(d, 2) / 2 / STEP), 1, CAP).astype(int)
    for p, q, least in LEAST:
        n[p : q + 1] = np.maximum(n[p : q + 1], least)
    json.dump({"n": n.tolist()}, open(os.path.join(tmp, "n.json"), "w"))
    print(f"{len(n)} hình, vẽ {n.sum()} lần, {100 * (n == 1).mean():.0f}% hình đứng yên hoặc trôi chậm")

    load = np.cumsum(n + 0.6)
    cut = [0, *(int(np.searchsorted(load, load[-1] * i / PARTS)) for i in range(1, PARTS)), len(n)]
    big = [os.path.join(part, f"{i}.mp4") for i in range(PARTS)]
    remotion(tmp, [("UBiaFine", f, cut[i], cut[i + 1] - 1, [f"--props={os.path.join(tmp, 'n.json')}", "--image-format=png", "--pixel-format=yuv444p", "--crf=6", "--x264-preset=veryfast"]) for i, f in enumerate(big)])
    raw, big = big, [os.path.join(part, f"mau{i}.mp4") for i in range(PARTS)]
    with ProcessPoolExecutor(PARTS) as ex:
        list(ex.map(finish, [(raw[i], big[i], n[cut[i] : cut[i + 1]].tolist()) for i in range(PARTS)]))
    lst = os.path.join(part, "list.txt")
    open(lst, "w").write("".join(f"file '{f}'\n" for f in big))
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-i", wav, "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-movflags", "+faststart", dst], check=True)
    print(dst, f"{os.path.getsize(dst) / 1e6:.1f} MB")


if __name__ == "__main__":
    main(*map(os.path.abspath, sys.argv[1:4]), "--giu" in sys.argv)
