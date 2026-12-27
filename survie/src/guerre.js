// La guerre en mer : tirs, éperon, équipages, navires ennemis, débarquements, et alliés qui viennent ou qui appellent.
// (importé par game.js et réciproquement : rien ici ne touche à game.js avant le premier appel)
import {ITEMS,DAY} from './data.js';
import {H,PLACES,SPAWN} from './world.js';
import {itemMesh,buildMesh} from './models.js';
import {fx} from './snd.js';
import {monde} from './terre3.js';
import * as VI from './villages.js';
import * as CT from './cites.js';
import * as NA from './navire.js';
import * as LA from './large.js';
import * as ZO from './zones2.js';
import * as g from './game.js';
const dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),S=()=>g.S,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,vif=e=>!e.dead&&!e.gone,dit=(t,c)=>g.G.ui.toast(t,c),mod=a=>Math.atan2(Math.sin(a),Math.cos(a));
const tour=(a,b,m)=>a+clamp(mod(b-a),-m,m),nom=n=>LA.nomNef(n,1);
let tirs=[],cd=0,cdE=0,feuT=0,engT=0,batT=0,rfJ=0,desc=null,t1=0,averti={};
// ---- qui est l'ennemi de qui
const nous=()=>{const n=S().nav;return n?.on?n:null};
export const pvMax=n=>n.pm??(n.pm=LA.GENRES[n.k].pv+(n.k=='x'||n.desc?clamp(S().p.l,8,24)*20:0)),pv=n=>n.pv??pvMax(n);
export const hostile=n=>!n.visi&&!n.al&&!n.coule&&!(n.hors>S().day)&&(n.k=='x'||!!n.desc||n.hos>g.now()||n.k=='g'&&VI.palier(n.v)<1);
const flotteE=()=>LA.navires().filter(hostile),proie=(p,r)=>{let b=r,o=null;for(const n of flotteE()){const d=dst(n,p);if(d<b){b=d;o=n}}return o};
export const combat=()=>engT>g.now();
export const engage=n=>{engT=g.now()+9;if(n)n.vuT=g.now()+12};
// ---- l'équipage : les bras rament, les tireurs tirent
const equipe=()=>NA.bord().filter(e=>!(e.down>0)),tireurs=()=>equipe().filter(e=>e.d.rng>12&&e.d.dmg);
export const rames=()=>1+Math.min(.3,equipe().length*.03);
export const pret=()=>g.now()>cd;
const PORTEE=78;
// la cible la plus évidente devant toi : au doigt comme à la souris, on vise un navire, pas un pixel
function vise(){const n=nous(),y=g.G.cam.yaw;let b=.5,o=null;for(const q of LA.navires()){if(q.coule||q.hors>S().day||q.al)continue;const d=dst(q,n);if(d>PORTEE+8)continue;const a=Math.abs(mod(Math.atan2(q.x-n.x,q.z-n.z)-y))+(hostile(q)?0:.18);if(a<b){b=a;o=q}}return o}
function lance(o,x,y,z,to,v,k,d){const dx=to.x-x,dy=to.y-y,dz=to.z-z,t=Math.hypot(dx,dz)/v||.1,m=itemMesh(k);m.scale.setScalar(k=='carreau'?1.5:k=='pierre'?.35:1);g.ajoute(m);tirs.push({x,y,z,vx:dx/t,vz:dz/t,vy:dy/t+5*t,m,t:0,k,d,...o})}
const devant=(q,x,z,v)=>{const t=Math.hypot(q.x-x,q.z-z)/v,vi=q.vi??NA.vitesse();return{x:q.x+Math.sin(q.yaw)*vi*t,z:q.z+Math.cos(q.yaw)*vi*t,y:1.1}};
export function tire(){const n=nous(),p=S().p,q=NA.type(n);if(!pret()||S().dead)return;const c=vise(),y=g.G.cam.yaw;
 let k='carreau',d=70+p.l*4,v=52,re=2.4;if(!q.bal){const a=S().inv.arc&&['flecheo','fleche','flechep'].find(k=>S().inv[k]);if(!a){cd=g.now()+1;fx('no');dit(S().inv.arc?'Plus de flèches':'Pour tirer depuis le pont, il te faut un arc et des flèches, ou une trière et sa baliste','mal');return}g.take({[a]:1});k=a=='flechep'?'fleche':a;d=16+p.l*1.2+(a=='flecheo'?8:0);v=46;re=1}
 cd=g.now()+re;const a=q.bal||0,x=n.x+Math.sin(n.yaw)*(a||q.q)+Math.sin(y)*1.2,z=n.z+Math.cos(n.yaw)*(a||q.q)+Math.cos(y)*1.2,to=c?devant(c,x,z,v):{x:x+Math.sin(y)*55,z:z+Math.cos(y)*55,y:0};lance({moi:1},x,q.bal?1.9:1.7+q.h,z,to,v,k,d);fx(q.bal?'claque':'shot');if(q.bal){g.G.shake=.16;g.G.ui.vibre(26)}if(c&&hostile(c))engage(c)}
