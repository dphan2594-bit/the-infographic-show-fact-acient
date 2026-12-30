import numpy as np
from shapely.geometry import LineString,Polygon,MultiPolygon
from shapely.ops import polygonize,unary_union
from atlas import *
def slice_x(v,f,x0):
    """section of a mesh with plane x=x0 -> shapely area in (y,z), even-odd"""
    d=v[:,0]-x0+1e-9; s=d>0
    t=f[(s[f].sum(1)%3)!=0]; segs=[]
    for a,b,c in t:
        p=[]
        for i,j in((a,b),(b,c),(c,a)):
            if s[i]!=s[j]:
                k=min(i,j),max(i,j); u=d[k[0]]/(d[k[0]]-d[k[1]]); q=v[k[0]]+u*(v[k[1]]-v[k[0]]); p.append((round(q[1],7),round(q[2],7)))
        if len(p)==2 and p[0]!=p[1]: segs.append(LineString(p))
    if not segs: return Polygon()
    P=list(polygonize(unary_union(segs)))
    if not P: return Polygon()
    out=Polygon()
    for q in sorted((Polygon(q.exterior) for q in P),key=lambda q:-q.area): out=out.symmetric_difference(q)
    # polygonize gives faces of arrangement; rebuild by even-odd winding of rings
    return out.buffer(0)
