// Les cités du large : remparts, port, habitants, et un marché dont les prix bougent. La confiance se gère dans villages.js.
// (importé par game.js et réciproquement : rien ici ne touche à game.js avant le premier appel)
import * as T from '../lib/three.module.js';
import {ITEMS,DAY} from './data.js';
import {H,PLACES} from './world.js';
import {sobre,buildMesh,buildGeo,VMAT} from './models.js';
import {fx} from './snd.js';
import {ILES,monde,local,VILLE,MUR,QUAI,BASQ,HAUTV,COLLINE} from './terre3.js';
import * as VI from './villages.js';
import * as NA from './navire.js';
import * as g from './game.js';
const dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),S=()=>g.S,dit=(t,c)=>g.G.ui.toast(t,c),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),vif=e=>!e.dead&&!e.gone,TAU=6.2832;
export const CITES=Object.keys(ILES),PI_=Math.PI;
const V=id=>VI.VILS[id],tourne=id=>ILES[id].s<0?Math.PI:0;
export const etat=()=>{const s=S();return s.large||(s.large={j:s.day,c:{},m:{},mj:0,nx:s.day+1,nv:0})};
// l'île du large où l'on se trouve, ou rien
export const ici=(p=S().p)=>p.x>-450&&Math.abs(p.z)>400?CITES.find(k=>dst(p,ILES[k])<150)||null:null;
export const vue=id=>!!VI.vil(id).vu;
// ---- la porte : une cité guerrière ne l'ouvre qu'à ceux en qui elle a confiance
export const ouverte=id=>{const v=VI.vil(id);return!V(id).seuil||v.gu||v.al||v.r>=V(id).seuil};
// ---- le marché : un cours par marchandise et par cité ; il suit ses besoins, tes achats et tes ventes
export const BIENS=['vin','huile','pourpre','poisson','poissonf','viandec','viandef','sel','galette','bois','peau','cuivre','etain','bronze','fer','fleche','bandage'];
const PENTE={emporia:{vin:.7,huile:.72,pourpre:.72,galette:.85,poisson:.9,poissonf:1.1,viandef:1.25,sel:.85,bois:1.2,peau:1.3,bronze:1.35,fer:1.35,viandec:1.2,fleche:1.15,bandage:1.1},drepane:{vin:1.4,huile:1.35,pourpre:1.4,viandec:1.35,viandef:1.4,poisson:1.3,poissonf:1.35,sel:1.3,galette:1.2,bois:1.25,bronze:.75,fer:.78,fleche:.8,bandage:.88,peau:.95,cuivre:.9,etain:.9}};
const RARE={emporia:['fer','bronze','peau','viandec','bois'],drepane:['vin','huile','pourpre','viandec','bois']};
const pente=(id,k)=>PENTE[id][k]||1;
export const manque=id=>etat().m[id];
const vise=(id,k)=>pente(id,k)*(manque(id)==k?1.6:1);
export const cours=(id,k)=>{const c=etat().c;return(c[id]||(c[id]={}))[k]??(c[id][k]=vise(id,k))};
export const lot=k=>Math.max(1,Math.round(26/VI.VALV[k]));
const ecart=(id,mer)=>[.4,.26,.18,.13,.09][VI.palier(id)]+(mer?.03:0);
export const achat=(id,k,mer)=>Math.max(2,Math.ceil(lot(k)*VI.VALV[k]*cours(id,k)*(1+ecart(id,mer)))),vente=(id,k,mer)=>Math.max(1,Math.floor(lot(k)*VI.VALV[k]*cours(id,k)*(1-ecart(id,mer))));
// le navire marchand traite en gros : ses lots pèsent deux fois moins sur les cours
const gros=()=>cale()?.n?.k=='marchand'?.45:1;
const pousse=(id,k,m)=>{m=1+(m-1)*gros();etat().c[id][k]=clamp(cours(id,k)*m,.35,3)};
// la cale compte avec le sac dès que le bateau est tout près
export const cale=()=>{const n=NA.bateau(ici()?150:60);return NA.cale(n)};
export const stock=k=>(S().inv[k]||0)+(cale()?.inv[k]||0);
export function achete(id,k,mer){const n=lot(k),p=achat(id,k,mer),c=cale(),w=n*ITEMS[k].w;if((S().inv.drachme||0)<p)return fx('no');
 if(c&&NA.poids(c.n)+w<=NA.cap(c.n)){c.inv[k]=(c.inv[k]||0)+n;g.G.ui.gain?.(k,n)}else if(g.weight()+w<=g.maxW()*1.05)g.give(k,n);else{fx('no');return dit(c?'Ta cale et ton sac sont pleins':'Trop lourd : approche ton bateau, sa cale servira de réserve','mal')}
 g.take({drachme:p});pousse(id,k,1.035);fx('pick');g.G.ui.dirty=1}
