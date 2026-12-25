# GLB sans squelette d'une bête à quatre pattes -> assets/m_<nom>.js + .webp
# Trouve les pattes, remet le corps droit (face vers +z), pose un squelette et calcule les poids.
# usage : python3 bete.py modele.glb nom '{"options"}' [vue.png]
# options (fractions de la hauteur H ou de la longueur L) : tx texture, tourne degrés en plus, hanche hauteur, tete [y,z] base du crâne, cou [y,z] base du cou,
#   queue [y,z] racine, bout [y,z] pointe, ailes [x,y,z] racine et aileB [x,y,z] pliure et aileC pointe, buste/bras pour le centaure
import sys,json,struct,base64,io,os
import numpy as np
from PIL import Image,ImageDraw
src,nom=sys.argv[1:3];O=json.loads(sys.argv[3]) if len(sys.argv)>3 else {};vue=sys.argv[4] if len(sys.argv)>4 else None
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets')
b=open(src,'rb').read();n=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+n]);B=b[28+n:]
CT={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];return np.frombuffer(B,CT[a['componentType']],a['count']*NC[a['type']],v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],-1)
pr=J['meshes'][0]['primitives'][0];A=pr['attributes'];P=acc(A['POSITION']).astype(float);N=acc(A['NORMAL']).astype(float);U=acc(A['TEXCOORD_0']).astype(float);I=acc(pr['indices']).ravel().astype(int)
def ry(M,a):
    c,s=np.cos(a),np.sin(a);x,z=M[:,0]*c+M[:,2]*s,-M[:,0]*s+M[:,2]*c;return np.c_[x,M[:,1],z]
P[:,1]-=P[:,1].min();H=P[:,1].max()
# --- les quatre pieds
if 'axe' in O:P,N=ry(P,np.radians(O['axe'])),ry(N,np.radians(O['axe']))
bas=P[P[:,1]<H*O.get('pied',.07)][:,[0,2]]
C=[bas[0]]
for _ in range(3):C.append(bas[np.argmax(np.min([np.hypot(*(bas-c).T) for c in C],0))])
C=np.array(C)
for _ in range(30):
    l=np.argmin([np.hypot(*(bas-c).T) for c in C],0);C=np.array([bas[l==k].mean(0) for k in range(4)])
if 'axe' in O:
    zm=O.get('milieu',0)*H;xm=lambda q:(q[:,0].min()+q[:,0].max())/2;C=[]
    for q in(bas[bas[:,1]>zm],bas[bas[:,1]<=zm]):C+=[q[q[:,0]>xm(q)].mean(0),q[q[:,0]<=xm(q)].mean(0)]
    C=np.array(C)
paires=[((0,1),(2,3)),((0,2),(1,3)),((0,3),(1,2))];D=lambda i,j:np.hypot(*(C[i]-C[j]))
(a,c)=min(paires,key=lambda q:D(*q[0])+D(*q[1]));m1,m2=C[list(a)].mean(0),C[list(c)].mean(0)
haut=P[P[:,1]>H*.85][:,[0,2]].mean(0)               # l'avant : le côté de la tête
av,ar=(m1,m2) if np.hypot(*(haut-m1))<np.hypot(*(haut-m2)) else (m2,m1)
if 'axe' in O:av,ar=C[:2].mean(0),C[2:].mean(0)
ang=(0 if 'axe' in O and not O.get('aligne') else -np.arctan2(*(av-ar)))+np.radians(O.get('tourne',0));mil=(av+ar)/2
P[:,[0,2]]-=mil;P=ry(P,ang);N=ry(N,ang)
C=ry(np.c_[C[:,0]-mil[0],np.zeros(4),C[:,1]-mil[1]],ang)
L=P[:,2].max()-P[:,2].min();empat=np.hypot(*(av-ar))
print('sommets',len(P),'H',round(H,3),'L',round(L,3),'angle',round(np.degrees(ang)),'pieds',np.round(C[:,[0,2]],2).tolist())
# --- articulations : centre de la patte à chaque hauteur
hy=O.get('hanche',.52)*H;B_=[]   # os : nom, parent, point, bout, rayon
def tranche(cx,cz,y,r):
    sx=np.sign(cx)
    for _ in range(5):
        s=(np.abs(P[:,1]-y)<H*.035)&(np.hypot(P[:,0]-cx,P[:,2]-cz)<r)&(P[:,0]*sx>-.004*H)
        if s.sum()<4:break
        q=P[s];cx,cz=(q[:,0].min()+q[:,0].max())/2,(q[:,2].min()+q[:,2].max())/2
    return np.array([cx,y,cz])
