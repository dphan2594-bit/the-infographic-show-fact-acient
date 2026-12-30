import os
import json,gzip,numpy as np,functools
R=os.environ.get('WORK','../')+'dl/dagno/x/package/model/'
A=json.load(open(R+'atlas.json'))
@functools.lru_cache(None)
def chunk(i): return gzip.open(R+A['chunks'][i]['gzip']).read()
P={p['id']:p for p in A['parts']}
def mesh(pid):
    """returns verts (Z-up, metres, face looking -Y), faces"""
    p=P[pid]; b=chunk(p['chunk'])
    v=np.frombuffer(b,'<f4',p['vertexCount']*3,p['positions']).reshape(-1,3)
    f=np.frombuffer(b,'<u4',p['indexCount'],p['indices']).reshape(-1,3)
    return np.stack([v[:,0],-v[:,2],v[:,1]],1).astype(np.float64),f.astype(np.int64)
