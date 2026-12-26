// Aithalia vivante : zones de difficulté croissante, bêtes, camps, ruines, climat, dangers du volcan et bornes de voyageur.
// (importé par game.js et réciproquement : rien ici ne touche à game.js avant le premier appel)
import * as T from '../lib/three.module.js';
import {U,ITEMS,DAY} from './data.js';
import {H,slope,inLake,PLACES,SPAWN} from './world.js';
import {CX,CZ,DEMI,VOLCAN,LIEUX2,LACS2,sol2,borne} from './terre2.js';
import {buildMesh} from './models.js';
import * as I2 from './ile2.js';
import {fx} from './snd.js';
import * as TA from './talos.js';
import * as VI from './villages.js';
import * as g from './game.js';
const dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),rnd=(a,b)=>a+Math.random()*(b-a),S=()=>g.S,L_=(x,z)=>({x:CX+x,z:CZ+z});
export const ici=()=>I2.surIle2(S().p.x),sur=I2.surIle2;
export const etat=()=>S().i2||(S().i2={vu:0,h:{},cof:{}});
// ---- les quatre zones. n : nom, l : niveaux des bêtes, c : niveau conseillé, b : bêtes [chances, taille du groupe]
export const ZONES={
 cote:{n:'Rivages et grand bois',l:[7,11],c:8,b:{cheval:[3,3],sanglier:[3,2],chevre:[2,3],loup:[3,3],taureau:[1,1],ours:[1.4,1],aigle:[1,1]}},
 steppe:{n:'Steppe dorée',l:[10,14],c:11,b:{elephant:[2.4,2],lion:[3,2],cheval:[2.4,4],taureau:[1.6,2],centaure:[1.6,2]}},
 neige:{n:'Montagnes blanches',l:[13,17],c:14,b:{bouquetin:[3.4,3],loup:[3,4],ours:[2,1],griffon:[1,1],aigle:[.6,1]}},
 volcan:{n:'Terres de cendre',l:[16,21],c:17,b:{salamandre:[4,2],cyclope:[1.3,1],lion:[.6,1]}}};
export function zone(x,z){if(sol2(x,z,9)>.45)return'volcan';if(sol2(x,z,8)>.4)return'neige';return sol2(x,z,11)>.45?'steppe':'cote'}
const libre=(x,z,m)=>{for(const k in LIEUX2)if(Math.hypot(x-LIEUX2[k].x,z-LIEUX2[k].z)<LIEUX2[k].r+m)return false;return true};
export const sain=(x,z)=>H(x,z)>1.4&&slope(x,z)<.65&&!inLake(x,z)&&sol2(x,z,10)<.05&&Math.hypot(x-VOLCAN.x,z-VOLCAN.z)>VOLCAN.bouche+26;
const PRES=65,LOIN=205,OUBLI=285,MAXI=30;
// une bête n'est effacée que si personne n'a de raison d'y tenir
const garder=e=>e.fac!='wild'&&e.fac!='neutral'||e.ko||e.tame>0||e.suiv||e.leg||e.dead||e.raid||e.as||e.part||e.camp||e.d.boss||e.duel||e.q||e.epr;
const deja=()=>g.G.ents.filter(e=>e.z2&&!e.dead&&!e.gone);
export function groupe(k0,x0,z0){const z=ZONES[k0],K=Object.keys(z.b);let n=Math.random()*K.reduce((a,k)=>a+z.b[k][0],0),k=K[0];for(k of K)if((n-=z.b[k][0])<0)break;
 const nb=Math.max(1,Math.round(rnd(.5,1)*z.b[k][1])),l0=z.l[0]+Math.random()*(z.l[1]-z.l[0]);let fait=0;for(let i=0;i<nb*4&&fait<nb;i++){const x=x0+(i?rnd(-8,8):0),zz=z0+(i?rnd(-8,8):0);if(!sain(x,zz))continue;const ng=k0=='neige'&&(k=='loup'||k=='ours'),e=g.spawn(k,x,zz,{l:Math.max(1,Math.round(l0+rnd(-1,1))),men:!fait&&nb>2&&k=='loup'&&Math.random()<.18,...(ng?{rb:3,ng:1}:{})});e.z2=k0;fait++}
 return fait}
