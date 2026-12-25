// L'antre du serpent : forme de la grotte (loin au large, sous terre), décor, braseros, coffres et gardien.
import * as T from '../lib/three.module.js';
import {RMAT,VMAT} from './matieres.js';
import {merge,buildMesh} from './models.js';
import {fbm,rngOf,H,relief} from './world.js';
import {fx} from './snd.js';
import {proche} from './serpent.js';
import * as g from './game.js';
const S=()=>g.S,dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),rnd=(a,b)=>a+Math.random()*(b-a);
export const X0=1000,Z0=0,ENTREE={x:16,z:-84,a:4.97};
export const sous=x=>x>700;
// salles : x, z, rayon, hauteur du sol ; galeries : d'une salle à l'autre, demi-largeur
const SA=[[0,0,6.5,14],[-7,-27,11,11],[17,-50,10,8],[2,-75,7,5.5],[0,-109,20,3.5],[0,-138,6,4.5],[-31,-33,5.5,12]],GA=[[0,1,2.9],[1,2,3],[2,3,2.8],[3,4,3.4],[4,5,2.6],[1,6,2.2]];
export const ARENE={x:X0+SA[4][0],z:Z0+SA[4][1],r:20};
const A0=-50,B0=-152,NX=88,NZ=166,D=new Float32Array((NX+1)*(NZ+1)),F=new Float32Array(D.length);let pret=false;
function calcule(){pret=true;for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const x=A0+i,z=B0+j;let m=99,w=0,h=0;const v=(d,y)=>{m=Math.min(m,d);const k=Math.exp(-Math.max(d,-3)*.75);w+=k;h+=k*y};
  for(const s of SA)v(Math.hypot(x-s[0],z-s[1])-s[2],s[3]);for(const [a,b,l]of GA){const p=SA[a],q=SA[b],X=q[0]-p[0],Z=q[1]-p[1],t=Math.min(1,Math.max(0,((x-p[0])*X+(z-p[1])*Z)/(X*X+Z*Z)));v(Math.hypot(x-p[0]-X*t,z-p[1]-Z*t)-l,p[3]+(q[3]-p[3])*t)}
  const k=j*(NX+1)+i;D[k]=m+(fbm(x*.16+9,z*.16+4,3)-.44)*2.6;F[k]=h/w+(fbm(x*.21+31,z*.21+7,3)-.44)*.55}}
function lis(T_,x,z){if(!pret)calcule();let u=x-X0-A0,v=z-Z0-B0;u=Math.min(NX-.001,Math.max(0,u));v=Math.min(NZ-.001,Math.max(0,v));const i=u|0,j=v|0,k=j*(NX+1)+i;u-=i;v-=j;const a=T_[k],d=T_[k+1],b=T_[k+NX+1],c=T_[k+NX+2];return u+v<=1?a+(d-a)*u+(b-a)*v:c+(b-c)*(1-u)+(d-c)*(1-v)}
export const solA=(x,z)=>lis(F,x,z),mur=(x,z)=>lis(D,x,z);relief(solA);
const vout=(d,x,z)=>d>=0?0:2.95*Math.sqrt(-d)+(fbm(x*.3+3,z*.3+60,2)-.4)*1.5*Math.min(1,-d*.6);
export const plafond=(x,z)=>solA(x,z)+vout(mur(x,z),x-X0,z-Z0);
// les parois repoussent : o reste à r de la roche
export function paroi(o,r){let d=mur(o.x,o.z),h=0;for(let n=0;n<3&&d>-r-.35;n++){h=1;const e=.6;let a=mur(o.x+e,o.z)-mur(o.x-e,o.z),b=mur(o.x,o.z+e)-mur(o.x,o.z-e),l=Math.hypot(a,b)||1,q=Math.min(2,d+r+.36);o.x-=a/l*q;o.z-=b/l*q;d=mur(o.x,o.z)}return h}
// une place libre près d'un point
export function pres(x,z,r){for(let i=0;i<20;i++){const a=rnd(0,6.28),d=rnd(1.2,r),X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(mur(X,Z)<-1.2)return[X,Z]}return[x,z]}