// une flèche touche une coque : un ovale à la taille du navire
const dans=(n,x,z,hl,hw)=>{const dx=x-n.x,dz=z-n.z,a=Math.sin(n.yaw),b=Math.cos(n.yaw),v=(dx*a+dz*b)/hl,u=(dx*b-dz*a)/hw;return u*u+v*v<1};
function vole(dt){for(const s of tirs){s.t+=dt;s.vy-=10*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.m.position.set(s.x,s.y,s.z);s.m.rotation.set(Math.PI/2-Math.atan2(s.vy,Math.hypot(s.vx,s.vz)),Math.atan2(s.vx,s.vz),0,'YXZ');
  if(s.y<2.6){if(s.moi||s.al){for(const n of LA.navires())if(!n.coule&&!n.al&&!(n.hors>S().day)&&!(s.al&&!hostile(n))){const q=LA.GENRES[n.k];if(dans(n,s.x,s.z,q.hl+.3,q.hw+.4)){s.f=1;g.chips(s.x,s.y,s.z,'#96683d',s.k=='carreau'?14:5,2.6);fx('bois',dst(n,S().p));blesse(n,s.d,s.moi);break}}}
   else{const n=nous(),q=n&&NA.type(n);if(n&&dans(n,s.x,s.z,q.hl+.2,q.hw+.3)){s.f=1;g.chips(s.x,s.y,s.z,'#96683d',5,2.4);subit(s.d);if(Math.random()<.22)g.blesseP(s.d*.35)}else for(const a of LA.navires())if(a.al&&!a.coule&&dans(a,s.x,s.z,5.5,1.8)){s.f=1;a.pv=pv(a)-s.d*.5;g.chips(s.x,s.y,s.z,'#96683d',4,2);if(a.pv<=0)coule(a);break}}}
  if(!s.f&&(s.y<0||s.t>5)){s.f=1;if(s.y<0)g.chips(s.x,.1,s.z,'#eaf7fb',4,1.8)}if(s.f)g.retire(s.m)}tirs=tirs.filter(s=>!s.f)}
// ---- dégâts
export function blesse(n,d,moi){if(n.coule)return;if(moi&&!hostile(n)&&!n.visi){if(!(averti[n.v]>g.now())){averti[n.v]=g.now()+25;VI.bouge(n.v,-6);dit(`${LA.nomNef(n)} : ils te font signe d'arrêter. Un autre tir et c'est la guerre`,'mal');n.arret=0;return}VI.bouge(n.v,LA.GENRES[n.k].r*.6);fache(n)}
 if(n.visi)return;if(moi)engage(n);n.fuit=g.now()+20;n.arret=0;n.pv=pv(n)-d;n.par=moi?1:n.par;if(n.pv<=0)coule(n)}
