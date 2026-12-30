import sys,glob; from PIL import Image,ImageDraw
o,cols,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); fs=sys.argv[4:]; a=[Image.open(f).convert('RGB') for f in fs]; a=[x.resize((int(x.width*h/x.height),h),Image.LANCZOS) for x in a]; w=a[0].width; r=(len(a)+cols-1)//cols; W=Image.new('RGB',(w*cols,h*r))
for i,x in enumerate(a): W.paste(x,(i%cols*w,i//cols*h)); ImageDraw.Draw(W).text((i%cols*w+4,i//cols*h+4),fs[i].split("/")[-1][:8],fill='#fff',stroke_width=2,stroke_fill='#000')
W.save(o)
