# Prépare les images générées : détourage du fond magenta, atlas de végétation, bande de matières, vagues.
# usage : python3 matieres.py dossier_des_images
import sys,os,numpy as np
from PIL import Image,ImageFilter
src=sys.argv[1];out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets')
op=lambda n:Image.open(f'{src}/{n}.png').convert('RGB')
def cle(im):
    a=np.asarray(im).astype(float)/255;r,g,b=a[...,0],a[...,1],a[...,2]
    m=np.clip(np.minimum(r,b)-g,0,1)               # part de magenta
    al=np.clip(1-(m-.12)/.62,0,1);viol=(b>r*1.05)&(m<.45)  # la lavande est violette, pas magenta
    al=np.where(viol,1,al);k=np.clip(1-al,0,.98)[...,None]
    c=(a-k*np.array([.98,.01,.98]))/np.maximum(1-k,.02);c=np.clip(c,0,1)
    ex=np.clip(np.minimum(c[...,0],c[...,2])-c[...,1],0,1)*(~viol);c[...,0]-=ex*.9;c[...,2]-=ex*.9
    return np.dstack([np.clip(c,0,1),al])
def etale(q):
    # la couleur déborde sous la transparence, pour éviter les liserés
    w=(q[...,3:]>.6).astype(float);c=q[...,:3]*w
    acc=c.copy();aw=w.copy()
    for r in(2,5,12,30,80):
        f=lambda x:np.dstack([np.asarray(Image.fromarray((np.clip(x[...,i],0,1)*255).astype('uint8')).filter(ImageFilter.BoxBlur(r))).astype(float)/255 for i in range(x.shape[2])])
        bc,bw=f(c),f(w);n=np.where(bw>.02,bc/np.maximum(bw,.02),0);v=(aw<.5)&(bw>.02);acc=np.where(v,n,acc);aw=np.where(v,1,aw)
    acc=np.where(aw<.5,c[w[...,0]>0].mean(0),acc);return np.dstack([acc,q[...,3]])
def seul(q):
    # ne garde que la plante : les miettes des voisines sont effacées
    k=8;a=q[...,3];h,w=a.shape[0]//k,a.shape[1]//k;b=a[:h*k,:w*k].reshape(h,k,w,k).max((1,3))>.3;L=np.zeros((h,w),int);n=0;T=[0]
    for y in range(h):
        for x in range(w):
            if b[y,x] and not L[y,x]:
                n+=1;st=[(y,x)];L[y,x]=n;c=0
                while st:
                    u,v=st.pop();c+=1
                    for i in(-1,0,1):
                        for j in(-1,0,1):
                            Y,X=u+i,v+j
                            if 0<=Y<h and 0<=X<w and b[Y,X] and not L[Y,X]:L[Y,X]=n;st.append((Y,X))
                T.append(c)
    g=np.isin(L,[i for i,c in enumerate(T) if i and c>max(T)*.08]);m=np.zeros(a.shape);m[:h*k,:w*k]=np.repeat(np.repeat(g,k,0),k,1);q=q.copy();q[...,3]*=m;return q
def met(q,W,Hh,bas=True):
    q=seul(q)
    ys,xs=np.where(q[...,3]>.5);q=q[ys.min():ys.max()+1,xs.min():xs.max()+1];h,w=q.shape[:2];s=min((W-16)/w,(Hh-12)/h)
    im=Image.fromarray((q*255).astype('uint8'),'RGBA');rgb=im.convert('RGB').resize((int(w*s),int(h*s)),3);al=im.getchannel('A').resize(rgb.size,3)
    o=np.zeros((Hh,W,4));x=(W-rgb.width)//2;y=Hh-rgb.height-(0 if bas else (Hh-rgb.height)//2);o[y:y+rgb.height,x:x+rgb.width,:3]=np.asarray(rgb)/255.;o[y:y+rgb.height,x:x+rgb.width,3]=np.asarray(al)/255.;return etale(o)
def verdit(q,k=1.0):
    q=q.copy();q[...,0]=np.minimum(q[...,0],q[...,1]*k+.02);q[...,2]=np.minimum(q[...,2],q[...,1]*.8);return q
def dore(q):
    q=q.copy();r=q[...,0]*.95;q[...,0]=r;q[...,1]=np.maximum(q[...,1],r*.80);q[...,2]=np.minimum(q[...,2],r*.46);return q
