// La cité : chantiers, métiers des compagnons et rangs du camp.
// (importé par game.js et réciproquement : rien ici ne touche à game.js avant le premier appel)
import {angle} from './pose.js';
import * as T from '../lib/three.module.js';
import {ITEMS,RECIPES,BUILDS,NODES,PLANTS,POSTES,RENDE,METIERS,APT,RANGS,PIECES,TEINT} from './data.js';
import {H,slope,inLake} from './world.js';
import {buildMesh,hold} from './models.js';
import {fx} from './snd.js';
import {ruban,seg,ajouteRues} from './rues.js';
import {vivre,entrain,lits,VIVRE} from './foyer.js';
import {chemin,droit} from './chemin.js';
import {gens} from './elevage.js';
import {guettee,rapport} from './instinct.js';
import {ouvrage,charroi,laboure} from './betail.js';
import {chezEux} from './villages.js';
import {manqueAv} from './commandes.js';
import * as g from './game.js';
const dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),somme=o=>{let n=0;for(const k in o)n+=o[k];return n};
export const RAYON=75;const FORCE=[0,1,1.6,2.4];
export const apt=(e,j)=>(APT[e.k]||{})[j]||0,rang=()=>g.S.st.cite||0;
const vit=(e,j)=>FORCE[apt(e,j)||1]*(1+.06*(e.l-1))*(1+RANGS[rang()].v)*entrain(e);

// ---- chantiers : un plan au sol, des matériaux à livrer, puis des coups de marteau
const PLAN=new T.MeshBasicMaterial({color:'#ffd27a',transparent:true,opacity:.28,depthWrite:false});
const PIECE={sol:0,mur:1,porte:1,fenetre:1,comptoir:1,parapet:1,rue:.6,place:.6,palissade:1,portail:1,rempart:1,escalier:1.5,toit:2},ordre=c=>c.y*.5+(PIECE[c.k]??1.2);
export function addSite(o){const G=g.G,c={r:0,pr:0,...o,mis:o.mis||{...BUILDS[o.k].c}};c.m=BUILDS[c.k].g=='rue'?new T.Mesh(ruban(c)):buildMesh(c.k);c.m.material=PLAN;c.m.castShadow=c.m.receiveShadow=false;c.m.position.set(c.x,c.y,c.z);c.m.rotation.y=g.rot(c);g.ajoute(c.m);G.sites.push(c);G.sites.sort((a,b)=>ordre(a)-ordre(b));avance(c);return c}
function avance(c){if(c.pr<=0)return;if(BUILDS[c.k].g=='rue')return;if(!c.v){c.v=buildMesh(c.k,c.t);c.m.add(c.v)}c.v.scale.set(1,Math.max(.04,Math.min(1,c.pr)),1)}
export function delSite(c,rend){const G=g.G;g.retire(c.m);G.sites=G.sites.filter(o=>o!==c);if(rend){const d=BUILDS[c.k].c;for(const k in d){const n=d[k]-(c.mis[k]||0);if(n>0)g.give(k,n)}}}
const pret=c=>!Object.keys(c.mis).length;
function finir(c,moi){const G=g.G;delSite(c);if(BUILDS[c.k].g=='rue')ajouteRues([seg(c)]);else{g.remplace(c);g.addStruct({k:c.k,x:c.x,y:c.y,z:c.z,r:c.r,f:c.f,t:c.t})}const b=g.S.st.built;b[c.k]=(b[c.k]||0)+1;g.xp(moi?5:3);g.chips(c.x,c.y+.6,c.z,'#d9c69c',12,3);fx('build',dst(c,g.S.p));g.pose_(c);
 if(c.gr){if(!G.sites.some(o=>o.gr==c.gr))G.ui.toast(`${BUILDS[c.gn].n} : terminée !`,'or')}else if(!BUILDS[c.k].g&&!moi)G.ui.toast(`${BUILDS[c.k].n} : chantier terminé`)}
// le joueur livre ce qu'il porte, et ce que gardent ses coffres s'il est au camp, aux chantiers voisins ; ceux qui ont tout sont bâtis aussitôt
export function livrer(c0){const G=g.G,p=g.S.p;let n=0,f=0;for(const c of[c0,...G.sites.filter(o=>o!==c0&&dst(o,p)<9)]){const eu=payer(c.mis);for(const k in eu){c.mis[k]-=eu[k];n+=eu[k];if(!c.mis[k])delete c.mis[k]}if(pret(c)){finir(c,true);f++}}
 if(!n&&!f){fx('no');G.ui.toast(`Il manque : ${manqueTxt(c0.mis)}`,'mal')}else if(!f){fx('pick');G.ui.toast(`Livré. Il manque encore : ${manqueTxt(c0.mis)}`)}}
