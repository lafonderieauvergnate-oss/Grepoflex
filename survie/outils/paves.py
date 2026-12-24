# Dallage irrégulier, raccordable : pierres polygonales, joints creux et terreux.
import os,numpy as np
from PIL import Image,ImageFilter
N=512;rng=np.random.default_rng(11);K=8
def bruit(s):
    q=Image.fromarray((np.tile(rng.random((N//s,N//s)),(3,3))*255).astype('uint8')).resize((N*3,N*3),3).filter(ImageFilter.GaussianBlur(s*.3));return np.asarray(q)[N:2*N,N:2*N]/255-.5
gx,gy=np.meshgrid(np.arange(K),np.arange(K));P=np.stack([(gx+.5+(gy%2)*.5+rng.uniform(-.27,.27,(K,K)))/K,(gy+.5+rng.uniform(-.27,.27,(K,K)))/K],-1).reshape(-1,2)%1
y,x=np.mgrid[0:N,0:N]/N;x=x+bruit(32)*.02+bruit(8)*.006;y=y+bruit(32)*.02+bruit(8)*.006
Q=np.concatenate([P+[a,b] for a in(-1,0,1) for b in(-1,0,1)]);D=np.stack([(x-q[0])**2+(y-q[1])**2 for q in Q]);o=np.argsort(D,0)[:2]
d1,d2=np.take_along_axis(D,o,0);A,B=Q[o[0]],Q[o[1]];e=(d2-d1)/(2*np.hypot(*(np.moveaxis(A-B,-1,0))))*N   # distance au joint, en pixels
q=np.clip((e-3)/9,0,1);q=np.sqrt(1-(1-q)**2);i=o[0]%len(P);ton=rng.uniform(.82,1.14,len(P))[i];ch=rng.uniform(-.05,.08,len(P))[i]
g=(.16+.42*q)*ton*(1+bruit(64)*.16+bruit(16)*.22+bruit(4)*.20)
im=np.dstack([g*(1.05+ch),g,g*(.90-ch)]);f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','paves.jpg')
Image.fromarray((np.clip(im,0,1)*255).astype('uint8')).save(f,quality=86);print(os.path.getsize(f))
