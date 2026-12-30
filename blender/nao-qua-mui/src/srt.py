import os
import json
R=os.environ.get('WORK','../'); L=json.load(open(R+'audio/lines.json'))
# (start, end, text) — split points taken from the measured pauses
C=[(L[0][0],1.96,'Nếu bạn chết ở Ai Cập cổ đại,'),(1.96,L[0][1],'não của bạn sẽ bị lấy ra\nqua đường mũi.'),
(L[1][0],7.56,'Đầu tiên, người ướp xác luồn một\ncây que dài vào lỗ mũi,'),(7.56,L[1][1],'rồi chọc thủng mảnh xương mỏng\nnằm ngay dưới não.'),
(L[2][0],L[2][1],'Họ khuấy liên tục, cho đến khi\nnão nhão ra thành chất lỏng.'),
(L[3][0],15.62,'Sau đó, cái xác được lật úp xuống,'),(15.62,L[3][1],'để não chảy ra ngoài\nqua chính lỗ mũi đó.'),
(L[4][0],19.34,'Khi hộp sọ đã rỗng,'),(19.34,L[4][1],'họ đổ nhựa cây nóng chảy\nvào bên trong.'),
(L[5][0],23.25,'Nhưng trái tim thì được giữ lại,'),(23.25,25.7,'vì họ tin con người\nsuy nghĩ bằng tim,'),(25.7,L[5][1],'chứ không phải bằng não.'),
(L[6][0],28.76,'Và vào năm 2008,'),(28.76,30.47,'khi chụp cắt lớp một xác ướp,'),(30.47,33.4,'các nhà khoa học thấy một cây que\nvẫn nằm trong hộp sọ.'),
(33.4,35.77,'Có vẻ người ướp xác\nđã bỏ quên nó ở đó,'),(35.77,L[6][1],'suốt 2.400 năm.')]
f=lambda t:f'{int(t//3600):02}:{int(t//60)%60:02}:{int(t)%60:02},{int(round(t%1*1000))%1000:03}'
open(R+'out/nao-qua-mui.srt','w').write('\n'.join(f'{i+1}\n{f(a)} --> {f(b-.02)}\n{t}\n' for i,(a,b,t) in enumerate(C)))