const REC=['epeiste','archer','hoplite','frondeur'];
function peuple(plein){const p=S().p,G=g.G,D=deja();for(const e of D)if(!garder(e)&&dst(e,p)>OUBLI)g.removeEnt(e);let n=D.filter(e=>!e.gone).length,t=0;
 while(n<MAXI-VI.monde()*.7&&t++<(plein?70:6)){const a=rnd(0,6.28),d=rnd(plein?PRES:110,LOIN),x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;if(!sain(x,z)||!libre(x,z,16)||G.structs.some(s=>Math.hypot(s.x-x,s.z-z)<34)||D.some(e=>!e.gone&&Math.hypot(e.x-x,e.z-z)<26))continue;const q=zone(x,z);
  if(q!='volcan'&&!G.ents.some(e=>e.fac=='neutral'&&e.z2&&!e.gone)&&Math.random()<.12){const e=g.spawn(REC[Math.random()*REC.length|0],x,z,{fac:'neutral',l:Math.max(4,ZONES[q].l[0]-2)});e.z2=q;D.push(e);n++;if(!plein)break;continue}
  const av=G.ents.length;n+=groupe(q,x,z);D.push(...G.ents.slice(av));if(!plein)break}
 camps()}
// ---- camps de pillards : là où l'on s'en approche, remis en état après quatre jours
export const CAMPS2={rivage:['pillard','pillard','pillard','pillarda','pillarda','chef'],steppe:['pillard','pillard','pillard','pillarda','pillarda','pillarda','chef'],glaces:['pillard','pillard','pillard','pillard','pillarda','pillarda','pillarda','chef']};
const DELAI=4;
export const tenu=c=>{const q=S().camps[c];return!(q&&q.clr!=null&&S().day-q.clr<DELAI)};
function camps(){const p=S().p,G=g.G;for(const c in CAMPS2){const q=PLACES[c],D=dst(q,p),L=G.ents.filter(e=>e.camp==c&&!e.dead&&!e.gone);if(D>300){L.forEach(g.removeEnt);continue}if(L.length||D>240||!tenu(c))continue;
  CAMPS2[c].forEach((k,i,A)=>{const a=i*6.283/A.length,e=g.spawn(k,q.x+Math.cos(a)*7,q.z+Math.sin(a)*7,{fac:'bandit',camp:c,l:q.l+(Math.random()*3|0)-1});if(k=='chef'){e.hp=e.max}})}}