// un navire attaqué appelle les patrouilles de sa cité
function fache(n){n.hos=g.now()+120;for(const o of LA.navires())if(o.v==n.v&&o.k=='g'&&!o.al)o.hos=g.now()+120}
export function coule(n,pris){if(n.coule)return;n.coule=g.now();n.vi=0;const moi=n.par||pris;if(n.al){dit(`${LA.nomNef(n)} sombre !`,'mal');return}if(!moi)return;fx('slam',dst(n,S().p));fx('splash',dst(n,S().p));
 const e=S(),x=n.k=='x'||n.desc;if(!pris){const L=LA.cargaison(n),c=NA.cale(nous()||NA.bateau(80)),o=[];for(const k in L){const q=Math.ceil(L[k]/2);if(c)c.inv[k]=(c.inv[k]||0)+q;else g.give(k,q);o.push(`${q} ${ITEMS[k].n.toLowerCase()}`)}g.give('drachme',n.k=='p'?8:x?50:40);dit(`${LA.nomNef(n)} envoyé${n.k=='g'||n.k=='p'?'e':''} par le fond. Repêché : ${o.join(', ')}`,'or')}
 g.xp(n.k=='p'?40:x?150:120);e.st.nefc=(e.st.nefc||0)+1;if(n.k=='x'){e.st.pir=(e.st.pir||0)+1;for(const id of CT.CITES)if(VI.vil(id).vu&&!VI.vil(id).gu)VI.bouge(id,3)}else if(!n.desc&&!pris)VI.bouge(n.v,LA.GENRES[n.k].r)}
export function subit(d){const n=nous();if(!n)return;engage();n.pv=NA.sante(n)-d;fx('bois');g.G.shake=Math.max(g.G.shake||0,.12);const r=n.pv/NA.type(n).pv;if(r<.35&&!(n.al35>g.now())){n.al35=g.now()+20;dit('Ta coque prend l\'eau : éloigne-toi, tes compagnons la répareront','mal')}if(n.pv<=0)naufrage(n)}
// sans ponton, on se réveille sur la plage du départ, le bateau échoué tout près
function cote(){const Q=SPAWN;for(let r=4;r<200;r+=2)for(let i=0;i<32;i++){const a=i*.1963,s=Math.sin(a),c=Math.cos(a),x=Q.x+s*r,z=Q.z+c*r;if([-5,0,5].every(k=>H(x+s*k,z+c*k)<-1&&H(x+c*k,z-s*k)<-1)){let q=r;while(q>0&&H(Q.x+s*q,Q.z+c*q)<.7)q--;return{x:Q.x+s*q,z:Q.z+c*q,b:{x,z,yaw:a}}}}return{x:Q.x,z:Q.z,b:{}}}
// couler n'est pas mourir : on se réveille au ponton, le bateau endormi et la cale vide
function naufrage(n){const G=g.G,p=S().p;n.pv=1;fx('slam');fx('splash');engT=0;for(const s of tirs)g.retire(s.m);tirs=[];G.pause=true;G.ui.fade(()=>{G.pause=false;if(!G.on||S().dead)return;const L=NA.bord();n.on=0;n.inv={};n.pv=Math.round(NA.type(n).pv*.25);NA.freine(0);const po=NA.pontons().sort((a,b)=>dst(a,n)-dst(b,n))[0],c=po?{x:po.x-Math.sin(po.r)*2.5,z:po.z-Math.cos(po.r)*2.5}:cote();
  Object.assign(n,po?NA.mouillage(po,0,n.k,n):c.b);p.x=c.x;p.z=c.z;p.y=g.gy(c.x,c.z,30);p.hp=Math.max(p.hp*.5,20);G.vy=0;G.cam.py=null;L.forEach((e,i)=>{e.abord=0;e.o={k:'suivre'};e.x=c.x+Math.cos(i*2.4)*2;e.z=c.z+Math.sin(i*2.4)*2;e.y=g.gy(e.x,e.z,30);e.hp=Math.max(e.max*.3,e.hp*.6);e.R.assis=0});NA.reprend();dit('Ton bateau a sombré. Des pêcheurs vous ont ramenés à terre, mais la cale est perdue','mal');g.save()})}