A=np.zeros((2048,2048,4));f,p,l=cle(op('feuil')),cle(op('plantes')),cle(op('palmes'));n=1024
for i,(y,x) in enumerate([(0,0),(0,1),(1,0),(1,1)]):
    a=f[y*n:y*n+n,x*n:x*n+n];A[0:512,i*512:i*512+512]=met(verdit(a,1.02) if i in(0,2) else a,512,512,i>1);a=p[y*n:y*n+n,x*n:x*n+n];A[512:1024,i*512:i*512+512]=met(dore(a) if i==1 else a,512,512)
for i,(a,b) in enumerate([(0,690),(690,1370),(1370,2048)]):A[1024:,i*512:i*512+512]=met(verdit(l[:,a:b],1.15) if i==0 else l[:,a:b],512,1024)
Image.fromarray((A*255).astype('uint8'),'RGBA').save(f'{out}/flore.webp',quality=84,exact=True,method=6)
v=A.copy();v[...,:3]=v[...,:3]*v[...,3:]+(1-v[...,3:])*.5;Image.fromarray((v[...,:3]*255).astype('uint8')).resize((1024,1024)).save(f'{src}/v_flore.jpg')
# matières : 9 carrés raccordables, ramenés à une moyenne neutre (le jeu les multiplie par la couleur de l'objet)
def raccord(a,b=.22):
    # fond chaque bord dans une copie décalée
    h,w=a.shape[:2]
    for ax in(0,1):
        N=a.shape[ax];m=int(N*b);t=np.linspace(0,1,m);t=t*t*(3-2*t);t=t.reshape((-1,1,1) if ax==0 else (1,-1,1));L=N-m
        tk=lambda s,e:np.take(a,range(s,e),ax)
        a=np.concatenate([tk(L,N)*(1-t)+tk(0,m)*t,tk(m,L)],ax)
    return a
M=np.asarray(op('matieres')).astype(float)/255;s=2048/3;R=[]
for j in range(3):
    for i in range(3):
        a=M[int(j*s)+8:int(j*s+s)-8,int(i*s)+8:int(i*s+s)-8];fl=np.asarray(Image.fromarray((a*255).astype('uint8')).filter(ImageFilter.GaussianBlur(130))).astype(float)/255;a=a/np.maximum(fl,.05)*.5
        a=raccord(a);g=a.mean(2,keepdims=True);a=g*.65+a*.35;R.append(np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).resize((512,512),3)))
Image.fromarray(np.concatenate(R,0)).save(f'{out}/matieres.webp',quality=82)
def norm(n,o,sat=1,t=1024,mul=(1,1,1)):
    a=np.asarray(op(n).resize((t,t),3)).astype(float)/255;g=a.mean(2,keepdims=True);a=np.clip((g+(a-g)*sat)*np.array(mul),0,1);Image.fromarray((a*255).astype('uint8')).save(f'{out}/{o}.jpg',quality=82)
norm('ecpin','ecorce_pin',.34,512,(1.12,1.1,1.05));norm('ecol','ecorce_olivier',1,512);norm('foret','foret',.8);norm('pre','pre',.72,1024,(1.12,1.0,1.25))
# vagues : relief périodique -> carte de normales
N=512;rng=np.random.default_rng(7);kx=np.fft.fftfreq(N)*N;KX,KY=np.meshgrid(kx,kx);k=np.hypot(KX,KY);k[0,0]=1
sp=np.where((k>2)&(k<90),k**-1.75,0)*np.exp(-((np.arctan2(KY,KX)%np.pi-1)**2)*.5);h=np.fft.ifft2(sp*np.exp(2j*np.pi*rng.random((N,N)))).real;h/=h.std();h=h+.35*np.maximum(h,0)**2
dx=(np.roll(h,-1,1)-np.roll(h,1,1))*3.2;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*3.2;l=np.sqrt(dx*dx+dy*dy+1)
h01=(h-h.min())/(h.max()-h.min());Image.fromarray((np.dstack([(-dx/l+1)/2,(-dy/l+1)/2,h01])*255).astype('uint8')).save(f'{out}/vagues.jpg',quality=92)
for f in'flore.webp matieres.webp ecorce_pin.jpg ecorce_olivier.jpg foret.jpg pre.jpg vagues.jpg'.split():print(f,os.path.getsize(f'{out}/{f}')//1024,'Ko')