// un camp vient de tomber : renvoie vrai si c'est l'affaire de cette île
export function camp(c){const q=PLACES[c];if(!q||q.i!=2)return false;const s=S(),o=s.camps[c]={...(s.camps[c]||{}),clr:s.day};if(!o.n){s.st.camp2=(s.st.camp2||0)+1}o.n=(o.n||0)+1;const n=q.l>13?3:q.l>11?2:1;g.sack(q.x+2.4,q.z+2,{fer:4+n*4,bandage:3,viandec:4,...(n>1?{obsi:6*n}:{}),...(n>2?{fourrure:8}:{fleche:14})});g.G.ui.toast(`${q.n} libéré ! Leur butin est près du feu`,'or');const t=g.trouvaille(n>1?2:1);if(t)g.G.ui.toast(t,'or');return true}
// ---- ruines : un coffre chacune, garni de nouveau après cinq jours
const COF={temple2:{n:'Coffre du temple',x:0,z:-3,r:0,i:{fourrure:10,bandage:4,galette:4}},cercle:{n:'Coffre du cercle',x:0,z:0,r:.6,i:{viandec:6,peau:14,fer:5}},bains:{n:'Coffre des bains',x:5.5,z:-6,r:.9,i:{soufre:14,obsi:8,bandage:3}},phare2:{n:'Coffre de la vigie',x:3.4,z:3,r:2.4,i:{fer:6,bronze:8,flecheo:16}}};
const RENOUV=5,plein=k=>{const d=etat().cof[k];return d==null||S().day-d>=RENOUV},posC=k=>({x:PLACES[k].x+COF[k].x,z:PLACES[k].z+COF[k].z});
// ---- bornes de voyageur : éveillées en passant à côté
export const HERMES=[{k:'crique',n:'Crique de l\'est',...L_(560,40)},{k:'bois',n:'Grand bois',...L_(300,-105)},{k:'oasis',n:'Oasis',...L_(118,470)},{k:'col',n:'Col des neiges',...L_(60,-300)},{k:'cendre',n:'Pied du volcan',...L_(40,150)},{k:'ouest',n:'Côte de l\'ouest',...L_(-520,-140)}];
export const eveille=k=>!!etat().h[k];
// d'une borne, on peut toujours rentrer chez soi : au lit, à l'étendard, ou à la plage du naufrage
const chez=()=>{const L=g.G.structs.filter(s=>!sur(s.x)),b=L.find(s=>s.k=='etendard')||L.find(s=>s.k=='lit'||s.k=='paillasse');return{k:'chez',n:b?'Ton camp d\'Ophioussa':'Plage du naufrage',i:1,...(b?{x:b.x+1.5,z:b.z+1.5}:{x:SPAWN.x,z:SPAWN.z})}};
export const destinations=()=>[...(ici()?[chez()]:[]),...HERMES.filter(h=>eveille(h.k)).map(h=>({...h,i:2})),...g.G.structs.filter(s=>s.k=='herme').map((s,i)=>({k:'s'+i,s,x:s.x,z:s.z,n:s.nom||(sur(s.x)?'Ta borne sur Aithalia':'Ta borne sur Ophioussa'),i:sur(s.x)?2:1}))];
export function danger(){const p=S().p;return g.G.ents.some(e=>!e.dead&&!e.gone&&(e.foe===p&&dst(e,p)<40||e.fac=='bandit'&&dst(e,p)<22))}
let enCours=0;
// un saut derrière un fondu : le décor est prêt quand l'image revient
export function saute(x,z,apres){const G=g.G;if(enCours)return false;enCours=1;G.pause=true;G.ui.fade(()=>{enCours=0;G.pause=false;const p=S().p;if(S().dead||!G.on)return;const L=g.allies().filter(e=>e.o.k=='suivre'&&!(e.down>0)&&e!==G.mount&&dst(e,p)<70);amene(x,z,L);apres?.();g.save()});return true}
export function amene(x,z,L){const p=S().p,G=g.G;if(G.mount){const m=G.mount;G.mount=null;G.fly=false;L=[m,...L]}for(const e of G.ents)if(e.z2&&!garder(e))g.removeEnt(e);p.x=x;p.z=z;I2.pret(p);p.y=g.gy(x,z);p.jl=0;G.vy=0;G.cam.py=null;G.wake=Math.max(G.wake||0,2);
 L.forEach((e,i)=>{for(let t=0;t<14;t++){const a=i*2.4+t*.9,r=2.2+i*.35+t*.2,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(H(X,Z)>.25&&!inLake(X,Z)&&Math.abs(H(X,Z)-H(x,z))<2.5||t==13){e.x=X;e.z=Z;break}}e.y=g.gy(e.x,e.z);e.vol=null;e.goal=null;e.foe=null});if(sur(x))peuple(true)}