// ---- l'éperon : il faut de l'élan, et la proue la première
let chT=0;
export function choc(n,vit){if(g.now()<chT)return Math.min(vit,1.5);const m=nous(),q=NA.type(m),a=Math.atan2(n.x-m.x,n.z-m.z),face=Math.cos(mod(a-m.yaw));if(vit<5||face<.55)return Math.min(vit,2);chT=g.now()+2;
 if(!hostile(n)&&!(averti[n.v]>g.now())&&vit<9){fx('bois');g.G.shake=.2;return-2}
 const d=(vit-3)*11*q.ep*(.8+.2*Math.abs(Math.sin(n.yaw-m.yaw)))*(1+S().p.l*.02);n.x+=Math.sin(a)*1.2;n.z+=Math.cos(a)*1.2;n.vi*=.3;fx('slam');g.G.shake=.45;g.G.ui.vibre(60);g.chips((n.x+m.x)/2,.8,(n.z+m.z)/2,'#96683d',22,4);S().st.eper=(S().st.eper||0)+1;subit(d*.16/q.ep);blesse(n,d,1);if(!n.coule&&hostile(n))dit(d>pvMax(n)*.4?'Coup d\'éperon en plein flanc !':'Coup d\'éperon !','or');return-3.5}
// ---- la manœuvre d'un navire de guerre : il approche, puis tourne autour de sa proie en tirant
const libre=(n,x,z)=>H(x,z)<-1.2&&Math.abs(z)<826&&x<425&&!LA.navires().some(o=>o!==n&&!o.coule&&!(o.hors>S().day)&&Math.hypot(o.x-x,o.z-z)<8&&Math.hypot(o.x-x,o.z-z)<dst(o,n));
function cap(n,y){for(const q of[0,.4,-.4,.8,-.8,1.3,-1.3,1.9,-1.9,2.6])if([7,14].every(d=>libre(n,n.x+Math.sin(y+q)*d,n.z+Math.cos(y+q)*d)))return y+q;return n.yaw+.6}
function vire(n,q,dt,v){const d=dst(n,q),a=Math.atan2(q.x-n.x,q.z-n.z);if(!n.sens)n.sens=Math.random()<.5?1:-1;const y=cap(n,d>30?a:d<17?a+n.sens*2.1:a+n.sens*1.45);n.quai=0;n.vi=lerp(n.vi,v*(d>45?1.2:.75),Math.min(1,dt*.6));n.yaw=tour(n.yaw,y,dt*(.4+n.vi*.05));const x=n.x+Math.sin(n.yaw)*n.vi*dt,z=n.z+Math.cos(n.yaw)*n.vi*dt;if(H(x,z)<-1&&libre(n,x,z)){n.x=x;n.z=z}else n.vi*=.9}
function salve(n,q,dt,al){if((n.tT=(n.tT??rnd(1,2.5))-dt)>0||dst(n,q)>46)return;n.tT=rnd(3.2,4.4);const l=n.k=='x'||n.desc?clamp(S().p.l,8,24):LA.GENRES[n.k].l,k=n.desc||n.siege?3:n.k=='x'?2:3;for(let i=0;i<k;i++){const c=devant(q,n.x,n.z,36),e=dst(n,q)*.045;lance({al},n.x+Math.sin(n.yaw)*(i*2-2),2,n.z+Math.cos(n.yaw)*(i*2-2),{x:c.x+rnd(-e,e),y:.9,z:c.z+rnd(-e,e)},36,'fleche',6+l*.55)}fx('shot',dst(n,S().p))}
// renvoie vrai si la guerre décide du cap à la place de la route
export function mene(n,dt){if(n.k=='m'||n.k=='p'||n.visi)return false;const m=nous();
 if(n.al){const q=proie(n,240);if(q){n.finT=0;vire(n,q,dt,9.5);salve(n,q,dt,1);return true}n.finT=(n.finT||0)+dt;if(n.finT>14&&(!m||dst(n,m)>90||n.finT>40))n.parti=1;const a=m&&n.finT<14?Math.atan2(m.x-n.x,m.z-n.z):Math.atan2(n.x,n.z);n.yaw=tour(n.yaw,cap(n,a),dt*.6);n.vi=lerp(n.vi,m&&n.finT<14&&dst(n,m)<30?0:8,Math.min(1,dt*.5));const x=n.x+Math.sin(n.yaw)*n.vi*dt,z=n.z+Math.cos(n.yaw)*n.vi*dt;if(H(x,z)<-1){n.x=x;n.z=z}return true}
 if(!hostile(n)){if(n.eng){n.eng=0;LA.reroute(n)}return false}
 let c=null,b=n.eng?250:n.siege?150:n.k=='x'?105:130;if(m&&!S().dead){const d=dst(n,m);if(d<b){b=d;c=m}}for(const o of LA.navires())if(o.al&&!o.coule){const d=dst(n,o);if(d<b){b=d;c=o}}
 if(!c){if(n.eng){n.eng=0;if(!n.desc)LA.reroute(n)}return false}
 if(c===m){if(b<95)engage(n);if(!n.eng&&b<150){fx('horn');dit(n.k=='x'?'Des pirates te prennent en chasse !':`${LA.nomNef(n)} t'attaque !`,'mal')}}n.eng=1;salve(n,c,dt,0);if(n.desc&&!n.escorte)return false;vire(n,c,dt,n.k=='x'?9.5:10);return true}