export function vends(id,k,mer){const n=lot(k),p=vente(id,k,mer),c=cale();if(stock(k)<n)return fx('no');let r=n;if(c){const q=Math.min(r,c.inv[k]||0);if(q)g.take({[k]:q},c.inv);r-=q}if(r)g.take({[k]:r});
 g.give('drachme',p);S().st.dra=(S().st.dra||0)+p;pousse(id,k,.955);const v=VI.vil(id);if(manque(id)==k&&v.vj!=S().day){v.vj=S().day;VI.bouge(id,4)}fx('pick');g.xp(3);g.G.ui.dirty=1}
// une cargaison vendue d'un coup par un convoi : on s'arrête avant de brader. faire : pour de bon, sinon simple estimation
export function solde(id,inv,enGros,faire){let p=0;const e=ecart(id),u=1+(.955-1)*(enGros?.45:1);for(const k of BIENS){let n=inv[k]||0,c=cours(id,k);if(!n)continue;const bas=pente(id,k)*.5,l=lot(k);while(n>0&&c>bas){const q=Math.min(n,l);p+=q*VI.VALV[k]*c*(1-e);n-=q;c*=u}if(faire){etat().c[id][k]=clamp(c,.35,3);if(n)inv[k]=n;else delete inv[k]}}return{p:Math.floor(p)}}
// au matin, les cours reviennent peu à peu vers les besoins ; tous les trois jours, une nouvelle pénurie
export function matin(){const e=etat();let n=Math.min(20,S().day-e.j);if(!e.m.emporia||S().day-e.mj>=3){e.mj=S().day;const vu=CITES.some(vue);for(const id of CITES){const L=RARE[id].filter(k=>k!=e.m[id]);e.m[id]=L[Math.random()*L.length|0]}if(vu)dit(rumeur(CITES[S().day%2]))}
 if(n<=0)return;e.j=S().day;while(n-->0)for(const id of CITES){for(const k of BIENS){const f=cours(id,k);e.c[id][k]=f+(vise(id,k)*(.9+Math.random()*.2)-f)*.45}VI.jourDe(id,n)}VI.propositions(CITES.filter(vue))}