export function voyage(k){const d=destinations().find(q=>q.k==k),G=g.G;if(!d)return;if(danger()){fx('no');G.ui.toast('Trop dangereux : un ennemi est tout près','mal');return}if(g.weight()>g.maxW()*1.5){fx('no');G.ui.toast('Tu es bien trop chargé pour voyager ainsi','mal');return}fx('join');const a=d.s?d.s.r+Math.PI:0;let x=d.x+Math.sin(a)*1.8,z=d.z+Math.cos(a)*1.8;if(H(x,z)<.4){x=d.x+1.6;z=d.z}saute(x,z,()=>{G.ui.toast(d.n);fx('order')})}
// où revenir quand on tombe sans lit sur cette île : la borne la plus proche, sinon là où l'on a débarqué
export function refuge(p){const L=[...HERMES.filter(h=>eveille(h.k)),...g.G.structs.filter(s=>['herme','etendard','paillasse','lit'].includes(s.k)&&sur(s.x))].sort((a,b)=>dst(a,p)-dst(b,p)),h=L[0]||etat().deb||HERMES[0];return{x:h.x+1.7,z:h.z}}
// ---- décor : posé quand le relief est prêt, montré quand on s'en approche
let grp=[],pret=false,bornes=[],bassins=[],eau2;
const obst=(x,z,r,y)=>{const W=g.G.W,k=Math.floor(x/8)+','+Math.floor(z/8);W.grid.has(k)||W.grid.set(k,[]);W.grid.get(k).push({x,z,y:y??H(x,z),r,on:true,k:'_'})};
function decor(){pret=true;const lieu=(q,f)=>{const o=new T.Group();o.q=q;const put=(k,x,z,r=0,rad=0,s=1,y)=>{const X=q.x+x,Z=q.z+z,m=buildMesh(k);m.position.set(X,y??H(X,Z)-.05,Z);m.rotation.y=r;m.scale.setScalar(s);o.add(m);if(rad)obst(X,Z,rad,m.position.y);return m};f(put);g.ajoute(o);grp.push(o)};
 for(const c in CAMPS2)lieu(PLACES[c],put=>{const p=PLACES[c],n=5+(p.l>12?1:0);for(let i=0;i<n;i++){const a=i*6.283/n+.5;put('tentep',Math.cos(a)*12.5,Math.sin(a)*12.5,-a-1.57,1.7)}for(let i=0;i<4;i++){const a=i*1.571+.2;put('pique',Math.cos(a)*8.4,Math.sin(a)*8.4,a,.2)}put('feu',0,0,0,.6);g.G.fires.push({x:p.x,y:H(p.x,p.z),z:p.z})});
 lieu(PLACES.temple2,put=>{put('dalle',0,0,0,0,.92,PLACES.temple2.h-.11);for(let i=0;i<10;i++){const a=i*.6283+.3,b=i==3||i==7;put(b?'ruine':'colonne',Math.cos(a)*13.4,Math.sin(a)*13.4,a,.8,b?.95:1)}put('statue',0,-7.5,0,.9)});
 lieu(PLACES.cercle,put=>{for(let i=0;i<9;i++){const a=i*.698;put('menhir',Math.cos(a)*9.5,Math.sin(a)*9.5,-a+1.57,.8,1+(i*37%7)*.07)}for(let i=0;i<3;i++){const a=i*2.09+.4;put('menhir',Math.cos(a)*4.6,Math.sin(a)*4.6,-a+1.57,.7,.62)}});
 lieu(PLACES.phare2,put=>{for(let i=0;i<7;i++){const a=i*.9;put(i%2?'ruine':'colonne',Math.cos(a)*6.2,Math.sin(a)*6.2,a,.8,i%2?1:.85)}put('vasque',0,0,0,.4,1.7);g.G.fires.push({x:PLACES.phare2.x,y:H(PLACES.phare2.x,PLACES.phare2.z)+1.2,z:PLACES.phare2.z})});
 lieu(PLACES.forge2,put=>{for(let i=0;i<12;i++){const a=i*.5236;put(i%4==1?'ruine':'colonne',Math.cos(a)*27,Math.sin(a)*27,a,.8,1.15)}put('enclume',0,-13,.3,1.9,1.5);for(const [x,z]of[[-12,-12],[12,-12],[-15,9],[15,9]]){put('foyer2',x,z,0,2);g.G.fires.push({x:PLACES.forge2.x+x,y:H(PLACES.forge2.x+x,PLACES.forge2.z+z)+.6,z:PLACES.forge2.z+z,b:1})}});
 // les bains : trois bassins tièdes qui soignent
 eau2=new T.MeshPhongMaterial({color:'#5fd0b4',transparent:true,opacity:.82,shininess:120,specular:'#fff6c8',emissive:'#1d5a3c',emissiveIntensity:.35,depthWrite:false});
 lieu(PLACES.bains,put=>{const p=PLACES.bains;for(const [x,z,r]of[[0,0,4.2],[-6.5,4,2.8],[4.6,6.4,2.5]]){const m=new T.Mesh(new T.CircleGeometry(r,30).rotateX(-Math.PI/2),eau2),y=H(p.x+x,p.z+z)+.14;m.position.set(p.x+x,y,p.z+z);grpAdd(m,p);bassins.push({x:p.x+x,z:p.z+z,r,y});for(let i=0;i<Math.round(r*3.4);i++){const a=i/Math.round(r*3.4)*6.283,k=put('caillou',x+Math.cos(a)*(r+.12),z+Math.sin(a)*(r+.12),a*3,0,.8+(i*13%5)*.12)}}});
 for(const k in COF){const p=PLACES[k],q=posC(k),m=buildMesh('coffre');m.position.set(q.x,H(q.x,q.z),q.z);m.rotation.y=COF[k].r;grpAdd(m,p);obst(q.x,q.z,.6)}
 for(const h of HERMES){const m=buildMesh('herme'),y=H(h.x,h.z);m.position.set(h.x,y,h.z);m.rotation.y=Math.atan2(CX-h.x,CZ-h.z);h.y=y;const o=new T.Group();o.q={...h,r:4};o.add(m);const l=new T.Mesh(new T.TorusGeometry(.42,.035,8,30).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:'#ffd76a',transparent:true,opacity:.9}));l.position.set(h.x,y+2.55,h.z);o.add(l);h.hal=l;g.ajoute(o);grp.push(o);obst(h.x,h.z,.55);bornes.push(h)}}
