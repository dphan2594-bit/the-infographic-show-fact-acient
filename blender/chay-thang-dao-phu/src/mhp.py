# reader for the CC0 MakeHuman packs of ara3d-data
import zlib,struct,json,numpy as np
A='../dl/ara/x/package/assets/'
DT={'Uint32Array':'<u4','Float32Array':'<f4','Uint16Array':'<u2','Int16Array':'<i2','Uint8Array':'u1','Int32Array':'<i4','Int8Array':'i1'}
def read(p):
    b=zlib.decompress(open(A+p,'rb').read(),31); n=struct.unpack('<I',b[4:8])[0]; h=json.loads(b[8:8+n]); o=8+n
    if o%4: o+=4-o%4
    r={}
    for a in h['arrays']: r[a['name']]=np.frombuffer(b,DT[a['type']],a['length'],o+a['offset'])
    return h['meta'],r