// ---- braseros, coffres
const local=(x,z)=>({x:X0+x,z:Z0+z,y:solA(X0+x,Z0+z)});
export const BRAS=[[-3.6,-2.6],[-13.5,-24.5],[20.5,-44.5],[4.8,-71],[-9.5,-102],[9.5,-102],[-9.5,-117],[9.5,-117]].map(([x,z],i)=>({...local(x,z),i,b:1}));
export const COFFRES=[{...local(0,-139.5),q:'tresor',r:0},{...local(-33,-34),q:'cache',r:1.3}];
const gard=()=>g.G.ents.find(e=>e.k=='ophion'&&!e.dead&&!e.gone),etat=()=>{const s=S();s.antre=s.antre||{};s.antre.feux=s.antre.feux||[];s.antre.v=s.antre.v||{};return s.antre};
export const DUREE=5;
export const vaincu=()=>{const a=etat();return a.mort!=null&&S().day-a.mort<DUREE};
const allume=b=>etat().feux.includes(b.i);
function majFeux(){const G=g.G;G.fires=G.fires.filter(f=>!f.b).concat(BRAS.filter(allume))}
export const pres_feu=(e,r=9.5)=>BRAS.some(b=>allume(b)&&dst(b,e)<r);
export function focus(tr){const G=g.G;if(G.sous){tr({x:X0,z:Z0+4.2},1.1,{k:'antre',sort:1,t:'Remonter à la surface'},-.1);
  for(const b of BRAS)if(!allume(b))tr(b,.6,{k:'bras',b,t:S().inv.torche?'Allumer le brasero':(S().inv.bois||0)>=3?'Allumer le brasero (3 bois)':'Brasero : il te faut une torche ou 3 bois'},-.3);
  for(const c of COFFRES)if(!vide(c))tr(c,.9,{k:'cofa',c,t:c.q=='tresor'&&!vaincu()?'Coffre scellé tant que le gardien vit':'Ouvrir le coffre'},-.4)}
 else tr(ENTREE,2.6,{k:'antre',t:`Entrer dans l'antre du serpent${S().p.l<8?' (niveau 8 conseillé)':''}`},-.1)}
const vide=c=>{const a=etat();return c.q=='tresor'?a.cof!=null&&a.cof===a.mort:a.cac!=null&&S().day-a.cac<DUREE};
export function agir(f){const G=g.G,s=S();if(f.k=='antre')return passe(!f.sort);
 if(f.k=='bras'){if(!s.inv.torche){if((s.inv.bois||0)<3){fx('no');G.ui.toast('Il te faut une torche ou 3 bois','mal');return}g.take({bois:3})}etat().feux.push(f.b.i);majFeux();fx('splash');g.chips(f.b.x,f.b.y+1.2,f.b.z,'#ffb13b',14,3);g.xp(4);return}
 const c=f.c,a=etat();if(c.q=='tresor'&&!vaincu()){fx('no');G.ui.toast('Le sceau ne cédera qu\'à la mort du gardien','mal');return}
 fx('level');for(let i=0;i<4;i++)g.chips(c.x,c.y+.9,c.z,i%2?'#efbe5c':'#6fe0d2',8,4);
 if(c.q=='tresor'){a.cof=a.mort;if(!s.st.croc){s.st.croc=1;g.give('croc',1);G.ui.toast('Croc d\'Ophion : une lame qui empoisonne à chaque coup','or')}else{const t=g.trouvaille(2);if(t)G.ui.toast(t,'or')}for(const [k,n]of[['bronze',14],['etain',6],['cuivre',8],['bandage',4]])g.give(k,n);g.xp(80)}
 else{a.cac=s.day;const t=g.trouvaille(1);if(t)G.ui.toast(t,'or');for(const [k,n]of[['bronze',5],['pavot',6],['bandage',3],['silex',12]])g.give(k,n);g.xp(40)}}