const grpAdd=(m,p)=>{const o=grp.find(o=>o.q===p);if(o)o.add(m);else{const n=new T.Group();n.q=p;n.add(m);g.ajoute(n);grp.push(n)}};
// ---- cibles d'interaction, repères
export function focus(tr){if(!ici()||!pret)return;const p=S().p;for(const h of HERMES)if(Math.abs(h.x-p.x)<6&&eveille(h.k))tr(h,.7,{k:'herme',t:`Voyager depuis : ${h.n}`},-.2);
 for(const k in COF){const q=posC(k);if(dst(q,p)<5&&plein(k))tr(q,.7,{k:'cof2',c:k,t:`Ouvrir : ${COF[k].n.toLowerCase()}`},-.4)}}
export function agir(f){if(f.k=='herme')return g.G.ui.open('voyage');if(f.k=='cof2'){const k=f.c;if(!plein(k))return;if(g.G.ents.some(e=>!e.dead&&e.foe===S().p&&dst(e,S().p)<16)){fx('no');g.G.ui.toast('Débarrasse-toi d\'abord de ce qui te poursuit','mal');return}etat().cof[k]=S().day;for(const q in COF[k].i)g.give(q,COF[k].i[q]);const t=g.trouvaille(2),c=posC(k);fx('level');g.xp(90);for(let i=0;i<4;i++)g.chips(c.x,H(c.x,c.z)+.8,c.z,i%2?'#efbe5c':'#7df0c8',7,3.5);g.G.ui.toast(`${COF[k].n} ouvert`,'or');if(t)g.G.ui.toast(t,'or');g.save()}}
export const connu=k=>vu(PLACES[k].x,PLACES[k].z);
export function reperes(){const M=[],p=S().p,L=LACS2.slice().sort((a,b)=>dst(a,p)-dst(b,p))[0];M.push({t:L.n,x:L.x,z:L.z,c:'eau',d:1});for(const c in CAMPS2)if(tenu(c)&&(dst(PLACES[c],p)<430||connu(c)))M.push({t:connu(c)?PLACES[c].n:'?',x:PLACES[c].x,z:PLACES[c].z,c:'mal',d:1});
 for(const k in COF)if(plein(k)&&(connu(k)||dst(PLACES[k],p)<230))M.push({t:connu(k)?PLACES[k].n:'?',x:PLACES[k].x,z:PLACES[k].z,c:'or',d:1});
 if(!TA.vaincu()&&(dst(PLACES.forge2,p)<430||connu('forge2')))M.push({t:connu('forge2')?'Talos':'?',x:PLACES.forge2.x,z:PLACES.forge2.z,c:'mal',d:1});const h=HERMES.filter(h=>!eveille(h.k)).sort((a,b)=>dst(a,p)-dst(b,p))[0];if(h)M.push({t:'Hermès',x:h.x,z:h.z,c:'moi',d:1});M.push({t:'Volcan',x:VOLCAN.x,z:VOLCAN.z,c:'card',d:1},...VI.reperes());return M}