yT=O.get('dos',.72)*H*1.0;G=lambda k,d:np.array([0,O.get(k,d)[0]*H,O.get(k,d)[1]*empat])
B_.append(['bas',-1,np.array([0,O.get('corps',.62)*H,-empat*.42]),np.array([0,O.get('corps',.62)*H,-empat*.02]),O.get('gros',.13)*H])
B_.append(['poit',0,np.array([0,O.get('corps',.62)*H,0.]),np.array([0,O.get('corps',.62)*H,empat*.42]),O.get('gros',.13)*H*1.1])
tete=G('tete',[.86,.78]);B_.append(['cou',1,G('cou',[.72,.5]),tete,.09*H]);B_.append(['tete',2,tete,G('museau',[.84,1.1]),.08*H])
if 'queue' in O or O.get('q',1):
    q,z=G('queue',[.68,-.62]),G('bout',[.45,-1.05]);B_.append(['q1',0,q,(q+z)/2,.05*H]);B_.append(['q2',len(B_)-1,(q+z)/2,z,.05*H])
for k in np.argsort(-C[:,2]*10-C[:,0]):
    x,_,z=C[k];f=z>0;s='G' if x>0 else 'D';s=('A' if f else 'R')+s;r=O.get('rp',.085)*H
    g1=O.get('genou' if f else 'jarret',.30 if f else .33)*H;g2=O.get('cheville',.09)*H
    c=tranche(x,z,g2,r);kn=tranche(c[0],c[2],g1,r);h=tranche(kn[0],kn[2],hy*.88,r*1.25);h=np.array([h[0]*.9,hy,h[2]+(0 if f else O.get('recul',0)*H)]);p=np.array([c[0],0,c[2]+.05*H])
    i=len(B_);B_+=[[s+'u',1 if f else 0,h,kn,.055*H],[s+'l',i,kn,c,.03*H],[s+'p',i+1,c,p,.03*H]]
if 'aile' in O:
    for sg,s in((1,'G'),(-1,'D')):
        a,c,e=ry(np.array([[O['cx']+v[0]*sg,v[1],v[2]] for v in O['aile']])*H,ang);i=len(B_);B_+=[['W'+s,1,a,c,.05*H],['V'+s,i,c,e,.08*H]]
if 'buste' in O:
    bu=O['buste'];vr=np.radians(bu.get('vr',0));z0=bu['bas'][2]*H;y=lambda v:ry(np.array([[v[0]*H,v[1]*H,v[2]*H-z0]]),vr)[0]+[0,0,z0];B_[2]=['cou',1,y(bu['bas']),y(bu['haut']),.08*H];B_[3]=['tete',2,y(bu['haut']),y(bu['crane']),.06*H]
    for sg,s in((1,'G'),(-1,'D')):
        e,c,m,d=[y([v[0]*sg,v[1],v[2]]) for v in(bu['ep'],bu['coude'],bu['main'],bu['doigt'])];i=len(B_);B_+=[['b'+s,2,e,c,.035*H],['a'+s,i,c,m,.03*H],['m'+s,i+1,m,d,.03*H]]
noms=[x[0] for x in B_]
for k,v in O.get('brut',{}).items():   # repères lus sur le modèle d'origine, avant alignement du corps
    q=ry(np.array(v)*H,ang);B_[noms.index(k)][2:4]=[q[0],q[1]]