// passer d'un monde à l'autre : la troupe qui suit vient aussi
let enCours=0;
export function passe(entrer){const G=g.G,s=S();if(enCours)return;enCours=1;fx(entrer?'chute':'order');G.pause=true;G.ui.fade(()=>{enCours=0;G.pause=false;if(s.dead||!G.on)return;const p=s.p,L=g.allies().filter(e=>e.o.k=='suivre'&&!(e.down>0)&&dst(e,p)<60);
  if(entrer){p.x=X0;p.z=Z0+1.6;G.cam.yaw=p.yaw=Math.PI}else{p.x=ENTREE.x-Math.sin(ENTREE.a)*4.2;p.z=ENTREE.z-Math.cos(ENTREE.a)*4.2;G.cam.yaw=p.yaw=ENTREE.a+Math.PI}p.y=g.gy(p.x,p.z);G.vy=0;G.cam.py=null;G.cam.p=.2;
  for(const e of L){const [x,z]=entrer?pres(p.x,p.z-1,3.6):[p.x+rnd(-2.5,2.5),p.z+rnd(-2.5,2.5)];e.x=x;e.z=z;e.y=g.gy(x,z);e.foe=null}
  if(entrer&&!s.st.antre){s.st.antre=1;g.xp(60);G.ui.toast(s.inv.torche?'Un souffle froid remonte des profondeurs. Garde ta torche en main':'Il fait noir ici. Une torche t\'aiderait beaucoup','or')}change(entrer);g.save()})}

// ---- décor
let grp,flaq=[];const HALO=new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide});
const ico=(r,d=1)=>new T.IcosahedronGeometry(r,d),cone=(r,h,s=7)=>new T.ConeGeometry(r,h,s),cyl=(a,b,h,s=9)=>new T.CylinderGeometry(a,b,h,s);
function rond(coul){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),q=x.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,coul);q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
function roche(parts){const q=merge(parts),c=q.attributes.color.array;for(let i=0;i<c.length;i++)c[i]=Math.min(1,c[i]);return q}
function coque(){const n=(NX+1)*(NZ+1),P=[],C=[],ix=[],id=new Int32Array(n).fill(-1),r=rngOf(5);const V=(i,j)=>{const k=j*(NX+1)+i;if(id[k]>=0)return id[k];let x=A0+i,z=B0+j,d=D[k];const bx=x,bz=z,dehors=d>0;if(d>0){const e=.5,a=mur(X0+x+e,Z0+z)-mur(X0+x-e,Z0+z),b=mur(X0+x,Z0+z+e)-mur(X0+x,Z0+z-e),l=Math.hypot(a,b)||1,q=Math.min(d,1.5);x-=a/l*q;z-=b/l*q;d=0}
  const y=solA(X0+x,Z0+z),h=vout(d,x,z),v=.62+fbm(x*.12,z*.12)*.55,pr=Math.max(0,Math.min(1,-d*.5));P.push(X0+bx,dehors?F[k]:y,Z0+bz,X0+x+(d<0?(r()-.5)*.35:0),dehors?y-.45:y+h,Z0+z+(d<0?(r()-.5)*.35:0));C.push(v*(.8+.25*pr),v*(.72+.2*pr),v*(.62+.13*pr),v*.62,v*.66,v*.74);return id[k]=P.length/3-2};
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)for(const t of[[[i,j],[i,j+1],[i+1,j]],[[i,j+1],[i+1,j+1],[i+1,j]]])if(t.some(([a,b])=>D[b*(NX+1)+a]<0)){const [a,b,c]=t.map(q=>V(...q));ix.push(a,b,c,a+1,c+1,b+1)}
 const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('color',new T.Float32BufferAttribute(C,3));q.setIndex(ix);q.computeVertexNormals();return q}