export const manqueTxt=m=>Object.keys(m).map(k=>`${m[k]} ${ITEMS[k].n.toLowerCase()}`).join(', ');
// emplacement d'un plan entier (maison) : cases alignées, sol commun, porte vers le joueur
export function placePlan(k){const p=g.S.p,G=g.G,P=PIECES[k],yw=angle(),th=Math.round((G.ang??yw)/(Math.PI/2))*Math.PI/2,ty=Math.round(yw/(Math.PI/2))*Math.PI/2,sn=Math.round(Math.sin(th)),cs=Math.round(Math.cos(th)),W=sn?P.h:P.w,D=sn?P.w:P.h,av=(Math.abs(Math.sin(ty))>.5?W:D)*1.5+2.4,X=G.cible?G.cible.x:p.x+Math.sin(ty)*av,Z=G.cible?G.cible.z:p.z+Math.cos(ty)*av,al=(v,n)=>n%2?(Math.floor(v/3)+.5)*3:Math.round(v/3)*3;
 const o={k,x:al(X,W),z:al(Z,D),r:th,ok:true,ch:true};let mx=-99,mn=99;for(let x=-W*1.5;x<=W*1.5+.01;x+=1.5)for(let z=-D*1.5;z<=D*1.5+.01;z+=1.5){const h=H(o.x+x,o.z+z);mx=Math.max(mx,h);mn=Math.min(mn,h)}o.y=mx+.15;const non=w=>{if(o.ok){o.ok=false;o.why=w}};
 if(o.x<-450&&chezEux(o.x,o.z))non(chezEux(o.x,o.z));if(mn<.3||inLake(o.x,o.z))non('Trop près de l\'eau');if(o.y-mn>2.75)non(k=='agora'?'Terrain trop pentu pour une place':'Terrain trop pentu pour cette maison');if(g.tout().some(s=>BUILDS[s.k].g!='rue'&&Math.abs(s.x-o.x)<W*1.5+(BUILDS[s.k].g?.1:.8)&&Math.abs(s.z-o.z)<D*1.5+(BUILDS[s.k].g?.1:.8)))non('La place est déjà prise');
 for(const s of P.l){if(s.lib&&BUILDS[s.k].r&&s.k!='jarre'){const n=g.gene(o.x+s.x*cs+s.z*sn,o.z-s.x*sn+s.z*cs,BUILDS[s.k].r*.8);if(n)non(`${NODES[n.k].n} dans le passage : récolte d'abord`)}if(s.k!='sol')continue;if(g.gene2(o.x+s.x*cs+s.z*sn,o.z-s.x*sn+s.z*cs,1.5))non('La place est déjà prise');const n=g.gene(o.x+s.x*cs+s.z*sn,o.z-s.x*sn+s.z*cs,1.45);if(n)non(`${NODES[n.k].n} dans le passage : récolte d'abord`)}
 o.l=P.l.map(s=>{const x=o.x+s.x*cs+s.z*sn,z=o.z-s.x*sn+s.z*cs,q={k:s.k,x,z,y:s.lib?H(x,z):o.y+s.y,r:0,t:TEINT.has(s.k)?G.teinte:undefined};
  if(BUILDS[s.k].g=='bord'){const a=s.r?(s.f?-1:1):0,b=s.r?0:(s.f?-1:1),nx=a*cs+b*sn,nz=-a*sn+b*cs;q.r=sn?1-s.r:s.r;q.f=(q.r?nx:nz)<0?1:0}else if(!BUILDS[s.k].g||s.lib||BUILDS[s.k].g=='marche')q.r=s.r+th;return q});return o}

// ---- réserves : coffres du camp, ou tas commun quand il n'y en a pas encore
export const depots=o=>[...g.G.structs.filter(s=>BUILDS[s.k].cof&&dst(s,o)<RAYON),...g.G.sacks.filter(s=>s.dep&&dst(s,o)<RAYON)];
export function stock(o){const s={};for(const d of depots(o))for(const k in d.inv)s[k]=(s[k]||0)+d.inv[k];return s}
export function puise(o,k){const d=depots(o).find(d=>d.inv[k]);if(!d)return;if(--d.inv[k]<=0)delete d.inv[k];if(d.dep&&!somme(d.inv)){g.retire(d.m);g.G.sacks=g.G.sacks.filter(s=>s!==d)}}
// ---- bâtir près du camp : ton sac d'abord, puis les coffres. Le camp commence à PRES mètres d'un coffre, de la réserve ou de l'étendard
export const PRES=50;let rT=-1e9,rC={},rN=0;const base=()=>[...g.G.structs.filter(s=>BUILDS[s.k].cof||s.k=='etendard'),...g.G.sacks.filter(s=>s.dep)];
function reserve(neuf){const t=performance.now();if(!neuf&&t-rT<250)return rC;rT=t;const p=g.S.p;rN=base().some(s=>dst(s,p)<PRES)?1:0;return rC=rN?stock(p):{}}
export const enTout=()=>{const o={...reserve()},i=g.S.inv;for(const k in i)o[k]=(o[k]||0)+i[k];return o};
export const aDeQuoi=(c,neuf)=>{const r=reserve(neuf),i=g.S.inv;return Object.keys(c).every(k=>(i[k]||0)+(r[k]||0)>=c[k])};
// ce qui sert vraiment des coffres pour ce coût, et l'état du camp pour l'expliquer dans le menu
export const desCoffres=c=>aDeQuoi(c)&&!g.has(c);
export function etatCoffres(){const L=g.G.structs.filter(s=>BUILDS[s.k].cof);if(!L.length)return null;reserve();return{pres:!!rN,d:Math.round(Math.min(...L.map(s=>dst(s,g.S.p))))}}
// prend ce qu'il faut (ou ce qu'il y a) : rend les quantités obtenues
export function payer(c){const o=g.S.p,eu={};reserve(1);for(const k in c){let r=c[k];const q=Math.min(r,g.S.inv[k]||0);if(q>0){g.take({[k]:q});r-=q}if(r>0&&rN)for(const d of depots(o)){const n=Math.min(r,d.inv[k]||0);if(n<=0)continue;r-=n;if((d.inv[k]-=n)<=0)delete d.inv[k];if(d.dep&&!somme(d.inv)){g.retire(d.m);g.G.sacks=g.G.sacks.filter(s=>s!==d)}if(!r)break}if(c[k]-r>0)eu[k]=c[k]-r}reserve(1);g.G.ui.dirty=1;return eu}
export const chantiers=o=>g.G.sites.filter(c=>dst(c,o)<RAYON);
export function manque(o,st=stock(o)){const m={};for(const c of chantiers(o))for(const k in c.mis)m[k]=(m[k]||0)+c.mis[k];for(const k in m){m[k]-=st[k]||0;if(m[k]<=0)delete m[k]}return m}
const besoin=(o,st)=>{const m=manque(o,st);for(const c of[manqueCmd(o,st),manqueAv(o,st)])for(const k in c)m[k]=(m[k]||0)+c[k];return m};
export function centre(p){const L=g.G.structs,q=k=>L.filter(s=>s.k==k&&dst(s,p)<60).sort((a,b)=>dst(a,p)-dst(b,p))[0],s=q('etendard')||q('coffre')||q('feu')||p;return{x:s.x,z:s.z}}

