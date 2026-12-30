# word-by-word captions -> data/captions.ass and out/*.srt.  colour of the running word = who is speaking
import json,re,sys; from film import DP
SP=1.08; W=json.load(open(DP+'data/words_raw.json')); COL={'k':'#FFD23F','o':'#FF7A66','t':'#5FE08F','v':'#79BEFF'}
for o in W: o['a']/=SP; o['b']/=SP
T="""Vua giết tể tướng, | hai tiếng sau | đòi bấm thu hồi. | Ta hơi vội. | Tha ông ấy đi. | Dạ... | tha kiểu gì ạ? | Đời vua khác, | người ta kể, | tể tướng chạy đua | với đao phủ. | Thắng thì sống. | Đao phủ là tôi. | Đao phủ gì | mà cầm cuốc? | Dạ, | nghề tay trái thôi. | Tôi làm vườn. | Đích ở bến thuyền. | Thua thì | khỏi cần thuyền. | Nhưng sách sử ghi: | ông ngồi chờ. | Kẻ phải chạy | là lệnh tha. | Ngồi phòng chờ | sát biển mấy tiếng, | mặt xanh hơn biển. | Lệnh tới thì ông | xuống thuyền đi đày. | Không tới thì | bên tôi xuống tay. | Sao ngươi cứ | ngồi không thế? | Dạ, | tôi ngồi không | là ngài còn sống. | Chắc bạn đang nghĩ: | bắt chờ làm gì? | Hỏi sách, | sách im. | Nhưng bạn nhớ | ông vua không chờ, | rồi hối chứ? | Phòng chờ là | nút thu hồi của vua. | Còn ông ngồi chờ? | Lệnh tha | chạy thắng tôi. | Tha rồi. | Sổ bán rau | năm nay đâu? | Dạ... | hôm nay | tôi bận ngồi. | Vua chừa đường sống, | hay thích hành người?"""
G=[]; k=0
for q in T.split(' | '): n=len(q.split()); G.append(W[k:k+n]); assert ' '.join(o['w'] for o in G[-1])==q,(q,G[-1]); k+=n
assert k==len(W)
def ts(t): t=max(0,t); return f'{int(t//3600)}:{int(t//60)%60:02}:{t%60:05.2f}'
def bgr(c): return '&H00'+c[5:7]+c[3:5]+c[1:3]+'&'
Y=int(sys.argv[1]) if len(sys.argv)>1 else 1392
L=['[Script Info]','ScriptType: v4.00+','PlayResX: 1080','PlayResY: 1920','ScaledBorderAndShadow: yes','WrapStyle: 2','','[V4+ Styles]','Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding','Style: C,Be Vietnam Pro ExtraBold,86,&H00FFFFFF,&H00FFFFFF,&H00141014,&H90000000,0,0,0,0,100,100,0,0,1,8,3,5,60,60,0,1','','[Events]','Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text']
# lines that move away from writing or faces in the picture
YS={0:1232,1:1232,2:1232,44:1500,45:1500,55:1440,56:1262}
END=1315/24; S=[]
for gi,g in enumerate(G):
    t0=max(0,g[0]['a']-.04); nx=G[gi+1][0]['a']-.04 if gi+1<len(G) else END; t1=min(nx,g[-1]['b']+.35); S.append((t0,t1,' '.join(o['w'] for o in g)))
    for k,o in enumerate(g):
        a=t0 if k==0 else o['a']-.02; b=g[k+1]['a']-.02 if k+1<len(g) else t1
        tx=' '.join((r'{\c'+bgr(COL[o['who']])+r'\fscx106\fscy106}'+q['w']+r'{\c&H00FFFFFF&\fscx100\fscy100}') if j==k else q['w'] for j,q in enumerate(g))
        pop=r'\fscx88\fscy88\t(0,90,\fscx100\fscy100)' if k==0 else ''
        L.append(f'Dialogue: 0,{ts(a)},{ts(b)},C,,0,0,0,,{{\\pos(540,{YS.get(gi,Y)}){pop}}}{tx}')
open(DP+'data/captions.ass','w').write('\n'.join(L)+'\n')
f=lambda t:f'{int(t//3600):02}:{int(t//60)%60:02}:{int(t)%60:02},{int(round(t%1*1000))%1000:03}'
# srt: whole phrases
P=[]; 
for t0,t1,x in S:
    if P and not re.search(r'[.?!]$',P[-1][2]) and len(P[-1][2])+len(x)<38 and t0-P[-1][1]<.25: P[-1]=(P[-1][0],t1,P[-1][2]+' '+x)
    else: P.append((t0,t1,x))
open(DP+'out/chay-thang-dao-phu.srt','w').write('\n'.join(f'{i+1}\n{f(a)} --> {f(b-.01)}\n{x}\n' for i,(a,b,x) in enumerate(P)))
print(len(G),'groups'); print(' | '.join(' '.join(o['w'] for o in g) for g in G)); assert ' '.join(o['w'] for g in G for o in g)==' '.join(o['w'] for o in W)