export function creer(scene){if(!pret)calcule();grp=new T.Group();const m=new T.Mesh(coque(),RMAT);m.receiveShadow=true;grp.add(m);const r=rngOf(77),G=g.G,bloc=(x,z,R)=>{const q={x,z,y:solA(x,z),r:R,on:true,k:'_'};const k=Math.floor(x/8)+','+Math.floor(z/8);G.W.grid.has(k)||G.W.grid.set(k,[]);G.W.grid.get(k).push(q)};
 // concrétions, piliers de l'arène
 const pi=[],pic=(x,y,z,h,w,s)=>{for(const [k,q]of[[1,1],[.62,1.55],[.33,2]])pi.push([cone(w*k*1.15,h*q*.5,7),'#8d8a86',x+(r()-.5)*w*.3,y+s*h*q*.24,z+(r()-.5)*w*.3,s<0?Math.PI:0,r()*6])};
 for(let i=0,n=0;i<4000&&n<150;i++){const x=X0+A0+r()*NX,z=Z0+B0+r()*NZ,d=mur(x,z);if(d>-.5||d<-9)continue;const bas=d>-1.5&&r()<.6,h=.5+r()*(bas?1.3:1.9);if(bas){pic(x,solA(x,z)-.1,z,h,.2+h*.13,1);if(h>1.1)bloc(x,z,.35)}else pic(x,plafond(x,z)+.15,z,h,.14+h*.1,-1);n++}
 for(const a of[.6,2.55,3.75,5.7]){const x=ARENE.x+Math.cos(a)*13.6,z=ARENE.z+Math.sin(a)*13.6,y=solA(x,z),t=plafond(x,z)-y;pi.push([cyl(1.5,1.1,t*.55+.6,9),'#8d8a86',x,y+t*.78,z,.05,a],[cyl(.95,1.7,t*.55+.6,9),'#8d8a86',x,y+t*.24,z,-.04,a*2],[cyl(1.02,1,t*.4,9),'#8d8a86',x,y+t*.5,z]);bloc(x,z,1.45)}
 const pm=new T.Mesh(roche(pi),RMAT);pm.castShadow=pm.receiveShadow=true;grp.add(pm);
 // champignons et cristaux qui luisent, leur lueur au sol
 const ch=[],ha={b:[],v:[]};const lueur=(x,z,R,q)=>ha[q].push([x,solA(x,z)+.07,z,R]);
 const champ=(x,z,n)=>{for(let i=0;i<n;i++){const a=r()*6.3,d=r()*.8,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d,h=.18+r()*.55,y=solA(X,Z);ch.push([cyl(.025,.045,h,6),'#cfe6dc',X,y+h/2,Z],[new T.SphereGeometry(.1+h*.24,9,5,0,6.3,0,1.6),i%3?'#3fe0c4':'#8af0ff',X,y+h-.03,Z,0,0,0,1,.75,1])}lueur(x,z,1.9,'b')},crist=(x,z)=>{for(let i=0;i<5;i++){const a=i*1.3+r(),h=.5+r()*1;ch.push([cone(.1+h*.07,h,5),i%2?'#9b7bff':'#6f9bff',x+Math.cos(a)*.3,solA(x,z)+h*.42,z+Math.sin(a)*.3,Math.sin(a)*.45,0,-Math.cos(a)*.45])}lueur(x,z,2.2,'v')};
 for(let i=0,n=0;i<6000&&n<46;i++){const x=X0+A0+r()*NX,z=Z0+B0+r()*NZ,d=mur(x,z);if(d>-.8||d<-2.1)continue;if(Math.hypot(x-ARENE.x,z-ARENE.z)<21?r()<.6:0)continue;const s1=Math.hypot(x-X0+7,z-Z0+27)<13;s1||r()<.55?champ(x,z,3+r()*5|0):crist(x,z);n++}
 const cg=merge(ch),K=cg.attributes.color.array;for(let i=0;i<K.length;i++)K[i]*=.9;grp.add(new T.Mesh(cg,new T.MeshBasicMaterial({vertexColors:true})));
 for(const [q,c]of[['b','rgba(50,220,190,.5)'],['v','rgba(130,110,255,.5)']]){const mt=HALO.clone();mt.map=rond(c);const im=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),mt,ha[q].length),M=new T.Matrix4();ha[q].forEach((l,i)=>im.setMatrixAt(i,M.makeScale(l[3],1,l[3]).setPosition(l[0],l[1],l[2])));im.frustumCulled=false;grp.add(im)}
 // sortie : un puits de jour
 const jr=new T.Mesh(new T.CylinderGeometry(.9,2,9,18,1,true),HALO.clone());jr.material.map=(()=>{const c=document.createElement('canvas');c.width=4;c.height=64;const x=c.getContext('2d'),q=x.createLinearGradient(0,0,0,64);q.addColorStop(0,'rgba(190,220,255,.55)');q.addColorStop(1,'rgba(190,220,255,.0)');x.fillStyle=q;x.fillRect(0,0,4,64);return new T.CanvasTexture(c)})();jr.position.set(X0,solA(X0,Z0+4)+4.5,Z0+4.2);grp.add(jr);
 const ob=[],BR='#d09a3c',PI='#9a948a';for(const b of BRAS){ob.push([cyl(.2,.42,.75,8),PI,b.x,b.y+.36,b.z],[cyl(.62,.3,.32,14),BR,b.x,b.y+.86,b.z],[cyl(.5,.5,.06,12),'#2a211c',b.x,b.y+1,b.z]);bloc(b.x,b.z,.5)}
 const om=new T.Mesh(merge(ob),VMAT);om.castShadow=om.receiveShadow=true;grp.add(om);
 for(const c of COFFRES){const q=buildMesh('coffre');q.position.set(c.x,c.y,c.z);q.rotation.y=c.r;grp.add(q);bloc(c.x,c.z,.6)}
 grp.visible=false;scene.add(grp);
 // l'entrée, au pied de la montagne
 const e=ENTREE,y=H(e.x,e.z),en=new T.Group(),RO='#a29b8f',L=[[0,2.9,2.1,2.5],[-2.9,1.4,1,1.9],[2.9,1.4,1,1.9],[-2.6,3.6,1.8,1.7],[2.6,3.7,1.8,1.8],[0,4.7,2.7,2.1],[-4.3,.5,1.4,1.5],[4.3,.5,1.4,1.5]].map(([a,b,c,R],i)=>{const q=ico(R,2),p=q.attributes.position;for(let k=0;k<p.count;k++){const f=1+(fbm(p.getX(k)*.9+i*7,p.getY(k)*.9+p.getZ(k)*.7,3)-.45)*.7;p.setXYZ(k,p.getX(k)*f,p.getY(k)*f,p.getZ(k)*f)}return[q,RO,a,b+(i?0:1.9),c+.5,0,i]});
 const er=new T.Mesh(roche(L),RMAT);er.castShadow=er.receiveShadow=true;en.add(er);const tr=new T.Mesh(new T.CircleGeometry(1.75,20),new T.MeshBasicMaterial({color:'#050a0d'}));tr.scale.set(1,1.35,1);tr.position.set(0,1.25,.35);tr.rotation.y=Math.PI;en.add(tr);
 const col=[];for(const s of[-1,1]){col.push([cyl(.3,.36,3.2,14),'#efe8da',s*1.75,1.6,-.25],[cyl(.46,.34,.22,14),'#e9e0cf',s*1.75,3.25,-.25],[cyl(.45,.5,.25,14),'#e2d8c3',s*1.75,.1,-.25]);for(let i=0;i<26;i++){const a=i*.42*s;col.push([ico(.09+.03*Math.sin(i*.12),1),'#c79a3a',s*1.75+Math.cos(a)*.38,.35+i*.108,-.25+Math.sin(a)*.38])}}col.push([new T.BoxGeometry(4.6,.42,.8),'#efe8da',0,3.55,-.25],[new T.BoxGeometry(4.9,.14,.95),'#e2d8c3',0,3.82,-.25]);
 const cm=new T.Mesh(merge(col),VMAT);cm.castShadow=cm.receiveShadow=true;en.add(cm);en.position.set(e.x,y-.1,e.z);en.rotation.y=e.a;scene.add(en);
 for(const [a,b,R]of[[-2.9,1.6,1.9],[2.9,1.6,1.9],[0,1.7,1.5],[-4.3,1.8,1.5],[4.3,1.8,1.5]]){const c=Math.cos(e.a),s=Math.sin(e.a),x=e.x+a*c+b*s,z=e.z-a*s+b*c,k=Math.floor(x/8)+','+Math.floor(z/8),W=G.W;W.grid.has(k)||W.grid.set(k,[]);W.grid.get(k).push({x,z,y:H(x,z),r:R,on:true,k:'_'})}}