// ---- décider quoi faire
const PROD={buisson:'baies',herbe:'fibre',fleur:'pavot',galet:'pierre',branche:'bois'},produit=n=>NODES[n.k]?.t||PROD[n.k];
const RES=[['bois','bois',120],['pierre','pierre',90],['fibre','cueil',90],['baies','cueil',60],['cuivre','minerai',40],['etain','minerai',18],['pavot','cueil',16],['poisson','peche',24]];
// q : le métier, si : quand s'y mettre (réserves, habitants, fumoir au camp). Avec un fumoir, on ne grille que le dîner et on fume le reste
const ATEL={cuis:{q:'cuis',st:'feu',i:{viande:1},o:{viandec:1},n:8,a:'Grille la viande',si:(s,h,f)=>!f||(s.viandec||0)+(s.poissong||0)<h*2},grp:{q:'cuis',st:'feu',i:{poisson:1},o:{poissong:1},n:8,a:'Grille le poisson',si:(s,h,f)=>!f||(s.viandec||0)+(s.poissong||0)<h*2},
 fuv:{q:'cuis',st:'fumoir',i:{viande:2,bois:1},o:{viandef:2},n:5,a:'Fume la viande',si:s=>(s.viande||0)>=4},fup:{q:'cuis',st:'fumoir',i:{poisson:2,bois:1},o:{poissonf:2},n:5,a:'Fume le poisson',si:s=>(s.poisson||0)>=4},gal:{q:'cuis',st:'feu',i:{baies:8,fibre:4},o:{galette:1},n:4,a:'Cuit des galettes',si:(s,h)=>(s.baies||0)>=24&&(s.galette||0)<=h*3},forge:{q:'forge',st:'forge',i:{cuivre:3,etain:1,bois:4},o:{bronze:2},n:3,a:'Fond du bronze'}};
const RESF=[...RES,...RES.filter(q=>q[1]=='cueil').map(q=>[q[0],'ferme',q[2]])];
const autres=(e,f)=>{let n=0;for(const a of g.G.ents)if(a!==e&&a.fac=='ally'&&!a.down&&a.o.k=='recolter'&&a.dec&&f(a.dec))n++;return n};
// ---- commandes : ce que l'établi et la forge doivent fabriquer. q : {o: objet, n: nombre de fournées}
export const ATL={etabli:'art',forge:'forge'},recettes=k=>RECIPES.filter(r=>r.st==k||k=='etabli'&&!r.st),RC=o=>RECIPES.find(r=>r.o==o);
export function commande(s,o,n){const L=s.cmd||(s.cmd=[]),q=L.find(c=>c.o==o);if(q)q.n=Math.min(50,q.n+n);else if(L.length<8&&n>0)L.push({o,n});else return false;s.cmd=L.filter(c=>c.n>0);return true}
const ateliers=o=>g.G.structs.filter(s=>ATL[s.k]&&s.cmd?.length&&dst(s,o)<RAYON);
// matières qui manquent aux commandes ; le bronze se ramène à son minerai
function manqueCmd(o,st){const b={};for(const s of ateliers(o))for(const q of s.cmd){const c=RC(q.o).c;for(const k in c)b[k]=(b[k]||0)+c[k]*Math.min(q.n,10)}const d=Math.ceil(((b.bronze||0)-(st.bronze||0))/2);if(d>0){const c=RC('bronze').c;for(const k in c)b[k]=(b[k]||0)+c[k]*d}for(const k in b){b[k]-=st[k]||0;if(b[k]<=0||k=='bronze')delete b[k]}return b}
export function etatCmd(s,q){const e=g.G.ents.find(a=>a.fac=='ally'&&a.o?.k=='recolter'&&a.dec?.q===q),c=RC(q.o).c,j=ATL[s.k];if(e)return`${e.nm} s'en occupe`;const st=stock(centre(s)),m={};for(const k in c)if((st[k]||0)<c[k])m[k]=c[k]-(st[k]||0);if(Object.keys(m).length)return`Il manque au camp : ${manqueTxt(m)}`;const L=gens().filter(a=>apt(a,j)&&!a.jeune);return!L.length?`Il te faut un ${METIERS[j].toLowerCase()}`:L.some(a=>a.o.k=='recolter'&&(!a.o.j||a.o.j==j)&&!a.o.po)?'En attente':`Mets un ${METIERS[j].toLowerCase()} au travail`}
// ---- chasse : le gibier autour du camp. On en laisse toujours un de chaque espèce, et jamais une bête que tu apprivoises
const GIBIER={chevre:1,sanglier:1,loup:2},ZONE=115;
// un chasseur léger s'en tient aux chèvres tant qu'il n'a pas pris de la bouteille
const fort=e=>e.max>=130||e.l>=5;
const chassable=(b,e)=>b&&!b.gone&&b.fac=='wild'&&GIBIER[b.k]&&!b.men&&!b.ko&&!(b.tame>0)&&!(b.fcd>0)&&!b.li&&(b.dead?b.cha===e&&!b.lt:apt(e,'chasse')>=GIBIER[b.k]&&(b.k=='chevre'||fort(e)&&b.l<=e.l+3));
function proie(e){const c=e.dec?.b;if(chassable(c,e))return c;let b=null,bv=1e9;const n={};for(const a of g.G.ents)if(a.fac=='wild'&&!a.dead&&GIBIER[a.k]&&dst(a,e.o)<ZONE)n[a.k]=(n[a.k]||0)+1;
 for(const a of g.G.ents){if(a.dead||!chassable(a,e)||n[a.k]<2||a.k!='chevre'&&rapport(e,a)<1.4||dst(a,e.o)>ZONE||inLake(a.x,a.z)||autres(e,d=>d.b===a))continue;const v=dst(a,e)+(a.k=='loup'?40:0);if(v<bv){bv=v;b=a}}return b}