// ---- à chaque pas : ce que fait ton équipage
function equipage(dt){const n=nous();if(!n)return;if((feuT-=dt)<=0){feuT=2.3;const q=proie(n,PORTEE*.62);if(q){const T=tireurs(),y=NA.type(n);T.slice(0,8).forEach((e,i)=>{const [u,v]=y.b[(e.abord-1)%y.b.length],a=Math.sin(n.yaw),b=Math.cos(n.yaw),x=n.x+b*u+a*v,z=n.z-a*u+b*v,c=devant(q,x,z,42),r=dst(n,q)*.03;lance({moi:1},x,1.7,z,{x:c.x+rnd(-r,r),y:1,z:c.z+rnd(-r,r)},42,e.k=='frondeur'?'pierre':'fleche',8+g.dmE(e)*.3)});if(T.length){fx('shot');engage(q);for(const e of T)g.uxp(e,1)}}}
 if(combat()){batT+=dt;if(batT>9)renfort(n)}else batT=0}
// un allié du large vient à ton secours, une fois par demi-journée
export function renfort(n){const j=S().day+S().t/DAY;if(j<rfJ)return;const A=CT.CITES.filter(id=>VI.vil(id).al);if(!A.length)return;const v=A[Math.random()*A.length|0];for(let i=0;i<24;i++){const a=rnd(0,6.28),x=n.x+Math.sin(a)*135,z=n.z+Math.cos(a)*135;if(!libre({x:1e5,z:0},x,z)||H((x+n.x)/2,(z+n.z)/2)>-1.2)continue;rfJ=j+.5;LA.lance({k:'g',v,x,z,yaw:a+Math.PI,al:1,vi:8});fx('cor');dit(`Un navire ${VI.VILS[v].de} vient à ton secours !`,'or');return}}
// ---- débarquement : une cité en guerre envoie un ou deux navires vers ton île
const etendard=()=>g.G.structs.find(s=>s.k=='etendard'&&!ZO.sur(s.x));
export function descente(id){const c=etendard(),o=c&&LA.accostage(c);if(!o)return null;const n0=S().p.l>=13?2:1,L=[],F={x:o.m.x+Math.sin(o.b.a)*o.b.n,z:o.m.z+Math.cos(o.b.a)*o.b.n},cx=Math.cos(o.b.a),sz=-Math.sin(o.b.a);desc={id,o,L,c:{x:c.x,z:c.z},la:0,sold:[]};
 for(let i=0;i<n0;i++){const s=monde(id,i*22-10,150),e=i*(H(o.m.x+cx*12,o.m.z+sz*12)<-1.1?12:-12),n=LA.lance({k:'g',v:id,desc:1,x:s.x,z:s.z,yaw:0,vi:6,escorte:0});n.P=[...LA.route(s,F),{x:o.m.x+cx*e+Math.sin(o.b.a)*20,z:o.m.z+sz*e+Math.cos(o.b.a)*20},{x:o.m.x+cx*e,z:o.m.z+sz*e,yaw:o.m.yaw,fin:1}];n.arrive=()=>debarque(n);n.att=32+i*3;L.push(n)}
 fx('horn');dit(`${n0>1?'Deux navires':'Un navire'} ${VI.VILS[id].de} ${n0>1?'font':'fait'} voile vers ton île. Intercepte-${n0>1?'les':'le'} en mer, ou attends-${n0>1?'les':'le'} sur la plage`,'mal');return desc}