export const de=t=>(/^[aeiouéèêàh]/i.test(t)?'d\'':'de ')+t;
export const rumeur=id=>`On manque ${de(ITEMS[manque(id)||'bois'].n.toLowerCase())} ${V(id).a} : on y paie bien plus cher que d'habitude`;
// ---- la ville : posée en repère local (u le long du quai, v vers la mer)
const bati={},M4=new T.Matrix4(),Q=new T.Quaternion(),P3=new T.Vector3(),S3=new T.Vector3(),UP=new T.Vector3(0,1,0);let pave='';
const RUES=()=>{const L=[[0,VILLE,13]];for(let v=22;v<=70;v+=3)L.push([0,v,2.7]);for(let u=-32;u<=32;u+=6)L.push([u,78,6.5]);for(let a=0;a<24;a++){const b=a/24*TAU;L.push([Math.sin(b)*29.5,VILLE+Math.cos(b)*29.5,1.7])}for(let v=-6;v>=-30;v-=3)L.push([0,v,1.9]);return L};
function batis(id){if(bati[id])return bati[id];const L={},ob=[],b=bati[id]={o:new T.Group(),ob,herse:[],feux:[]},w=tourne(id),W=g.G.W;
 const obst=(u,v,r,la=ob)=>{const p=monde(id,u,v),k=Math.floor(p.x/8)+','+Math.floor(p.z/8),o={x:p.x,z:p.z,y:H(p.x,p.z),r,on:true,k:'_'};W.grid.has(k)||W.grid.set(k,[]);W.grid.get(k).push(o);la.push(o);return o};
 const put=(k,u,v,r=0,rad=0,s=1,y)=>{const p=monde(id,u,v);(L[k]=L[k]||[]).push([p.x,(y??H(p.x,p.z))-.04,p.z,r+w,s]);if(rad)obst(u,v,rad)};
 const maison=(k,a,d)=>{const u=Math.sin(a)*d,v=VILLE+Math.cos(a)*d;put(k,u,v,a+Math.PI);const X=Math.cos(a),Z=-Math.sin(a);for(const q of[-1.5,1.5])for(const t of[-1.1,1.1])obst(u+X*q+Math.sin(a)*t,v+Z*q+Math.cos(a)*t,1.75);b.maisons.push({...monde(id,u-Math.sin(a)*3.9,v-Math.cos(a)*3.9)})};b.maisons=[];b.postes=[];
 const poste=(u,v,r,o=null,n=0)=>b.postes.push({...monde(id,u,v),r:r+w,o,n});let i=0;
 for(const s of[-1,1]){for(const a of[.66,1.24,1.82,2.42])maison('logis'+(i++%3),s*a,22.5);for(const a of[.36,.74,1.12,1.5,1.88,2.26,2.66])maison('logis'+((i++*2+1)%3),s*a,35.5)}
 // remparts, tours, porte du port et porte de la colline
 const n=44;for(let j=0;j<n;j++){const a=j/n*TAU,e=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));if(e<.2||e>Math.PI-.13)continue;const u=Math.sin(a)*MUR,v=VILLE+Math.cos(a)*MUR;put('muraille',u,v,a);for(const q of[-2.4,-1.2,0,1.2,2.4])obst(u+Math.cos(a)*q,v-Math.sin(a)*q,.95)}
 for(const a of[1.07,1.93,2.95])for(const s of[-1,1])put('tourc',Math.sin(a*s)*MUR,VILLE+Math.cos(a)*MUR,0,2.3);
 const pv=VILLE+MUR-.6;put('portec',0,pv,0);for(const s of[-1,1]){obst(s*4.9,pv,2.05);obst(s*7.9,pv,1.2)}put('ban_'+id,-7.6,pv+2.6,0,.3);put('ban_'+id,7.6,pv+2.6,0,.3);
 b.grille=buildMesh('herse');{const p=monde(id,0,pv);b.grille.position.set(p.x,HAUTV,p.z);b.grille.rotation.y=w}b.o.add(b.grille);for(let u=-2.6;u<2.7;u+=.65)b.herse.push(obst(u,pv,.55));
 // l'agora et son marché
 put('fontaine',0,VILLE,0,1.7);b.eau=monde(id,0,VILLE);for(const s of[-1,1]){put('banc',s*4.6,VILLE,s*1.57,.6);for(const [a,r] of id=='emporia'?[[.95,10.5],[1.57,11.2],[2.2,10.5]]:[[1.57,11.2],[2.2,10.5]]){const u=Math.sin(a)*r*s,v=VILLE+Math.cos(a)*r;put('etal3',u,v,s*a+Math.PI,1.25);poste(u-Math.sin(a)*2.4*s,v-Math.cos(a)*2.4,s*a)}}
 for(const s of[-1,1]){put('cargo',s*13.4,VILLE+3.4,s*1.3,1);poste(s*4,VILLE-6,s*-.6);poste(s*7,VILLE+13,s*2.4)}
 if(id=='drepane'){for(const s of[-1,1]){put('mannequin',s*9,VILLE+8.6,Math.PI,.5);poste(s*9,VILLE+7,0,s>0?'epee':'lanceb',1);put('ratelier',s*12.6,VILLE+6.8,s*-1.9,.8)}}
 // le port : quai de pierre, entrepôts, grues
 for(let u=-36;u<=36;u+=8)put('quai',u,QUAI-.6,0,0,1,.04);for(const s of[-1,1]){put('entrepot',s*27,69.5,0);for(const q of[-3,0,3])for(const t of[-1.4,1.4])obst(s*27+q,69.5+t,1.6);put('grue',s*15.5,82,s*.5,1);put('cargo',s*20,79,s*.4,1.1);put('cargo',s*33,78,s*-1,1.1)}
 if(id=='emporia'){put('phare',66,84,-.6,3.3);b.feux.push({u:66,v:84,h:10})}else for(const s of[-1,1])put('tourc',s*64,84,0,2.3);
 put('temple3',0,COLLINE,0);for(const s of[-1,1])for(const t of[-5.5,-2,1.5,5])obst(s*3.4,COLLINE+t,1.1);for(const t of[-3,0,2.4])obst(0,COLLINE+t,2.6);
 for(const s of[-1,1]){put('vasque',s*3.6,pv+3.4,0,.5);b.feux.push({u:s*3.6,v:pv+3.4,h:.9})}
 for(const k in L){const l=L[k],un=buildMesh(k);if(un.leger||un.isGroup||l.length<2){l.forEach((q,i)=>{const m=i?buildMesh(k):un;m.position.set(q[0],q[1],q[2]);m.rotation.y=q[3];b.o.add(m)});continue}const m=sobre(new T.InstancedMesh(buildGeo(k),VMAT,l.length));l.forEach((q,i)=>m.setMatrixAt(i,M4.compose(P3.set(q[0],q[1],q[2]),Q.setFromAxisAngle(UP,q[3]),S3.setScalar(q[4]))));m.castShadow=m.receiveShadow=true;m.computeBoundingSphere();b.o.add(m)}
 for(const f of b.feux){const p=monde(id,f.u,f.v);g.G.fires.push({x:p.x,y:H(p.x,p.z)+f.h,z:p.z,vil:id,cite:1})}
 b.o.visible=false;g.ajoute(b.o);VI.bati[id]=b;return b}