// ---- la carte de l'île : 50 × 50 cases de 34 m
const NC=50,TC=DEMI*2/NC;
export function voir(p,r=95){const e=etat();let a=e.s?e.s.split(''):null;if(!a||a.length!=NC*NC)a=Array(NC*NC).fill('0');let c=0;for(let j=0;j<NC;j++)for(let i=0;i<NC;i++)if(a[j*NC+i]!='1'&&Math.hypot(CX-DEMI+(i+.5)*TC-p.x,CZ-DEMI+(j+.5)*TC-p.z)<r){a[j*NC+i]='1';c=1}if(c||!e.s)e.s=a.join('')}
export const vu=(x,z)=>(S().i2?.s||'')[Math.floor((z-CZ+DEMI)/TC)*NC+Math.floor((x-CX+DEMI)/TC)]=='1';
export const GRILLE={n:NC,x0:CX-DEMI,z0:CZ-DEMI,l:DEMI*2};
export const NOMSZ=[['cote',500,-265],['steppe',40,600],['neige',40,-540],['volcan',-190,-110]].map(([z,x,y])=>({z,x:CX+x,y:CZ+y}));
// ---- climat : degrés ajoutés ; le froid de l'altitude est remplacé par celui de la neige
export function degres(p,jr,n){const x=p.x,z=p.z,ne=sol2(x,z,8),ce=sol2(x,z,9),st=sol2(x,z,11),h=Math.max(0,p.y-6),b=bain(p)?14:0;
 return-h*.13*(1-ce)-ne*(9+5*n)+ce*(10+6*jr)+Math.max(0,1-Math.hypot(x-VOLCAN.x,z-VOLCAN.z)/95)*9+st*(3*jr-3*n)+(ne>.4?b:0)}