function debarque(n){const D=desc,G=g.G;if(!D)return;const V=VI.VILS[D.id],q=D.o.q,l=clamp(Math.round(S().p.l*.75),4,V.l+3);n.att=1e9;const un=!D.la;D.la=1;for(let i=0;i<3;i++){const e=g.spawn(V.g[i],q.x+rnd(-2.5,2.5),q.z+rnd(-2.5,2.5),{fac:'bandit',vil:D.id,raid:1,l});e.d={...e.d,k:'garde',n:`Soldat ${V.de}`,agg:22,loot:{bronze:2,bandage:1}};D.sold.push(e)}
 if(!G.raid)G.raid={k:'voisins',m:buildMesh('banc').clear(),L:[],n:0,x:q.x,z:q.z,vole:0,d:1};if(G.raid.d){G.raid.m.visible=false}G.raid.L.push(...D.sold.filter(e=>!G.raid.L.includes(e)));G.raid.n=G.raid.L.length;if(un){fx('horn');dit(`Les soldats ${V.de} débarquent et marchent sur ton camp !`,'mal');VI.renforts(D.c)}}
function suisDesc(){const D=desc;if(!D){const t=S().t;if(S().dead||g.G.raid||g.G.assaut||g.G.sous||ZO.ici()||t<DAY*.14||t>DAY*.5)return;const c=etendard();if(!c||dst(c,S().p)>(nous()?750:230))return;for(const id of CT.CITES){const v=VI.vil(id);if(v.gu&&S().day>=(v.att||0)){if(descente(id))return}}return}
 const L=D.L.filter(n=>!n.coule),R=D.sold.filter(vif),v=VI.vil(D.id),clos=()=>{v.att=S().day+4;for(const n of D.L)if(!n.coule){n.desc=0;n.hos=0;n.al=0;n.fuite=1;n.quai=0;n.att=0;n.P=[{x:D.o.m.x+Math.sin(D.o.b.a)*D.o.b.n,z:D.o.m.z+Math.cos(D.o.b.a)*D.o.b.n,sort:1}]}desc=null;g.save()};
 if(!D.la&&!L.length){S().st.desc=(S().st.desc||0)+1;g.xp(160);fx('level');dit('Le débarquement est arrêté en mer. Personne n\'a touché ta plage','or');return clos()}
 if(!D.la&&!v.gu)return clos();if(D.la&&!R.length&&!L.some(n=>n.P.length)){if(D.sold.filter(e=>e.dead).length>=D.sold.length/2)S().st.desc=(S().st.desc||0)+1;return clos()}
 D.t=(D.t||0)+.5;if(D.t>420&&!D.la)clos()}
