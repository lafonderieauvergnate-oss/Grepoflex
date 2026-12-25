# Variantes de couleur d'une texture de personnage (mêmes modèles, autres camps).
import os,numpy as np
from PIL import Image
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets')
def hsv(n):
    a=np.asarray(Image.open(f'{A}/m_{n}.webp').convert('RGB')).astype(float)/255;mx=a.max(2);mn=a.min(2);d=mx-mn+1e-6;r,g,b=a[...,0],a[...,1],a[...,2]
    h=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60;return a,h,d/(mx+1e-6),mx
def pose(a,m,c,v,f):m=m[...,None];return a*(1-m)+m*np.clip(np.array(c)*(v[...,None]*f),0,1)
def ecrit(n,a):Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save(f'{A}/m_{n}.webp',quality=82,method=6)
rampe=lambda x,a,b:np.clip((x-a)/(b-a),0,1)
# archer pillard : le vert devient brun sombre
a,h,s,v=hsv('archer');m=rampe(h,58,72)*rampe(-h,-175,-160)*rampe(s,.12,.25);ecrit('pillarda',pose(a,m,(.62,.44,.36),v,1.05))
# chef pillard : bronze noirci
a,h,s,v=hsv('hoplite');m=rampe(h,24,31)*rampe(-h,-62,-54)*rampe(s,.42,.55);ecrit('chef',pose(a,m,(.50,.50,.56),v,.92))