export const bain=p=>bassins.some(b=>Math.hypot(b.x-p.x,b.z-p.z)<b.r&&p.y<b.y+.6);
// ce qui tombe du ciel selon l'endroit : neige ou cendre, de 0 à 1
export const chute=()=>{const p=S().p;if(!ici())return[0,0];return[sol2(p.x,p.z,8),sol2(p.x,p.z,9)]};
// ---- le volcan : lave qui brûle, bombes annoncées par un cercle rouge
const surLave=o=>sol2(o.x,o.z,10)>.5&&o.y<H(o.x,o.z)+.5||Math.hypot(o.x-VOLCAN.x,o.z-VOLCAN.z)<VOLCAN.bouche-8&&o.y<VOLCAN.lave+.4;
export function brule(o,t){o.bru=Math.max(o.bru||0,t)}
const RG=new T.RingGeometry(.92,1,44).rotateX(-Math.PI/2),RD=new T.CircleGeometry(1,36).rotateX(-Math.PI/2);let cercles=[];
// annonce au sol : rayon, délai ; f est appelé à l'impact
export function annonce(x,z,r,t,f,c='#ff5a3a'){let o=cercles.find(q=>!q.on);if(!o){const m=new T.Mesh(RG,new T.MeshBasicMaterial({transparent:true,opacity:.75,depthWrite:false,side:T.DoubleSide})),d=new T.Mesh(RD,new T.MeshBasicMaterial({transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide}));m.add(d);m.renderOrder=5;d.renderOrder=5;g.ajoute(m);o={m,d};cercles.push(o)}
 Object.assign(o,{on:1,x,z,r,t,t0:t,f});o.m.material.color.set(c);o.d.material.color.set(c);let y=-99;for(let i=0;i<8;i++)y=Math.max(y,H(x+Math.cos(i*.785)*r*.8,z+Math.sin(i*.785)*r*.8));o.y=Math.min(y,H(x,z)+1.6)+.16;o.m.visible=true;o.m.position.set(x,o.y,z);o.m.scale.setScalar(r);return o}
export function frappe(x,z,r,dmg,src,feu){const p=S().p,y=H(x,z);for(const o of[p,...g.G.ents])if(!o.dead&&!(o.down>0)&&(o===p||o.fac=='ally')&&Math.hypot(o.x-x,o.z-z)<r+(o.rad||.3)*.5&&o.y<y+2.4){g.hurt(o,dmg,src);if(feu)brule(o,feu)}}
export const annonces=()=>cercles.filter(c=>c.on);
const bombes=[];let bomT=8,BM;
function bombe(x,z){if(!BM)BM=new T.MeshBasicMaterial({color:'#ff7a2a'});annonce(x,z,2.7,1.7,()=>{fx('slam',Math.hypot(x-S().p.x,z-S().p.z));frappe(x,z,2.7,30,null,3);for(let i=0;i<8;i++)g.chips(x+rnd(-1.5,1.5),H(x,z)+.3,z+rnd(-1.5,1.5),i%2?'#ff8a2a':'#2a2322',2,4.5)});const m=new T.Mesh(new T.IcosahedronGeometry(.42,1),BM);g.ajoute(m);bombes.push({m,x,z,t:1.7,dx:rnd(-9,9),dz:rnd(-9,9)})}
function volcan(dt){const p=S().p,G=g.G;for(const b of bombes){b.t-=dt;const k=Math.max(0,b.t/1.7);b.m.position.set(b.x+b.dx*k,H(b.x,b.z)+k*k*34+k*6,b.z+b.dz*k);if(b.t<=0){g.retire(b.m);b.m.geometry.dispose();b.f=1}}if(bombes.some(b=>b.f))bombes.splice(0,99,...bombes.filter(b=>!b.f));
 if(sol2(p.x,p.z,9)<.6||S().dead||G.wake>0)return;if((bomT-=dt)<=0){bomT=rnd(9,17);const a=rnd(0,6.28),d=rnd(0,6);bombe(p.x+Math.cos(a)*d,p.z+Math.sin(a)*d);if(Math.random()<.5)setTimeout(()=>{if(ici()&&!G.pause)bombe(p.x+rnd(-7,7),p.z+rnd(-7,7))},700);if(!etat().dB){etat().dB=1;G.ui.toast('Le volcan crache des pierres brûlantes : quitte le cercle rouge','mal')}}}