// ---- vie de la grotte
// une autre partie commence : on ressort sans bruit
export function raz(){enCours=0;if(g.G.sous)change(0);g.G.sous=0;if(ann)ann.visible=false}
function change(v){const G=g.G,W=G.W;G.sous=v?1:0;grp.visible=!!v;W.sky.visible=W.sea.visible=!v;for(const s of W.sols)s.visible=!v;const c=g.camera();c.far=v?120:1200;c.updateProjectionMatrix();majFeux();
 if(v)peuple();else{for(const e of G.ents)if(sous(e.x)&&e.fac!='ally')g.removeEnt(e);for(const f of flaq)g.retire(f.m);flaq=[]}}
function peuple(){const s=S(),a=etat(),n=s.antre.n||0;[[-11,-30],[-3,-34],[-14,-22],[22,-52],[13,-56],[19,-43],[1,-78],[-29,-30]].forEach(([x,z],i)=>{if(a.v[i]!=null&&s.day-a.v[i]<2)return;const p=local(x,z);if(!g.G.ents.some(e=>e.vi===i&&!e.dead&&!e.gone))g.spawn('vipere',p.x,p.z,{l:3+n*2+(i>2?1:0)+(i>5?1:0),vi:i,hx:p.x,hz:p.z})});
 if(!vaincu()&&!gard()){if(a.mort!=null&&a.rev!==a.mort){a.rev=a.mort;a.feux=a.feux.filter(i=>i<4);majFeux()}g.spawn('ophion',ARENE.x,ARENE.z-6,{l:1+n*3,nm:' ',yaw:0,dor:1})}}
