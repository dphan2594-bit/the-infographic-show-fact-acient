import json, sys
fmt = sys.argv[1]  # 'w' (1280x720) or 'v' (1080x1920)
def T(lines, top, size, stroke):
    sh = f"-webkit-text-stroke:{stroke}px #0b0b0d;text-shadow:0 {stroke*0.5:.0f}px 0 #0b0b0d,0 {stroke}px {stroke*1.6:.0f}px rgba(0,0,0,.55)"
    body = "<br>".join(f'<span class="{c}" style="{sh}">{t}</span>' for t, c in lines)
    return f'<div class="tt" style="top:{top}px;font-size:{size}px">{body}</div>'
def pill(t, x, y, size, bg, r=0):
    return f'<div class="pill" style="left:{x}px;top:{y}px;font-size:{size}px;background:{bg};--r:{r}deg">{t}</div>'
def X(x, y, s):
    return (f'<svg style="left:{x}px;top:{y}px;width:{s}px;height:{s}px" viewBox="0 0 100 100"><path d="M14 14 L86 86 M86 14 L14 86" stroke="#0b0b0d" stroke-width="22" stroke-linecap="round"/>'
            f'<path d="M14 14 L86 86 M86 14 L14 86" stroke="#e11d1d" stroke-width="13" stroke-linecap="round"/></svg>')
def CHK(x, y, s):
    return (f'<svg style="left:{x}px;top:{y}px;width:{s}px;height:{s}px" viewBox="0 0 100 100"><path d="M12 54 L40 80 L90 20" fill="none" stroke="#0b0b0d" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="M12 54 L40 80 L90 20" fill="none" stroke="#22c55e" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg>')
jobs = []
if fmt == 'w':
    A = T([("KHÔNG PHẢI", "w"), ("QUAN VŨ!", "")], 18, 118, 20) + X(290, 640, 150) + pill("TIỂU THUYẾT", 290, 262, 40, "#dc2626", -3) + CHK(1175, 300, 110) + pill("SỬ THẬT", 990, 268, 44, "#16a34a", 3)
    B = T([("VÂY NHẦM ", "w"), ("KHÚC GỖ?!", "")], 14, 104, 18).replace("<br>", "")
    jobs = [{"k": 2, "text": A, "opts": {"abs": 1}, "out": "out/thumb/thumb-16x9-A-sai-nguoi.jpg"},
            {"k": 3, "text": B, "opts": {"abs": 1}, "out": "out/thumb/thumb-16x9-B-khuc-go.jpg"}]
else:
    A = T([("KHÔNG PHẢI", "w"), ("QUAN VŨ!", "")], 120, 150, 26) + X(250, 1700, 210) + pill("TIỂU THUYẾT", 270, 1210, 52, "#dc2626", -3) + CHK(1000, 1560, 150) + pill("SỬ THẬT", 770, 1180, 58, "#16a34a", 3)
    B = T([("VÂY NHẦM", "w"), ("KHÚC GỖ?!", "")], 110, 170, 28)
    jobs = [{"k": 2, "text": A, "opts": {"abs": 1}, "out": "out/thumb/cover-A-sai-nguoi.jpg"},
            {"k": 3, "text": B, "opts": {"abs": 1}, "out": "out/thumb/cover-B-khuc-go.jpg"}]
print(json.dumps(jobs))
