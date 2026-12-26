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
# mỗi cảnh: vào cảnh bằng gì, rồi thấy gì
SCENES = dict(
    brew="Thợ ôm vò bia trong bếp, phiến đá ghi NGHỈ LÀM: Ủ BIA. Bọt trào đúng chữ \"ủ bia\" rồi dâng kín khung",
    boss="Bọt tan ra đêm trăng. Quản đốc gật đầu, chép chữ đỏ Ủ BIA vào sổ",
    cliff="Trăng loé thành mặt trời. Trước cổng LĂNG NHÀ VUA, thợ ném cuốc rồi nhảy vọt đi ngay trước mặt vua",
    moon="Cú nhảy đi từ ngày sang đêm, đáp xuống quầy bia, cụng ly với Khonsu",
    gap="Máy lao vào mặt trăng, ra bức tường nắng. Hai bạn thợ ngó dáng nét đứt của KHONSU",
    party="Khonsu nhảy vào đúng dáng nét đứt, tiệc nổ ra sau lưng, chữ đỏ NHÀ CÓ TIỆC",
    scorpion="Bọ cạp khổng lồ bò ngang ống kính, kéo theo sa mạc. Con nhỏ chích một phát, thợ vọt lên trời",
    wave="Máy hất ngược qua tầng mây, thợ văng lên tận sau lưng quản đốc. Sổ thêm chữ BỌ CẠP",
    slab="Cuốn sổ bay lên, lật thành phiến đá trong bảo tàng, biển NĂM 40 ĐỜI RAMSES II, khoảng 1250 TCN",
    crew="Nắng loang sau phiến đá, 40 thợ mọc lên đỡ lấy, số chạy tới 280 NGÀY",
    tomb="Máy chui xuống đất. Đường hầm dài ra theo từng nhát cuốc, phòng mộ mở, xác ướp hé mắt",
    ink="Cả đường hầm co lại thành giọt mực đỏ trên đầu cọ. Tay viết ba lý do lên ba ngày",
    lazy="Nét cọ rạch đôi trang giấy, vệt mực căng thành dây võng. Thợ rơi vào võng, bong bóng LƯỜI?",
    wait="Bàn tay đập vào ống kính: KHOAN! Kính lúp soi từng chữ đỏ",
    sick="Máy chui qua mặt kính lúp: tường chữ ỐM, biển chạy tới HƠN 100 LẦN, một cái hắt hơi thổi bay sạch chữ",
    second="Màn khép rồi mở. Bục số 1 là ỐM, bục số 2 còn là bóng đen",
    chief="Bóng đen nhảy thẳng ra ống kính, hiện nguyên hình ông sếp: LÀM VIỆC RIÊNG CHO SẾP",
    shout="Máy lia qua cột đá sang đêm. Quản đốc gọi, mỗi chữ cánh cửa rung một cái",
    stone="Cửa bật mở, máy chui qua cửa. Thợ khiêng tảng đá GIAO TỚI: THƯ KÝ",
    scribe="Tảng đá ném kín ống kính, rơi rầm xuống bàn thư ký Qenherkhepshef. Chữ đỏ CHO THƯ KÝ bị khoanh lại",
    stack="Bức tường đổ ra sau thành trời nắng. Đá chất từng tảng trên đầu thợ rồi bật tung",
    days="Đá vỡ thành 280 ô, bay vào tường, lật đỏ dần, còn 70 ô vàng",
    king="Ô lịch rơi xuống chân vua. Ngày đêm chạy vèo, cây cọ mọc cao, nhện giăng cửa lăng, XONG CHƯA?",
    feast="Mặt trời nở thành đền lễ hội, thợ nâng vò bia. Nhà nghiên cứu đoán: CHO NGÀY LỄ?",
    you="Vò bia hạ xuống đúng cái bếp mở đầu. Một bàn tay kẻ dòng trống trên phiến đá BẠN NGHỈ VÌ, rồi phiến đá lật về câu đầu video")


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