export function pas(dt){const G=g.G,s=S(),v=sous(s.p.x)?1:0;if(!!G.sous!=!!v)change(v);if(!v)return;
 for(const f of flaq){f.t-=dt;const k=Math.min(1,f.t,(6.5-f.t)*4);f.m.scale.set(1.7*Math.max(.05,k),1,1.7*Math.max(.05,k));if(f.t<=0){g.retire(f.m);continue}if(Math.hypot(s.p.x-f.x,s.p.z-f.z)<1.6&&s.p.y<f.y+.5&&!(s.p.roll>0))venin(s.p,1.5);for(const e of G.ents)if(e.fac=='ally'&&!e.dead&&!(e.down>0)&&dst(e,f)<1.6)venin(e,1.2)}flaq=flaq.filter(f=>f.t>0)}
const VERT=new T.MeshBasicMaterial({color:'#7be04a',transparent:true,opacity:.55,depthWrite:false});
export function flaque(x,z){if(mur(x,z)>-.4)return;const m=new T.Mesh(new T.CircleGeometry(1,18).rotateX(-Math.PI/2),VERT),y=solA(x,z);m.position.set(x,y+.12,z);g.ajoute(m);flaq.push({x,z,y,m,t:6.5});g.chips(x,y+.2,z,'#8df05a',8,2.5);fx('splash',Math.hypot(x-S().p.x,z-S().p.z))}
// venin : une durée, qui ne se cumule pas
export function venin(o,t){if(o===S().p){if(!(o.ven>0)&&!(g.G.ditV>performance.now())){g.G.ditV=performance.now()+30000;g.G.ui.toast('Empoisonné ! Un bandage arrête le venin','mal')}o.ven=Math.max(o.ven||0,t*2)}else o.ven=Math.max(o.ven||0,t*2)}
export function stepVenin(dt){const p=S().p;if(p.ven>0&&!S().dead){p.ven-=dt;p.noReg=1;p.hp-=2.6*dt;if(Math.random()<dt*3)g.chips(p.x,p.y+1.2,p.z,'#8df05a',1,1);if(p.hp<=0){p.hp=0;p.ven=0;g.dieP()}}
 for(const e of g.G.ents)if(e.ven>0&&!e.dead&&!(e.down>0)){e.ven-=dt;e.vt=(e.vt||0)+dt;if(e.vt>.6){e.vt=0;const q=e.fac=='ally'?3:Math.min(14,5+e.max*.004);if(e.hp-q>0){e.hp-=q;e.hurtT=1;g.G.ui.num(e,Math.round(q),'#8df05a')}else{e.ven=0;g.hurt(e,q+1,e.venS||null)}}}}

