"""Xuất phụ đề .srt và hồ sơ kịch bản .txt từ timeline.json.

    python export_text.py <thư mục ra>
"""
import os
import statistics
import sys

from marks import CUT, DATA, L, ORDER, TOTAL
from script_text import LINES, plain

BAR = "=" * 40


def stamp(s):
    ms = int(round(s * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def clock(s):
    return f"{int(s // 60)}:{s % 60:04.1f}".replace(".", ",")


PARTS = [("HOOK", 0, 2), ("THIẾT LẬP", 2, 8), ("CƠ CHẾ", 8, 15), ("CAO TRÀO", 15, 17), ("KẾT MỞ", 17, 19)]
SCENES = dict(
    brew="Thợ ôm vò bia, phiến đá ghi NGHỈ LÀM: Ủ BIA, bọt trào đúng chữ \"ủ bia\"",
    boss="Quản đốc gật đầu, chép chữ đỏ Ủ BIA vào sổ", cliff="Công trường LĂNG NHÀ VUA, thợ cầm cốc chuồn trước mặt vua",
    moon="Đêm trăng, thợ cạn cốc với Khonsu", gap="Hai bạn thợ nhìn chỗ trống của Khonsu", party="Khonsu mở tiệc, chữ đỏ NHÀ CÓ TIỆC",
    scorpion="Bọ cạp chích, thợ nhảy dựng", wave="Quản đốc xua tay cho nghỉ, sổ thêm chữ BỌ CẠP",
    slab="Phiến đá thật, biển NĂM 40 ĐỜI RAMSES II", crew="40 người thợ đứng thành hàng, 280 ngày",
    tomb="Mặt cắt đường hầm lăng, thợ đục đá", ink="Cận cảnh chữ đỏ viết trên từng ngày", lazy="Thợ nằm võng, bong bóng LƯỜI?",
    wait="Bàn tay chặn KHOAN!, kính lúp soi chữ đỏ", sick="Tường chữ ỐM, biển HƠN 100 LẦN", second="Bục số 2 còn là bóng đen",
    chief="Sếp hiện ra: LÀM VIỆC RIÊNG CHO SẾP", shout="Quản đốc gọi vọng vào", stone="Thợ khiêng tảng đá GIAO TỚI: THƯ KÝ",
    scribe="Thư ký Qenherkhepshef toát mồ hôi, chữ đỏ CHO THƯ KÝ", stack="Đá chất cao dần trên đầu thợ",
    days="280 ô ngày tắt dần, còn 70 ô sáng", king="Vua chờ từ ngày sang đêm, XONG CHƯA?",
    feast="Vò bia đội vào hội, CHO NGÀY LỄ?", you="Quay lại vò bia, phiến đá BẠN NGHỈ VÌ: để trống")


def main(out):
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, "u-bia.srt"), "w", encoding="utf-8") as f:
        f.write("\n".join(f"{i}\n{stamp(c['start'])} --> {stamp(c['end'])}\n{c['text']}\n" for i, c in enumerate(DATA["captions"], 1)))
    ends = [CUT[n] for n in ORDER[1:]] + [TOTAL]
    med = statistics.median(e - CUT[n] for n, e in zip(ORDER, ends))
    o = [BAR, "KỊCH BẢN: VUA CHỜ LĂNG, THỢ NGHỈ Ủ BIA", f"{TOTAL:.1f} giây, {len(ORDER)} cảnh, trung vị {med:.1f} giây mỗi cảnh".replace(".", ","),
         "Một ý: cuốn sổ nghỉ làm 3.200 năm tuổi nghe y như chuyện công sở bây giờ.", "Màu ĐỎ chỉ dành cho mực đỏ, tức là lý do nghỉ.", BAR]
    for name, a, b in PARTS:
        o += ["", f"{name}  ({clock(L[LINES[a][0]]['start'])} - {clock(L[LINES[b - 1][0]]['end'])})"] + [plain(x[1]) for x in LINES[a:b]]
    o += ["", BAR, "CẢNH", BAR] + [f"{clock(CUT[n])} - {clock(e)}   {SCENES[n]}" for n, e in zip(ORDER, ends)]
    o += ["", open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "nguon.txt"), encoding="utf-8").read()]
    with open(os.path.join(out, "u-bia-kich-ban.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(o))


if __name__ == "__main__":
    main(sys.argv[1])
