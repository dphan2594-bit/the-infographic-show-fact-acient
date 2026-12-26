"""Lời thoại Short "Vua chờ lăng, thợ nghỉ ủ bia".

Mỗi phần tử: (mã câu, phụ đề, văn bản cho máy đọc). Dấu | là chỗ ngắt cụm phụ đề.
"""

LINES = [
    ("s01", "Lý do nghỉ làm | hôm nay: | ủ bia.", None),
    ("s02", "Quản đốc gật đầu, | ghi vào sổ.", None),
    ("s03", "Hôm sau, | một anh nữa | bỏ lăng nhà vua, | đi uống | với Khonsu.",
     "Hôm sau, một anh nữa bỏ lăng nhà vua, đi uống với Khon-su."),
    ("s04", "Khonsu đâu? | Cũng nghỉ. | Nhà có tiệc.", "Khon-su đâu? Cũng nghỉ. Nhà có tiệc."),
    ("s05", "Anh thứ ba | bị bọ cạp chích. | Thôi, cái này | thì cho nghỉ.", None),
    ("s06", "Cuốn sổ ấy | là một phiến đá.", None),
    ("s07", "Bốn mươi người thợ, | hai trăm tám mươi ngày, | đào lăng | cho vua Ai Cập.", None),
    ("s08", "Ai nghỉ ngày nào, | lý do viết mực đỏ | ngay trên ngày đó.", None),
    ("s09", "Chắc bạn đang nghĩ: | mấy ông này | lười thật.", None),
    ("s10", "Khoan. | Đếm lại chữ đỏ đi. | Hơn một trăm lần | là nghỉ ốm.", None),
    ("s11", "Còn lý do | đứng thứ nhì? | Đi làm việc riêng | cho sếp.", None),
    ("s12", "“Sao hôm nay | không đi đào lăng?”", "Sao hôm nay không đi đào lăng?"),
    ("s13", "“Em bận khiêng đá | cho thư ký.”", "Em bận khiêng đá cho thư ký."),
    ("s14", "Tên ông thư ký | cũng nằm trong sổ. | Mực đỏ.", None),
    ("s15", "Chuyện này không cấm, | miễn là | đừng quá tay.", None),
    ("s16", "Kết quả: | hai trăm tám mươi ngày, | chỉ khoảng | bảy mươi ngày | làm đủ công.", None),
    ("s17", "Nhà vua vẫn | đang chờ cái lăng.", None),
    ("s18", "Còn anh ủ bia? | Giới nghiên cứu | đoán là ủ | cho ngày lễ.", None),
    ("s19", "Lý do xin nghỉ | vô lý nhất | của bạn?", None),
]

# số chữ máy đọc ứng với một chữ trên phụ đề
SPOKEN = {"Khonsu": 2}

GAP_AFTER = dict(
    s01=0.16, s02=0.30, s03=0.16, s04=0.26, s05=0.42, s06=0.18, s07=0.24, s08=0.32, s09=0.30,
    s10=0.36, s11=0.30, s12=0.16, s13=0.30, s14=0.30, s15=0.36, s16=0.55, s17=0.45, s18=0.26, s19=0.42,
)
LEAD_IN = 0.08
SPEED = dict(s01=0.98, s02=1.05, s03=1.2, s04=1.02, s05=1.12, s06=1.02, s07=1.2, s08=1.17, s09=1.15, s10=1.05, s11=1.05,
             s12=1.0, s13=1.0, s14=1.1, s15=1.12, s16=1.15, s17=1.0, s18=1.15, s19=0.98)


def plain(s):
    return " ".join(s.replace("|", " ").replace("“", "").replace("”", "").split())


def tts_text(line):
    return line[2] or plain(line[1])
