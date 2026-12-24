# GLB avec squelette -> assets/m_<nom>.js (géométrie compacte + os) et assets/m_<nom>.jpg (texture).
# usage : python3 convertir.py modele.glb nom [taille_texture]
import sys,json,struct,base64,io,os
import numpy as np
from PIL import Image
src,nom=sys.argv[1:3];TX=int(sys.argv[3]) if len(sys.argv)>3 else 1024
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets')
b=open(src,'rb').read();n=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+n]);B=b[28+n:]
CT={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);d=np.dtype(CT[a['componentType']]);c=NC[a['type']];st=v.get('byteStride',d.itemsize*c)
    r=np.stack([np.frombuffer(B,d,c,o+k*st) for k in range(a['count'])]) if st!=d.itemsize*c else np.frombuffer(B,d,a['count']*c,o).reshape(-1,c)
    if a.get('normalized'):r=r/np.iinfo(d).max
    return r
pr=J['meshes'][0]['primitives'][0];A=pr['attributes'];sk=J['skins'][0];N=J['nodes'];jo=sk['joints']
P=acc(A['POSITION']).astype(float);Nn=acc(A['NORMAL']).astype(float);U=acc(A['TEXCOORD_0']).astype(float);JI=acc(A['JOINTS_0']).astype(int);W=acc(A['WEIGHTS_0']).astype(float);I=acc(pr['indices']).ravel()
ib=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);bp=np.array([np.linalg.inv(m)[:3,3] for m in ib])
par={c:i for i,x in enumerate(N) for c in x.get('children',[])}
def pj(j):
    p=par.get(j)
    while p is not None and p not in jo:p=par.get(p)
    return jo.index(p) if p is not None else -1
bones=[[N[j].get('name','?'),pj(j),*np.round(bp[i],4).tolist()] for i,j in enumerate(jo)]
y0=P[:,1].min();P[:,1]-=y0
for x in bones:x[3]=round(x[3]-y0,4)
m=np.abs(P).max();W/=np.maximum(W.sum(1,keepdims=True),1e-6);w=np.round(W*255).astype(int);w[np.arange(len(w)),w.argmax(1)]+=255-w.sum(1)
e=lambda a,t:base64.b64encode(np.asarray(a).astype(t).tobytes()).decode()
umax=max(1,np.abs(U).max())
d=dict(m=float(m),um=float(umax),h=float(P[:,1].max()),bones=bones,p=e(np.round(P/m*32767),'<i2'),n=e(np.round(np.clip(Nn,-1,1)*127),'i1'),u=e(np.round(U/umax*32767),'<i2'),j=e(JI,'u1'),w=e(w,'u1'),i=e(I,'<u2'))
open(f'{out}/m_{nom}.js','w').write('export default '+json.dumps(d,separators=(',',':')))
mt=J['materials'][pr['material']]['pbrMetallicRoughness']['baseColorTexture']['index'];im=J['images'][J['textures'][mt].get('source',0)];v=J['bufferViews'][im['bufferView']];o=v.get('byteOffset',0)
Image.open(io.BytesIO(B[o:o+v['byteLength']])).convert('RGB').resize((TX,TX),Image.LANCZOS).save(f'{out}/m_{nom}.jpg',quality=86)
for x in bones:print(x)
print(len(P),'sommets',len(I)//3,'faces',os.path.getsize(f'{out}/m_{nom}.js')//1024,'Ko',os.path.getsize(f'{out}/m_{nom}.jpg')//1024,'Ko')