// ---- postes de production : deux places chacun, trois une fois améliorés ; le compagnon n'a plus à courir les bois
const poste=(e,r)=>{let b=null,bd=1e9;for(const s of g.G.structs){const P=POSTES[s.k];if(!P||!P.o[r]||s.ch&&s.ch!=r||dst(s,e.o)>RAYON||autres(e,d=>d.p===s)>=sieges(s))continue;const d=dst(s,e);if(d<bd){bd=d;b=s}}return b};
export const sieges=s=>s.nv>1?3:2,rangPoste=(e,s)=>{const L=g.G.ents.filter(a=>a!==e&&a.fac=='ally'&&a.dec?.p===s).map(a=>a.dec.i);return[0,1,2].find(i=>!L.includes(i))??0};
export const equipe=s=>g.G.ents.filter(a=>a.fac=='ally'&&a.o.k=='recolter'&&a.dec?.p===s);
export const metierDe=(e,s)=>POSTES[s.k].j.filter(j=>apt(e,j)).sort((a,b)=>apt(e,b)-apt(e,a))[0];
export function posteA(e,s){const c=centre(s),o={j:metierDe(e,s),po:[s.x,s.z]};if(dst(c,s)>RAYON*.9)Object.assign(o,{x:s.x,z:s.z});else Object.assign(o,{x:c.x,z:c.z});g.order('recolter',e,o)}
// réparer : 5 bois par bâtiment abîmé, comme à la main
export const BOISR=5;const abime=e=>{let b=1e9,r=null;for(const s of g.G.structs){const m=BUILDS[s.k].hp;if(s.hp>=m*.9||dst(s,e.o)>RAYON||g.now()-(s.tap||-99)<20||autres(e,d=>d.s===s))continue;const v=dst(s,e)+s.hp/m*30;if(v<b){b=v;r=s}}return r};
function decide(e){const o=e.o,m=o.j,G=g.G,can=j=>apt(e,j)&&(!m||m==j),st=stock(o);
 // envoyé à un poste précis : il y reste, et produit ce qui manque le plus parmi ce que le poste donne
 if(o.po){const s=G.structs.find(s=>POSTES[s.k]&&Math.hypot(s.x-o.po[0],s.z-o.po[1])<.5);if(s&&autres(e,d=>d.p===s)<sieges(s)){const mq=besoin(o,st),q=r=>(e.bag[r]?-3:0)-(mq[r]?2:0)+(st[r]||0)/RES.find(a=>a[0]==r)[2],r=s.ch||Object.keys(POSTES[s.k].o).sort((a,b)=>q(a)-q(b))[0];return{j:m,r,p:s,i:rangPoste(e,s)}}}
 // une commande dont la matière est là passe avant le reste
 for(const s of ateliers(o)){if(!can(ATL[s.k])||autres(e,d=>d.s===s))continue;for(const q of s.cmd){const c=RC(q.o).c;if(Object.keys(c).every(k=>(st[k]||0)+(e.bag[k]||0)>=c[k]))return{j:'cmd',s,q}}}
 if(can('bat'))for(const c of chantiers(o)){if(autres(e,d=>d.c===c)>1)continue;if(pret(c)||Object.keys(c.mis).some(k=>e.bag[k]||st[k]))return{j:'bat',c}}
 if(can('bat')){const s=abime(e);if(s&&(e.bag.bois||st.bois>=BOISR))return{j:'rep',s}}
 if(can('ferme')){const s=G.structs.find(s=>s.k=='potager'&&s.pl&&(s.cr>=1||s.eau<35)&&dst(s,o)<RAYON&&!autres(e,d=>d.s===s));if(s)return{j:'ferme',s}}
 const hab=autres(e,()=>1)+1,grille=manqueAv(o,st).viandec;const fum=G.structs.some(s=>s.k=='fumoir'&&dst(s,o)<RAYON);for(const j of['cuis','grp','fuv','fup','gal','forge']){const A=ATEL[j];if(!can(A.q))continue;const su=e.dec?.j==j?{...st}:st;if(su!==st)for(const k in A.i)su[k]=(su[k]||0)+(e.bag[k]||0);if(!Object.keys(A.i).every(k=>(su[k]||0)>=A.i[k])||A.si&&!A.si(su,hab,fum)&&!(j=='cuis'&&grille))continue;const s=G.structs.find(s=>s.k==A.st&&!s.et&&dst(s,o)<RAYON&&!autres(e,d=>d.s===s));if(s)return{j,s}}
 const mq=besoin(o,st);let best=null,bs=-1e9;for(const [r,j,c0]of RESF){const p=poste(e,r);if((j=='ferme'||j=='peche')&&!p)continue;const cible=r=='baies'?Math.max(c0,hab*16):j=='peche'?Math.max(c0,hab*5):c0;if(!apt(e,j)||m&&m!=j&&!(m=='bat'&&mq[r])||!p&&(e.sans?.[r]||0)>g.now())continue;const plein=((st[r]||0)+(j=='peche'?((st.poissong||0)+(st.poissonf||0))*.7:0))/cible;if(!mq[r]&&(!m||m=='cueil'||m=='minerai'||m=='ferme'||m=='peche')&&plein>(p?.ch?12:j=='peche'?2:4))continue;
  const v=(mq[r]?160+Math.min(80,mq[r]):0)+(1-Math.min(2,plein))*60+apt(e,j)*14-autres(e,d=>d.r==r)*45+(e.bag[r]?70:0)+(p?35:0)+(p?.ch?40:0);if(v>bs){bs=v;best={j,r,p}}}
 if(best?.p)best.i=rangPoste(e,best.p);
 const ac=apt(e,'chasse');if(ac&&(!m||m=='chasse')&&e.hp>e.max*.4&&!((e.sans?.viande||0)>g.now())){let u=null;for(const [r,c0]of[['viande',Math.max(8,hab*3)],['peau',24]]){const plein=((st[r]||0)+(r=='viande'?(st.viandec||0)+(st.viandef||0)*.7:0))/c0;if(!mq[r]&&plein>(m?5:1))continue;const v=(mq[r]?160+Math.min(80,mq[r]):0)+(1-Math.min(2,plein))*60+ac*14-autres(e,d=>d.j=='chasse')*45;if(v>bs){bs=v;u=r}}
  if(u){const b=proie(e);if(b)best={j:'chasse',r:u,b};else(e.sans||(e.sans={})).viande=g.now()+30}}
 return best}