// ---- le port d'un allié assiégé : des pirates à chasser avant le soir
function siege(){const e=S().large;if(!e)return;const p=S().p,a=e.sg;
 if(!a){if(S().dead||S().day<(e.sj||0)||g.G.raid||g.G.assaut||desc||VI.etat().ap||VI.etat().sv||S().t<DAY*.1||S().t>DAY*.42||!S().nav)return;const A=CT.CITES.filter(id=>VI.vil(id).al&&dst(p,PLACES[id])>300);if(!A.length)return;if(!e.sj){e.sj=S().day+2;return}const v=A[S().day%A.length];e.sg={v,fin:g.now()+DAY*.55,n:S().p.l>=14?3:2};fx('horn');dit(`Le port ${VI.VILS[v].de} est assiégé par des pirates ! Tes alliés t'appellent`,'mal');return}
 const V=VI.VILS[a.v],L=LA.navires().filter(n=>n.siege),fin=ok=>{e.sg=null;e.sj=S().day+4;for(const n of L)if(!n.coule)n.parti=1;if(VI.vil(a.v).al)VI.bouge(a.v,ok?16:-14);if(ok){S().st.sieg=(S().st.sieg||0)+1;g.give('drachme',150);g.xp(220);fx('level');dit(`Le port ${V.de} est libre ! La cité t'offre 150 drachmes`,'or')}else dit(`Tu n'es pas venu : le port ${V.de} a souffert`,'mal');g.save()};
 if(!VI.vil(a.v).al){e.sg=null;for(const n of L)n.parti=1;return}const q=monde(a.v,0,150);
 if(!a.la&&dst(p,q)<300){a.la=1;for(let i=0;i<a.n;i++){const s=monde(a.v,(i-(a.n-1)/2)*34,135+i%2*22);LA.lance({k:'x',v:a.v,siege:1,x:s.x,z:s.z,yaw:rnd(0,6),vi:3,R0:q})}const s=monde(a.v,60,125);LA.lance({k:'g',v:a.v,al:1,x:s.x,z:s.z,yaw:0,vi:4});dit('Les voilà : coule-les ou monte à l\'abordage !','mal')}
 else if(a.la&&!L.some(n=>!n.coule)){if(L.length||a.nb)return fin(1);a.la=0}else if(a.la){a.nb=1;if(dst(p,q)>620){for(const n of L)n.parti=1;a.la=0;a.nb=0}}
 if(g.now()>a.fin&&!(a.la&&dst(p,q)<330))fin(0)}
export const ligne=()=>{const a=S().large?.sg;if(a)return{t:`Port ${VI.VILS[a.v].de} assiégé : ${Math.max(1,Math.ceil((a.fin-g.now())/60))} min`,c:monde(a.v,0,140)};if(desc&&!desc.la)return{t:`Débarquement ${VI.VILS[desc.id].de}`,c:desc.L.find(n=>!n.coule)||desc.c};return null};
export function reperes(){const M=[],p=S().p,a=S().large?.sg;if(a&&!ZO.ici()){const q=monde(a.v,0,140);if(dst(q,p)>120)M.push({t:'Port assiégé',x:q.x,z:q.z,c:'sos',d:1,pr:0})}if(desc&&!desc.la)for(const n of desc.L)if(!n.coule)M.push({t:'Ennemis',x:n.x,z:n.z,c:'mal',d:1,pr:0});return M}
// les barres de coque à l'écran : la tienne quand elle a souffert, et les navires engagés
export function barres(){const p=S().p,L=[];for(const n of LA.navires())if(!n.coule&&!(n.hors>S().day)&&dst(n,p)<135&&(hostile(n)&&NA.enMer()||n.al||n.pv<pvMax(n)))L.push({n,x:n.x,y:6.4,z:n.z,t:n.al?'Allié':n.k=='x'?'Pirates':LA.nomNef(n),v:clamp(pv(n)/pvMax(n),0,1),al:n.al});return L}
export const maCoque=()=>{const n=nous();return n&&(combat()||NA.sante(n)<NA.type(n).pv)?{v:NA.sante(n)/NA.type(n).pv,c:NA.type(n).bal&&combat()?clamp(1-(cd-g.now())/2.4,0,1):null}:null};
export const debarquement=()=>desc;
export function raz(){for(const s of tirs)g.retire(s.m);tirs=[];desc=null;cd=engT=batT=chT=t1=0;averti={};rfJ=0}
export function reprend(){const a=S().large?.sg;if(a)a.la=a.nb=0}
export function pas(dt){vole(dt);equipage(dt);if((t1-=dt)<=0){t1=.5;suisDesc();siege()}}
