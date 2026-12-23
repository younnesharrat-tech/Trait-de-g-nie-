import json,struct,glob,numpy as np,io
U='/root/.claude/uploads/1e6afd2b-d0c4-563b-9174-8cba9a942519/'
def load(f):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[28+n:]
    D={5126:'f4',5123:'u2',5125:'u4',5121:'u1'};C={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);c=C[a['type']];d=np.dtype(D[a['componentType']]);st=v.get('byteStride') or d.itemsize*c
        r=np.lib.stride_tricks.as_strided(np.frombuffer(B,d,offset=o,count=(st*(a['count']-1)//d.itemsize)+c),(a['count'],c),(st,d.itemsize)); return r.copy()
    def img(i): v=j['bufferViews'][j['images'][j['textures'][i]['source']]['bufferView']];o=v.get('byteOffset',0);return B[o:o+v['byteLength']]
    P={}
    for m in j['meshes']:
        for p in m['primitives']:
            mt=j['materials'][p['material']];q={k:acc(v) for k,v in p['attributes'].items()};q['I']=acc(p['indices']).reshape(-1,3);q['mat']=mt;t=mt.get('pbrMetallicRoughness',{}).get('baseColorTexture');q['tex']=img(t['index']) if t else None;P.setdefault(mt['name'],[]).append(q)
    return j,P
F=sorted(glob.glob(U+'*.glb'))
