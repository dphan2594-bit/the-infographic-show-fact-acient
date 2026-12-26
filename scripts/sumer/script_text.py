"""Lời thoại Short "Thứ Người Sumer Sợ Nhất Không Phải Quân Thù".

Mỗi phần tử: (mã câu, phụ đề, văn bản cho máy đọc).
- Dấu | trong phụ đề là chỗ ngắt cụm 2-4 từ hiện trên màn hình.
- Văn bản máy đọc chỉ khác phụ đề ở tên riêng (viết theo âm Việt).
"""

LINES = [
    ("s01", "Có một kẻ thù | mà tường thành Sumer | không ngăn được.",
     "Có một kẻ thù mà tường thành Xu-me không ngăn được."),
    ("s02", "Và nó đang nằm | trong bếp nhà bạn.", None),
    ("s03", "Năm nghìn năm trước, | họ sống ở nơi | mưa quá ít | để trồng trọt.", None),
    ("s04", "Nên họ đào kênh, | dẫn nước sông | vào ruộng.", None),
    ("s05", "Lúa mọc lên. | Rồi thành phố | mọc lên.", None),
    ("s06", "Nhưng nước sông nào | cũng có muối, | ít tới mức uống | không nhận ra.", None),
    ("s07", "Nắng kéo nước | bay đi. | Muối thì ở lại.", None),
    ("s08", "Càng tưới, | nước ngầm càng dâng, | kéo muối cũ | trồi lên mặt đất.", None),
    ("s09", "Cứ hai, ba mùa, | mỗi mét vuông | đất ruộng | có thể nhận thêm | cả một gói muối.", None),
    ("s10", "Lúa mì gục trước: | từ nửa cánh đồng, | còn chưa tới | hai phần trăm.", None),
    ("s11", "Rồi tới lúa mạch. | Theo sổ sách | trên đất sét, | thu hoạch mất | gần hai phần ba.", None),
    ("s12", "Muối có làm sập | cả Sumer không? | Giới nghiên cứu | vẫn còn cãi nhau.",
     "Muối có làm sập cả Xu-me không? Giới nghiên cứu vẫn còn cãi nhau."),
    ("s13", "Nhưng người Babylon | sau này kể: | khi thần linh | nổi giận, | cánh đồng đen | hóa trắng.",
     "Nhưng người Ba-bi-lon sau này kể: khi thần linh nổi giận, cánh đồng đen hóa trắng."),
    ("s14", "Hôm nay, | muối đang tràn vào | đồng bằng | sông Cửu Long, | bằng một | con đường khác.", None),
    ("s15", "Lần này, | ta có kịp nhận ra | nó không?", None),
]

# Khoảng nghỉ (giây) SAU mỗi câu. Dồn vào vài chỗ cần đọng, không rải đều:
# sau hook, chỗ đổi đoạn, sau cú impact, sau câu thừa nhận giới hạn, câu cuối.
GAP_AFTER = dict(
    s01=0.12, s02=0.55, s03=0.22, s04=0.18, s05=0.50, s06=0.26, s07=0.26, s08=0.30,
    s09=0.55, s10=0.26, s11=0.95, s12=0.55, s13=0.60, s14=0.34, s15=2.00,
)
LEAD_IN = 0.12


def plain(s):
    return " ".join(s.replace("|", " ").split())


def tts_text(line):
    return line[2] or plain(line[1])


def syllables(s):
    return len(s.replace("-", " ").split())


if __name__ == "__main__":
    total = 0
    for line in LINES:
        n = syllables(tts_text(line))
        total += n
        print(line[0], n, plain(line[1]))
    print("tổng âm tiết", total, "| /3,2 =", round(total / 3.2, 1), "s")