// ---- le gardien
export function songe(e){const G=g.G,p=S().p,d=dst(p,ARENE);e.arm=pres_feu(e)?.1:.62;if(e.R)e.R.dur=e.arm>.3;
 if(e.dor){if(!S().dead&&(d<16.5||e.hp<e.max)){e.dor=0;fx('roar');G.shake=.6;G.ui.toast('Ophion s\'éveille. Ses écailles craignent le feu : allume les braseros','mal')}else{e.foe=null;return true}}
 e.ang=20;const L=[p,...G.ents].filter(o=>(o===p?!S().dead&&!(G.wake>0):o.fac=='ally'&&!o.dead&&!(o.down>0))&&dst(o,ARENE)<ARENE.r+3).sort((a,b)=>dst(a,e)-(a.k=='hoplite'?5:0)-dst(b,e)+(b.k=='hoplite'?5:0));e.foe=L[0]||null;if(!e.foe)e.goal={x:e.hx,z:e.hz,r:2,run:1};return true}
let ann=null;const ANN=new T.MeshBasicMaterial({color:'#ff5a3a',transparent:true,opacity:.35,depthWrite:false,side:T.DoubleSide});
export function gardien(e,t,d,dt){const G=g.G,p=S().p,ph=e.hp<e.max*.34?2:e.hp<e.max*.67?1:0;e.bt=(e.bt??3.5)-dt;
 if(ph>(e.ph||0)){e.ph=ph;fx('roar');G.shake=.7;const a=etat(),z=a.feux.filter(i=>i>3);a.feux=a.feux.filter(i=>i<4);majFeux();for(const i of z)g.chips(BRAS[i].x,BRAS[i].y+1.2,BRAS[i].z,'#555',12,3);G.ui.toast(z.length?'Son souffle éteint les braseros ! Rallume-les':'Ophion appelle sa couvée !','mal');for(let i=0;i<2+ph;i++){const [x,q]=pres(ARENE.x,ARENE.z,14);g.spawn('vipere',x,q,{l:3+(S().antre.n||0)*2,ang:20,hx:x,hz:q})}e.bt=2;return}
 // coup de queue : le sol rougit, puis tout ce qui touche terre est balayé
 if(e.bal>0||e.cra>0)e.cd=Math.max(e.cd,.5);if(e.bal>0){e.bal-=dt;if(!ann){ann=new T.Mesh(new T.RingGeometry(.92,1,48).rotateX(-Math.PI/2),ANN);const f=new T.Mesh(new T.CircleGeometry(1,40).rotateX(-Math.PI/2),ANN.clone());f.material.opacity=.16;ann.add(f);g.ajoute(ann)}ann.visible=true;ann.position.set(e.x,e.y+.14,e.z);const k=Math.min(1,1.25-e.bal);ann.scale.set(7.4*k,1,7.4*k);e.R.tour=1-e.bal/1.25;
  if(e.bal<=0){ann.visible=false;e.R.tour=0;fx('slam');G.shake=.5;for(const o of[p,...G.ents])if(o!==e&&(o===p||o.fac=='ally')&&dst(o,e)<7.4+(o.rad||.3)*.5&&o.y<e.y+.75&&!(o.down>0)&&!o.dead)g.hurt(o,g.dmE(e)*.85,e);for(let i=0;i<18;i++){const a=i*.35;g.chips(e.x+Math.cos(a)*6,e.y+.2,e.z+Math.sin(a)*6,'#8d8a86',2,2.5)}}return}
 // crachat : trois jets, dont les flaques restent
 if(e.cra>0){e.cra-=dt;if((e.ct=(e.ct||0)-dt)<=0){e.ct=.34;const q=e.R.gueule||{x:e.x,y:e.y+2.4,z:e.z},v=t===p?(G.pv||0)*.5:0,a=G.mdir||0;g.shoot(e,q.x,q.y,q.z,{x:t.x+Math.sin(a)*v+rnd(-1,1),y:t.y+.4,z:t.z+Math.cos(a)*v+rnd(-1,1)},19,g.dmE(e)*.45,0,'venin')}return}
 if(e.bt<=0&&e.atk<0){e.bt=[5.4,4.6,3.7][ph];if(d>6.5||Math.random()<.35){e.cra=1;e.ct=0;e.R.crache=1;fx('grogne')}else{e.bal=1.25;fx('grogne')}}}