nb=len(B_);PR=ry(P,-ang)
# --- poids : distance à chaque os, puis lissage de proche en proche sur la surface
W=np.zeros((len(P),nb))
for i,(nm,_,p,q,r) in enumerate(B_):
    d=q-p;t=np.clip(((P-p)@d)/(d@d),0,1);e=np.linalg.norm(P-p-t[:,None]*d,axis=1);w=1/np.maximum(e-r*.6,.012*H)**3.2
    if nm[0] in'AR' and len(nm)==3:
        w*=np.where(P[:,0]*p[0]>0,1,np.where(np.abs(P[:,0])<.02*H,.4,.02));w*=np.clip((hy*1.12-P[:,1])/(hy*.22),0,1)**1.5
        w*=np.where((P[:,2]>0)==(p[2]>0),1,.02)
    elif nm in('bas','poit'):w*=np.clip((P[:,1]-hy*.55)/(hy*.35),.0,1)**2+1e-6
    elif nm in('q1','q2'):w*=P[:,2]<B_[noms.index('q1')][2][2]+.03*H
    elif nm in('cou','tete') and 'buste' not in O:w*=np.clip((P[:,2]-empat*.25)/(empat*.2),0,1)
    elif nm[0] in'WV':w*=6*np.clip(((PR[:,0]/H-O['cx'])*(1 if nm[1]=='G' else -1)-.1)/.1,0,1)*(P[:,1]>.38*H)*(PR[:,2]>-.24*H)
    elif nm[0] in'bam':w*=np.clip((P[:,0]*np.sign(p[0])-abs(p[0])*.6)/(abs(p[0])*.4+1e-6),0,1)
    W[:,i]=w
if 'crane' in O:
    s=P[:,1]>O['crane']*H;W[s]=1e-4;W[s,noms.index('tete')]=1
W/=W.sum(1,keepdims=True)
_,inv=np.unique(np.round(P/H*2000).astype(int),axis=0,return_inverse=True);inv=inv.ravel();m=inv.max()+1
E=np.concatenate([I.reshape(-1,3)[:,[0,1]],I.reshape(-1,3)[:,[1,2]],I.reshape(-1,3)[:,[2,0]]]);E=np.unique(np.sort(inv[E],1),axis=0);E=E[E[:,0]!=E[:,1]]
w=np.zeros((m,nb));np.add.at(w,inv,W);w/=np.bincount(inv)[:,None];deg=np.bincount(E.ravel(),minlength=m)[:,None].astype(float)
for _ in range(O.get('lisse',5)):
    s=np.zeros_like(w);np.add.at(s,E[:,0],w[E[:,1]]);np.add.at(s,E[:,1],w[E[:,0]]);w=w*.45+.55*np.where(deg>0,s/np.maximum(deg,1),w)
W=w[inv]
# --- redressement : tête et queue ramenées dans l'axe du corps
def pivote(i,a,axe=1):
    # rotation de l'os i et de ses enfants autour de son point d'attache
    fam={i}
    for j,x in enumerate(B_):
        if x[1] in fam:fam.add(j)
    k=W[:,list(fam)].sum(1);p=B_[i][2];t=a*k;c,s=np.cos(t),np.sin(t);u,v=(2,0) if axe==1 else (1,2)
    for M,o in((P,p),(N,np.zeros(3))):
        x,y=M[:,u]-o[u],M[:,v]-o[v];M[:,u]=o[u]+x*c-y*s;M[:,v]=o[v]+x*s+y*c
    c,s=np.cos(a),np.sin(a)
    for j in fam:
        for z in(2,3):
            q=B_[j][z]
            if j==i and z==2:continue
            x,y=q[u]-p[u],q[v]-p[v];q=q.copy();q[u]=p[u]+x*c-y*s;q[v]=p[v]+x*s+y*c;B_[j][z]=q