// premier feu, coffre ou étendard : ceux qui travaillaient à l'écart viennent s'y rattacher
export function rattache(o){const C=['feu','coffre','etendard'];if(!C.includes(o.k))return;let n=0;for(const e of g.G.ents){if(e.fac!='ally'||e.o?.k!='recolter'||dst(e.o,o)<RAYON*.5||dst(e.o,o)>260||g.G.structs.some(s=>C.includes(s.k)&&dst(s,e.o)<RAYON))continue;e.o={...e.o,x:o.x,z:o.z};e.dec=e.tk=e.node=null;n++}if(n)g.G.ui.toast(n>1?`${n} compagnons au travail s'installent ici`:'Ton compagnon au travail s\'installe ici')}
// ---- agir. Appelé à chaque « réflexion » d'un compagnon au travail ; règle son but et son geste
const cap=e=>(e.k=='cyclope'?140:45)*(charroi(e)?2:1);
export function va(e,x,z,r,o){const c=x.toFixed(1)+z.toFixed(1)+(o?.y??''),D=Math.hypot(x-e.x,z-e.z),bon=D<r&&(o?.y==null||Math.abs(e.y-o.y)<1.3);if(e.but!=c){e.but=c;e.butT=g.now();e.butD=1e9;e.ch=null;e.butR=0}
 // chemin : tout droit si rien ne gêne, sinon calculé une fois (un seul calcul par image)
 const rad=Math.min(.38,e.rad),a={x:e.x,y:e.y,z:e.z};if(!bon&&D<48&&(!e.ch||e.ch.ko&&g.now()-e.ch.t>9||!e.ch.l.length&&g.now()-e.ch.t>2.5)&&g.G.chT!=g.now()){const b=D>r?{x:x+(e.x-x)*r*.9/D,z:z+(e.z-z)*r*.9/D}:{x,z},h=droit(a,b,rad);if(h!=null&&(o?.y==null||Math.abs(h-o.y)<1.3))e.ch={c,l:[],t:g.now()};else{g.G.chT=g.now();const l=chemin(a,{x,z,y:o?.y},r*.92,rad);e.ch={c,l:l||[],ko:!l,t:g.now()}}}
 const l=e.ch?.l||[];let R=l.length?Math.hypot(l[0].x-e.x,l[0].z-e.z):D;for(let i=1;i<l.length;i++)R+=Math.hypot(l[i].x-l[i-1].x,l[i].z-l[i-1].z);
 // malgré tout coincé : il se débrouille d'un peu plus loin, puis se dégage pour de bon
 if(R<e.butD-1.2){e.butD=R;e.butT=g.now()}const t=g.now()-e.butT;if(t>5&&l.length&&!e.butR){e.butR=1;e.ch=null;e.butD=1e9;e.butT=g.now()}
 if(o?.y==null){if(t>7&&D<r+5&&!l.length)r=D+.4;else if(t>16&&D>=r){const a=Math.atan2(e.x-x,e.z-z);for(const w of[0,1.6,-1.6,3.1]){const X=x+Math.sin(a+w)*(r-.2),Z=z+Math.cos(a+w)*(r-.2);if(H(X,Z)>.2){e.x=X;e.z=Z;e.y=g.gy(X,Z,e.y+3);break}}e.but=null}}
 else if(t>14&&!bon){e.x=x;e.z=z;e.y=o.y;e.but=null;return true}
 e.goal={x,z,r,run:1,...o,w:l};return o?.y==null?D<r:bon}