// ---- habitants : mêmes règles que les villages, plus un maître du port et des marchands
function habite(id){const p=S().p,L=g.G.ents.filter(e=>e.large==id&&!e.gone),c=PLACES[id],D=dst(p,c),v=VI.vil(id),b=bati[id];if(D>230){L.forEach(g.removeEnt);if(b)b.pop='';return}if(D>185||!b||b.pop==S().day&&L.some(vif)||L.some(vif)&&(D<90||b.pop))return;L.forEach(e=>vif(e)&&g.removeEnt(e));b.pop=S().day;
 const w=tourne(id),q=V(id),pl=(u,v2)=>monde(id,u,v2),fixe=(u,v2,r)=>({...pl(u,v2),r:r+w}),ne=(k,o,z)=>{const e=g.spawn(k,o.x,o.z,{fac:'grec',vil:id,large:id,...z});e.yaw=o.r??0;return e};
 const ch=fixe(0,VILLE-7.5,0),c0=ne(q.chef,ch,{l:q.l+4,nm:q.nc,chef:1,garde:1,poste:ch});if(v.vc)c0.genou=1;
 const G_=[[-4.6,57],[4.6,57],[-13,75],[13,75],[-6,VILLE+16],[6,VILLE+16]].slice(0,Math.max(1,6-(v.mj==S().day?v.mn:0)));G_.forEach(([u,z],i)=>{const o=pl(u,z),e=VI.garde_(id,q.g[i],o.x,o.z,q.l,{large:id});e.gx=o.x;e.gz=o.z;e.yaw=w});
 const f1=fixe(7,80,-.4);ne('villageois',f1,{l:6,nm:id=='emporia'?'Eumélos':'Tydée',port:1,fixe:f1,hp:300});
 const mc=(u,v2,r)=>{const f=fixe(u,v2,r);ne(u>0?'villageoise':'villageois',f,{l:4,mc:1,nm:'Marchand',fixe:f})};mc(9.2,VILLE,-1.57);if(id=='emporia'){mc(-9.2,VILLE,1.57);mc(-9,79.5,.3)}
 for(let i=0;i<7;i++){const o=b.postes[(i*2)%b.postes.length];ne(i%2?'villageoise':'villageois',o,{l:3,np:(i*2)%b.postes.length,mais:b.maisons[(i*3)%b.maisons.length]})}}
