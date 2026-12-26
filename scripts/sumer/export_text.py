"""Xuất phụ đề .srt và hồ sơ kịch bản .txt từ timeline.json.

    python export_text.py <thư mục ra>
"""
import os
import statistics
import sys

from marks import CUT, DATA, L, TOTAL
from script_text import LINES, plain

BAR = "=" * 40


def stamp(s):
    ms = int(round(s * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def clock(s):
    return f"{int(s // 60)}:{s % 60:04.1f}".replace(".", ",")


def srt():
    return "\n".join(f"{i}\n{stamp(c['start'])} --> {stamp(c['end'])}\n{c['text']}\n" for i, c in enumerate(DATA["captions"], 1))


# mã cảnh, câu thoại, hình, cách sang cảnh kế tiếp, tiếng chính
SHOTS = [
    ("wall", "s01", "Tường thành Sumer ban đêm. Phiến đá khắc chữ hook KẺ THÙ NÀY KHÔNG CẦM GƯƠM. Khối muối phá phiến đá chui ra.",
     "Lao vào mặt trắng của khối muối, lùi ra thành hũ muối", "chữ đập xuống ở giây 0, hạt muối lách tách, đất sét nứt rồi vỡ"),
    ("kitchen", "s02", "Bếp nhà Việt ban đêm. Khối muối ngoi lên trong hũ, liếc ra ngoài.",
     "Ánh đèn bếp nở kín khung, thành mặt trời sa mạc", "vút dài qua điểm cắt, chai lọ lạch cạch"),
    ("desert", "s03", "Đồng hồ chạy lùi từ 2026 về 3000 TCN, nhà cao tầng lún mất. Đám mây vắt mãi được một giọt mưa.",
     "Máy quay lật xuống lòng đất", "đồng hồ tích tắc, giọt nước xèo thành hơi"),
    ("canal", "s04", "Nhìn chéo từ trên: ba nông dân đào kênh, nước chạy tới đâu ruộng xanh tới đó.",
     "Lao vào mặt kênh", "cuốc đất, nước chảy, mỗi thửa ruộng một tiếng bụp cao dần"),
    ("city", "s05", "Lúa trồi lên, rồi đền tháp mọc từng tầng, người giơ tay mừng.",
     "Nước kênh dâng lên nuốt cả khung hình", "bụp theo hợp âm, từng tầng đền dậm xuống"),
    ("river", "s06", "Dưới lòng sông: các giọt nước đội muối trên đầu mà cười như không.",
     "Khung sông co lại thành ống soi", "bong bóng, tiếng pha lê: chữ ký của muối"),
    ("drink", "s06", "Nông dân uống ngon lành. Trong ống soi, khối muối ra hiệu suỵt. Nhãn: khoảng 0,5 g muối mỗi lít.",
     "Hất máy quay lên trời", "nuốt nước, suỵt"),
    ("sun", "s07", "Mặt trời kéo các giọt nước bay đi. Muối rơi lại, xếp thành hàng.",
     "Chìm xuống lòng đất", "đập cánh, muối rơi lộc cộc"),
    ("ground", "s08", "Mặt cắt đất: tưới thêm thì nước ngầm dâng ba nấc, đẩy đám muối cũ trồi lên mặt ruộng.",
     "Cả cảnh thu lại thành một khối đất", "ba tiếng ục cao dần, vỏ muối lạo xạo"),
    ("block", "s09", "Khối đất 1 m². Ba mùa trôi qua, gói muối 500 g rơi xuống. Dòng ghi chú: ước tính của video.",
     "Vòng sóng từ cú rơi mở ra cảnh lúa mì", "ba tiếng chuông mùa, gói muối rơi bịch"),
    ("wheat", "s10", "Cây lúa mì vàng gục xuống, cây lúa mạch đứng cạnh hoảng hốt.",
     "Vòng tròn tím mở ra bảng 100 ô", "tiếng rơi, dậm xuống đất"),
    ("share", "s10", "100 ô lúa: 50 ô lúa mì lật dần sang lúa mạch, còn 2 ô. Nhãn 50% thành <2%.",
     "Lao vào một ô lúa mạch", "48 tiếng lật thấp dần theo từng ô"),
    ("barley", "s11", "Đám muối nhảy chân sáo tới vây cây lúa mạch.",
     "Phiến đất sét trượt lên che khung", "bước nhảy, nuốt khan"),
    ("ledger", "s11", "Sổ đất sét: ba cột 2.537, 1.460, 897 lít mỗi héc-ta. Con dấu -65% nện xuống ở chữ hai phần ba.",
     "Phiến đất sét vỡ, để lộ cảnh sau", "CÚ TRẦM DUY NHẤT của cả video"),
    ("doubt", "s12", "Đền tháp nghiêng trên nền muối, dấu hỏi vàng, khối muối nhún vai.",
     "Lùi xa: ngôi đền hóa ra là mô hình trên bàn", "gạch rơi, tiếng bật lò xo"),
    ("scholars", "s12", "Hai nhà nghiên cứu cãi nhau: muối, hay không phải muối; hạn hán, hay chiến tranh. Dấu VẪN CÒN TRANH CÃI.",
     "Bong bóng thoại vàng nở kín khung", "một bên cao, một bên thấp, đóng dấu"),
    ("scribe", "s13", "Người chép sử Babylon ấn chữ hình nêm lên phiến đất.",
     "Phiến đất mở ra thành cảnh trong truyện", "que sậy lách cách, đàn lia"),
    ("god", "s13", "Vị thần khổng lồ trên cánh đồng đen. Hai tay nện xuống, muối trắng tràn tới máy quay.",
     "Trắng kín khung, rồi rút ra biển", "sấm, dàn đồng ca, muối tràn"),
    ("delta", "s14", "Bản đồ đồng bằng sông Cửu Long. Lưỡi mặn liếm ngược các cửa sông, nông dân đội nón lá giật mình.",
     "Muối tràn kín khung", "nhạc chủ đề trở lại, chim, còi báo"),
    ("eyes", "s15", "Màu trắng ấy mở mắt nhìn xuống mảnh ruộng xanh cuối cùng, rồi nhìn thẳng người xem.",
     "Lao vào đồng tử, nơi khung hình đầu tiên đang chờ: video lặp vòng", "hộp nhạc, tiếng dâng dứt đúng khung cuối"),
]

ACTS = [("HOOK", ("s01", "s02")), ("THIẾT LẬP", ("s03", "s04", "s05")), ("CƠ CHẾ", ("s06", "s07", "s08", "s09")),
        ("CAO TRÀO", ("s10", "s11", "s12", "s13")), ("KẾT MỞ", ("s14", "s15"))]

UPLOAD = """TIÊU ĐỀ
Thứ Người Sumer Sợ Nhất Không Phải Quân Thù

MÔ TẢ (dán thẳng)
Người Sumer đào kênh dẫn nước, và chính dòng nước đó mang muối vào ruộng. Theo sổ sách đất sét, thu hoạch lúa mạch mất gần hai phần ba. Muối có làm sập cả Sumer không? Giới nghiên cứu vẫn còn cãi nhau.

Nguồn chính: Jacobsen & Adams, Science 1958. Phản biện: M. Powell 1985. Sử thi Atrahasis, phiến II.
Con số một gói muối là ước tính của video, tính từ độ mặn sông Euphrates đo năm 1955.
Giọng đọc: Supertonic 3, © 2026 Supertone Inc.

#sumer #luongha #lichsu #vanminhcodai #dongbangsongcuulong"""

CERTAINTY = """[VỮNG]
- Sumer nằm ở vùng mưa quá ít, phải dẫn nước sông vào ruộng.
- Nước tưới mang muối; nước bay hơi, muối ở lại; tưới nhiều làm nước ngầm mặn dâng lên. Đây là cơ chế FAO mô tả.
- Lúa mì chịu mặn kém lúa mạch: 6,0 so với 8,0 dS/m.
- Sử thi Atrahasis có câu cánh đồng đen hóa trắng, đồng rộng nghẹt muối. Bản cổ nhất còn lại chép vào thế kỷ 17 TCN.
- Mùa khô 2019-2020, 10 trên 13 tỉnh đồng bằng sông Cửu Long nhiễm mặn.

[SỐ LIỆU CÓ NGUỒN, CÁCH HIỂU CÒN BÀN CÃI]
- Lúa mì từ khoảng một nửa (3500 TCN) xuống dưới 2% (2100 TCN).
- Lúa mạch từ 2.537 xuống 1.460 rồi 897 lít mỗi héc-ta, tức mất 65%.
  Cả hai lấy từ Jacobsen & Adams 1958. Lời thoại nói rõ "theo sổ sách trên đất sét".

[TRANH CÃI]
- Muối có làm sập Sumer hay không. Powell 1985 phản bác cách đọc số liệu; có bài sau đó bênh lại. Video nói thẳng điều này và đóng dấu VẪN CÒN TRANH CÃI.

[SUY RA]
- "Cứ hai, ba mùa, mỗi mét vuông có thể nhận thêm cả một gói muối":
  0,5 g muối/lít x 500 lít nước mỗi mét vuông mỗi mùa = 250 g; hai mùa là 500 g.
  Đây là lượng muối đi VÀO, chưa trừ phần bị rửa trôi. Độ mặn lấy theo số đo năm 1955 vì không có số đo thời Sumer. Trên hình có ghi là ước tính.

[CÁCH NÓI]
- "Sợ nhất" trong tiêu đề là lối nói gợi tò mò, không dựa trên văn bản nào nói người Sumer sợ muối nhất.
- Mặn ở đồng bằng sông Cửu Long đến từ nước biển, khác cơ chế ở Sumer. Lời thoại nói rõ "bằng một con đường khác"."""

SOURCES = """Mình đọc các nguồn này qua phần trích và tóm tắt khi tra cứu, chưa đọc trọn bản gốc. Nên mở lại bài gốc trước khi tranh luận với người xem.

- Jacobsen & Adams 1958, Salt and Silt in Ancient Mesopotamian Agriculture, Science 128
  https://www.science.org/doi/10.1126/science.128.3334.1251
- Powell 1985, Salt, Seed, and Yields in Sumerian Agriculture, ZA 75
  https://www.degruyterbrill.com/document/doi/10.1515/zava.1985.75.1.7/pdf?lang=en
- Bài bênh vực thuyết nhiễm mặn, trả lời Powell
  https://www.researchgate.net/publication/229515612_A_Defense_of_the_Theory_of_Progressive_Soil_Salinization_in_Ancient_Southern_Mesopotamia
- Atrahasis, phiến II
  https://www.livius.org/sources/content/anet/104-106-the-epic-of-atrahasis
- FAO, cơ chế nhiễm mặn do tưới
  https://www.fao.org/4/r4082e/r4082e08.htm
- FAO, ngưỡng chịu mặn của lúa mì và lúa mạch
  https://www.fao.org/4/t0234e/t0234e03.htm
- FAO, lượng nước lúa mì cần mỗi mùa (450-650 mm)
  https://www.fao.org/land-water/databases-and-software/crop-information/wheat/fr/
- Độ mặn sông Euphrates 1955 (525 ppm)
  https://mel.cgiar.org/reporting/download/hash/FvviIntF
- Hạn mặn đồng bằng sông Cửu Long
  https://vietnam.opendevelopmentmekong.net/topics/droughts-and-saltwater-intrusion/"""

CREDITS = """- Giọng đọc: Supertonic 3 (Supertone Inc., giấy phép OpenRAIL-M, dùng thương mại được, cần ghi tên).
- Phông chữ: Baloo 2 (SIL Open Font License).
- Hình, nhạc, hiệu ứng: tự dựng bằng mã trong repo này, không dùng mẫu thu âm hay ảnh có sẵn."""


def text():
    say = {k: plain(v) for k, v, _ in LINES}
    t0 = [0.0 if k == "wall" else CUT[k] for k, *_ in SHOTS] + [TOTAL]
    dur = [b - a for a, b in zip(t0, t0[1:])]
    out = [BAR, "ĐĂNG LÊN YOUTUBE", BAR, UPLOAD, "",
           BAR, "TÓM TẮT", BAR,
           f"Thời lượng: {clock(TOTAL)}   |   {len(SHOTS)} shot   |   trung vị {statistics.median(dur):.1f}s mỗi shot".replace(".", ","),
           "Chữ hook: KẺ THÙ NÀY KHÔNG CẦM GƯƠM",
           "Một ý: chính dòng nước nuôi Sumer cũng làm mặn đất của họ.",
           "Ý đồ màu: TRẮNG chỉ dành cho muối. Nó tràn dần, đến cuối video thì kín khung.", ""]
    out += [BAR, "KỊCH BẢN", BAR]
    for name, ids in ACTS:
        out += [f"{name}  ({clock(L[ids[0]]['start'])} - {clock(L[ids[-1]]['end'])})"] + [say[i] for i in ids] + [""]
    for i, ((k, line, pic, nxt, snd), a, b) in enumerate(zip(SHOTS, t0, t0[1:]), 1):
        out += [BAR, f"SHOT {i:02d}   |   {clock(a)} - {clock(b)}   |   {b - a:.1f}s".replace(".", ","), BAR,
                f"LỜI THOẠI  {say[line]}", f"HÌNH  {pic}", f"SANG CẢNH SAU  {nxt}", f"TIẾNG  {snd}", ""]
    out += [BAR, "GHI CHÚ ĐỘ CHẮC CHẮN", BAR, CERTAINTY, "", BAR, "NGUỒN", BAR, SOURCES, "", BAR, "GHI CÔNG", BAR, CREDITS, ""]
    return "\n".join(out)


if __name__ == "__main__":
    d = sys.argv[1]
    os.makedirs(d, exist_ok=True)
    for name, body in (("sumer-salt.srt", srt()), ("sumer-salt-kich-ban.txt", text())):
        with open(os.path.join(d, name), "w", encoding="utf-8") as f:
            f.write(body)
        print(os.path.join(d, name), len(body.splitlines()), "dòng")
