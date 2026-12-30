import sys; from PIL import Image
o=sys.argv[1]; c=int(sys.argv[2]); a=[Image.open(f'../work/{x}.png').convert('RGB') for x in sys.argv[3:]]; w,h=a[0].size; W=Image.new('RGB',(w*c,h*((len(a)+c-1)//c))); [W.paste(x,(w*(i%c),h*(i//c))) for i,x in enumerate(a)]; W.save(f'../work/{o}.png')
