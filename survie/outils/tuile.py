# Ajoute à matieres.webp l'étage neutre (feu) et l'étage « tuiles ». À relancer après matieres.py.
import os,numpy as np
from PIL import Image,ImageFilter
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','matieres.webp')
anc=np.asarray(Image.open(F).convert('RGB'))[:512*9];N=512;rng=np.random.default_rng(4)
def bruit(s):
    q=Image.fromarray((np.tile(rng.random((N//s,N//s)),(3,3))*255).astype('uint8')).resize((N*3,N*3),3).filter(ImageFilter.GaussianBlur(s*.3));return np.asarray(q)[N:2*N,N:2*N]/255-.5
y,x=np.mgrid[0:N,0:N]/N*4;cx,fx=np.floor(x).astype(int),x%1;cy,fy=np.floor(y).astype(int),y%1
d=np.abs(fx-.5);couvre=d<.29                        # tuile ronde au milieu, tuile plate dessous
rond=np.sqrt(np.clip(1-(d/.29)**2,0,1));h=np.where(couvre,.50+.24*rond,.40+.10*np.clip((d-.29)/.21,0,1))
h+=.07*fy                                              # le bas de chaque rang recouvre le suivant
h*=np.where(fy<.07,.45+.55*fy/.07,1)                   # ombre sous le rang du dessus
h*=np.where(np.abs(d-.29)<.022,.72,1)
t=rng.random((4,4))*.22-.11;t2=rng.random((4,4))*.18-.09;h+=np.where(couvre,t[cy%4,cx%4],t2[cy%4,cx%4])*.55
h+=bruit(64)*.10+bruit(16)*.07+bruit(4)*.05
h=np.clip(h*.5/h.mean(),0,1);w=bruit(32);c=np.dstack([h*(1+.10*w),h,h*(1-.12*w)])
tuile=c
# maçonnerie de moellons : rangs irréguliers, joints creux, blocs bombés
def murs(H=5):
    o=np.zeros((N,N,3));bas=np.concatenate([[0],np.cumsum(rng.dirichlet(np.full(H,18)))]);X=np.arange(N)/N;Y=np.arange(N)/N;wob=(bruit(64)*.035+bruit(16)*.018)
    yy=(y/4+wob)%1;xx=(x/4+np.roll(wob,90,0))%1
    for r in range(H):
        n=rng.integers(3,5);co=np.concatenate([[0],np.cumsum(rng.dirichlet(np.full(n,9)))]);dec=rng.random();u=(xx+dec)%1
        for k in range(n):
            a,b,c0,d0=co[k],co[k+1],bas[r],bas[r+1];m=(u>=a)&(u<b)&(yy>=c0)&(yy<d0);e=np.minimum(np.minimum(u-a,b-u),np.minimum(yy-c0,d0-yy))*N
            q=np.clip((e-2.5)/13,0,1);q=np.sqrt(1-(1-q)**2);ton=.86+rng.random()*.3;g=(.20+.34*q)*ton;t=(rng.random()-.4)*.10
            o[m]=np.dstack([g*(1+t),g,g*(1-t*1.2)])[m]
    g=1+bruit(16)*.35+bruit(8)*.28+bruit(4)*.30;return o*g[...,None]
M=murs();M=np.clip(M*.5/M.mean(),0,1)
# enduit à la chaux : nuages doux, brins de paille, éraflures
e=.5+bruit(128)*.10+bruit(32)*.09+bruit(8)*.05+bruit(2)*.035
for _ in range(90):
    x0,y0,a,l=rng.integers(0,N),rng.integers(0,N),rng.random()*3.14,rng.integers(5,16);k=np.arange(l);e[(y0+k*np.sin(a)).astype(int)%N,(x0+k*np.cos(a)).astype(int)%N]*=rng.choice([.80,1.12])
z=bruit(64)+bruit(16)*.6;e=np.where(z>.40,e*.95,e);E=np.dstack([e*1.01,e,e*.985])
f=lambda q:(np.clip(q,0,1)*255).astype('uint8')
n=np.full((N,N,3),128,np.uint8);Image.fromarray(np.concatenate([anc,n,f(tuile),f(M),f(E)])).save(F,quality=88)
print(Image.open(F).size)
