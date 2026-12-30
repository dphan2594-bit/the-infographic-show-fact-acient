# the picture printed in the history book = first frame of B02 seen through a wider lens (so the dive into it matches)
from shoot import *
from PIL import Image
s=prep('B02',760,980,12,4); c0=s.cam; s.cam=lambda t:(lambda c:(c[0],c[1],c[2],33*.33/(.66*980/1404)))(c0(t)); frame(s,0); render(DP+'work/plate.png'); Image.open(DP+'work/plate.png').convert('RGB').save(DP+'work/plate.jpg',quality=93)