export const fige=e=>e.bal>0||e.cra>0;
export function mort(e){const G=g.G,s=S(),a=etat();if(e.k=='vipere'){if(e.vi!=null)a.v[e.vi]=s.day;return}if(ann)ann.visible=false;a.mort=s.day;a.n=(a.n||0)+1;s.st.oph=1;fx('level');G.shake=.8;G.ui.toast('Ophion est vaincu ! Son coffre s\'est ouvert, derrière l\'arène','or');for(const o of G.ents)if(o.k=='vipere'&&!o.dead)g.hurt(o,9999,null);g.save()}
// où montrer, sur l'île, ce qui se trouve sous terre
export const repere=q=>sous(q.x)?{...q,x:ENTREE.x,z:ENTREE.z}:q;
export const connu=()=>!!S().st.antre||g.seen(ENTREE.x,ENTREE.z);
export const cibles=()=>[{t:'Sortie',x:X0,z:Z0+4.2,c:'moi',d:1},vaincu()?(vide(COFFRES[0])?null:{t:'Coffre',x:COFFRES[0].x,z:COFFRES[0].z,c:'or',d:1}):{t:'Gardien',x:ARENE.x,z:ARENE.z,c:'mal',d:1}].filter(Boolean);
// la lumière du dessous : ni ciel ni soleil, le noir vite, et ce que donnent les flammes
export function ciel(scene,hemi,soleil){const f=scene.fog;f.near=5;f.far=58;f.color.set('#0a1a20');soleil.intensity=.42;soleil.color.set('#7fc7d8');hemi.intensity=.95;hemi.color.set('#7fb0c0');hemi.groundColor.set('#33413a')}
// un coup d'épée ou une flèche peut toucher le corps, pas seulement la tête
export const corps=(e,x,z)=>e.k=='ophion'?proche(e.R,x,z):null;
// on ne traverse pas le grand serpent
export function heurte(p,r){if(!g.G.sous||p.roll>0)return;const e=gard();if(!e)return;const [d,c]=proche(e.R,p.x,p.z);if(c&&d<r&&p.y<c.y+.5){const l=Math.hypot(p.x-c.x,p.z-c.z)||1,q=Math.min(.25,r-d);p.x+=(p.x-c.x)/l*q;p.z+=(p.z-c.z)/l*q}}