// ---- cibles et repères
export function focus(tr){const id=ici();if(id&&bati[id])tr(bati[id].eau,1.7,{k:'water',t:'Boire à la fontaine'},-.2)}
export function reperes(){const p=S().p,M=[];for(const id of CITES){const q=monde(id,0,QUAI+4),v=VI.vil(id);if(dst(q,p)>18)M.push({t:v.vu?V(id).n:'Île inconnue',x:q.x,z:q.z,c:v.vu?['mal','mal','or','ali','ali'][VI.palier(id)]:'or',d:1,pr:1})}return M}
const quais=id=>monde(id,7,80);
export function surPlace(){const id=ici(),M=[];if(!id)return M;const v=VI.vil(id),b=monde(id,0,VILLE);M.push({t:'Maître du port',...quais(id),c:'or',d:1});M.push({t:ouverte(id)?'Agora':'Portes closes',...(ouverte(id)?b:monde(id,0,VILLE+MUR)),c:ouverte(id)?'or':'mal',d:1});if(v.vu)M.push({t:'Temple',...monde(id,0,COLLINE),c:'card',d:1});return M}
// un bateau contre le quai débarque son monde au sec, un peu en retrait du bord
export const quai=n=>{for(const id of CITES){const {u,v}=local(id,n.x,n.z);if(Math.abs(u)<46&&v>QUAI&&v<QUAI+15)return monde(id,clamp(u,-36,36),QUAI-6)}return null};
let t1=0;
export function raz(){t1=0;for(const id in bati)bati[id].pop=''}
export function pas(dt){if((t1-=dt)>0)return;t1=.4;const p=S().p,ciel=!g.G.sous;if(S().large||p.l>=6)matin();
 for(const id of CITES){const D=dst(p,PLACES[id]),v=VI.vil(id);if(D<560&&ciel){const b=batis(id);b.o.visible=D<520;const o=ouverte(id);if(b.ferme!==!o){b.ferme=!o;b.grille.position.y=HAUTV+(o?4.4:0);for(const q of b.herse)q.on=!o;if(o&&v.vu&&V(id).seuil&&!v.gu&&D<200){fx('bois');dit(`Les portes ${V(id).de} s'ouvrent pour toi`,'or')}}
   if(pave!=id&&D<330){pave=id;g.G.W.pave3(ILES[id],RUES().map(([u,v2,r])=>{const q=monde(id,u,v2);return[q.x,q.z,r]}))}}else if(bati[id])bati[id].o.visible=false;
  habite(id);if(D<100&&!v.vu&&!S().nav?.on){v.vu=1;S().st.cit=(S().st.cit||0)+1;etat();fx('level');g.xp(160);dit(id=='emporia'?'Emporia, cité des marchands. Le marché est sur l\'agora, derrière la grande porte':'Drépane, cité des guerriers. Ses portes sont closes aux inconnus : parle au maître du port','or');g.save()}
  if(id=='drepane'&&D<MUR-4&&!S().st.drep)S().st.drep=1;
  if(v.vc&&D>120){v.vc=0;v.r=-20;const c=g.G.ents.find(e=>e.vil==id&&e.chef);if(c)c.genou=0}}
 for(const e of g.G.ents)if(e.large&&e.genou)e.R.assis=1}
// le quai de pierre et le parvis du temple dépassent un peu du sol
export function sol(x,z,h){for(const id of CITES){const {u,v}=local(id,x,z);if(Math.abs(u)<40.1&&v>QUAI-1.8&&v<QUAI+.65)return Math.max(h,1.85);if(Math.abs(u)<5.2&&Math.abs(v-COLLINE)<7.2)return h+.55}return h}