REPOS=[list(x) for x in B_]
for nm,a in O.get('droit',{}).items():pivote(noms.index(nm),np.radians(a),1)
for nm,a in O.get('leve',{}).items():pivote(noms.index(nm),np.radians(a),0)
for i,x in enumerate(REPOS):
    if x[0] in('cou','tete','q1','q2') and not O.get('leve') and 'buste' not in O and 'brut' not in O:B_[i]=x
# --- quatre os au plus par sommet
o=np.argsort(-W,1)[:,:4];w4=np.take_along_axis(W,o,1);w4/=w4.sum(1,keepdims=True);wi=np.round(w4*255).astype(int);wi[:,0]+=255-wi.sum(1)
tx=J['materials'][pr['material']]['pbrMetallicRoughness']['baseColorTexture']['index'];im=J['images'][J['textures'][tx].get('source',0)];v=J['bufferViews'][im['bufferView']];q=v.get('byteOffset',0);TX=O.get('tx',1024)
img=Image.open(io.BytesIO(B[q:q+v['byteLength']])).convert('RGB').resize((TX,TX),Image.LANCZOS)
if nom!='-':
    img.save(f'{out}/m_{nom}.webp',quality=O.get('qual',84),method=6)
    e=lambda a,t:base64.b64encode(np.asarray(a).astype(t).tobytes()).decode();M=np.abs(P).max();um=max(1,np.abs(U).max())
    d=dict(m=float(M),um=float(um),h=float(H),bones=[[x[0],x[1],*np.round(x[2],4).tolist(),*np.round(x[3],4).tolist()] for x in B_],p=e(np.round(P/M*32767),'<i2'),n=e(np.round(np.clip(N,-1,1)*127),'i1'),u=e(np.round(U/um*32767),'<i2'),j=e(o,'u1'),w=e(wi,'u1'),i=e(I,'<u2'))
    open(f'{out}/m_{nom}.js','w').write('export default '+json.dumps(d,separators=(',',':')));print([os.path.getsize(f'{out}/m_{nom}.{x}')//1024 for x in('js','webp')],'Ko')
if vue:
    S=460;im=Image.new('RGB',(S*4,S),'white');dr=ImageDraw.Draw(im);t=np.asarray(img);uv=U[I.reshape(-1,3)].mean(1)%1;K=t[(uv[:,1]*(TX-1)).astype(int),(uv[:,0]*(TX-1)).astype(int)].astype(float)
    pal=np.array([[int(x*255) for x in __import__('colorsys').hsv_to_rgb(i*.381%1,.75,.95)] for i in range(nb)]);KW=(W@pal)[I.reshape(-1,3)].mean(1);T=I.reshape(-1,3);k0=max(H,L,np.ptp(P[:,0]))*1.04
    for k,(a,c,z,sg,col) in enumerate([(0,1,2,1,K),(2,1,0,-1,K),(0,2,1,1,K),(2,1,0,-1,KW)]):
        X=lambda M:np.c_[(M[:,a]-(0 if a==0 else P[:,2].mean()))/k0*S+S/2+k*S,(S-8-M[:,1]/k0*S) if c==1 else (M[:,2]-P[:,2].mean())/k0*S+S/2]
        nr=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);nr/=np.linalg.norm(nr,axis=1,keepdims=True)+1e-9;q=X(P);dv=P[T][:,:,z].mean(1)*(sg if z!=0 else 1)
        if z==0:q[:,0]=2*(k*S+S/2)-q[:,0]
        vz=nr[:,z]*(1)
        for f in np.argsort(dv):
            if vz[f]>0:dr.polygon([tuple(x) for x in q[T[f]]],fill=tuple((col[f]*(.55+.45*vz[f])).astype(int)))
        for x in B_:
            r=X(np.array([x[2],x[3]]))
            if z==0:r[:,0]=2*(k*S+S/2)-r[:,0]
            dr.line([tuple(r[0]),tuple(r[1])],fill=(255,0,60),width=2);dr.ellipse([r[0][0]-3,r[0][1]-3,r[0][0]+3,r[0][1]+3],outline=(0,60,255))
    im.save(vue)