// ---- à chaque pas
let tP=0,tV=0,zP=null,zT={},lavT=0;
export function raz(){tP=0;zP=null;zT={};bomT=8;for(const c of cercles){c.on=0;c.m.visible=false}for(const b of bombes.splice(0))g.retire(b.m)}
export function pas(dt){if(!pret&&I2.charge())decor();const p=S().p,G=g.G;for(const c of cercles)if(c.on){c.t-=dt;c.d.scale.setScalar(Math.max(.02,1-c.t/c.t0));if(c.t<=0){c.on=0;c.m.visible=false;c.f?.()}}
 if(p.bru>0&&!S().dead){p.bru-=dt;p.noReg=Math.max(p.noReg||0,1);p.hp-=3.4*dt;if(Math.random()<dt*9)g.chips(p.x,p.y+1,p.z,'#ff8a2a',1,1.4);if(p.mou>0||G.swim)p.bru=0;if(p.hp<=0){p.hp=0;p.bru=0;g.dieP()}}
 const ic=ici();if(pret&&(tV-=dt)<=0){tV=.5;for(const o of grp)o.visible=ic&&Math.hypot(o.q.x-p.x,o.q.z-p.z)<(o.q.r>10?430:220);for(const h of bornes)h.hal.visible=eveille(h.k)}
 for(const h of bornes)if(h.hal.visible){h.hal.rotation.y+=dt;h.hal.position.y=h.y+2.55+Math.sin(g.now()*1.6)*.06}
 if(!ic||!I2.charge()){zP=null;return}volcan(dt);
 if((lavT-=dt)<=0){lavT=.25;const o=G.mount||p;if(!S().dead&&!G.fly&&surLave(p)&&!(G.mount?.k=='salamandre')){const cr=p.y<VOLCAN.lave+.4&&Math.hypot(p.x-VOLCAN.x,p.z-VOLCAN.z)<VOLCAN.bouche;p.hp-=cr?18:5;brule(p,3);fx('hurt');G.ui.hit();if(p.hp<=0){p.hp=0;p.bru=0;g.dieP()}else if(!(zT.lave>g.now())){zT.lave=g.now()+20;G.ui.toast('La lave ! Écarte-toi vite','mal')}}
  if(bain(p)&&!S().dead){p.hp=Math.min(g.maxHp(),p.hp+1.6);if(p.ven>0)p.ven=0;if(!etat().dBa){etat().dBa=1;G.ui.toast('L\'eau soufrée referme tes plaies : reste tant que tu veux')}}}
 if((tP-=dt)<=0){tP=1.4;peuple(false);voir(p,G.fly?160:95);const e=etat();
  for(const h of HERMES)if(!e.h[h.k]&&Math.hypot(h.x-p.x,h.z-p.z)<7){e.h[h.k]=1;S().st.herm=(S().st.herm||0)+1;fx('level');g.xp(60);g.chips(h.x,H(h.x,h.z)+2.3,h.z,'#ffd76a',16,3);G.ui.toast(`Hermès éveillé : ${h.n}. {KeyE} pour voyager d'une borne à l'autre`,'or')}
  if(Math.hypot(PLACES.phare2.x-p.x,PLACES.phare2.z-p.z)<9&&!e.vig){e.vig=1;voir(PLACES.phare2,430);voir(VOLCAN,260);fx('level');G.ui.toast('De la vigie, tu découvres tout l\'ouest de l\'île','or')}
  const z=zone(p.x,p.z);if(z!=zP){zP=z;if(!(zT[z]>g.now())){zT[z]=g.now()+240;const Z=ZONES[z],l=p.l??S().p.l;G.ui.toast(`${Z.n} : niveau ${Z.c} conseillé${l<Z.c-1?'. Tu n\'as pas encore la carrure, sois prudent':z=='neige'&&S().arm!='manteau'?'. Le froid mord : manteau de fourrure ou torche':z=='volcan'&&S().arm!='lin'&&!S().inv.coeur?'. La chaleur t\'assoiffe vite':''}`,l<Z.c-1?'mal':'')}}}}
// première arrivée
export function debarque(x,z){const e=etat();e.deb={x,z};if(!e.vu){e.vu=1;S().st.i2=1;g.xp(250);fx('level');g.G.ui.toast('Aithalia, la grande île. Le rivage est abordable ; la steppe, la neige puis la cendre le sont de moins en moins','or')}voir({x,z},140);peuple(true)}
export {borne};