const outil=(e,k)=>{if(e.R.k!='h'||!e.R.hand)return;if(e.w0===undefined)e.w0=e.R.w??null;const w=k||e.w0;if(e.R.w!==w)hold(e.R,w)};
export function repos(e){if(e.w0!==undefined&&e.R.w!==e.w0)outil(e);e.dec=e.tk=e.ch=e.lit=e.sg=null;g.leve(e);e.act=''}
export function depose(e){const L=depots(e.o),c=L.filter(s=>s.bb).sort((a,b)=>dst(a,e)-dst(b,e))[0]||L[0],o=c||e.o;e.act='Rapporte au camp';e.tk=e.node=null;if(!va(e,o.x,o.z,2))return;let d=c;if(!d){d=g.sack(o.x+.6,o.z+.6,{});d.dep=1}for(const k in e.bag)d.inv[k]=(d.inv[k]||0)+e.bag[k];e.bag={};e.dec=null;g.G.ui.dirty=1}
function prendre(e,veut,q=cap(e)){const L=depots(e.o).filter(s=>Object.keys(veut).some(k=>s.inv[k])).sort((a,b)=>dst(a,e)-dst(b,e))[0];if(!L){e.dec=null;return}e.act='Va chercher de quoi travailler';if(!va(e,L.x,L.z,2))return;for(const k in veut){const n=Math.min(veut[k],L.inv[k]||0,q);if(n>0){e.bag[k]=(e.bag[k]||0)+n;q-=n;L.inv[k]-=n;if(!L.inv[k])delete L.inv[k]}}if(L.dep&&!somme(L.inv)){g.retire(L.m);g.G.sacks=g.G.sacks.filter(s=>s!==L)}g.G.ui.dirty=1}
// sans ouvrage : un tour sur la place, devant la fontaine
export function flane(e){const f=g.G.structs.find(s=>s.k=='fontaine'&&dst(s,e.o)<RAYON);if(!(e.flT>g.now())){e.flT=g.now()+12+Math.random()*22;const cote=f&&dst(f,e)>.5?Math.atan2(e.x-f.x,e.z-f.z):null;for(let i=0;i<8;i++){e.fla=cote==null?Math.random()*6.28:(cote+(Math.random()-.5)*2.4+6.28)%6.28;const q=f||e.o,r=f?3.2+(e.fla*7%1)*2.6:4,X=q.x+Math.sin(e.fla)*r,Z=q.z+Math.cos(e.fla)*r;if(!g.G.structs.some(s=>g.PASSE[s.k]&&Math.hypot(s.x-X,s.z-Z)<2.6))break}}const c=f||e.o,R=f?3.2+(e.fla*7%1)*2.6:4;if(f&&e.act=='Rien à faire ici')e.act='Flâne sur la place';va(e,c.x+Math.sin(e.fla)*R,c.z+Math.cos(e.fla)*R,1.2,{run:0})}
export function travail(e){const G=g.G,n=somme(e.bag);e.goal=null;if(e.d.bt||e.k=='griffon'){if(ouvrage(e))return}if(vivre(e))return;
 if(e.rap){if(n){depose(e);return}e.rap=0}
 let d=e.dec;if(d&&(d.c&&!G.sites.includes(d.c)||d.s&&!G.structs.includes(d.s)||d.p&&(!G.structs.includes(d.p)||d.p.ch&&d.p.ch!=d.r)||d.q&&!d.s.cmd?.includes(d.q)||d.b&&!chassable(d.b,e)))d=null;if(!d||g.now()>e.decT){d=decide(e);if(d?.r!=e.dec?.r||d?.j!=e.dec?.j||d?.p!==e.dec?.p)e.node=null;e.dec=d;e.decT=g.now()+6}
 if(!d){e.tk=e.node=null;outil(e);if(n){depose(e);return}const mq=Object.keys(manque(e.o));e.act=mq.length?`Il manque : ${mq.map(k=>ITEMS[k].n.toLowerCase()).join(', ')}`:e.o.j=='bat'?'Attend un chantier':RES.some(q=>apt(e,q[1])&&(!e.o.j||e.o.j==q[1])&&(stock(e.o)[q[0]]||0)>q[2]*4)?'Réserves pleines, se détend':e.o.j=='peche'?(G.structs.some(s=>POSTES[s.k]?.o.poisson&&dst(s,e.o)<RAYON)?'Réserves pleines, se détend':'Attend une pêcherie'):'Rien à faire ici';flane(e);return}
 const seul=(...L)=>Object.keys(e.bag).every(k=>L.includes(k));
 if(d.j=='bat'){const c=d.c,b=Object.keys(c.mis).some(k=>e.bag[k]);outil(e,'hachep');e.node=null;
  if(!pret(c)){if(b){e.act=`Livre : ${BUILDS[c.k].n}`;e.tk=null;if(va(e,c.x,c.z,2.8)){for(const k in c.mis){const q=Math.min(c.mis[k],e.bag[k]||0);if(q>0){c.mis[k]-=q;e.bag[k]-=q;if(!e.bag[k])delete e.bag[k];if(!c.mis[k])delete c.mis[k]}}fx('bois',dst(e,g.S.p));g.chips(c.x,c.y+.4,c.z,'#96683d',5,2)}return}
   if(n>cap(e)*.6){depose(e);return}e.tk=null;prendre(e,c.mis);return}
  e.act=`Bâtit : ${BUILDS[c.k].n}`;e.tk={c};va(e,c.x,c.z,2.8,{work:1});return}
 if(d.j=='rep'){const s=d.s;outil(e,'hachep');e.node=null;if(s.hp>=BUILDS[s.k].hp){e.dec=null;return}if(!seul('bois')){depose(e);return}if(!(e.bag.bois>=1)&&!s.rep){e.tk=null;prendre(e,{bois:BOISR*2});return}e.act=`Répare : ${BUILDS[s.k].n.toLowerCase()}`;e.tk={rep:s};va(e,s.x,s.z,2.7,{work:1});return}
 if(d.j=='ferme'&&!d.p){const s=d.s;outil(e);e.node=null;if(s.cr<1&&s.eau>=35){e.dec=null;return}e.act=s.cr>=1?'Récolte le potager':'Arrose le potager';e.tk={s};va(e,s.x,s.z,2.4,{work:1});return}
 if(d.j=='cmd'){const r=RC(d.q.o),I=r.c,ks=Object.keys(I);outil(e);e.node=null;if(!seul(...ks,r.o)){depose(e);return}
  if(!ks.every(k=>(e.bag[k]||0)>=I[k])){e.tk=null;if(e.bag[r.o]){depose(e);return}const st=stock(e.o),lot=Math.max(1,Math.min(d.q.n,Math.floor(cap(e)/somme(I)))),v={};if(ks.some(k=>(e.bag[k]||0)+(st[k]||0)<I[k])){if(n)depose(e);else e.dec=null;return}
   for(const k of ks){const q=I[k]*lot-(e.bag[k]||0);if(q>0&&st[k])v[k]=q}prendre(e,v,somme(v));return}
  e.act=`Fabrique : ${ITEMS[r.o].n.toLowerCase()}`;e.tk={q:d.q,at:d.s};va(e,d.s.x,d.s.z,2.2,{work:1});return}
 if(d.j=='chasse'){const b=d.b;outil(e);e.node=e.tk=null;if(n&&!b.dead&&n>=16||Object.keys(e.bag).some(k=>k!='viande'&&k!='peau')){depose(e);return}
  if(b.dead){e.act=`Dépèce : ${b.d.n.toLowerCase()}`;if(va(e,b.x,b.z,1.7)){b.lt=.01;const f=[1,1,1.3,1.6][apt(e,'chasse')]*(1+.06*(b.l-1));for(const k in b.d.loot)e.bag[k]=(e.bag[k]||0)+Math.round(b.d.loot[k]*f);g.S.st.chasse=(g.S.st.chasse||0)+1;fx('pick',dst(e,g.S.p));e.dec=null}return}
  e.act=`Chasse : ${b.d.n.toLowerCase()}`;b.cha=e;const D=dst(b,e);if(D>Math.max(4,e.d.rng*.8)){if(!e.piste||e.piste.b!==b||dst(e.piste,b)>5)e.piste={b,x:b.x,z:b.z};va(e,e.piste.x,e.piste.z,2.5);if(D<12)e.foe=b}else e.foe=b;return}
 const A=ATEL[d.j];if(A){outil(e);e.node=null;if(!seul(...Object.keys(A.i),...Object.keys(A.o))){depose(e);return}if(!Object.keys(A.i).every(k=>(e.bag[k]||0)>=A.i[k])){e.tk=null;const st=stock(e.o),v={};let ko=Object.keys(A.o).some(k=>e.bag[k]);for(const k in A.i){const q=A.i[k]*A.n-(e.bag[k]||0);if((e.bag[k]||0)<A.i[k]&&!st[k])ko=1;if((e.bag[k]||0)<A.i[k]&&st[k])v[k]=q}if(ko){if(n)depose(e);else e.dec=null;return}prendre(e,v,somme(v));return}e.act=A.a;e.tk={A};va(e,d.s.x,d.s.z,2.2,{work:1});return}
 // récolte
 e.tk=null;if(n>=(d.j=='peche'?15:cap(e))||n&&!e.bag[d.r]){depose(e);return}
 if(d.p){const s=d.p,P=POSTES[s.k],R=BUILDS[s.k].r,x=d.i==2?R+.1:d.i?.8:-.8,z=d.i==2?.2:R,c=Math.cos(s.r),q=Math.sin(s.r);outil(e,P.t);e.node=null;e.act=P.a+(Object.keys(P.o).length>1?` : ${ITEMS[d.r].n.toLowerCase()}`:'');e.tk={p:s,r:d.r};va(e,s.x+x*c+z*q,s.z-x*q+z*c,1.05,{work:1});return}
 outil(e,d.j=='bois'?'hachep':d.j=='cueil'?null:'piochep');
 if(!e.node||!e.node.on||produit(e.node)!=d.r){let b=1e9,t=null;for(const q of e.o.x<-450?G.W.n2.values():G.W.nodes){if(!q.on||produit(q)!=d.r)continue;const R=dst(q,e.o);if(R>RAYON)continue;const v=dst(q,e)+R*.4;if(v<b&&!G.ents.some(a=>a!==e&&a.node===q)&&!guettee(e,q)){b=v;t=q}}e.node=t;if(!t){(e.sans||(e.sans={}))[d.r]=g.now()+50;e.dec=null;if(n)depose(e);return}}
 e.act=d.r=='bois'?'Coupe du bois':d.r=='pierre'?'Casse des pierres':d.r=='fibre'?'Ramasse des fibres':d.r=='baies'?'Cueille des baies':d.r=='pavot'?'Cueille des pavots':`Extrait : ${ITEMS[d.r].n.toLowerCase()}`;
 va(e,e.node.x,e.node.z,(NODES[e.node.k].r||.2)*e.node.s+1.1+e.rad*.6,{work:1})}
