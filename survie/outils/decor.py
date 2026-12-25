# GLB d'un objet fixe -> assets/m_<nom>.js + .webp (géométrie compacte, posée sur y=0, centrée)
# usage : python3 decor.py modele.glb nom [texture] [tourne en degrés]
import sys,json,struct,base64,io,os
import numpy as np
from PIL import Image
src,nom=sys.argv[1:3];TX=int(sys.argv[3]) if len(sys.argv)>3 else 1024;a=np.radians(float(sys.argv[4])) if len(sys.argv)>4 else 0
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets')
b=open(src,'rb').read();n=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+n]);B=b[28+n:]
CT={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];return np.frombuffer(B,CT[a['componentType']],a['count']*NC[a['type']],v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],-1)
pr=J['meshes'][0]['primitives'][0];A=pr['attributes'];P=acc(A['POSITION']).astype(float);N=acc(A['NORMAL']).astype(float);U=acc(A['TEXCOORD_0']).astype(float);I=acc(pr['indices']).ravel()
c,s=np.cos(a),np.sin(a);P,N=[np.c_[M[:,0]*c+M[:,2]*s,M[:,1],-M[:,0]*s+M[:,2]*c] for M in(P,N)]
lo,hi=P.min(0),P.max(0);P-=[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2];m=np.abs(P).max();um=max(1,np.abs(U).max())
e=lambda a,t:base64.b64encode(np.asarray(a).astype(t).tobytes()).decode()
open(f'{out}/m_{nom}.js','w').write('export default '+json.dumps(dict(m=float(m),um=float(um),t=np.round(hi-lo,4).tolist(),p=e(np.round(P/m*32767),'<i2'),n=e(np.round(np.clip(N,-1,1)*127),'i1'),u=e(np.round(U/um*32767),'<i2'),i=e(I,'<u2')),separators=(',',':')))
t=J['materials'][pr['material']]['pbrMetallicRoughness']['baseColorTexture']['index'];im=J['images'][J['textures'][t].get('source',0)];v=J['bufferViews'][im['bufferView']];q=v.get('byteOffset',0)
Image.open(io.BytesIO(B[q:q+v['byteLength']])).convert('RGB').resize((TX,TX),Image.LANCZOS).save(f'{out}/m_{nom}.webp',quality=82,method=6)
print(nom,np.round(hi-lo,3).tolist(),len(I)//3,'faces',[os.path.getsize(f'{out}/m_{nom}.{x}')//1024 for x in('js','webp')],'Ko')