// un coup porté sur l'ouvrage en cours
export function coup(e){const t=e.tk,D=dst(e,g.S.p),V=j=>vit(e,j);if(!t)return;
 if(t.c){const c=t.c;if(!g.G.sites.includes(c)||!pret(c))return;c.pr+=.2*V('bat')/Math.max(.6,Math.min(3,somme(BUILDS[c.k].c)/18));fx('bois',D);g.chips(c.x,c.y+.5,c.z,'#d9c69c',4,2);g.uxp(e,1);avance(c);if(c.pr>=1){finir(c);e.dec=null}}
 else if(t.rep){const s=t.rep,m=BUILDS[s.k].hp;if(!g.G.structs.includes(s)||s.hp>=m){e.dec=null;return}if(!(s.rep>0)){const n=Math.min(BOISR,e.bag.bois||0);if(!n){e.dec=null;return}if(!(e.bag.bois-=n))delete e.bag.bois;s.rep=n*30}const q=Math.min(s.rep,30*V('bat'));s.rep-=q;s.hp=Math.min(m,s.hp+q);if(s.rep<1)s.rep=0;fx('bois',D);g.chips(s.x,s.y+1,s.z,'#d9c69c',4,2);g.uxp(e,1);if(s.hp>=m){s.rep=0;g.S.st.repa=(g.S.st.repa||0)+1;e.dec=null}}
 else if(t.p){const P=POSTES[t.p.k],o=P.o[t.r];if(!o||!g.G.structs.includes(t.p)){e.dec=null;return}e.gst=(e.gst||0)+V(e.dec?.j||P.j[0])*RENDE[t.p.nv||1]*(laboure(t.p)?1.3:1);fx(P.f,D);g.chips(e.x+Math.sin(e.yaw)*.8,e.y+.8,e.z+Math.cos(e.yaw)*.8,P.c,4,2);if(e.gst<P.n)return;e.gst=0;for(const k in o)e.bag[k]=(e.bag[k]||0)+o[k];g.S.st.prod=(g.S.st.prod||0)+1;g.uxp(e,2)}
 else if(t.q){const q=t.q,s=t.at,r=RC(q.o),I=r.c;if(!s.cmd?.includes(q)||!Object.keys(I).every(k=>(e.bag[k]||0)>=I[k])){e.dec=null;return}e.gst=(e.gst||0)+V(ATL[s.k]);fx(s.k=='forge'?'pierre':'bois',D);g.chips(s.x,s.y+1.1,s.z,s.k=='forge'?'#ffb13b':'#d9c69c',3,2);if(e.gst<Math.max(2.4,somme(I)/6))return;e.gst=0;
  for(const k in I){e.bag[k]-=I[k];if(!e.bag[k])delete e.bag[k]}const c=r.q||1;e.bag[r.o]=(e.bag[r.o]||0)+c;const S=g.S.st;S.made[r.o]=(S.made[r.o]||0)+c;S.cmd=(S.cmd||0)+1;g.xp(2);g.uxp(e,3);g.G.ui.dirty=1;if(--q.n<=0){s.cmd=s.cmd.filter(c=>c!==q);e.rap=1;e.dec=null;g.G.ui.toast(`${e.nm} a terminé : ${ITEMS[r.o].n.toLowerCase()}`,'or')}}
 else if(t.s){const s=t.s;e.gst=(e.gst||0)+V('ferme');if(e.gst<2)return;e.gst=0;if(s.pl&&s.cr>=1){const k=s.pl;e.bag[k]=(e.bag[k]||0)+Math.round(PLANTS[k].q*(laboure(s)?1.3:1));s.cr=0;g.taille(s);fx('pick',D)}else{s.eau=100;fx('splash',D)}g.uxp(e,2);e.dec=null}
 else if(t.A){const A=t.A;e.gst=(e.gst||0)+V(A.q);fx(A.q=='cuis'?'pick':'pierre',D);if(e.gst<2.4)return;e.gst=0;if(!Object.keys(A.i).every(k=>(e.bag[k]||0)>=A.i[k]))return;for(const k in A.i){e.bag[k]-=A.i[k];if(!e.bag[k])delete e.bag[k]}for(const k in A.o){e.bag[k]=(e.bag[k]||0)+A.o[k];if(k=='bronze')g.S.st.made[k]=(g.S.st.made[k]||0)+A.o[k]}g.uxp(e,2)}}
export const force=e=>e.k=='cyclope'?9:2*vit(e,e.dec?.j);

// ---- rangs du camp
const MAISON=['sol','mur','porte','fenetre','comptoir','parapet','toit','escalier'];
export const compte=k=>k=='@hab'?gens().length:k=='@rue'?g.S.rues.length:k=='@lit'?lits():k=='@mur'?g.G.structs.filter(s=>MAISON.includes(s.k)).length:g.G.structs.filter(s=>s.k==k).length;
export const places=()=>RANGS.slice(1,rang()+1).reduce((a,r)=>a+r.p,0)+Math.min(8,g.G.structs.filter(s=>s.k=='toit').length>>2);
export function stepCite(){g.S.st.lits=lits();const r=RANGS[rang()+1];if(!r||!r.q.every(([k,n])=>compte(k)>=n))return;g.S.st.cite=rang()+1;fx('level');g.xp(60*rang());g.G.ui.toast(`Ton camp devient : ${r.n} ! +${r.p} places dans ta troupe`,'or');g.G.ui.dirty=1;g.save()}
