// Ophioussa : logique du jeu.
import * as T from '../lib/three.module.js';
import {DIFS,AMEL,amelN,LEG,DAY,ITEMS,RECIPES,BUILDS,U,NODES,BLESS,GOALS,PLANTS,OFFR,NUANCES,TEINT,VAL,APT,PALIER,STUFF} from './data.js';
import {besoins,veille,leve,nuitee,maisonClose} from './foyer.js';
import * as GU from './guet.js';
import * as CM from './commandes.js';
import * as IN from './instinct.js';
export {leve};
import {placeRue,ruban,seg,ajouteRues,retireRue} from './rues.js';
import {decale} from './terre2.js';
import {makeWorld,setNode,foret,H,slope,inLake,LAKE,PLACES,SPAWN,KG,KI} from './world.js';
import * as I2 from './ile2.js';
import {borne} from './terre2.js';
import * as ZO from './zones2.js';
import * as VI from './villages.js';
import * as CP from './cap.js';
import * as NA from './navire.js';
import * as TA from './talos.js';
import {makeUnit,pose,hold,itemMesh,buildMesh,perron,buildGeo,toit,BG,VMAT,nodeMs} from './models.js';
import {hauteur} from './batis.js';
import {U0,portee} from './matieres.js';
import {VAR,ARBRE} from './flore.js';
import {makeVie,vie} from './vie.js';
import {trie,reunit} from './series.js';
import {lieu as aLieu} from './bete.js';
import {fx,ambient} from './snd.js';
import * as BT from './betail.js';
import {gens,cheptel,feutre,effraye,plein,pleinTxt,dons,tirage,nomDe,don,age,allure,porte,meute,calme,offreTxt,apaise,passe,entrave,stepLien,stepElevage,petit} from './elevage.js';
import * as PO from './pose.js';
import * as CI from './ciel.js';
import * as LE from './legendes.js';
import * as VU from './vue.js';
import * as PI from './pieges.js';
import * as MN from './menaces.js';
import * as AN from './antre.js';
import * as RA from './ralliement.js';
import * as CO from './confiance.js';
import * as CF from './coffres.js';
import * as T3 from './terre3.js';
import * as CT from './cites.js';
import * as LA from './large.js';
import * as GM from './guerre.js';
import * as PE from './peche.js';
import * as VR from './vivres.js';
import * as CV from './convois.js';
import * as SA from './savoirs.js';
import * as EX from './expeditions.js';
import * as IT from './intendance.js';
export const gere=e=>IT.gere(e),dif=()=>DIFS[S.dif??1]||DIFS[1];
import {corps} from './antre.js';
import {aDeQuoi,payer,addSite,delSite,livrer,manqueTxt,placePlan,centre,travail,repos,coup,force,places,stepCite,rattache} from './cite.js';
export const KEY='ophioussa_1';
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const angTo=(a,b,t)=>{let d=(b-a+Math.PI)%(Math.PI*2);if(d<0)d+=Math.PI*2;return a+(d-Math.PI)*Math.min(1,t)};
export const G={on:false,sites:[],pause:true,ui:null,ents:[],structs:[],shots:[],sacks:[],fx:[],raid:null,cam:{yaw:0,p:.22,d:4.6},keys:{},q:null};
const need=l=>Math.round(45*Math.pow(1.32,l-1));export {need};
export const hpOf=(d,l)=>Math.round(d.hp*(1+.12*(l-1)+(d.dur&&l>6?.012*(l-6)**2:0))),dmgOf=(d,l)=>d.dmg*(1+.07*(l-1));
// points placés sur un compagnon, force d'une bête meneuse
export const mxE=e=>Math.round(hpOf(e.d,e.l)*(1+.07*e.ap.vie)*don(e,'vie')*age(e)*(e.men?2.6:1)*LE.vie(e)),dmE=e=>dmgOf(e.d,e.l)*(1+.06*e.ap.force)*don(e,'force')*age(e)*(e.men?1.45:1)*LE.force(e)*(e.bl>now()?.7:1),spE=e=>e.d.sp*(1+.03*e.ap.vit)*don(e,'vit')*LE.allure(e);
let R3,scene,cam,W,sunL,hemi,lamps=[],hero,Pmesh,ghost;

function fresh(){return{v:17,dif:1,sav:{},exp:[],exr:null,int:null,conv:[],rep:null,large:null,flotte:null,vil:null,i2:null,nav:null,selle:0,lig:{n:0,b:{}},leg:{m:{},j:4},err:[],ko:[],antre:{},q:{},pid:Math.random().toString(36).slice(2,10),rues:[],t:DAY*.12,day:1,p:{x:SPAWN.x,z:SPAWN.z,y:0,yaw:Math.PI,hp:100,st:100,f:85,s:80,l:1,xp:0,pts:0,at:{vie:0,end:0,force:0,charge:0,chef:0},gorg:0},inv:{},bar:Array(8).fill(null),sel:0,arm:null,st:{got:{},made:{},built:{},kill:{}},goal:0,seen:'',lost:{},structs:[],allies:[],sacks:[],camps:{},raidDay:0,bless:{},sp:null}}
export let S=fresh();
// la partie sous forme de texte ; en mémoire si le navigateur refuse de stocker
let memo=null;export const brut=()=>{try{return localStorage.getItem(KEY)||memo}catch(e){return memo}},poseBrut=j=>{memo=j;try{localStorage.setItem(KEY,j);return true}catch(e){return false}};
export const hasSave=()=>!!brut();
export function save(vite){if(!G.on||S.dead)return false;LE.garde();const t=S.t+S.day*DAY;
 S.structs=G.structs.map(({k,x,y,z,r,f,t,hp,inv,open,pl,eau,cr,ch,nv,cmd,tri,cat,et,vide,tr,lab,av})=>({k,x,y,z,r,f,t,hp,inv,open,pl,eau,cr,ch,nv,cmd,tri,cat,et,vide,tr,lab,av}));S.allies=G.ents.filter(e=>e.fac=='ally'&&!e.dead).map(e=>({k:e.k,x:e.x,z:e.z,hp:e.hp,l:e.l,xp:e.xp,n:e.nm,o:e.o,pas:e.pas,bag:e.bag,fa:e.fa,rep:e.rep,down:e.down||0,pts:e.pts,ap:e.ap,don:e.don,rb:e.rb,jeune:e.jeune,lien:e.lien,gest:e.gest,repos:e.repos,traite:e.traite,ge:e.ge,haut:e.haut,soin:e.soin,lot:e.lot,tve:e.tve,id:e.id,pa:e.pa,mu:e.mu,char:e.char,liv:e.liv,cv:e.cv,av:e.av,bl:e.bl,bw:e.bw,int:e.int}));S.sacks=G.sacks.map(({x,y,z,inv,dep})=>({x,y,z,inv,dep}));S.err=RA.garde();S.ko=CO.garde();S.sites=G.sites.map(({k,x,y,z,r,f,t,lg,mis,pr,gr,gn})=>({k,x,y,z,r,f,t,lg,mis,pr,gr,gn}));
 S.lost={};for(const n of W.nodes)if(!n.on)S.lost[n.id]=Math.round(n.back-t);I2.manque(S.lost,t);
 const j=JSON.stringify(S),ok=poseBrut(j);G.sauve?.(j,vite);return ok}
export const now=()=>S.t+S.day*DAY;

// ---- petites aides
export const maxHp=()=>100+S.p.at.vie*15,maxSt=()=>100+S.p.at.end*15,maxW=()=>70+S.p.at.charge*20+porte(),maxTroop=()=>3+S.p.at.chef+(G.structs.some(s=>s.k=='etendard')?2:0)+2*Math.min(4,G.structs.filter(s=>s.k=='tente').length)+places();
// la troupe et les bêtes ; les gardes des tours sont à part (voir guet.js)
export const allies=()=>G.ents.filter(e=>e.fac=='ally'&&!e.dead&&e.o?.k!='guet');
export const weight=()=>{let w=0;for(const k in S.inv)w+=S.inv[k]*ITEMS[k].w;return w};
export const has=c=>Object.keys(c).every(k=>(S.inv[k]||0)>=c[k]);
export function take(c,inv=S.inv){for(const k in c){const r=(inv[k]||0)-c[k];if(r>0)inv[k]=r;else delete inv[k]}if(inv==S.inv)G.ui.dirty=1}
export function give(k,n,quiet){n=Math.round(n);if(n<=0)return;S.inv[k]=(S.inv[k]||0)+n;S.st.got[k]=(S.st.got[k]||0)+n;if(!quiet)G.ui.gain(k,n);G.ui.dirty=1;if(ITEMS[k].t&&!S.bar.includes(k)){const i=S.bar.indexOf(null);if(i>=0)S.bar[i]=k}}
export function xp(n){const p=S.p;p.xp+=n;while(p.l<30&&p.xp>=need(p.l)){p.xp-=need(p.l);p.l++;p.pts++;p.sa=(p.sa||0)+SA.PAR;fx('level');G.ui.toast(`Niveau ${p.l} ! Un point à placer et ${SA.PAR} points de savoir : ${G.tac?'':'{KeyI}, '}onglet Personnage`,'or');G.ui.dirty=1}}
export const near=(k,d=4.5)=>G.structs.find(s=>s.k==k&&!s.et&&dst(s,S.p)<d);
export const blessed=k=>(S.bless[k]||0)>now();
const nightF=()=>{const a=S.t/DAY;return clamp(Math.min((a-.68)/.07,(1.0-a)/.06),0,1)};export {nightF}; // jour 0–.68, nuit ensuite
// qualité : les offrandes donnent de meilleurs exemplaires, qui remplacent l'ordinaire
export const qual=k=>PALIER[S.q[k]||0],etoiles=k=>S.q[k]?' '+'★'.repeat(S.q[k]):'',arme=k=>{const t=ITEMS[k]?.t,q=qual(k);if(!t||q==1)return t;const o={...t};for(const a of['dmg','tor','bois','pierre'])if(o[a])o[a]*=q;return o},armure=k=>Math.min(.62,ITEMS[k].arm*qual(k));
const tool=()=>arme(S.bar[S.sel]);

// ce qui s'ouvre, et la demi-largeur du passage
export const PASSE={porte:.75,portail:1.2};
// ---- hachage des obstacles
const SG=new Map();const sk=(x,z)=>KI(Math.floor(x/6),Math.floor(z/6)),VIDE=[];
function aabb(s){if(s.k=='ponton'){s.bb=NA.emprise(s);return}const d=BUILDS[s.k]||{};let a=1.5,b=1.5,h=2.9,y=s.y;
 if(d.g=='sol'){h=2.9;y=s.y-2.9}else if(s.k=='toit'){h=.22;y=s.y-.1;a=b=1.6}else if(d.g=='bord'){a=s.r?.12:1.5;b=s.r?1.5:.12;if(s.k=='palissade'||s.k=='portail'){a=s.r?.24:1.5;b=s.r?1.5:.24;h=3}if(s.k=='rempart'){a=s.r?.3:1.5;b=s.r?1.5:.3;h=3.1}if(s.k=='parapet')h=.8}
 else if(d.g=='marche')h=.01;
 else{a=b=d.r||0;h={guet:GU.HAUT,potager:.3,coffre:.85,pecherie:.35,fumoir:2.4,cellier:1.4,etabli:1,forge:2.6,autel:1.1,feu:.3,etendard:4,tente:0,fontaine:.75,etal:1,banc:.5,vasque:1.2,jarre:.8,lit:.42,table:.8,trophee:1.05,mangeoire:.6,scierie:2.4,carriere:1.5,mine:2.2,plantation:.3,baliste:1,herme:2}[s.k]??0;if(s.k=='feu')a=b=.5;if(s.k=='etal')a=b=.95;if(s.k=='guet')a=b=1.15;if(s.k=='baliste')a=b=.62;if(s.k=='banc')a=b=.55;if(s.k=='vasque')a=b=.25;if(s.k=='table')a=b=.42}
 s.bb={x0:s.x-a,x1:s.x+a,z0:s.z-b,z1:s.z+b,y0:y,y1:y+h}}
// marches de pierre devant une porte trop haute, côté sans plancher
const PLANCH=new Map();
function marches(s){const nx=s.r?1:0,nz=s.r?0:1,sol=v=>PLANCH.get(Math.round(s.x+nx*v)+','+Math.round(s.z+nz*v)+','+Math.round(s.y*4)),A=sol(1.5),B=sol(-1.5);let n=0,d=A?-1:1;if(!!A!=!!B&&s.y-H(s.x,s.z)<3.2&&s.y-H(s.x+nx*d*.5,s.z+nz*d*.5)>.3)while(n<17&&s.y-n*.2>H(s.x+nx*d*(.12+n*.3),s.z+nz*d*(.12+n*.3))+.12)n++;
 const c=n*d;if((s.pn||0)==c)return;s.pn=c;if(s.pm){scene.remove(s.pm);s.pm=null}s.pr=null;if(!n)return;s.pr={nx:nx*d,nz:nz*d,L:n*.3+.12};const m=s.pm=new T.Mesh(perron(n),VMAT);m.castShadow=m.receiveShadow=true;m.position.set(s.x,s.y,s.z);m.rotation.y=Math.atan2(nx*d,nz*d);scene.add(m);for(let v=.6;v<s.pr.L+.3;v+=1.1){const x=s.x+nx*d*v,z=s.z+nz*d*v;tond({k:'banc',x,z,y:H(x,z)})}}
function rehash(){SG.clear();PLANCH.clear();for(const s of G.structs)if(s.k=='sol')PLANCH.set(Math.round(s.x)+','+Math.round(s.z)+','+Math.round(s.y*4),1);for(const s of G.structs){aabb(s);if(s.bb.y1<=s.bb.y0)continue;if(s.k=='porte')marches(s);const R=1+(s.pr?s.pr.L:0);for(let i=Math.floor((s.bb.x0-R)/6);i<=Math.floor((s.bb.x1+R)/6);i++)for(let j=Math.floor((s.bb.z0-R)/6);j<=Math.floor((s.bb.z1+R)/6);j++){const k=KI(i,j);SG.has(k)||SG.set(k,[]);SG.get(k).push(s)}}couvre()}
// toitures : chaque groupe de cases voisines est couvert de tuiles, ou devient un plancher si on bâtit dessus
function couvre(){const L=G.structs.filter(s=>s.k=='toit');if(!L.length)return;const K=(i,j,y)=>i+','+j+','+Math.round(y*2),m=new Map();for(const s of L){s.i=Math.round((s.x-1.5)/3);s.j=Math.round((s.z-1.5)/3);s.gr=0;m.set(K(s.i,s.j,s.y),s)}
 for(const s of L){if(s.gr)continue;const g=[s];s.gr=1;for(let a=0;a<g.length;a++)for(const [i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=m.get(K(g[a].i+i,g[a].j+j,g[a].y));if(n&&!n.gr){n.gr=1;g.push(n)}}
  const plat=g.some(t=>G.structs.some(o=>{const d=BUILDS[o.k].g;return d=='bord'?Math.abs(o.y-t.y-.12)<.3&&Math.abs(o.x-t.x)+Math.abs(o.z-t.z)<1.7:d=='marche'&&Math.abs(o.y+HM-t.y-.12)<.3&&Math.abs(o.x+Math.sin(o.r)*3-t.x)<.3&&Math.abs(o.z+Math.cos(o.r)*3-t.z)<.3||(!d||d=='marche')&&Math.abs(o.x-t.x)<1.6&&Math.abs(o.z-t.z)<1.6&&o.y>t.y-.05&&o.y<t.y+2.4}));
  for(const t of g){const v=[];for(let i=-3;i<4;i++)for(let j=-3;j<4;j++)if((i||j)&&!m.has(K(t.i+i,t.j+j,t.y)))v.push([i,j]);t.vides=plat?null:v;t.m.geometry=plat?buildGeo('toitplat'):toit(v,t.t);
   if(plat)for(const o of G.structs)if(!BUILDS[o.k].g&&Math.abs(o.x-t.x)<1.5&&Math.abs(o.z-t.z)<1.5&&o.y>t.y-.05&&o.y<t.y+2.4){o.y=t.y+.12;o.m.position.y=o.y}}}}
// hauteur d'un escalier au point donné (il monte vers sin r, cos r)
const HM=3.04,marche=(s,x,z)=>HM*clamp(((x-s.x)*Math.sin(s.r)+(z-s.z)*Math.cos(s.r)+1.5)/3,0,1);
export const nearS=(x,z)=>SG.get(sk(x,z))||VIDE;
export function gy(x,z,y=999){let h=H(x,z);const c=PLACES.sanct;{const a=x-c.x,b=z-c.z;if(a*a+b*b<174.24)h+=.26}if(z>400||z<-400)h=CT.sol(x,z,h);for(const s of nearS(x,z)){const b=s.bb;if(s.pr){const q=s.pr,X=x-s.x,Z=z-s.z,v=X*q.nx+Z*q.nz;if(v>-.1&&v<q.L&&Math.abs(X*q.nz-Z*q.nx)<.86){const t=s.y-Math.max(0,v-.12)/.3*.2;if(t<=y+.62&&t>h)h=t}}if(x>b.x0-.2&&x<b.x1+.2&&z>b.z0-.2&&z<b.z1+.2&&!PASSE[s.k]){const t=b.y1+(s.vides?hauteur(s.vides,x-s.x,z-s.z):s.k=='escalier'?marche(s,x,z):0);if(t<=y+.62&&t>h)h=t}}return h}
export function nodesNear(x,z,f){const i=Math.floor(x/8),j=Math.floor(z/8);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const l=W.grid.get(KI(i+a,j+b));if(l)for(const n of l)if(n.on)f(n)}}
function collide(o,r,h=1.7){let hit=null;nodesNear(o.x,o.z,n=>{const R=(n.r??((NODES[n.k].r||0)*n.s));if(!R)return;const dx=o.x-n.x,dz=o.z-n.z,d=Math.hypot(dx,dz),m=R+r;if(d<m&&d>1e-4&&o.y<n.y+4){o.x=n.x+dx/d*m;o.z=n.z+dz/d*m}});if(AN.sous(o.x))AN.paroi(o,Math.min(r,.9));
 for(const s of nearS(o.x,o.z)){const b=s.bb;if(s.k=='escalier'){if(o.y+h<b.y0||b.y1+marche(s,clamp(o.x,b.x0,b.x1),clamp(o.z,b.z0,b.z1))<=o.y+.62)continue}else if(o.y+h<b.y0+.02||o.y+.6>=b.y1)continue;if(PASSE[s.k]){const u=s.r?o.z-s.z:o.x-s.x;if(s.open?Math.abs(u)<PASSE[s.k]-r*.4:0)continue}
  const cx=clamp(o.x,b.x0,b.x1),cz=clamp(o.z,b.z0,b.z1),dx=o.x-cx,dz=o.z-cz,d=Math.hypot(dx,dz);if(d>=r)continue;hit=s;if(d>1e-4){o.x=cx+dx/d*r;o.z=cz+dz/d*r}else{const m=[o.x-b.x0,b.x1-o.x,o.z-b.z0,b.z1-o.z],i=m.indexOf(Math.min(...m));if(i==0)o.x=b.x0-r;if(i==1)o.x=b.x1+r;if(i==2)o.z=b.z0-r;if(i==3)o.z=b.z1+r}}
 return hit}

// ---- êtres
const NAMES={h:['Lysandre','Damon','Theron','Nikias','Kleon','Phaidros','Iason','Timon','Kallias','Doros','Xanthos','Linos','Myron','Agis','Zenon','Alexis','Bion','Kritias','Diokles','Euandros','Philon','Glaukos','Hektor','Leandros','Menon','Nestor','Orestis','Pallas','Straton','Telamon','Aristos','Kimon','Lykos','Moschos','Pyrrhos'],f:['Kassia','Ianthe','Melitta','Thais','Danae','Eirene','Korinna','Daphne','Phoibe','Xenia'],b:['Brontas','Kiron','Ombre','Tonnerre','Aéris','Rokh','Grondeur','Alizé','Cendre','Braise','Nuage','Olive','Galet','Safran','Écume','Myrte','Orage','Figue','Lune','Silex','Mistral','Laurier','Truffe','Comète','Givre','Tison']};
// un prénom qu'aucun compagnon ni soldat à rallier ne porte ; les pillards, eux, n'affichent pas le leur
const nomme=L=>{const l=L.filter(n=>!G.ents.some(e=>e.nm==n&&(e.fac=='ally'||e.fac=='neutral'))),q=l.length?l:L;return q[Math.random()*q.length|0]};
export function spawn(k,x,z,o={}){const d=U[k],R=makeUnit(k),l=o.l||1;const e={k,d,R,x,z,y:gy(x,z),yaw:rnd(0,6),l,max:hpOf(d,l),fac:'wild',tor:0,v:0,atk:-1,cd:rnd(0,1),th:Math.random()*.4,hx:x,hz:z,sz:d.size||1,bag:{},xp:0,...o};e.ap={vie:0,force:0,vit:0,...e.ap};if(e.fac=='wild'&&!d.h&&d.m){if(!e.don)e.don=dons(l);if(d.nid&&!e.men&&R.robe&&e.rb==null){e.rb=tirage();if(e.rb==4)for(const q in e.don)e.don[q]++}}e.pts=e.pts||0;e.max=mxE(e);e.hp=o.hp??e.max;
 if(!e.nm)e.nm=d.h||d.m?nomme(k=='pretresse'||k=='villageoise'?NAMES.f:d.h?NAMES.h:NAMES.b):'';
 const s=({cyclope:1.85,talos:2.35,minotaure:1.62,chef:1.12,griffon:1.15}[k]||1)*(e.leg?LEG[e.leg].t_:e.men?1.45:1);R.g.scale.setScalar(s);e.rad=(R.k=='q'?.6:.38)*(e.sz>1.4?e.sz*.8:1)*(e.leg?1.25:1);e.ht=R.K&&!R.rider?R.K.o.ht*s*.97:1.8*s*(R.rider?1.35:R.k=='q'&&k!='griffon'?.6:1);if(d.ht&&!R.K){e.ht=d.ht*s;e.rad=d.rad*(e.men?1.3:1)}e.s0=s;e.ht0=e.ht;e.rad0=e.rad;allure(e);if(R.serp){R.e=e;R.sol=H;e.rad=e.rad0=k=='ophion'?1:.4;e.ht=e.ht0=R.serp.h+.4}R.g.position.set(x,e.y,z);scene.add(R.g);G.ents.push(e);return e}
export function removeEnt(e){if(e.sur)e.sur=null;scene.remove(e.R.g);if(e.R.serp){e.R.ge.dispose();e.R.mt.dispose()}e.gone=1}
const human=e=>e===S.p||e.fac=='ally';
export function hostile(a,b){if(b.dead||b.ko||b.down>0||b===a)return false;if(a.fac=='grec'||b.fac=='grec')return VI.hostile(a,b);if(human(a))return b!==S.p&&(b.fac=='bandit'||b.fac=='wild'&&(b.ang>0));if(a.fac=='bandit')return human(b);return human(b)}
export const ajoute=m=>scene.add(m),retire=m=>scene.remove(m),tout=()=>G.sites.length?G.structs.concat(G.sites):G.structs;
export function chips(x,y,z,c,n=6,sp=3){for(let i=0;i<n;i++){const p=parts[pi++%parts.length];p.x=x;p.y=y;p.z=z;p.vx=rnd(-sp,sp);p.vy=rnd(1,sp+1.5);p.vz=rnd(-sp,sp);p.t=rnd(.35,.8);p.s=rnd(.04,.11);pim.setColorAt(p.i,col.set(c))}pim.instanceColor.needsUpdate=true}
const parts=[];let pi=0,pim;const col=new T.Color(),M4=new T.Matrix4();
export function hurt(e,dmg,src,tor=0){
 if(e===S.p)return hurtP(dmg,src);if(e.dead||e.down>0)return;
 if(src===S.p&&e.fac=='ally'||e.nef||e.visi)return;if(e.fac=='grec'&&!VI.touche(e,src))return;
 // en fuite, il esquive un coup sur deux
 if(e.fac=='ally'&&src&&!src.piege&&(src.fac=='wild'||src.fac=='bandit'||src.fac=='grec'))dmg*=dif().deg;
 if(e.fuit>now()&&src&&Math.random()<.5){G.ui.num(e,'Esquive','#bfe9ff');return}
 if(src&&src.dec?.j=='chasse'&&src.fac=='ally'&&e.fac=='wild')dmg*=1.35*(e.d.prey&&!(e.fear>0)?1.9:1);else if(e.dec?.j=='chasse'&&e.fac=='ally'&&src?.fac=='wild')dmg*=.6;
 const mult=(src===S.p?(1+S.p.at.force*.08)*(S.inv.coeur?1.12:1):1)*(src&&human(src)&&blessed('force')?1.25:1);dmg*=mult*(1-(e.arm??e.d.arm??0))*(e.fac=='ally'&&LE.a('sanglier')?.92:1);
 if(e.duel&&src!==S.p)return;
 e.hp-=dmg;e.hurtT=1;if(e.ko)e.eff=Math.max(0,(e.eff??100)-dmg/e.max*160);e.ang=e.d.prey?0:18;if(e.d.prey){e.fear=6;e.peur=src}else if(src&&!src.piege)e.foe=src;
 if(tor&&e.d.tmax&&!e.ko&&!e.men&&e.fac=='wild'){e.tor+=tor;if(e.tor>=e.d.tmax*(1+.08*(e.l-1))){e.ko=1;e.eff=e.eff??Math.round(55+45*Math.max(0,e.hp)/e.max);e.tor=e.d.tmax*(1+.08*(e.l-1));e.atk=-1;fx('stun',dst(e,S.p));G.ui.toast(`${e.d.n} assommé ! Dépose-lui à manger, il fera le reste`,'or')}}
 else if(tor&&e.d.h&&e.fac=='bandit')e.cd=Math.max(e.cd,.7);
 G.ui.num(e,Math.round(dmg),e.arm>.3?'#8fa6ad':src===S.p?'#fff':'#ffd9a0');chips(e.x,e.y+e.ht*.6,e.z,e.d.h?'#e9c9a0':'#c9b08a',5,2.4);fx(tor>dmg?'stun':'hit',dst(e,S.p));
 if(!e.d.prey&&e.fac=='wild')for(const o of G.ents)if(o.k==e.k&&o.fac=='wild'&&!o.ko&&dst(o,e)<11&&e.k!='griffon')o.ang=Math.max(o.ang||0,12);
 if(e.fac=='bandit')for(const o of G.ents)if(o.fac=='bandit'&&dst(o,e)<16){o.alert=14;o.foe=o.foe||(src?.piege?null:src)}
 if(e.duel&&e.hp<=e.max*.15){e.duel=0;e.hp=Math.round(e.max*.4);e.ang=0;join(e,'reconnaît ta valeur et te rejoint');return}
 if(e.hp<=0&&e.fac=='grec'&&VI.aZero(e,src))return;
 if(e.hp<=0){e.hp=0;if(e.fac=='ally'){e.down=75;e.atk=-1;e.aid=null;if(e.haut||e.ec)GU.choit(e);G.ui.toast(`${e.nm} (${e.d.n}) est à terre ! Relève-le avec un bandage`,'mal');return}die(e,src)}
}
function die(e,src){e.dead=1;if(e.sur)BT.debarque(e);if(e.fac=='ally')BT.perdu(e,'mort');e.dt=0;fx('die',dst(e,S.p));if(e.nm&&e.fac=='ally'){G.ui.toast(`${e.nm} (${e.d.n}) est mort au combat`,'mal');return}
 if(src&&human(src)){const g=Math.round(e.d.xp*(1+.18*(e.l-1))*(e.men?4:1));xp(src===S.p?g:Math.ceil(g*.6));for(const a of allies().concat(GU.gardes()))if(dst(a,e)<40)uxp(a,g*.6);const kk=e.d.k||e.k;S.st.kill[kk]=(S.st.kill[kk]||0)+1;}
 IN.tombe(e,src);MN.tombe(e);LE.tombe(e);if(e.fac=='grec')VI.mort(e,src);RA.tombe(e,!!src&&human(src));if(e.ko)CO.reprends(e);
 if(e.R.serp)AN.mort(e);if(e.k=='talos')TA.mort(e);if(e.k=='minotaure'){S.st.boss=1;S.bossT=0;fx('level');setTimeout(()=>G.ui.win(),2500)}
 if(e.camp&&!G.ents.some(o=>o.camp==e.camp&&!o.dead)&&!ZO.camp(e.camp)){S.camps[e.camp]={...(S.camps[e.camp]||{}),clr:S.day};if(!S.camps[e.camp].idole){S.camps[e.camp].idole=1;sack(PLACES[e.camp].x+2,PLACES[e.camp].z+2,{idole:1,bronze:2,bandage:2,galette:3});G.ui.toast(`${PLACES[e.camp].n} libéré ! L'idole est au centre du camp`,'or')}else G.ui.toast(`${PLACES[e.camp].n} libéré !`,'or')}}
export function maj(e){const m=mxE(e);e.hp+=Math.max(0,m-e.max);e.max=m}
export function monte(e,k){if(!(e.pts>0)||k=='vit'&&e.ap.vit>=10)return false;e.pts--;e.ap[k]++;maj(e);return true}
// domptage : moins la bête a souffert et mieux elle a mangé, plus elle gagne de niveaux
export const bonus=e=>Math.round((1+e.l*.5)*(e.eff??100)/100);
// les points d'un compagnon se placent tout seuls : vie et dégâts à tour de rôle, un peu de vitesse ; qui ne se bat pas gagne vie et vitesse
export function repartit(e){if(!(e.pts>0))return;const a=e.ap;while(e.pts>0){e.pts--;const v=(a.vit+1)*(e.d.dmg?4:2)<=a.vie+a.force+a.vit+1&&a.vit<10;a[v?'vit':e.d.dmg&&a.force<a.vie?'force':'vie']++}maj(e);G.ui.dirty=1}
export function uxp(e,n){e.xp+=n;const c=30+e.l*22;if(e.xp>=c&&e.l<30){e.xp-=c;e.l++;e.pts++;const G_=GU.garde(e);if(G_)GU.grade(e);else{repartit(e);maj(e)}// un niveau remet d'aplomb : vie, ventre, repos
 e.fa=100;e.rep=now()+DAY*.68;e.ven=0;if(!(e.down>0)&&!e.dead)e.hp=e.max;if(e.jeune)e.jeune.f=100;chips(e.x,e.y+e.ht,e.z,'#f7c23c',10,2);G.ui.toast(G_?`${e.nm}, garde, passe niveau ${e.l}`:`${e.nm} passe niveau ${e.l}, en pleine forme`);G.ui.dirty=1}}
export function join(e,txt){if(plein(e)){G.ui.toast(pleinTxt(e),'mal');return false}
 if(!e.d.h&&e.eff!=null){const n=bonus(e);if(n){e.l+=n;e.pts+=n;maj(e);txt+=` avec ${n} niveau${n>1?'x':''} de plus`}e.eff=null}
 e.fac='ally';RA.rallie(e);e.o={k:'suivre'};e.ko=0;e.li=0;if(e.lm)e.lm.visible=false;if(e.d.prey)e.pas=1;e.tor=0;e.ang=0;e.foe=null;e.camp=null;e.bag={};if(!e.d.h)S.st.apv=(S.st.apv||0)+1;if(!e.d.bt){S.st.tamed=(S.st.tamed||0)+1;}if(!e.d.h&&e.d.m=='assommer')S.st.beast=(S.st.beast||0)+1;xp(e.d.xp);BT.inscris(e);fx('join');G.ui.toast(`${e.nm} (${nomDe(e)}, niv. ${e.l}) ${txt}`,'or');G.ui.dirty=1;return true}
// compagnon de départ : proposé tant que personne n'a rejoint la troupe
export const aChoisir=()=>!S.st.choix&&!S.st.tamed&&!gens().length;
export function choisir(k){if(!aChoisir())return null;S.st.choix=1;if(!k){S.st.solo=1;save();return null}const p=S.p;let x=p.x,z=p.z;for(const a of[1.2,-1.2,2.4,-2.4,0,3.14]){const X=p.x+Math.sin(p.yaw+a)*2.2,Z=p.z+Math.cos(p.yaw+a)*2.2;if(H(X,Z)>.3&&Math.abs(gy(X,Z,p.y+1)-p.y)<1.2){x=X;z=Z;break}}
 const e=spawn(k,x,z,{fac:'ally',l:1,o:{k:'suivre'}});e.y=gy(x,z,p.y+1);fx('join');G.ui.dirty=1;save();return e}
export function sack(x,z,inv,y){const s={x,z,y:y??gy(x,z),inv};s.m=buildMesh('sac');s.m.position.set(x,s.y,z);scene.add(s.m);G.sacks.push(s);return s}
// rien ne se perd, mais l'île ne se couvre pas de sacs : au-delà de vingt, le plus ancien rejoint son voisin
const verse=(q,inv)=>{for(const k in inv)q.inv[k]=(q.inv[k]||0)+inv[k]};
function range_(){let L=G.sacks.filter(s=>!s.dep);while(L.length>20){const a=L.shift();let b=null,m=1e9;for(const s of L){const d=dst(s,a);if(d<m){m=d;b=s}}verse(b,a.inv);scene.remove(a.m);G.sacks=G.sacks.filter(s=>s!==a)}}
export const blesseP=d=>hurtP(d);
function hurtP(d,src){const p=S.p;if(p.roll>0||S.dead||G.wake>0)return;const a=S.arm?armure(S.arm):0;d*=1-a;if(G.mount&&src){hurt(G.mount,d*.6*(1-BT.protege()),src);d*=.4}if(src&&src.fac!='neutral')d*=dif().deg;p.hp-=d;p.noReg=6;G.ui.hit(src);fx('hurt');G.shake=.25;if(src)G.lastFoe=src;
 const du=G.ents.find(e=>e.duel);if(du&&p.hp<=maxHp()*.12){p.hp=maxHp()*.2;du.duel=0;du.ang=0;du.hp=du.max;G.wake=2;G.ui.toast(`${du.nm} retient son dernier coup : « Reviens quand tu seras prêt. »`,'mal');return}
 if(p.hp<=0){p.hp=0;dieP()}}
export function dieP(){const mer=NA.mort();S.dead=1;S.p.bru=0;G.mount=null;fx('die');const inv={};for(const k in S.inv)if(!mer&&!ITEMS[k].t&&!ITEMS[k].arm&&k!='outre'&&k!='idole'&&k!='coeur'&&!k.startsWith('t_')){inv[k]=S.inv[k];delete S.inv[k]}if(Object.keys(inv).length){const q=G.sacks.find(s=>!s.dep&&dst(s,S.p)<7&&Math.abs(s.y-S.p.y)<4);if(q)verse(q,inv);else sack(S.p.x,S.p.z,inv)}range_();G.ui.death()}
export function respawn(){const p=S.p,i2=ZO.ici(),l0=S.sp&&G.structs.find(s=>(s.k=='paillasse'||s.k=='lit')&&Math.abs(s.x-S.sp.x)<.5&&Math.abs(s.z-S.sp.z)<.5),b=l0&&(!i2||ZO.sur(l0.x))?l0:null,rf=i2&&!b&&ZO.refuge(p);S.dead=0;p.x=b?b.x+1.4:rf?rf.x:SPAWN.x;p.z=b?b.z:rf?rf.z:SPAWN.z;if(ZO.sur(p.x))I2.pret(p);p.y=gy(p.x,p.z);G.cam.py=null;p.hp=maxHp()*.7;p.st=maxSt();p.tc=20;p.mou=0;p.ven=0;p.f=Math.max(p.f,45);p.s=Math.max(p.s,45);G.vy=0;G.wake=3;for(const e of G.ents){if(e.fac=='bandit'&&!e.raid)e.alert=0;e.foe=null;if(e.fac=='ally'&&e.o.k=='suivre'&&!e.down){e.x=p.x+rnd(-3,3);e.z=p.z+rnd(-3,3);e.y=gy(e.x,e.z,p.y+1)}}save()}

// ---- peuplement
const RSPOT=[];function findSpot(f,cx=0,cz=0,r=200,t=400){for(let i=0;i<t;i++){const a=rnd(0,6.28),d=Math.sqrt(Math.random())*r,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;if(H(x,z)>1.6&&slope(x,z)<.6&&!inLake(x,z)&&f(x,z,H(x,z)))return[x,z]}return null}
const away=(x,z,d=45)=>Math.hypot(x-S.p.x,z-S.p.z)>d&&!G.structs.some(s=>Math.hypot(x-s.x,z-s.z)<22);
const outP=(x,z)=>Object.values(PLACES).every(p=>Math.hypot(x-p.x,z-p.z)>p.r+8);
const POP={chevre:[13,(x,z,h)=>h<20&&outP(x,z)],sanglier:[8,(x,z,h)=>h<20&&outP(x,z)&&z<120],loup:[8,(x,z,h)=>h>6&&outP(x,z)&&z<95],centaure:[4,(x,z,h)=>h<16&&outP(x,z)&&x>15&&z<110],griffon:[2,(x,z,h)=>h>24],cyclope:[2,(x,z,h)=>h>7&&outP(x,z)&&x<-50&&z<40],
 cheval:[4,(x,z,h)=>h<15&&outP(x,z)&&slope(x,z)<.35],taureau:[3,(x,z,h)=>h<18&&outP(x,z)&&z<125],ours:[2,(x,z,h)=>h>8&&outP(x,z)&&z<70&&Math.hypot(x-SPAWN.x,z-SPAWN.z)>95],aigle:[3,(x,z,h)=>h>16&&outP(x,z)],tortue:[2,(x,z,h)=>h<4.2&&outP(x,z)&&Math.hypot(x-SPAWN.x,z-SPAWN.z)>35]};
const SEULS={ours:55,tortue:60,taureau:0};
const REC=['frondeur','frondeur','epeiste','epeiste','archer','hoplite','cavalier','pretresse'];
function populate(first){
 for(const k in POP){const n=G.ents.filter(e=>e.k==k&&e.fac=='wild'&&!e.dead&&!e.leg).length;for(let i=n;i<POP[k][0];i++){const s=findSpot((x,z,h)=>POP[k][1](x,z,h)&&away(x,z)&&(!(U[k].tmax&&!U[k].bt||SEULS[k])||!G.ents.some(e=>e.k==k&&Math.hypot(e.x-x,e.z-z)<(SEULS[k]||(k=='cyclope'?62:30)))));if(s){const men=(k=='loup'||k=='sanglier')&&S.day>1&&Math.random()<.2&&!G.ents.some(e=>e.men&&!e.leg&&!e.dead);spawn(k,...s,{l:(men?4+(S.day/2|0):1)+(Math.pow(Math.random(),1.5)*Math.min(12,4+S.day)|0),men})};if(!first)break}}
 const cur=G.ents.filter(e=>e.fac=='neutral').map(e=>e.k);for(const k of REC){const i=cur.indexOf(k);if(i>=0){cur.splice(i,1);continue}if(!first&&Math.random()<.6)continue;
  const easy=first&&(k=='frondeur'||k=='epeiste')&&!RSPOT.includes(k);if(easy)RSPOT.push(k);const s=easy?findSpot((x,z,h)=>outP(x,z)&&h>2.5,SPAWN.x,SPAWN.z-55,38):findSpot((x,z,h)=>outP(x,z)&&h<24&&away(x,z,30));if(s)spawn(k,...s,{fac:'neutral',l:easy?1:1+(Math.random()*4|0)})}
 for(const [c,l,comp] of [['est',1,['pillard','pillard','pillarda','chef']],['ouest',3,['pillard','pillard','pillard','pillarda','chef']],['nord',5,['pillard','pillard','pillard','pillarda','pillarda','chef']]]){const st=S.camps[c];if(G.ents.some(e=>e.camp==c&&!e.dead)||st&&st.clr&&S.day-st.clr<3||!first&&!away(PLACES[c].x,PLACES[c].z,60))continue;
  comp.forEach((k,i)=>{const a=i*6.28/comp.length;spawn(k,PLACES[c].x+Math.cos(a)*6.5,PLACES[c].z+Math.sin(a)*6.5,{fac:'bandit',camp:c,l:(st?.clr?Math.max(l,Math.round(S.p.l*.65)-2+l/2|0):l)+(Math.random()*2|0)})})}
}
const DECO=[];export const gene2=(x,z,m)=>DECO.some(n=>Math.max(Math.abs(n.x-x),Math.abs(n.z-z))<m+n.r);
function decor(){const put=(k,x,z,r=0,rad=0,y)=>{const m=buildMesh(k);m.position.set(x,y??H(x,z)-.05,z);m.rotation.y=r;scene.add(m);if(m.leger)LOIN.push(m);if(rad){const g=KG(x,z),n={x,z,y:m.position.y,r:rad,on:true,k:'_'};W.grid.has(g)||W.grid.set(g,[]);W.grid.get(g).push(n);DECO.push(n)}return m};
 const s=PLACES.sanct;put('dalle',s.x,s.z,0,0,s.h);for(let i=0;i<14;i++){const a=i*6.283/14+.22,x=s.x+Math.cos(a)*17,z=s.z+Math.sin(a)*17;const br=i%5==2||i==3,m=put(br?'ruine':i%7==4?'couche':'colonne',x,z,br?i*1.57:a,i%7==4?1:.8);if(br)m.scale.setScalar(.8+(i*37%10)*.045)}for(const i of[0,5,8,9,13]){const P=q=>{const a=q*6.283/14+.22;return[s.x+Math.cos(a)*17,s.z+Math.sin(a)*17]},A=P(i),B=P((i+1)%14),ya=H(...A),yb=H(...B);if(Math.abs(ya-yb)<.35)put('linteau',(A[0]+B[0])/2,(A[1]+B[1])/2,Math.atan2(A[1]-B[1],B[0]-A[0]),0,Math.max(ya,yb)+5.81)}put('socle',s.x-10.5,s.z+4,1.93,1.4,s.h+.16);for(const[x,z]of[[-9.2,7.6],[-11.8,.4],[9.2,7.6],[11.8,.4]])if(aLieu('statue'))put('statue',s.x+x,s.z+z,Math.atan2(-x,-z),.8,s.h+.16);G.socle={x:s.x-10.5,z:s.z+4};
 for(const c of['ouest','est','nord']){const p=PLACES[c];for(let i=0;i<4;i++){const a=i*1.57+.7;put('tentep',p.x+Math.cos(a)*11.5,p.z+Math.sin(a)*11.5,-a-1.57,1.7)}put('pique',p.x+4,p.z-5,.4,.2);put('pique',p.x-5,p.z+4,2,.2);const f=put('feu',p.x,p.z,0,.6);G.fires.push({x:p.x,y:f.position.y,z:p.z})}
 put('epave',SPAWN.x+8.5,SPAWN.z+7,.5,2);
}

// ---- constructions
// l'herbe et les fougères s'effacent sous ce qu'on bâtit (remises en place à la partie suivante)
const TONTE=[],mt0=new T.Matrix4().makeScale(0,0,0),mt1=new T.Matrix4();
// une rue efface l'herbe là où elle passe
export function tondRues(l){const B=l.map(r=>r.length==3?[r[0],r[1],r[2]+1]:[(r[0]+r[2])/2,(r[1]+r[3])/2,Math.hypot(r[2]-r[0],r[3]-r[1])/2+2]),pres=(x,z,m)=>B.some(b=>Math.abs(b[0]-x)<b[2]+m&&Math.abs(b[1]-z)<b[2]+m),su=(x,z)=>W.sur(x,z)>95;
 for(const n of W.deco)if(n.k=='fougere'&&n.on&&pres(n.x,n.z,1)&&su(n.x,n.z)){n.on=false;setNode(n,false);TONTE.push(n)}
 for(const c of W.chunks)if(c.h&&pres(c.x,c.z,13))for(const m of c.ms){const A=m.instanceMatrix.array;let q=0;for(let i=0;i<m.count;i++)if(A[i*16+5]&&su(A[i*16+12],A[i*16+14])){TONTE.push([m,i,mt1.fromArray(A,i*16).clone()]);m.setMatrixAt(i,mt0);q=1}if(q)m.instanceMatrix.needsUpdate=true}
 for(const n of W.tous())if(n.on&&!NODES[n.k].r&&pres(n.x,n.z,1)&&su(n.x,n.z)){setNode(n,false);n.back=now()+DAY*3}}
function tond(s){const d=BUILDS[s.k];if(s.y-H(s.x,s.z)>2.4)return;const g=d.g,a=g=='sol'?1.72:g=='bord'?(s.r?.35:1.5):Math.max(.8,(d.r||.8)*.95),b=g=='bord'?(s.r?1.5:.35):a,in_=(x,z,m=0)=>Math.abs(x-s.x)<a+m&&Math.abs(z-s.z)<b+m;
 for(const n of W.deco)if(n.k=='fougere'&&n.on&&in_(n.x,n.z,.35)){n.on=false;setNode(n,false);TONTE.push(n)}
 for(const c of W.chunks)if(c.h&&Math.abs(c.x-s.x)<15&&Math.abs(c.z-s.z)<15)for(const m of c.ms){const A=m.instanceMatrix.array;let q=0;for(let i=0;i<m.count;i++)if(A[i*16+5]&&in_(A[i*16+12],A[i*16+14],.1)){TONTE.push([m,i,mt1.fromArray(A,i*16).clone()]);m.setMatrixAt(i,mt0);q=1}if(q)m.instanceMatrix.needsUpdate=true}
 for(const n of W.tous())if(n.on&&!NODES[n.k].r&&in_(n.x,n.z,.1)){n.on=false;setNode(n,false);n.back=now()+DAY*3}}
export const gene=(x,z,m)=>{for(const n of x<-450?W.n2.values():W.nodes)if(n.on&&NODES[n.k].r&&Math.max(Math.abs(n.x-x),Math.abs(n.z-z))<m+NODES[n.k].r*n.s*.7)return n};
export const rot=s=>(BUILDS[s.k].g=='bord'?(s.r?Math.PI/2:0)+(s.f?Math.PI:0):s.r||0),geoS=s=>s.et&&s.k=='feu'?'feu_e':s.vide&&s.k=='filet'?'filet_e':s.nv>1&&BG[s.k+'_'+s.nv]?s.k+'_'+s.nv:s.r==1&&BG[s.k+'1']&&BUILDS[s.k].g?s.k+'1':s.k;
// eau des fontaines
const EAU=new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.78,shininess:90,specular:'#ffffff',depthWrite:false});EAU.onBeforeCompile=s=>{s.uniforms.vent=U0.vent;s.vertexShader='varying vec3 vE;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvE=position;');s.fragmentShader='uniform float vent;varying vec3 vE;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float r=length(vE.xz);bool plat=abs(vE.y-.57)<.02||abs(vE.y-1.515)<.02;float o=plat?sin(r*17.-vent*5.+sin(vE.x*9.+vent)*.8)*.5+.5:sin(vE.y*26.+vent*17.+vE.x*30.)*.5+.5;diffuseColor.rgb*=.86+.34*o*o;diffuseColor.a*=plat?.92:.55+.4*o;`)};
export function addStruct(o){const s={r:0,hp:BUILDS[o.k].hp,...o};if(BUILDS[s.k].cof||s.k=='mangeoire')s.inv=s.inv||{};s.m=buildMesh(geoS(s),s.t);s.m.position.set(s.x,s.y,s.z);s.m.rotation.y=rot(s);if(s.k=='fontaine'){const e=buildMesh('fontaine_eau');e.material=EAU;e.castShadow=false;s.m.add(e)}if(s.k=='baliste'){const b=s.tete=buildMesh('baliste_t');b.position.y=1.02;b.add(buildMesh('carreau_p'));s.m.add(b)}if(s.k=='porte'){const b=buildMesh('battant');b.position.set(-.73,0,0);s.m.add(b);s.bat=[[b,0,-1.7]]}if(s.k=='portail')s.bat=[[-1.22,0,-1.6],[1.22,Math.PI,Math.PI+1.6]].map(([x,f,o])=>{const b=buildMesh('vantail');b.position.set(x,0,0);s.m.add(b);return[b,f,o]});for(const b of s.bat||[])b[0].rotation.y=b[s.open?2:1];if(s.k=='potager'){s.eau=s.eau??60;s.cr=s.cr||0;plante(s)}for(const [n,c]of W.blocs)if(c.on&&Math.hypot(n.x-s.x,n.z-s.z)<c.r+2){c.on=false;setNode(n,false)}if(s.tr)LE.montre(s);scene.add(s.m);G.structs.push(s);tond(s);rehash();return s}
export const geoFeu=s=>buildGeo(geoS(s));
export function delStruct(s){if(s.tr){give('t_'+s.tr,1);s.tr=null}scene.remove(s.m);if(s.k=='porte'&&s.pm)scene.remove(s.pm);G.structs.splice(G.structs.indexOf(s),1);rehash();if(s.inv&&Object.keys(s.inv).length)sack(s.x,s.z,s.inv);chips(s.x,s.y+1,s.z,'#96683d',16,4)}
const FEMB=new Set('paillasse mangeoire tente forge porte fenetre palissade guet pieux baliste scierie carriere plantation mine pecherie rue place fontaine treille table vasque jarre maisonnette maison echoppe maisonangle maisonetage grandemaison maisoncour agora'.split(' '));
export function hurtS(s,d){s.hp-=d;s.tap=now();chips(s.x,s.y+1,s.z,'#96683d',4);fx('bois',dst(s,S.p));if(s.hp<=0){G.ui.toast(`${BUILDS[s.k].n} détruit${FEMB.has(s.k)?'e':''} !`,'mal');delStruct(s);MN.casse(s)}}
// potager : la pousse avance tant que la terre est humide ; au bord du lac, elle l'est toujours
export const taille=s=>s.pm&&s.pm.scale.setScalar(.12+.88*s.cr);
function plante(s){if(s.pm)s.m.remove(s.pm);s.pm=null;if(s.pl){s.pm=buildMesh('pl_'+s.pl);s.pm.position.y=.02;s.m.add(s.pm);taille(s)}}
const rive=s=>Math.hypot(s.x-PLACES.lac.x,s.z-PLACES.lac.z)<36;
function pousse(dt){for(const s of G.structs)if(s.k=='potager'&&s.pl){if(rive(s))s.eau=100;if(CI.pleut())s.eau=Math.min(100,s.eau+dt*2);const t=Math.min(dt,s.eau/100*DAY*1.1);s.eau=Math.max(0,s.eau-dt*100/(DAY*1.1)*CI.seche());if(s.cr<1){s.cr=Math.min(1,s.cr+t/(DAY*.55)*(BT.laboure(s)?1.5:1));taille(s)}}}
export function semer(s,k){const c={[k]:PLANTS[k].g};if(!aDeQuoi(c,1)){fx('no');return}payer(c);s.pl=k;s.cr=0;plante(s);S.st.sem=1;fx('pherbe');chips(s.x,s.y+.4,s.z,'#6b4a30',8,1.6)}
export function arroser(s){if(!(S.inv.outre&&S.p.gorg>0)){fx('no');G.ui.toast('Il te faut une outre pleine : bois au lac pour la remplir','mal');return}S.p.gorg--;s.eau=Math.min(100,s.eau+50);fx('splash')}
export function cueillir(s){if(!s.pl||s.cr<1)return;const n=PLANTS[s.pl].q*(blessed('moisson')?1.5:1)*(BT.laboure(s)?1.3:1);give(s.pl,n);xp(8);s.cr=0;taille(s);fx('pick')}
const GR=3;
// la maison entière : pièces voisines de même teinte
function maisonDe(s){const L=G.structs.filter(q=>TEINT.has(q.k)&&(q.t||0)==(s.t||0)),g=[s],vu=new Set(g);for(let i=0;i<g.length;i++)for(const q of L)if(!vu.has(q)&&Math.hypot(q.x-g[i].x,q.z-g[i].z)<3.1&&Math.abs(q.y-g[i].y)<3.2){vu.add(q);g.push(q)}return g}
export function couleur(){if(!G.build)return;G.teinte=((G.teinte||0)+1)%NUANCES.length;G.tf=1;fx('pick')}
function peindre(k,x,z){const o={k,x,z,r:G.cam.yaw,ok:true,t:G.teinte||0};let b=3.2;for(const s of G.structs)if(TEINT.has(s.k)&&s.k!='toit'){const d=Math.hypot(s.x-x,s.z-z)+Math.abs(s.y-S.p.y)*.3;if(d<b){b=d;o.s=s}}o.y=gy(x,z,S.p.y+1);if(!o.s){o.ok=false;o.why='Vise le mur d\'une maison'}else if((o.s.t||0)==o.t){o.ok=false;o.why=`Déjà peinte en ${NUANCES[o.t].n.toLowerCase()} : change de couleur avec {KeyT}`}else if(!aDeQuoi(BUILDS[k].c)){o.ok=false;o.why=`Il faut ${manqueTxt(BUILDS[k].c)}`}return o}
function place(k){if(BUILDS[k].g=='plan')return placePlan(k);if(BUILDS[k].g=='rue')return placeRue(k);if(k=='ponton'){const o=NA.place(k);o.ch=!aDeQuoi(BUILDS[k].c);return o}const GS=tout();const p=S.p,d=BUILDS[k],yaw=G.cam.yaw,ds=clamp(5.2-G.cam.p*5,2.2,5.5),C=G.cible,x=C?C.x:p.x+Math.sin(yaw)*ds,z=C?C.z:p.z+Math.cos(yaw)*ds,at=(k2,X,Z,Y)=>GS.find(s=>s.k==k2&&Math.abs(s.x-X)<.1&&Math.abs(s.z-Z)<.1&&(Y==null||Math.abs(s.y-Y)<1));
 if(d.g=='peint')return peindre(k,x,z);
 let o={k,x,z,y:0,r:0,ok:true};
 if(d.g=='sol'){o.x=(Math.floor(x/GR)+.5)*GR;o.z=(Math.floor(z/GR)+.5)*GR;const n=[[3,0],[-3,0],[0,3],[0,-3]].map(a=>at('sol',o.x+a[0],o.z+a[1])).find(Boolean);let mx=-99,mn=99;for(const a of[-1.4,0,1.4])for(const b of[-1.4,0,1.4]){const h=H(o.x+a,o.z+b);mx=Math.max(mx,h);mn=Math.min(mn,h)}o.y=n&&n.y>mx-.1&&n.y-mn<2?n.y:mx+.15;if(o.y-mn>2||mn<.3)o.ok=false,o.why='Terrain trop pentu ou trop bas';if(at('sol',o.x,o.z)){o.ok=false;o.why='Déjà construit'}}
 else if(d.g=='bord'){const i=Math.floor(x/GR),j=Math.floor(z/GR),fx_=x/GR-i,fz=z/GR-j,m=[fx_,1-fx_,fz,1-fz];if(G.cote!=null&&G.ancre&&Math.hypot(x-G.ancre[0],z-G.ancre[1])>2.6)G.cote=null;const q=G.cote??m.indexOf(Math.min(...m));o.q=q;o.vu=[x,z];if(q<2){o.r=1;o.x=(i+q)*GR;o.z=(j+.5)*GR}else{o.x=(i+.5)*GR;o.z=(j+q-2)*GR}
  const adj=o.r?[[-1.5,0],[1.5,0]]:[[0,-1.5],[0,1.5]];let best=null;for(const a of adj)for(const kk of['sol','toit'])for(const s of GS)if(s.k==kk&&Math.abs(s.x-o.x-a[0])<.1&&Math.abs(s.z-o.z-a[1])<.1){const t=s.y+(kk=='toit'?.12:0);if(Math.abs(t-p.y)<1.9&&(best==null||Math.abs(t-p.y)<Math.abs(best-p.y)))best=t}
  o.y=best??Math.max(H(o.x-(o.r?0:1.2),o.z-(o.r?1.2:0)),H(o.x+(o.r?0:1.2),o.z+(o.r?1.2:0)))-.25;if(H(o.x,o.z)<.2)o.ok=false,o.why='Trop près de la mer';if(['mur','porte','fenetre','palissade','portail','rempart','comptoir','parapet'].some(w=>!(PRENDS[k]||[]).includes(w)&&at(w,o.x,o.z,o.y))){o.ok=false;o.why='Déjà construit'}for(const w of PRENDS[k]||[]){const s=at(w,o.x,o.z,o.y);if(s&&s.r==o.r)o.y=s.y}
  // la belle face dehors : du côté sans plancher, sinon vers toi
  const dd=adj.map(a=>GS.some(s=>(s.k=='sol'||s.k=='toit')&&Math.abs(s.x-o.x-a[0])<.1&&Math.abs(s.z-o.z-a[1])<.1&&Math.abs(s.y-o.y)<.4));o.f=(dd[0]!=dd[1]?dd[1]:(o.r?p.x<o.x:p.z<o.z))?1:0;if(G.flip)o.f=1-o.f}
 else if(d.g=='marche'){o.x=(Math.floor(x/GR)+.5)*GR;o.z=(Math.floor(z/GR)+.5)*GR;o.r=Math.round((G.ang??PO.angle())/(Math.PI/2))*Math.PI/2;let y=null;for(const s of GS)if((s.k=='sol'||s.k=='toit')&&Math.abs(s.x-o.x)<.1&&Math.abs(s.z-o.z)<.1){const t=s.y+(s.k=='toit'?.12:0);if(Math.abs(t-p.y)<1.9&&(y==null||Math.abs(t-p.y)<Math.abs(y-p.y)))y=t}
  o.y=y??H(o.x,o.z);if(y==null){o.ok=false;o.why='Un escalier se pose sur un plancher'}else if(at('escalier',o.x,o.z,o.y)){o.ok=false;o.why='Déjà construit'}else if(GS.some(s=>s.k=='toit'&&Math.abs(s.x-o.x)<.1&&Math.abs(s.z-o.z)<.1&&s.y>o.y+1&&s.y<o.y+4)){o.ok=false;o.why='Un toit bouche le passage au-dessus'}}
 else if(d.g=='toit'){o.x=(Math.floor(x/GR)+.5)*GR;o.z=(Math.floor(z/GR)+.5)*GR;let y=null;for(const s of GS){if((s.k=='mur'||s.k=='porte'||s.k=='fenetre'||s.k=='comptoir')&&Math.abs(s.x-o.x)+Math.abs(s.z-o.z)<1.7)y=Math.max(y??-99,s.y+2.92);if(s.k=='toit'&&Math.abs(s.x-o.x)+Math.abs(s.z-o.z)<3.1&&y==null)y=s.y}if(y==null){o.ok=false;o.why='Il faut un mur ou un toit voisin';o.y=H(o.x,o.z)+3}else o.y=y;if(at('toit',o.x,o.z,o.y)){o.ok=false;o.why='Déjà construit'}if(at('escalier',o.x,o.z,o.y-2.92)){o.ok=false;o.why="L'escalier débouche ici"}}
 else{o.y=gy(x,z,p.y+1);o.r=G.ang??PO.angle()+Math.PI;if(slope(x,z)>.6||o.y<.3||inLake(x,z)){o.ok=false;o.why='Terrain inadapté'}if(GS.some(s=>!BUILDS[s.k].g&&dst(s,o)<(BUILDS[s.k].r||.8)+(d.r||.8)+.1)){o.ok=false;o.why='Pas assez de place'}if(k=='pecherie'&&o.ok&&!PE.auBord(x,z)){o.ok=false;o.why='Trop loin de l\'eau : au bord du lac ou de la mer'}if(k=='etendard'&&o.ok){if(G.sites.some(s=>s.k==k)){o.ok=false;o.why='Un étendard est déjà en chantier : termine-le ou démolis-le'}else if(etendard()&&(G.raid||G.assaut)){o.ok=false;o.why='On ne déplace pas l\'étendard pendant une attaque'}}}
 if(o.ok&&!(o.y-H(o.x,o.z)>2.4)&&d.g!='bord'&&d.g!='toit'&&d.g!='marche'){const n=gene(o.x,o.z,d.g=='sol'?1.45:(d.r||.6)*.8);if(n){o.ok=false;o.why=`${NODES[n.k].n} dans le passage : récolte d'abord`}}
 if(o.ok&&!(o.y-H(o.x,o.z)>2.4)&&gene2(o.x,o.z,d.g=='sol'?1.45:d.g=='bord'?.6:(d.r||.6)*.8)){o.ok=false;o.why='La place est déjà prise'}
 if(o.ok&&(ZO.sur(o.x)||Math.abs(o.z)>400)){const t=VI.chezEux(o.x,o.z);if(t){o.ok=false;o.why=t}}
 if(TEINT.has(k)){const v=G.tf||k=='etal'?null:GS.find(s=>TEINT.has(s.k)&&s.k!='etal'&&Math.hypot(s.x-o.x,s.z-o.z)<3.1&&Math.abs(s.y-o.y)<3.2);o.t=v?v.t||0:G.teinte||0}
 o.ch=!aDeQuoi(d.c);return o}
// une pièce peut prendre la place d'une autre : ses matériaux reviennent
const PRENDS={portail:['palissade','rempart'],rempart:['palissade']};
// le nouvel étendard dressé, l'ancien tombe et rend ses matériaux
export const etendard=()=>G.structs.find(s=>s.k=='etendard');
export function remplace(o){if(o.k=='etendard'){const s=etendard();if(s){const c=PO.rendu(s);delStruct(s);for(const q in c)give(q,c[q]);o.dep=1}return}for(const w of PRENDS[o.k]||[]){const s=G.structs.find(s=>s.k==w&&s.r==o.r&&Math.hypot(s.x-o.x,s.z-o.z)<.1&&Math.abs(s.y-o.y)<1);if(!s)continue;const c=PO.rendu(s);delStruct(s);for(const q in c)give(q,c[q])}}
const okM=new T.MeshBasicMaterial({color:'#7df0c8',transparent:true,opacity:.5,depthWrite:false}),chM=new T.MeshBasicMaterial({color:'#ffc24a',transparent:true,opacity:.5,depthWrite:false}),noM=new T.MeshBasicMaterial({color:'#ff5a4a',transparent:true,opacity:.45,depthWrite:false});
// au doigt : l'ébauche va où l'on touche le sol, tant qu'on reste à côté et qu'elle est à l'écran
export function pointe(px,py){const p=S.p,g=BUILDS[G.build].g,max=g=='plan'?22:g=='rue'?24:9,q=cam.position.clone(),d=new T.Vector3(px/innerWidth*2-1,1-py/innerHeight*2,.5).unproject(cam).sub(q).normalize();for(let i=0;i<300;i++){q.addScaledVector(d,.2);if(q.y<=gy(q.x,q.z,Math.min(q.y,p.y+1.5))){const x=q.x-p.x,z=q.z-p.z,l=Math.hypot(x,z),k=l>max?max/l:1;G.cible={x:p.x+x*k,z:p.z+z*k,px:p.x,pz:p.z,y:q.y,yaw:G.cible?.yaw??G.cam.yaw};return true}}return false}
function suisCible(){const c=G.cible;if(!c)return;tmp.set(c.x,c.y,c.z).project(cam);if(Math.hypot(S.p.x-c.px,S.p.z-c.pz)>2.5||tmp.z>1||Math.abs(tmp.x)>1||Math.abs(tmp.y)>1)G.cible=null}
const VENM=new T.MeshBasicMaterial({color:'#8df05a'});
export function setBuild(k){if(k&&G.sous){fx('no');G.ui.toast('On ne bâtit pas sous la montagne','mal');return}if(k&&NA.enMer()){fx('no');G.ui.toast('Débarque d\'abord','mal');return}if(!k)G.cible=null;if(ghost){scene.remove(ghost);ghost=null}G.build=k;G.rue0=null;G.court=0;G.poser=0;if(k){PO.raz(k);if(G.casse)PO.mode(false);G.tf=0;if(BUILDS[k].g=='plan'||k=='etal')G.teinte=((G.teinte??-1)+1+(Math.random()*(NUANCES.length-1)|0))%NUANCES.length;ghost=BUILDS[k].g=='rue'?new T.Mesh(new T.BufferGeometry()):buildMesh(k);if(BUILDS[k].g=='rue')ghost.frustumCulled=false;ghost.castShadow=ghost.receiveShadow=false;PO.fleche(k,ghost);scene.add(ghost)}}
// tout se pose en série, sauf ce dont un seul suffit : la pièce reste en main, dans le même sens
const UNIQUE=new Set(['etendard','forge','autel','etabli','feu','paillasse','fontaine','scierie','carriere','mine','plantation','pecherie','fumoir','cellier','guet','baliste','ponton','herme']);
export const serie=k=>!!k&&!UNIQUE.has(k)&&BUILDS[k].g!='plan';
function suite(o,ch){if(!serie(o.k)){setBuild(null);return}G.cote=null;if(!BUILDS[o.k].g||BUILDS[o.k].g=='marche')G.ang??=o.r;if(!ch&&!aDeQuoi(BUILDS[o.k].c,1)&&!G.court){G.court=1;G.ui.toast(`Plus de quoi payer « ${BUILDS[o.k].n} » : la suite se pose en chantier`)}}
// clic gardé enfoncé : on pose à la chaîne en avançant ou en tournant, les murs restant dans le même alignement
function chaine(dt){if(!G.poser||!serie(G.build)||G.pause){G.poser=0;return}G.poserT+=dt;const o=G.bp,g=BUILDS[G.build].g;if(G.poserT<.3||!o||!o.ok||g=='rue'||g=='peint'||g=='bord'&&o.r!==G.poser.r)return;if(!g&&dst(o,G.poser)<1)return;G.poserT=.12;G.poser={x:o.x,z:o.z,r:o.r};doBuild()}
function doBuild(oui){const o=G.bp;if(!o)return;if(o.ok&&!o.ch&&!o.deb&&!aDeQuoi(o.c||BUILDS[o.k].c,1)){o.ch=true;if(o.k=='badigeon')return fx('no')}if(!o.ok){fx('no');G.ui.toast(o.why,'mal');return}
 if(o.k=='etendard'&&!oui&&etendard()){G.ui.demande('deplace',{o});return}
 if(o.k=='badigeon'){payer(BUILDS[o.k].c);const l=maisonDe(o.s);for(const s of l){s.t=o.t;if(s.k!='toit')s.m.geometry=buildGeo(geoS(s),s.t);chips(s.x,s.y+1.4,s.z,NUANCES[o.t].e,3,2)}rehash();fx('splash');xp(3);return}
 if(BUILDS[o.k].g=='rue'){if(o.deb){G.rue0={x:o.x,z:o.z};fx('order');return}const l=o.l||[{k:o.k,x:o.x,z:o.z,y:o.y,r:0}];if(o.ch){const gr=now()+Math.random();for(const s of l)addSite({...s,gr,gn:o.k});fx('order')}else{payer(o.c);ajouteRues(l.map(seg));fx('build');for(const s of l)chips(s.x,s.y+.2,s.z,'#a29b8f',5,2);xp(2*l.length);S.st.built[o.k]=(S.st.built[o.k]||0)+1}if(o.l)G.rue0={x:o.x,z:o.z};else setBuild(null);return}
 if(o.ch){if(o.l){const gr=now()+Math.random();for(const s of o.l)addSite({...s,gr,gn:o.k});S.st.plan=1;setBuild(null)}else{addSite({k:o.k,x:o.x,y:o.y,z:o.z,r:o.r,f:o.f,t:o.t});suite(o,1)}fx('order');if(!G.dit){G.dit=1;G.ui.toast(allies().some(a=>a.o.k=='recolter')?'Chantier posé : tes compagnons au travail s\'en occupent':'Chantier posé. Apporte les matériaux avec {KeyE}, ou mets un compagnon au travail avec {KeyJ}')}return}
 payer(BUILDS[o.k].c);remplace(o);const ns=addStruct({k:o.k,x:o.x,y:o.y,z:o.z,r:o.r,f:o.f,t:o.t});ns.nait=0;G.cote=null;G.nes=(G.nes||[]).concat(ns);chips(o.x,o.y+.4,o.z,'#d9c69c',14,3);S.st.built[o.k]=(S.st.built[o.k]||0)+1;xp(5);fx('build');pose_(o);suite(o)}
export const deplace=()=>doBuild(1);
// effets propres à certaines constructions
export function pose_(o){rattache(o);if(o.k=='ponton'&&!NA.nb())NA.amarre(o,1);if(o.k=='baliste')give('carreau',8);if(o.k=='paillasse'){S.sp={x:o.x,z:o.z};G.ui.toast('Tu te réveilleras ici si tu tombes')}if(o.k=='etendard'&&o.dep&&S.raidDay)G.ui.toast('Ton étendard a changé de place, l\'ancien t\'a rendu ses matériaux','or');else if(o.k=='etendard'){S.raidDay=Math.max(S.day+2,3);G.ui.toast('Ton étendard flotte ! Les pirates finiront par le voir…','or')}}

// ---- fabrication, consommation
export function canCraft(r){return SA.okR(r)&&aDeQuoi(r.c)&&(!r.st||near(r.st))}
export function craft(r,n=1){let c=0;while(c<n&&canCraft(r)&&aDeQuoi(r.c,1)){payer(r.c);give(r.o,r.q||1,true);S.st.made[r.o]=(S.st.made[r.o]||0)+(r.q||1);xp(r.st?5:3);c++}if(c){fx('craft');G.ui.gain(r.o,c*(r.q||1))}else fx('no');return c}
// rassasié ou désaltéré : on ne gaspille ni vivres ni eau. Rend la raison du refus, ou rien
const ASSEZ=95;
export function trop(k){const e=ITEMS[k]?.eat,p=S.p;if(!e)return'';const f=e.f||0,s=e.s||0;if(!f&&!s)return p.hp>maxHp()-1&&!(p.ven>0)?'Tu n\'es pas blessé':'';return f&&p.f<ASSEZ||s>f&&p.s<ASSEZ?'':s>f?'Tu n\'as plus ni faim ni soif':'Tu n\'as plus faim'}
export const soif=()=>S.p.s<ASSEZ;
const non=t=>{fx('no');G.ui.toast(t)};
export function eat(k){const e=ITEMS[k]?.eat,p=S.p;if(!e||!S.inv[k])return;const w=trop(k);if(w)return non(w);take({[k]:1});if(k=='bandage')p.ven=0;p.f=Math.min(100,p.f+(e.f||0));p.s=Math.min(100,p.s+(e.s||0));p.hp=clamp(p.hp+(e.h||0),1,maxHp());fx('eat')}
export function wear(k){S.arm=S.arm==k?null:k;skinP();G.ui.dirty=1}
function skinP(){if(hero)scene.remove(hero.g);hero=makeUnit({panoplie:'joueur_bronze',cuirasse:'joueur_ecaille',armuref:'joueur_fer',cuir:'joueur_cuir',manteau:'joueur_fourrure',lin:'joueur_lin'}[S.arm]||'joueur');scene.add(hero.g);hold(hero,S.bar[S.sel]&&S.inv[S.bar[S.sel]]?S.bar[S.sel]:null)}
export const heros=()=>hero;
export const tiens=k=>{if(!G.build)hold(hero,k)};
export function select(i){const k=S.bar[i];if(k&&ITEMS[k].eat){eat(k);return}if(i!=S.sel)detend();S.sel=i;setBuild(null);hold(hero,k&&S.inv[k]?k:null);G.ui.bar()}
export function drink(){const p=S.p;S.st.drink=1;if(!soif()&&!(S.inv.outre&&p.gorg<4))return non('Tu n\'as plus soif');if(!soif())G.ui.toast('Outre remplie');p.s=100;if(S.inv.outre)p.gorg=4;fx('drink')}
export function gorgee(){if(!S.inv.outre||!(S.p.gorg>0))return;if(!soif())return non('Tu n\'as plus soif');{S.p.gorg--;S.p.s=Math.min(100,S.p.s+30);fx('drink')}}

// ---- récolte
function harvest(n,by,mul){const d=NODES[n.k],bl=blessed('moisson')?1.5:1;
 if(d.p){for(const k in d.p)by(k,d.p[k]*bl);kill(n);return true}
 const t=d.t,q=Math.max(1,mul*(d.ore?.55:1));n.hp-=Math.min(3,mul*.8+.4);by(t,q*bl);if(d.extra&&Math.random()<d.extra[1])by(d.extra[0],1);
 chips(n.x,n.y+1.1,n.z,t=='bois'?'#a87a4a':'#a29b8f',6);if(n.hp<=0){kill(n);chips(n.x,n.y+1.5,n.z,t=='bois'?'#4d8241':'#8d877c',18,4)}else{n.wob=.3;wob.add(n)}return true}
const wob=new Set();
const chutes=[];
function chute(n){const g=new T.Group();for(const p of nodeMs(n.k,n.id%(VAR[n.k]||1))){const m=new T.Mesh(p.g,p.m);m.castShadow=true;g.add(m)}g.position.set(n.x,n.y,n.z);g.scale.set(n.s,n.s*(n.sy||1),n.s);const pv=new T.Group(),a=Math.atan2(n.x-S.p.x,n.z-S.p.z);pv.position.copy(g.position);pv.rotation.y=a;g.position.set(0,0,0);g.rotation.y=n.rot-a;const q=new T.Group();q.add(g);pv.add(q);scene.add(pv);chutes.push({pv,q,t:0,n});fx('chute',dst(n,S.p))}
function stepChutes(dt){for(const c of chutes){const a=c.t;c.t+=dt;c.q.rotation.x=Math.min(1.5,c.t*c.t*.95)-(c.t>1.26?Math.sin((c.t-1.26)*14)*.05*Math.exp(-(c.t-1.26)*5):0);if(a<1.26&&c.t>=1.26){const y=c.pv.rotation.y,h=3.6*c.n.s;fx('boum',dst(c.n,S.p));for(let i=0;i<3;i++)chips(c.n.x+Math.sin(y)*h*(.6+i*.3),c.n.y+.7,c.n.z+Math.cos(y)*h*(.6+i*.3),['#7f9a4a','#a08a60','#5f7a38'][i],7,2.2)}if(c.t>2.4)c.pv.position.y-=dt*1.6;if(c.t>3.6){scene.remove(c.pv);c.end=1}}if(chutes.some(c=>c.end))chutes.splice(0,chutes.length,...chutes.filter(c=>!c.end))}
function kill(n){if(ARBRE[n.k]&&dst(n,S.p)<60)chute(n);setNode(n,false);n.back=now()+rnd(1,1.6)*DAY*.8;n.hp=NODES[n.k].hp||1}
const byP=(k,n)=>give(k,Math.floor(n)+(Math.random()<n%1?1:0));

// ---- joueur : attaque
export function aim(range=80){const o=cam.position,d=new T.Vector3();cam.getWorldDirection(d);const s0=G.cam.d;let best=range,ent=null;
 for(const e of G.ents){if(e.dead||e===G.mount)continue;const dx=e.x-o.x,dy=e.y+e.ht*.5-o.y,dz=e.z-o.z,t=dx*d.x+dy*d.y+dz*d.z;if(t<s0||t>best)continue;const px=o.x+d.x*t-e.x,pz=o.z+d.z*t-e.z,py=o.y+d.y*t-e.y;if(Math.hypot(px,pz)<e.rad+.35&&py>-.3&&py<e.ht+.3){best=t;ent=e}}
 for(let t=s0;t<best;t+=.6)if(o.y+d.y*t<H(o.x+d.x*t,o.z+d.z*t)){best=t;ent=null;break}
 if(G.tac&&!ent){const e=aimant(o,d,Math.min(range,55));if(e)return{x:e.x,y:e.y+e.ht*.55,z:e.z,e}}
 return{x:o.x+d.x*best,y:o.y+d.y*best,z:o.z+d.z*best,e:ent}}
export function shoot(from,x,y,z,to,v,dmg,tor,k){const dx=to.x-x,dy=to.y-y,dz=to.z-z,D=Math.hypot(dx,dy,dz)||1,t=D/v,m=itemMesh(k=='balle'||k=='venin'?'pierre':k=='bolas'||k=='carreau'?k:k=='brandon'?'torche':k=='flecheo'?k:'fleche');m.scale.setScalar(k=='balle'?.3:k=='carreau'?1.2:.95);if(k=='venin')m.material=VENM;scene.add(m);G.shots.push({x,y,z,vx:dx/D*v,vy:dy/D*v+4.5*t,vz:dz/D*v,m,from,dmg,tor,k,life:2.4});fx('shot',dst({x,z},S.p))}
// au doigt, on ne vise pas au pixel : le coup part vers l'ennemi, l'arbre ou le rocher le plus évident
function vise(t){const p=S.p;let b=1e9,o=null,c=null;G.cib=null;const v=(q,r,pr)=>{const d=dst(q,p)-r;if(d>pr)return;const a=Math.atan2(q.x-p.x,q.z-p.z),e=Math.abs(Math.atan2(Math.sin(a-p.yaw),Math.cos(a-p.yaw)));if(e>1.9&&d>1.4)return;const s=d+e*1.3;if(s<b){b=s;o=a;c=q}};
 for(const e of G.ents)if(!e.dead&&!e.ko&&e.fac!='ally'&&!(e.fac=='neutral'&&!e.duel)&&!(e.fac=='grec'&&!VI.contre(e))&&Math.abs(e.y-p.y)<3)v(e,e.rad,(t.r||2.7)+1.9);G.cib=c;if(o==null)nodesNear(p.x,p.z,n=>{if(n.k!='_'&&!NODES[n.k].p)v(n,(NODES[n.k].r||.3)*n.s,2.1)});if(o==null)nodesNear(p.x,p.z,n=>{if(n.k!='_')v(n,.3,1.9)});return o==null?p.yaw:o}
function aimant(o,d,range){let e=null,b=.24;for(const q of G.ents){if(!hostile(S.p,q)||q.fac=='ally')continue;const v=tmp.set(q.x-o.x,q.y+q.ht*.55-o.y,q.z-o.z),D=v.length();if(D>range)continue;const a=v.angleTo(d);if(a<b){b=a;e=q}}return e}
export function attack(){const p=S.p;if(G.bal)return PI.tire();if(NA.enMer())return GM.tire();if(p.atk>=0||p.cd>0||S.dead||p.roll>0)return;
 if(G.mount){const e=G.mount;if(e.cd>0)return;e.atk=0;e.cd=e.d.cd*.75;e.pl=1;fx('swing');return}
 if(G.swim||VU.enMain()||PE.enMain())return;const t=tool()&&S.inv[S.bar[S.sel]]?tool():{dmg:6,cd:.55};
 if(t.shot){const a=t.shot.find(k=>S.inv[k]);if(!a){fx('no');G.ui.toast(t.shot[0]=='balle'?'Plus de balles de fronde':t.shot[0]=='bolas'?'Plus de bolas':'Plus de flèches','mal');p.cd=.5;return}p.shotK=a}
 G.aide=G.tac&&!t.shot?vise(t):null;p.elan=0;if(G.aide!=null&&G.cib&&!G.swim){const d=dst(G.cib,p)-G.cib.rad-(t.r||2.7)*.7;if(d>.15)p.elan=Math.min(.3,d/9)}p.st-=3;p.atk=0;p.cur=t;p.cd=t.cd;p.hitDone=0;p.face=.6;if(!t.shot)fx('swing')}
function strike(){const p=S.p,t=p.cur,yaw=G.cam.yaw;
 if(t.shot){const a=p.shotK;if(!S.inv[a])return;take({[a]:1});const q=aim(),sx=p.x+Math.cos(yaw)*-.3,sz=p.z+Math.sin(yaw)*.3;shoot(S.p,sx,p.y+1.45,sz,q,t.v,t.dmg*(a=='flechep'?.3:a=='flecheo'?1.5:1),a=='flechep'?46:(t.tor||0),a);if(G.tac){G.zoom=0;G.ui.vibre(14)}return}
 const r=t.r||2.7,fxx=Math.sin(p.yaw),fz=Math.cos(p.yaw);let hit=0,best=null,bd=9;
 for(const e of G.ents){if(e.dead||e.cache||e.genou||e.fac=='ally'||e.fac=='neutral'&&!e.duel)continue;let d=dst(e,p)-e.rad,q=e;const co=corps(e,p.x,p.z);if(co&&co[0]<d){d=co[0];q=co[1]}if(d>r||Math.abs(e.y-p.y)>3)continue;const c=((q.x-p.x)*fxx+(q.z-p.z)*fz)/(dst(q,p)||1);if(c<.45&&d>.4)continue;if(d<bd){bd=d;best=e}}
 if(best){if(t.ven){best.venS=p;AN.venin(best,t.ven)}hurt(best,t.dmg*rnd(.9,1.1),p,t.tor||0);G.pt=best;hit=1}
 else{let n=null,b=9;nodesNear(p.x,p.z,q=>{if(q.k=='_')return;const R=(NODES[q.k].r||.3)*q.s,d=dst(q,p)-R;if(d>1.9)return;const c=((q.x-p.x)*fxx+(q.z-p.z)*fz)/(dst(q,p)||1);if(c<.3)return;if(d-c<b){b=d-c;n=q}});
  if(n){const d=NODES[n.k];if(d.t){const m=d.t=='bois'?(t.bois||.6):(t.pierre||0);if(d.t!='bois'&&!t.pierre){G.ui.toast('Il te faut une pioche','mal');fx('no')}else if(d.ore>1&&t.pierre<5.5){G.ui.toast('Trop dur : il te faut une pioche de bronze','mal');fx('no')}else{harvest(n,byP,m);xp(1);fx(d.t=='bois'?'bois':'pierre')}}else{harvest(n,byP,1);fx('pick');xp(1)}hit=1}}
 if(hit){G.shake=Math.max(G.shake||0,.06);G.ui.vibre(best?22:12)}}

// ---- ordres
// les bêtes laissées au camp y restent quand on appelle tout le monde
const rentree=a=>a.d.bt&&(a.jeune||a.d.prey||a.o.k=='garder'&&G.structs.some(s=>s.k=='mangeoire'&&dst(s,a)<26));
// « Tous », c'est tout le monde : ceux qui travaillent posent leur outil. Chacun garde en tête sa tâche et son poste, et les retrouve quand on le renvoie travailler
const tache=a=>{if(a.o.k=='recolter')a.tve={...a.o}},retrouve=(a,ce)=>a.tve&&Math.hypot(a.tve.x-ce.x,a.tve.z-ce.z)<70?a.tve:null;
export function order(k,e,extra={}){if(e?.cv){fx('no');G.ui.toast(`${e.nm} est en mer, attends son retour`);return}if(e&&GU.garde(e)){fx('no');G.ui.toast(`${e.nm} garde sa tour, pas ta troupe`);return}if(e&&k=='recolter'&&!APT[e.k])k='garder';const L=allies().filter(a=>!a.down&&a!==G.mount&&!a.cv&&!IT.gere(a)&&!(rentree(a)&&!(a.o.k=='suivre'&&k!='attaquer'))&&!(k=='recolter'&&!APT[a.k])),l=e?[e]:L;if(!l.length){fx('no');G.ui.toast('Personne ne peut obéir pour l\'instant','mal');return}const p=S.p,nt=k=='recolter'?0:l.filter(a=>a.o.k=='recolter').length,ce=k=='recolter'?centre(p):null;if(ce)S.st.trav=1;l.forEach((a,i)=>{tache(a);const mt=k=='recolter'&&!('j' in extra)&&retrouve(a,ce);a.o={k,x:k=='garder'||k=='recolter'?a.x:p.x,z:k=='garder'||k=='recolter'?a.z:p.z,...ce,...mt,...extra};a.foe=null;a.attend=0;a.node=null;a.sans=null;a.aid=null;a.fuit=a.acc=0;repos(a)});if(!G.muet)fx('order');G.ui.dirty=1;
 if(!e)G.ui.toast({suivre:'Tous : suivez-moi !',garder:'Tous : tenez la position !',recolter:'Tous au travail !',attaquer:'À l\'attaque !'}[k]+(nt?` ${nt>1?`${nt} laissent`:`${l.find(a=>a.tve)?.nm} laisse`} leur travail`.replace(/laisse leur/,'laisse son'):''))}
// une touche : au travail, ou avec moi
export function affecte(){const f=G.foc?.k=='unit'&&G.foc.e.fac=='ally'?G.foc.e:allies().filter(a=>!a.down&&a!==G.mount&&dst(a,S.p)<7&&!a.jeune).sort((a,b)=>dst(a,S.p)-dst(b,S.p))[0];if(!f){fx('no');G.ui.toast('Approche-toi d\'un compagnon');return}if(GU.garde(f))return order('suivre',f);const b=!APT[f.k]||f.jeune,w=f.o.k==(b?'garder':'recolter');order(w?'suivre':b?'garder':'recolter',f);G.ui.toast(w?`${f.nm} te suit`:b?`${f.nm} reste ici`:`${f.nm} se met au travail`,'or')}
export function orderAttack(c,seul,lot){let t=c||aim(70).e||G.pt;if(!t||t.dead||t.gone||t.fac=='ally'||t.fac=='neutral'||t.fac=='grec'&&!VI.contre(t)){fx('no');G.ui.toast(c?'Trop tard, la cible n\'est plus là':'Vise un ennemi, puis appuie sur {KeyV}');return}if(t.ko){G.ui.toast('Cette créature est à terre : ne la tue pas','mal');return}t.ang=20;let n=0;for(const a of lot||(seul?[seul]:allies()))if(!(a.down>0)&&a!==G.mount&&(seul||lot||a.d.dmg&&!a.pas&&!rentree(a)&&(a.o.k!='recolter'||Math.min(dst(a,S.p),dst(a,t))<45))){if(seul||lot)a.pas=0;repos(a);a.aid=null;a.fuit=a.acc=a.attend=0;a.o={k:'attaquer',b:a.o.k=='attaquer'?a.o.b:a.o};a.foe=t;n++}if(!n){fx('no');G.ui.toast('Personne n\'est prêt à se battre : ta troupe est trop loin ou reste passive','mal');G.ordre=null;return}G.ordre=t;fx('horn');G.ui.toast(`${seul?seul.nm+' attaque':'À l\'attaque'} : ${t.d.n} !`)}
// ce qu'on regarde : un ennemi, même visé de peu et derrière un compagnon ; sinon le compagnon ou le point au sol
export function regarde(r){const q=aim(r),en=c=>(c.fac=='wild'||c.fac=='bandit'||VI.contre(c))&&!c.ko;if(q.e&&en(q.e))return q;const o=cam.position,d=new T.Vector3(),v=new T.Vector3();cam.getWorldDirection(d);let e=null,b=.085;for(const c of G.ents){if(c.dead||!en(c)||c.vis===false)continue;v.set(c.x-o.x,c.y+c.ht*.55-o.y,c.z-o.z);const D=v.length();if(D>r||D<G.cam.d)continue;const a=v.angleTo(d);if(a<b){b=a;e=c}}if(!e&&!q.e){b=.05;for(const c of allies()){if(c===G.mount)continue;v.set(c.x-o.x,c.y+c.ht*.55-o.y,c.z-o.z);if(v.length()>30||v.length()<G.cam.d)continue;const a=v.angleTo(d);if(a<b){b=a;e=c}}}if(e)return{x:e.x,y:e.y,z:e.z,e};return{...q,sol:!q.e&&Math.abs(q.y-H(q.x,q.z))<1.2}}
// envoyer la troupe tenir un endroit, chacun à sa place
export function ordreLa(c,seul,lot){const L=lot||(seul?[seul]:allies().filter(a=>!(a.down>0)&&a!==G.mount&&!IT.gere(a)&&!rentree(a)));if(!L.length){fx('no');G.ui.toast('Personne ne peut obéir pour l\'instant','mal');return}G.muet=1;L.forEach((a,i)=>{const r=i?1.5+(i>>2)*1.4:0,x=c.x+Math.cos(i*1.57)*r,z=c.z+Math.sin(i*1.57)*r;order('garder',a,H(x,z)>.3?{x,z}:{x:c.x,z:c.z})});G.muet=0;fx('order');chips(c.x,H(c.x,c.z)+.3,c.z,'#f7c23c',10,2);if(!seul&&!lot)G.ui.toast('Ta troupe y va')}

// ---- cerveau
export function hit(e,t){const p=e.d.rng>6&&!e.d.heal||e.k=='pretresse';if(p&&e.haut){// du haut de la tour : la flèche part du bord, et devance une cible qui court
  const d=dst(e,t)||1,ux=(t.x-e.x)/d,uz=(t.z-e.z)/d,V=e.k=='frondeur'?34:46,a=t.v>.5&&!t.ko?d/V*t.v*.95:0,b=Math.min(1.45,d*.6);shoot(e,e.x+ux*b,e.y+e.ht*.75,e.z+uz*b,{x:t.x+Math.sin(t.yaw)*a+rnd(-.3,.3),y:t.y+t.ht*.5+rnd(-.15,.2),z:t.z+Math.cos(t.yaw)*a+rnd(-.3,.3)},V,dmE(e),e.d.tor||0,e.k=='frondeur'?'balle':'fleche');return}
 if(p){shoot(e,e.x,e.y+e.ht*.75,e.z,{x:t.x+rnd(-.5,.5),y:t.y+(t===S.p?1.1:t.ht*.5)+rnd(-.2,.3),z:t.z+rnd(-.5,.5)},e.k=='frondeur'?30:42,dmE(e),e.d.tor||0,e.k=='frondeur'?'balle':'fleche');return}
 if(dst(e,t)-(t.rad||.4)<e.d.rng+.7&&Math.abs(e.y-t.y)<3.4){if(e.d.ven&&!(t===S.p&&(S.p.roll>0||G.wake>0)))AN.venin(t,e.d.ven);hurt(t,dmE(e)*meute(e)*rnd(.85,1.15),e)}if(e.d.feu&&dst(e,t)-(t.rad||.4)<e.d.rng+.7){if(t===S.p){if(!(S.p.roll>0||G.wake>0))ZO.brule(t,3)}else hurt(t,dmE(e)*.25,e)}if(e.k=='cyclope'||e.k=='minotaure'||e.k=='talos'){fx('slam',dst(e,S.p));if(dst(e,S.p)<14)G.shake=.3;for(const o of[S.p,...G.ents])if(o!==t&&o!==e&&hostile(e,o)&&dst(e,o)<e.d.rng+1)hurt(o,dmE(e)*.5,e)}}
const isFire=(x,z,r)=>G.structs.some(s=>s.k=='feu'&&!s.et&&Math.hypot(s.x-x,s.z-z)<r);
function think(e){const p=S.p,D=dst(e,p),f=e.fac;
 if(e.foe&&(e.foe.dead||e.foe.gone||e.foe.ko||e.foe.down>0||e.foe===p&&(S.dead||G.wake>0)))e.foe=null;
 e.goal=null;e.R.assis=0;
 if(f=='ally'){if(G.mount===e)return;if(GU.garde(e))return GU.pense(e);if(e.rentre&&CO.rentre(e,D))return;const gc=BT.enGarde(e);if(e.o.k=='recolter'&&!gc&&IN.prudent(e))return;if(IN.attend(e)){e.foe=null;return}
  if(e.d.heal){const w=G.ents.find(a=>a.fac=='ally'&&a.down>0&&dst(a,e)<16);if(w){e.goal={x:w.x,z:w.z,r:1.6,run:1};if(dst(w,e)<2.2){w.down=0;w.hp=w.max*.35;fx('join',D);G.ui.toast(`${e.nm} relève ${w.nm}`)}return}}
  if(e.o.k=='attaquer'){if(!e.foe){e.o=e.o.b||{k:'suivre'}}else return}
  if(IN.secours(e)){e.foe=null;return}
  if(!e.pas&&!(gc&&BT.paisible(e))){const r=e.o.k=='garder'?Math.max(17,e.d.rng):gc?30:13;if(e.foe&&dst(e,e.foe)>r+16)e.foe=null;let b=r,t=null;for(const o of G.ents){if(o.duel||!hostile(e,o))continue;const d=dst(e,o);if(d<b){b=d;t=o}}if(t)e.foe=t;else if(!e.foe&&G.pt&&hostile(e,G.pt)&&e.o.k=='suivre'&&dst(p,G.pt)<18)e.foe=G.pt}else e.foe=null;
  if(e.foe&&e.o.k=='suivre'&&D>32)e.foe=null;if(e.foe&&!(e.foe.ang>0||e.foe.fac=='bandit'||VI.contre(e.foe)))e.foe=null;if(e.foe)return;if(IN.fouille(e)||IN.rends(e,D))return;if(e.o.k=='suivre')IN.sEquipe(e);
  if(e.o.k=='suivre'){const i=G.ents.indexOf(e),a=i*2.4,r=2.6+(i%4)*.9;e.goal={x:p.x+Math.cos(a)*r,z:p.z+Math.sin(a)*r,r:1.5,run:D>7};if(D>(G.sous?28:48)&&!G.fly&&!NA.enMer()){if(G.sous)[e.x,e.z]=AN.pres(p.x,p.z,3.5);else{e.x=p.x-Math.sin(G.cam.yaw)*7+rnd(-2,2);e.z=p.z-Math.cos(G.cam.yaw)*7+rnd(-2,2)}e.y=gy(e.x,e.z,p.y+2)}}
  else if(e.o.k=='garder'){if(e.d.bt||e.jeune){e.hx=e.o.x;e.hz=e.o.z;if(Math.hypot(e.x-e.hx,e.z-e.hz)>9)e.goal={x:e.hx,z:e.hz,r:2,run:1};else if(nightF()<.6&&!e.gest)wander(e,5.5)}else e.goal={x:e.o.x,z:e.o.z,r:.8,run:1}}
  else if(e.o.k=='recolter')travail(e);
  return}
 if(f=='grec')return VI.pense(e,D);
 if(f=='neutral'){if(e.duel){e.foe=p;if(D>30){e.duel=0;e.hp=e.max;e.foe=null;G.ui.toast('Tu as quitté le duel')}return}if(RA.vient(e,D))return;if(D<6)e.look=1;else wander(e,8);return}
 if(e.d.prey){if(D<9&&!e.leg&&(calme(e)||e.fcd>0)&&!(e.fear>0)){e.look=1;return}if(e.fear>0||D<(e.leg?13:6.5)&&!S.dead){if(!(e.fear>0))effraye(e);const q=e.fear>0&&e.peur||p,a=Math.atan2(e.x-q.x,e.z-q.z)+rnd(-.5,.5);e.goal={x:e.x+Math.sin(a)*14,z:e.z+Math.cos(a)*14,r:1,run:1}}else wander(e,16);return}
 // prédateurs, créatures, pillards, boss
 if(e.k=='ophion')return AN.songe(e);if(e.k=='talos')return TA.songe(e);if((e.role||e.part)&&MN.agit(e))return;
 if(D<30&&D>12&&p.l<8&&DANGER[e.k]&&e.fac=='wild'&&!S.st['vu_'+e.k]&&!S.dead){S.st['vu_'+e.k]=1;G.ui.toast(DANGER[e.k],'mal')}
 let agg=e.d.agg||0;if(e.k=='loup'){agg=e.men?22:nightF()>.5||CI.M.brume>.5?20:12;if(!e.men&&(isFire(e.x,e.z,e.as?6.5:11)||S.bar[S.sel]=='torche'&&S.inv.torche&&D<(e.as?4:9)&&(e.as||!(e.ang>0)))){e.foe=null;const a=Math.atan2(e.x-p.x,e.z-p.z);e.goal={x:e.x+Math.sin(a)*9,z:e.z+Math.cos(a)*9,r:1,run:1};return}}if(e.alert>0)agg=45;if(e.ang>0)agg=Math.max(agg,30);if(e.raid)agg=16;if(e.fac=='bandit')agg*=CI.vue();if(e.as)agg=18;
 if(agg){let b=agg,t=null;for(const o of[p,...G.ents]){if(o===p&&(S.dead||G.wake>0))continue;if(!hostile(e,o))continue;let d=dst(e,o);if(o.k=='hoplite')d-=5;if(o.haut&&e.d.rng<6){if(e.fac=='wild')continue;d+=14}if(G.fly&&o===p&&e.d.rng<6)continue;if(d<b){b=d;t=o}}if(t){if(!e.foe&&e.fac=='wild')e.ang=Math.max(e.ang||0,8);e.foe=t;if(e.fac=='wild')e.ang=Math.max(e.ang||0,4)}else if(!(e.ang>0))e.foe=null}else e.foe=null;
 if(e.foe&&!e.raid&&!e.as&&!e.d.boss&&Math.hypot(e.x-e.hx,e.z-e.hz)>(e.camp?48:60)){e.foe=null;e.ang=0;e.alert=0;e.goal={x:e.hx,z:e.hz,r:3,run:1};return}
 if(e.foe?.haut&&e.d.rng<6&&!e.d.boss){const s=GU.tour(e.foe);e.foe=null;if(e.fac=='bandit'&&s){e.goal={x:s.x,z:s.z,r:1.9,run:1};if(dst(e,s)<2.7)e.sm=s}else{const a=Math.atan2(e.x-(s||e).x,e.z-(s||e).z);e.goal={x:e.x+Math.sin(a)*14,z:e.z+Math.cos(a)*14,r:1,run:1}}return}
 if(e.foe)return;
 if(e.as)return MN.vers(e);
 if(e.raid){const s=G.structs.find(s=>s.k=='etendard')||G.structs[0];if(s){e.goal={x:s.x,z:s.z,r:1.8,run:1};if(dst(e,s)<2.6)e.sm=s}return}
 if(e.d.boss){e.goal={x:e.hx,z:e.hz,r:2};return}
 wander(e,e.camp?7:18)}
const DANGER={ours:'Un ours, tout près ! Trois coups de patte suffisent à te tuer : contourne-le de loin',cyclope:'Un cyclope ! Il cogne très fort mais il est lent : passe au large pour l\'instant'};
function wander(e,r){if(!e.wt||e.wt<now()){e.wt=now()+rnd(3,9);if(Math.random()<.6){const a=rnd(0,6.28),d=rnd(2,r),x=e.hx+Math.cos(a)*d,z=e.hz+Math.sin(a)*d;e.wg=H(x,z)>1.2&&!inLake(x,z)&&!(AN.sous(x)&&AN.mur(x,z)>-1)?{x,z,r:1}:null}else e.wg=null}e.goal=e.wg}
function stepEnt(e,dt){const p=S.p,D=dst(e,p);if(e.d.vol&&(e.dead||e.ko||e.down>0)||e.air&&(e.dead||e.down>0)){BT.tombe(e,dt);if(e.dead&&e.dt<8)e.R.g.position.y=e.y}
 if(e.dead){e.dt+=dt;if(e.cha&&!e.lt&&e.dt>8&&(e.ctd=(e.ctd||0)+dt)<40)e.dt=8;pose(e.R,dt,0,-1,1);if(e.dt>(e.k=='ophion'||e.k=='talos'?60:e.d.loot?9:3)||e.lt){e.R.g.position.y-=dt*.7;if(e.dt>(e.k=='ophion'||e.k=='talos'?70:14)||e.lt&&(e.lt+=dt)>2)removeEnt(e)}return}
 const vis=D<(G.lv?VU.PORTEE+10:FL.pers)||D<150&&(e.raid||e.as||e.d.boss);e.vis=e.R.g.visible=vis&&!e.cache;if(D>170&&!e.raid&&!e.as&&!e.part&&!e.ko&&!(e.fac=='ally')&&!e.renf)return;
 e.cd-=dt;for(const k of['ang','fear','alert','hurtT','fcd'])if(e[k]>0)e[k]-=dt;
 if(e.down>0){if(e.sur)BT.debarque(e);if(e.vol)e.vol=null;e.down-=dt;if(e.down<=0){e.down=0;die(e)}pose(e.R,dt,0,-1,1);e.R.g.position.set(e.x,e.y,e.z);return}
 if(e.ko){e.tor-=dt;CO.mange(e);if(!e.ko)return;if(e.tor<=0){CO.reprends(e);e.ko=0;e.tor=0;e.ang=15;e.tame=(e.tame||0)*.5;e.foe=p;G.ui.toast(`${e.d.n} se réveille en colère !`,'mal')}pose(e.R,dt,0,-1,1);e.R.g.position.set(e.x,e.y,e.z);return}
 if(e.cv&&CV.passager(e))return;if(IT.gere(e))return IT.absent(e);if(e.abord&&NA.passager(e,dt,vis))return;if(e.nef)return LA.marin(e,dt,vis);
 if(BT.step(e,dt,vis))return;
 if(stepLien(e,dt)){if(vis){pose(e.R,dt,0,-1,0,0);e.R.g.position.set(e.x,e.y,e.z);e.R.g.rotation.set(0,e.yaw+Math.sin(e.li*19)*.09,0)}return}
 if((e.o?.k=='recolter'||e.o?.k=='guet')&&e.fac=='ally')besoins(e,dt);if(e.o?.k=='guet'&&e.fac=='ally'&&GU.step(e,dt,vis))return;
 if(e.dort){const d=e.dort;e.hp=Math.min(e.max,e.hp+e.max*dt*(d.b?.012:.005));e.R.dodo=1;e.v=0;if(vis){pose(e.R,dt,0,-1,1);const u=e.R.k=='h'?.68:0;e.R.g.position.set(d.x+Math.sin(d.yaw)*u,d.y,d.z+Math.cos(d.yaw)*u);e.R.g.rotation.y=d.yaw}e.th-=dt;if(e.th<=0){e.th=.4;veille(e)}return}
 if(e.tor>0)e.tor=Math.max(0,e.tor-dt*1.6);
 if(e.fac=='ally'&&!(e.hurtT>0)&&e.hp<e.max)e.hp=Math.min(e.max,e.hp+e.max*dt*(blessed('vigueur')?.012:.004)*(isFire(e.x,e.z,12)?2.5:1));else if(e.fac!='ally'&&!e.foe&&!e.duel&&e.hp<e.max)e.hp=Math.min(e.max,e.hp+e.max*.01*dt);
 if(G.mount===e){if(e.atk>=0){const o=e.atk;e.atk+=dt/.6;if(o<.45&&e.atk>=.45)mountHit(e);if(e.atk>=1)e.atk=-1}return}
 e.th-=dt;if(e.th<=0){e.th=.3+Math.random()*.2;think(e)}
 let g=e.goal,sp=spE(e)*(g&&!g.run?.42:1)*(e.fuit>now()?1.22:1),want=null;const t=e.foe;
 if(t){const d=dst(e,t)-(t.rad||.4),r=e.d.rng*(e.d.rng>6&&e.fac=='ally'&&LE.a('centaure')?1.15:1);want=Math.atan2(t.x-e.x,t.z-e.z);const rg=r>6;sp=spE(e);
  if(e.k=='ophion')AN.gardien(e,t,d,dt);else if(e.k=='talos')TA.combat(e,t,d,dt);else if(e.d.boss)boss(e,t,d,dt);
  if(rg&&d<r*.35&&e.fac!='ally'){want+=Math.PI;sp*=.7}else if(d<(rg?r*.85:r)){sp=0;if(e.cd<=0&&e.atk<0){e.atk=0;e.cd=e.d.cd*rnd(.9,1.25)*(e.fac=='ally'&&LE.a('loup')?.92:1);e.at=t}}
  g=null}
 else if(g){while(g.w&&g.w.length&&Math.hypot(g.w[0].x-e.x,g.w[0].z-e.z)<.38)g.w.shift();const q=g.w&&g.w[0],d=Math.hypot(g.x-e.x,g.z-e.z);if(q)want=Math.atan2(q.x-e.x,q.z-e.z);else if(d<g.r){sp=0;if(g.work&&e.cd<=0&&(e.node||e.tk)){e.cd=1.1;e.atk=0;e.at=null;e.wk=1;want=Math.atan2(g.x-e.x,g.z-e.z)}}else want=Math.atan2(g.x-e.x,g.z-e.z)}else sp=0;
 if(e.sm&&!t){sp=0;if(!G.structs.includes(e.sm))e.sm=null;else{want=Math.atan2(e.sm.x-e.x,e.sm.z-e.z);if(e.cd<=0&&e.atk<0){e.cd=1.4;e.atk=0;e.at=e.sm}}}
 if(e.look&&!g&&!t){want=Math.atan2(p.x-e.x,p.z-e.z);if(D>7)e.look=0}
 if(want!=null){if(e.dodge>0){e.dodge-=dt;want+=e.dd}e.yaw=angTo(e.yaw,want,dt*(sp?7:9))}
 if(e.charge>0){e.charge-=dt;sp=17;e.yaw=e.cy;for(const o of[S.p,...G.ents])if(o!==e&&hostile(e,o)&&dst(e,o)<2.6&&!(e.chit||(e.chit=[])).includes(o)){e.chit.push(o);hurt(o,dmE(e)*.9,e)}if(e.charge<=0)e.cd=1.4}
 if(e.bal>0||e.cra>0||e.dor||e.cloue>0||e.fige>0)sp=0;if(e.atk>=0&&!(e.charge>0))sp*=.25;else if(W.sur(e.x,e.z)>120)sp*=1.2;
 e.v=lerp(e.v,sp,Math.min(1,dt*8));
 if(e.v>.05){const ox=e.x,oz=e.z,nx=e.x+Math.sin(e.yaw)*e.v*dt,nz=e.z+Math.cos(e.yaw)*e.v*dt,h=H(nx,nz);if(e.d.vol||(e.d.nage&&(h>-7||h>H(ox,oz))||h>-.7&&!(inLake(nx,nz)&&h<LAKE-.8)||h>H(ox,oz))&&(h-H(ox,oz))/(e.v*dt+1e-4)<1.7){e.x=nx;e.z=nz}
  const s=e.fan>now()?null:collide(e,e.rad);if(Math.hypot(e.x-ox,e.z-oz)<e.v*dt*.35){e.stk=(e.stk||0)+dt;if(s&&(e.fac=='bandit'||e.as||e.k=='cyclope'&&e.fac!='ally')&&e.stk>.4&&!e.part){e.sm=s;e.foe=e.raid||e.as?null:e.foe;if(e.cd<=0){e.cd=1.4;e.atk=0;e.at=s}}else if(e.stk>.5){e.stk=0;e.dodge=.9;e.dd=Math.random()<.5?1.3:-1.3}}else e.stk=0}
 if(e.fac=='ally'&&!t)degage(e,sp,D);
 if(D<40)for(const o of G.ents)if(o!==e&&!o.dead&&Math.abs(o.x-e.x)<2&&Math.abs(o.z-e.z)<2){const dx=e.x-o.x,dz=e.z-o.z,d=Math.hypot(dx,dz),m=(e.rad+o.rad)*.9;if(d<m&&d>.01){e.x+=dx/d*(m-d)*.3;e.z+=dz/d*(m-d)*.3}}
 const h=e.d.vol||e.d.nage?BT.sol(e)+(e.d.vol?BT.alt(e,dt):0):gy(e.x,e.z,e.y+.4);e.y=lerp(e.y,h,Math.min(1,dt*(e.d.vol?6:14)));
 if(e.atk>=0){const o=e.atk;e.atk+=dt/(e.sz>1.4?.95:.62);if(o<.42&&e.atk>=.42){if(e.at&&e.at.bb){if(G.structs.includes(e.at))hurtS(e.at,dmE(e)*(e.k=='cyclope'?2:1)*(e.siege||1))}else if(e.at&&!e.at.dead)hit(e,e.at);else if(e.wk&&e.tk)coup(e);else if(e.wk&&e.node&&e.node.on){harvest(e.node,(k,n)=>{e.bag[k]=(e.bag[k]||0)+Math.ceil(n)},force(e));fx(NODES[e.node.k].t=='bois'?'bois':'pierre',D);uxp(e,.4)}e.wk=0}if(e.atk>=1)e.atk=-1}
 if(e.d.heal&&e.fac=='ally'){e.hc=(e.hc||0)-dt;if(e.hc<=0){e.hc=2.6;let w=null,b=.96;if(D<14&&S.p.hp/maxHp()<b&&!S.dead){b=S.p.hp/maxHp();w=S.p}for(const a of G.ents)if(a.fac=='ally'&&!a.down&&!a.dead&&dst(a,e)<14&&a.hp/a.max<b){b=a.hp/a.max;w=a}if(w){const q=e.d.heal*(1+.08*(e.l-1));w.hp=Math.min(w===S.p?maxHp():w.max,w.hp+q);chips(w.x,w.y+1.6,w.z,'#7df0c8',6,1.2);uxp(e,.5)}}}
 if(vis){if(!e.hc)pose(e.R,dt,e.v,e.atk,0,e.vh>.4?1:0);e.R.g.position.set(e.x,e.y+(!e.d.nage&&!e.d.vol&&(inLake(e.x,e.z)||H(e.x,e.z)<0)?-.1:0)-(e.R.assis?.4:0),e.z);e.R.g.rotation.y=e.yaw}
}
// un compagnon qui pousse contre un mur depuis quatre secondes : une bête en promenade change d'idée, les autres se faufilent
function degage(e,sp,D){const n=now();if(!e.goal||!(sp>0)){e.kt=0;return}if(!e.kt||Math.hypot(e.x-e.kx,e.z-e.kz)>1.7){e.kx=e.x;e.kz=e.z;e.kt=n;return}if(n-e.kt<4)return;e.kt=n;if(e.goal===e.wg){e.wg=e.goal=null;return}if(e.o.k=='suivre'&&D<9)return;e.kn=n-(e.kl||-99)<14?Math.min(5,(e.kn||0)+1):1;e.kl=n;e.fan=n+1.1*e.kn}
function boss(e,t,d,dt){e.bt=(e.bt??5)-dt;if(e.hp<e.max*.5&&!e.rage){e.rage=1;fx('roar');G.ui.toast('Le Minotaure entre en rage !','mal');G.shake=.5}if(e.bt<=0&&e.atk<0){e.bt=e.rage?4.5:7;if(d>5){e.charge=1.1;e.cy=Math.atan2(t.x-e.x,t.z-e.z);e.chit=[];fx('roar')}else{fx('slam');G.shake=.6;e.atk=.2;for(let i=0;i<20;i++){const a=i*.314;chips(e.x+Math.cos(a)*5,e.y+.3,e.z+Math.sin(a)*5,'#c9ab6a',2,3)}for(const o of[S.p,...G.ents])if(o!==e&&hostile(e,o)&&dst(e,o)<6.5&&(o!==S.p||S.p.y<e.y+1))hurt(o,dmE(e)*.7,e)}}}
export function summon(){if(!S.inv.idole||S.inv.idole<3){G.ui.toast(`Il faut trois idoles : ${S.inv.idole||0} sur toi${(n=>n?`, ${n} dans tes coffres`:'')(G.structs.reduce((n,s)=>n+(s.inv?.idole||0),0))}`,'mal');return}if(G.ents.some(e=>e.k=='minotaure'&&!e.dead))return;take({idole:3});const c=PLACES.sanct;fx('roar');G.shake=.8;const e=spawn('minotaure',c.x,c.z,{l:1,ang:9,nm:' '});for(let i=0;i<8;i++)chips(e.x,e.y+1,e.z,'#c9ab6a',8,6);G.ui.toast('Le Minotaure se dresse au centre du sanctuaire !','mal')}
export function mount(e){if(G.mount||NA.enMer()||e.down>0||e.jeune)return;if(G.sous){G.ui.toast('Le plafond est trop bas pour chevaucher ici','mal');return}if(!S.inv.harnais){G.ui.toast('Il te faut un harnais (établi, niveau 6)','mal');return}G.mount=e;repos(e);e.vol=null;e.air=0;e.foe=null;e.atk=-1;e.fst=e.fst??100;G.vy=0;setBuild(null);BT.embarque(e);G.ui.toast(e.d.mount=='air'?'{Space} : monter. {KeyC} : descendre. {KeyE} : mettre pied à terre':e.k=='cyclope'||e.k=='ours'||e.k=='elephant'?'{Frappe} : frapper et récolter. {KeyE} : mettre pied à terre':'{Frappe} : charger ou mordre. {KeyE} : mettre pied à terre')}
export function unmount(){const e=G.mount;if(!e)return;const g=gy(e.x,e.z,e.y+1);if(e.y>g+2.5){G.ui.toast('Pose-toi d\'abord ({KeyC})','mal');return}if(e.d.nage&&H(e.x,e.z)<BT.eau(e.x,e.z)-1.2){G.ui.toast('Rejoins d\'abord la rive','mal');return}S.p.x=e.x+Math.cos(e.yaw)*1.8;S.p.z=e.z-Math.sin(e.yaw)*1.8;S.p.y=gy(S.p.x,S.p.z,e.y+1);e.o={k:'suivre'};G.mount=null;G.fly=false}
function mountHit(e){const yaw=e.yaw,x=e.x+Math.sin(yaw)*2,z=e.z+Math.cos(yaw)*2,p=S.p;let n=0;for(const o of G.ents)if(o!==e&&!o.dead&&(o.fac=='bandit'||o.fac=='wild'||VI.contre(o))&&Math.hypot(o.x-x,o.z-z)<e.d.rng+o.rad&&Math.abs(o.y-e.y)<4){hurt(o,dmE(e)*1.15,p);n++;if(e.k=='taureau'&&!o.d.boss&&(o.sz||1)<1.6){const X=o.x+Math.sin(yaw)*2.4,Z=o.z+Math.cos(yaw)*2.4;if(H(X,Z)>.2&&Math.abs(H(X,Z)-o.y)<1.6){o.x=X;o.z=Z}o.atk=-1;o.cd=Math.max(o.cd,1.4)}}
 if(e.k=='ours'||e.k=='elephant')nodesNear(x,z,q=>{if(q.k!='_'&&NODES[q.k].t=='bois'&&Math.hypot(q.x-x,q.z-z)<(e.k=='ours'?2.6:3.6)){harvest(q,byP,e.k=='ours'?4:7);fx('bois');n++}});if(e.k=='cyclope'){fx('slam');G.shake=.2;nodesNear(x,z,q=>{if(q.k!='_'&&Math.hypot(q.x-x,q.z-z)<4){harvest(q,byP,NODES[q.k].t?9:1);n++}})}if(n)uxp(e,1)}

// ---- cible d'interaction
function focus(){const p=S.p;if(NA.enMer()){const n=LA.pres();const te=NA.terre(),c=CP.cap();if(n&&!n.quai&&!te)return{k:'nef',n,t:GM.hostile(n)?`À l'abordage : ${LA.nomNef(n,1)}`:`Héler : ${LA.nomNef(n,1)}`};if(te&&!c?.auto)return{k:'nav',t:'Débarquer',cap:1};const bq=PE.focus();if(bq)return bq;return{k:'cap',t:!c?'Choisir où aller':c.auto?'Changer de cap':`Reprendre le cap : ${c.n}`}}if(G.bal){const n=PI.munitions();return{k:'bal',t:`Lâcher la baliste. ${n} trait${n>1?'s':''}`}}if(G.mount)return{k:'mount',t:'Mettre pied à terre'};const T_=GU.perche();if(T_)return{k:'desc',s:T_,t:'Descendre de la tour'};let b=9,f=null;const fxx=Math.sin(G.cam.yaw),fz=Math.cos(G.cam.yaw),hx=G.tac?Math.sin(p.yaw):fxx,hz=G.tac?Math.cos(p.yaw):fz,lutte=G.tac&&G.ents.some(e=>!e.dead&&!e.ko&&e.foe===p&&dst(e,p)<14),sc=(o,r)=>{const D=dst(o,p),d=Math.max(0,D-r),c=Math.max((o.x-p.x)*fxx+(o.z-p.z)*fz,(o.x-p.x)*hx+(o.z-p.z)*hz)/(D||1);return d>2.4||c<-.2&&d>.8?99:d-c*1.4},tr=(o,r,v,bias=0)=>{const s=sc(o,r)+bias;if(s<b&&s<50){b=s;f=v}};
 for(const e of G.ents){if(e.gone||Math.abs(e.y-p.y)>4)continue;if(e.dead){if(e.d.loot&&!e.lt)tr(e,.8,{k:'loot',e,t:`Fouiller : ${nomDe(e)}`},-.5);continue}
  if(e.fac=='grec'){const q=VI.focus(e);if(q)tr(e,.5,q,e.chef?-.3:.2)}else if(e.fac=='neutral'&&!e.duel)tr(e,.5,{k:'unit',e,t:`Parler à ${e.nm}, ${e.d.n.toLowerCase()} niv. ${e.l}`});else if(e.ko)tr(e,e.rad+.6,{k:'unit',e,t:`Nourrir : ${nomDe(e)}`},-.4);else if(e.fac=='wild'&&!e.leg&&!(e.fear>0)&&(e.fcd>0||calme(e)))tr(e,e.rad+.7,{k:'apaise',e,t:offreTxt(e)},-.3);else if(e.fac=='ally'&&(e.down>0||!lutte))tr(e,e.rad,e.down>0?{k:'up',e,t:`Relever ${e.nm} (1 bandage)`}:{k:'unit',e,t:`${e.nm}, ${(e.jeune?petit[e.k]:nomDe(e)).toLowerCase()}`},e.down>0?-1:G.tac?1.5:.9)}
 for(const s of G.sites)if(Math.abs(s.y-p.y)<3.4)tr(s,BUILDS[s.k].g?1.2:.9,{k:'ch',s,t:`Chantier : ${BUILDS[s.k].n}${!Object.keys(s.mis).length?', prêt à bâtir':aDeQuoi(s.mis)?', tu as tout pour le bâtir':`, il manque ${manqueTxt(s.mis)}`}`},-.1);
 for(const s of G.sacks)tr(s,.4,{k:'sack',s,t:s.dep?'Vider la réserve commune':'Ramasser le sac'},-.6);
 for(const s of G.structs){if(Math.abs(s.y-p.y)>2.6)continue;const n=BUILDS[s.k];if(s.brule>0){tr(s,(n.r||1.3)+.6,{k:'eteins',s,t:'Éteindre le feu'},-1.4);continue}if(s.vide){tr(s,.9,{k:'retend',s,t:'Retendre le filet'},-.3);continue}if(s.k=='feu'&&s.et&&!CI.pleut()){tr(s,.8,{k:'rallume',s,t:'Rallumer le feu'},-.5);continue}if(PASSE[s.k])tr(s,s.k=='porte'?.5:1.1,{k:'door',s,t:s.k=='portail'?s.open&&s.auto?'Laisser le portail ouvert':s.open?'Fermer le portail':'Ouvrir le portail':s.open?'Fermer la porte':'Ouvrir la porte'},-.3);else tr(s,(n.r||.8),{k:'st',s,t:s.k=='fontaine'?'Boire à la fontaine':n.g?`${n.n} : {KeyX} pour démolir`:s.k=='potager'&&s.pl?(s.cr>=1?`Cueillir : ${PLANTS[s.pl].n.toLowerCase()}`:`Potager, ${Math.floor(s.cr*100)} %${s.eau<=0?', terre sèche':''}`):s.k=='coffre'&&s.cat?`Coffre : ${CF.nomC(s).toLowerCase()}`:s.k=='feu'&&s.et?'Feu éteint par la pluie':s.k=='ponton'?'Ouvrir le port':n.n},n.g?1.6:-.2)}
 nodesNear(p.x,p.z,n=>{if(n.k!='_'&&NODES[n.k].p)tr(n,.3,{k:'node',n,t:`Cueillir : ${NODES[n.k].n}`},.1)});
 if(G.off)tr(G.off,1,{k:'off',t:S.p.l<OFFR[G.off.q].l?`${OFFR[G.off.q].n} : niveau ${OFFR[G.off.q].l} requis`:`Ouvrir : ${OFFR[G.off.q].n}`},-.6);
 if(!S.st.boss||S.inv.idole>=3)tr(G.socle,1.4,{k:'socle',t:`Autel du sanctuaire : déposer les idoles (${S.inv.idole||0}/3)`},-.3);
 AN.focus(tr);if(G.sous)return f;ZO.focus(tr);NA.focus(tr);CT.focus(tr);LA.focus(tr);
 if(!f||b>.6||p.s<80&&f.k=='unit'&&f.e.fac=='ally'){const x=p.x+fxx*1.6,z=p.z+fz*1.6;if(inLake(x,z)||inLake(p.x,p.z))f={k:'water',t:'Boire'}}
 return f}
export function butinDe(e){const L={};for(const k in e.d.loot)L[k]=Math.max(1,e.d.loot[k]*(1+.06*(e.l-1))*(blessed('moisson')?1.5:1)*(e.men?3:1));if(e.ng)L.fourrure=(e.k=='ours'?6:3)*(1+.05*e.l);if(e.men){L.bronze=(L.bronze||0)+3+e.l/3;L.bandage=(L.bandage||0)+2}return L}
export function interact(){const f=G.foc;if(!f||S.dead)return;const e=f.e;
 if(f.k=='banc')return PE.agir(f.b);if(f.k=='cap'){const c=CP.cap();if(c&&!c.auto)CP.reprends();else G.ui.open('cap')}else if(f.k=='nav')NA.enMer()?NA.debarque():NA.embarque();else if(f.k=='vil')VI.agir(e);else if(f.k=='nef')LA.hele(f.n);else if(f.k=='marche')G.ui.open('marche',{id:e.vil});else if(f.k=='visi')G.ui.open('visite');else if(f.k=='herme'||f.k=='cof2')ZO.agir(f);else if(f.k=='st'&&f.s.k=='herme')G.ui.open('voyage',f.s);else if(f.k=='antre'||f.k=='bras'||f.k=='cofa')AN.agir(f);else if(f.k=='bal')PI.lache();else if(f.k=='eteins')MN.eteins(f.s);else if(f.k=='retend')PI.retends(f.s);else if(f.k=='rallume')CI.eteins(f.s,0);else if(f.k=='mount')unmount();else if(f.k=='loot'){e.lt=.01;const L=butinDe(e);for(const k in L)give(k,L[k]);fx('pick');xp(2)}
 else if(f.k=='up'){if(!S.inv.bandage){fx('no');G.ui.toast('Il te faut un bandage','mal');return}take({bandage:1});e.down=0;e.hp=e.max*.35;fx('join');G.ui.toast(`${e.nm} se relève`,'or')}
 else if(f.k=='sack'){for(const k in f.s.inv)give(k,f.s.inv[k]);scene.remove(f.s.m);G.sacks.splice(G.sacks.indexOf(f.s),1);fx('pick')}
 else if(f.k=='desc')GU.descends(f.s);
 else if(f.k=='door'){const s=f.s;if(s.k=='portail'&&s.open&&s.auto)s.auto=0;else{s.open=!s.open;s.auto=0;s.clos=!s.open}fx('bois')}
 else if(f.k=='node'){harvest(f.n,byP,1);fx('pick');xp(1);S.p.face=.3}
 else if(f.k=='water')drink();else if(f.k=='apaise')apaise(e);else if(f.k=='socle')summon();
 else if(f.k=='ch')livrer(f.s);else if(f.k=='off')ouvre();else if(f.k=='st'&&f.s.k=='potager'&&f.s.pl&&f.s.cr>=1)cueillir(f.s);else if(f.k=='st'&&(f.s.k=='paillasse'||f.s.k=='lit'))sleep(f.s);else if(f.k=='st'&&f.s.k=='fontaine')drink();else if(f.k=='st'&&BUILDS[f.s.k].g)G.ui.toast('{KeyX} : démolir');else if(f.k=='st'||f.k=='unit')G.ui.open(f.k=='unit'?'unit':'st',f.k=='unit'?e:f.s)}
function sleep(s){S.sp={x:s.x,z:s.z};if(nightF()<.3){G.ui.toast('Point de retour enregistré. Tu pourras dormir ici la nuit');save();return}const chez=maisonClose(s);if(G.assaut||G.raid?.L.some(e=>!e.dead&&!e.gone&&dst(e,s)<60)||G.ents.some(e=>(e.fac=='bandit'||e.k=='loup')&&e.fac!='ally'&&!e.dead&&!e.ko&&dst(e,s)<30)){if(!chez.ok){G.ui.toast(`Un ennemi rôde : ${chez.why}`,'mal');return}}
 // chez soi, on pousse les portes avant de se coucher
 for(const q of chez.portes||[]){q.open=false;q.auto=0;q.clos=1}
 // un soir d'attaque, le cor te tire du lit
 const rv=MN.reveil();if(rv){G.ui.fade(()=>{pousse(rv);nuitee(rv/DAY);passe(rv);S.t+=rv;MN.assaut();MN.reveille(chez.ok);save()});return}
 G.ui.fade(()=>{const d=(DAY-S.t)/DAY;const rode=MN.dort();CI.nuit();pousse(DAY-S.t);nuitee(d);passe(DAY-S.t);S.t=DAY*.02;S.day++;newDay();S.p.f=Math.max(8,S.p.f-d*45*dif().faim);S.p.s=Math.max(8,S.p.s-d*55*dif().faim);S.p.hp=maxHp();for(const a of allies().concat(GU.gardes()))a.hp=a.down?a.hp:a.max;save();G.ui.toast(`Jour ${S.day}. Tu te sens reposé.${rode}`,rode?'':'or')})}
// améliorer un poste de production : payé avec le sac et les coffres
export function ameliore(s){const n=s.nv||1,c=AMEL[s.k]?.[n-1];if(!c||S.p.l<amelN(s.k,n)||!aDeQuoi(c,1)){fx('no');return false}payer(c);s.nv=n+1;s.hp=BUILDS[s.k].hp;s.m.geometry=buildGeo(geoS(s));if(s.k=='ponton'){NA.agrandi(s);rehash()}chips(s.x,s.y+1.4,s.z,'#efbe5c',18,3.5);fx('build');fx('level');xp(15*n);S.st.amel=(S.st.amel||0)+1;G.ui.toast(`${BUILDS[s.k].n} : niveau ${n+1}`,'or');return true}
export function demolish(){if(G.build&&BUILDS[G.build].g=='rue'){const ok=retireRue(G.bp||S.p);fx(ok?'pierre':'no');G.ui.toast(ok?'Pavés retirés':'Vise un tronçon de rue à retirer',ok?'':'mal');return}if(G.casse)return PO.mode(false);const f=G.foc;PO.mode(true,f&&(f.k=='st'||f.k=='door'||f.k=='ch')?f.s:null)}
// troc : six offres par jour, tirées du numéro du jour ; cinq échanges chacune
export function trocs(){if(S.troc?.d!=S.day)S.troc={d:S.day,n:[5,5,5,5,5,5]};let s=S.day*7919+13;const al=()=>(s=(s*16807)%2147483647)/2147483647,K=Object.keys(VAL),m=1.55-.07*(S.st.cite||0),L=[];while(L.length<6){const a=K[al()*K.length|0],b=K[al()*K.length|0],v=16+al()*22;if(a==b||a=='bandage'||L.some(o=>o.b==b||o.a==a&&o.b==b))continue;const q=Math.max(1,Math.round(v/VAL[b]));L.push({a,b,q,p:Math.max(1,Math.ceil(q*VAL[b]*m/VAL[a])),n:S.troc.n[L.length]})}return L}
export function troque(i){const o=trocs()[i];if(!o||!o.n||!has({[o.a]:o.p})){fx('no');return}take({[o.a]:o.p});give(o.b,o.q);S.troc.n[i]--;S.st.troc=(S.st.troc||0)+1;fx('pick');xp(3)}
function newDay(){range_();populate(false);LE.matin();VR.matin()}
// portes : elles pivotent, et les habitants les ouvrent puis les referment derrière eux
let ptT=0;
function stepPortes(dt){ptT+=dt;const c=ptT>.15,A=c?G.ents.filter(e=>e.fac=='ally'&&!e.dead&&!e.dort&&!(e.down>0)&&!e.haut):null;if(c)ptT=0;for(const s of G.structs){if(!s.bat)continue;const P=s.k=='portail';
 if(c){const o1=P?3.4:1.7,f1=P?2.7:1.35,D=dst(s,S.p),moi=P&&!S.dead&&Math.abs(S.p.y-s.y)<3;if(D>4.4)s.clos=0;let pr=A.some(e=>Math.abs(e.y-s.y)<1.6&&dst(e,s)<(s.open?o1:f1)&&(e.v>.3&&e.o.k!='garder'||s.auto&&dst(e,s)<(P?1.5:.95)));if(moi&&!s.clos&&D<(s.open?3.8:3))pr=true;
  // un ennemi tout contre : le portail reste fermé
  if(P&&pr&&!s.open&&IN.ennemis().some(o=>dst(o,s)<4&&o.foe))pr=false;
  if(pr&&!s.open){s.open=true;s.auto=1;fx('bois',D)}else if(!pr&&s.open&&s.auto&&(P||D>1.5)){s.open=false;s.auto=0;if(P)fx('bois',D)}}
 for(const [b,f,o]of s.bat){const r=s.open?o:f;if(Math.abs(b.rotation.y-r)>.005)b.rotation.y=lerp(b.rotation.y,r,Math.min(1,dt*(P?6:9)))}}}
// offrandes : une colonne de lumière, quelques minutes pour la rejoindre, parfois des gardes
const LUM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color()},t:{value:0},f:{value:1}},vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 c;uniform float t,f;varying vec2 u;varying vec3 n,v;void main(){float a=pow(abs(dot(n,v)),1.6)*pow(1.-u.y,1.3)*(.72+.12*sin(u.y*60.-t*3.)+.1*sin(u.x*25.+t));gl_FragColor=vec4(c,a*f*.75);}'});
let lum;const DUR=300;
export function offrande(q,x,z){if(G.off)return null;const p=S.p;let s=x!=null?[x,z]:null;if(!s){for(let i=0;i<500&&!s;i++){const a=rnd(0,6.28),d=rnd(55,120),X=p.x+Math.cos(a)*d,Z=p.z+Math.sin(a)*d;if((X<-450?ZO.sain(X,Z):Math.hypot(X,Z)<205)&&H(X,Z)>1.6&&slope(X,Z)<.5&&!inLake(X,Z)&&outP(X,Z)&&!gene(X,Z,1.4)&&!G.structs.some(b=>Math.hypot(b.x-X,b.z-Z)<14))s=[X,Z]}if(!s)return null}
 if(q==null){const n=OFFR.filter(o=>o.l<=p.l+1).length;q=Math.min(n-1,Math.random()*n|0)}const o=G.off={q,x:s[0],z:s[1],y:gy(...s),t:DUR,g:[]};o.m=buildMesh('offrande');o.m.position.set(o.x,o.y-.05,o.z);o.m.rotation.y=rnd(0,6);scene.add(o.m);
 if(!lum){lum=new T.Mesh(new T.CylinderGeometry(1.5,1.1,130,20,1,true).translate(0,65,0),LUM);lum.frustumCulled=false}LUM.uniforms.c.value.set(OFFR[q].c);lum.position.set(o.x,o.y,o.z);scene.add(lum);
 if(q>0){const k=nightF()>.5?'loup':'pillard',l=Math.max(1,p.l-3+q);for(let i=0;i<1+q;i++){const a=i*2.1;o.g.push(spawn(k,o.x+Math.cos(a)*5,o.z+Math.sin(a)*5,k=='loup'?{l}:{fac:'bandit',l:Math.ceil(l*.7)}))}}
 fx('join');G.ui.toast(`${OFFR[q].n} : suis la colonne de lumière !`,'or');return o}
function finOff(){const o=G.off;if(!o)return;scene.remove(o.m,lum);for(const e of o.g)if(!e.dead&&!e.foe&&dst(e,S.p)>50)removeEnt(e);G.off=null;G.offT=rnd(150,260)}
function ouvre(){const o=G.off,d=OFFR[o.q];if(S.p.l<d.l){fx('no');G.ui.toast(`Niveau ${d.l} requis pour ouvrir cette offrande`,'mal');return}const bel=trouvaille(o.q);for(const L of[d.i,d.u[Math.random()*d.u.length|0]])for(const k in L)if(ITEMS[k].t&&S.inv[k]||k=='harnais'&&S.inv[k])give('bronze',8);else give(k,L[k]);S.st.off=(S.st.off||0)+1;xp(d.xp);fx('level');for(let i=0;i<5;i++)chips(o.x,o.y+1,o.z,i%2?'#efbe5c':d.c,7,4);G.ui.toast(`${d.n} ouverte !`,'or');if(bel)G.ui.toast(bel,'or');finOff()}
// un équipement plus beau que le tien, selon la valeur de l'offrande
export function trouvaille(q){if(Math.random()>[.65,.85,1][q])return null;const a=Math.random(),n=q?q==1?(a<.35?1:a<.85?2:3):(a<.55?2:3):a<.8?1:2,L=STUFF[q].filter(k=>(S.q[k]||0)<n),k=L[Math.random()*L.length|0];if(!k){give('bronze',6);return null}S.q[k]=n;if(!S.inv[k])give(k,1);G.ui.dirty=1;return`${ITEMS[k].n}${etoiles(k)} : ${Math.round((PALIER[n]-1)*100)} % ${ITEMS[k].arm?'plus résistant':'plus fort'} que l'ordinaire`}
function stepOff(dt){const o=G.off;if(o){o.t-=dt;LUM.uniforms.t.value+=dt;LUM.uniforms.f.value=clamp(o.t/20,.15,1)*(.42+.6*nightF());if(o.t<=0){G.ui.toast('L\'offrande s\'est évanouie','mal');finOff()}}else if(!G.sous&&(G.offT=(G.offT??80)-dt)<=0&&!S.dead){if(!offrande())G.offT=20}}
// température ressentie : heure, altitude, eau, feu, vêtements, abri
export function abrite(){const p=S.p;if(G.structs.some(s=>s.k=='tente'&&dst(s,p)<2.7))return true;if(!G.structs.some(s=>s.k=='toit'&&Math.abs(s.x-p.x)<1.55&&Math.abs(s.z-p.z)<1.55&&s.y>p.y+1.5&&s.y<p.y+5))return false;
 let n=0;for(const [a,b]of[[1,0],[-1,0],[0,1],[0,-1]])for(let t=.4;t<11;t+=.4){const x=p.x+a*t,z=p.z+b*t;if(nearS(x,z).some(s=>(s.k=='mur'||s.k=='fenetre'||s.k=='porte'||s.k=='comptoir')&&p.y+1>s.y&&p.y<s.y+2.8&&x>s.bb.x0-.25&&x<s.bb.x1+.25&&z>s.bb.z0-.25&&z<s.bb.z1+.25)){n++;break}}return n>=3}
function climat(dt){const p=S.p,n=nightF(),h=Math.max(0,p.y-6),feu=G.structs.some(s=>(s.k=='feu'&&!s.et||s.k=='forge')&&dst(s,p)<6)||G.fires.some(f=>dst(f,p)<6)||G.ents.some(e=>e.d.feu&&e.fac=='ally'&&!e.dead&&dst(e,p)<6),i2=ZO.ici();
 if(G.swim||H(p.x,p.z)<-.35&&p.y<0)p.mou=18;else if(p.mou>0)p.mou-=dt*(feu?4:1);const ab=G.abri=abrite(),om=ab||CI.sousTour(p),jr=Math.max(0,Math.sin(S.t/DAY/.72*Math.PI));
 let t=G.sous?17:lerp(19+9*jr,9.5,n)-(i2?0:h*.32)-(p.mou>0&&!(i2&&ZO.bain(p))?7:p.plu>0?4:0)+CI.degres(jr,om)+(i2?ZO.degres(p,jr,n):0);if(ab)t+=t<18?8:-4;else if(om&&t>18)t=Math.max(18,t-4);if(feu)t+=t<20?12:2;if(S.bar[S.sel]=='torche'&&S.inv.torche)t+=4;if(S.arm=='cuir')t+=t<18?7:1;if(S.arm=='panoplie'||S.arm=='armuref')t+=t<18?2:6;if(S.arm=='manteau')t=t<21?Math.min(22,t+18):t+8;if(S.arm=='lin'&&t>20)t=20+(t-20)*.42;if(S.inv.coeur)t=Math.min(t,30);if(S.arm=='cuirasse')t=lerp(t,20,.35);if(blessed('vigueur'))t=lerp(t,20,.4);
 p.tc=p.tc==null?t:lerp(p.tc,t,Math.min(1,dt*.35));const e=p.tc<1?-2:p.tc<7.5?-1:p.tc>41?2:p.tc>32?1:0;if(e!=G.froid){if(e<0&&!(G.froid<0))G.ui.toast(e<-1?'Tu gèles ! Vite, un feu ou un abri':'Tu as froid : approche un feu, un abri, '+(S.arm=='cuir'?i2?'une torche, ou couds un manteau de fourrure':'une torche':S.arm=='manteau'?'une torche':'couvre-toi de cuir'),'mal');if(e==-2&&G.froid==-1)G.ui.toast('Tu gèles ! Vite, un feu ou un abri','mal');if(e==2)G.ui.toast('Fournaise ! La chaleur te consume : fuis, bois, ou porte du lin','mal');if(e==1&&!(G.froid>1))G.ui.toast(S.arm=='panoplie'||S.arm=='armuref'?'Tu étouffes : ombre, eau, ou retire ton bronze':'Tu étouffes : cherche l\'ombre, l\'eau ou un toit','mal');G.froid=e}}
// ---- boucle
const tmp=new T.Vector3();
function stepP(dt){const p=S.p,K=G.keys,act=!G.pause&&!S.dead,cy=G.cam.yaw;let ix=act?(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0):0,iz=act?(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0):0;const J=act&&G.joy;if(J){ix=J.x;iz=J.y;if(performance.now()-(G.vueT||0)>900&&p.atk<0&&!G.zoom&&iz>-.5)G.cam.yaw-=ix*Math.abs(ix)*dt*1.15}const mv=ix||iz,m=G.mount,jm=J?Math.max(.4,J.m):1;
 const wa=mv?cy+Math.atan2(-ix,iz):0;p.cd-=dt;if(p.noReg>0)p.noReg-=dt;if(p.face>0)p.face-=dt;if(G.wake>0)G.wake-=dt;
 const over=weight()>maxW();
 if(NA.enMer())NA.barre(dt,mv,wa,jm,K.ShiftLeft);else if(m){if(m.dead||m.down>0){G.mount=null;G.fly=false;p.x=m.x;p.z=m.z;p.y=gy(m.x,m.z,m.y+1);G.vy=0;return}
  const air=m.d.mount=='air',run=K.ShiftLeft?1.45:1;m.v=lerp(m.v,mv?spE(m)*BT.allonge()*run*(G.fly?1.5:1)*(m.d.nage&&H(m.x,m.z)<BT.eau(m.x,m.z)-.7?1.9:1):0,dt*4);if(mv)m.yaw=angTo(m.yaw,wa,dt*4);const ox=m.x,oz=m.z,nx=m.x+Math.sin(m.yaw)*m.v*dt,nz=m.z+Math.cos(m.yaw)*m.v*dt;
  if((G.fly&&(S.i2?.vu||S.st.cit)?borne(nx,nz,1):ox<-450||Math.abs(oz)>400?borne(nx,nz):Math.hypot(nx,nz)<232)&&(G.fly||m.d.nage&&(H(nx,nz)-H(ox,oz))/(m.v*dt+1e-4)<2||H(nx,nz)>-1.6&&(H(nx,nz)-H(ox,oz))/(m.v*dt+1e-4)<2)){m.x=nx;m.z=nz}if(!G.fly)collide(m,m.rad);
  const g=Math.max(m.d.nage?BT.sol(m):gy(m.x,m.z,m.y+.4),G.fly?(inLake(m.x,m.z)?LAKE+.3:.3):-9);if(air){const up=act&&K.Space&&m.fst>0,dn=act&&K.KeyC||m.fst<=0;if(up&&!G.fly){G.fly=true;m.y+=.3}if(G.fly){G.vy=lerp(G.vy,up?7:dn?-8:0,dt*3);m.y=Math.min(75,m.y+G.vy*dt);m.fst-=dt*1.1/(1+.25*BT.selle());if(m.y<=g){m.y=g;if(!up&&H(m.x,m.z)>-.4&&!(inLake(m.x,m.z)&&H(m.x,m.z)<LAKE-.4)){G.fly=false;G.vy=0}}}else{m.fst=Math.min(100,m.fst+dt*7);m.y=lerp(m.y,g,dt*12)}}else m.y=lerp(m.y,g,dt*12);
  pose(m.R,dt,G.fly?2.5:m.v,m.atk,0,G.fly);m.R.g.position.set(m.x,m.y,m.z);m.R.g.rotation.y=m.yaw;p.x=m.x;p.z=m.z;p.y=m.y;p.yaw=m.yaw;
  const sh=BT.SIEGE[m.k].a;hero.g.position.set(m.x+Math.sin(m.yaw)*sh[1],m.y+sh[0]-.55,m.z+Math.cos(m.yaw)*sh[1]);hero.g.rotation.y=m.yaw;hero.monte=1;hero.saut=hero.nage=hero.roul=0;pose(hero,dt,0,-1);hero.lL.rotation.set(-1.2,0,.5);hero.lR.rotation.set(-1.2,0,-.5);
  p.st=Math.min(maxSt(),p.st+dt*14)}
 else{
  const wl=inLake(p.x,p.z)?LAKE:0,bed=H(p.x,p.z);G.swim=wl-bed>1.35&&p.y<wl-.9;const run=act&&!(K.ShiftLeft&&feutre())&&K.ShiftLeft&&mv&&p.st>1&&!over&&!(p.atk>=0);
  let sp=mv?(run?7.6:4.7)*(over?.45:1)*(p.f<=0||p.s<=0?.8:1)*(p.atk>=0?.55:1):0;sp*=jm;if(G.swim)sp=mv?3.1:0;else if(W.sur(p.x,p.z)>120)sp*=1.2;let dir=wa;if(p.elan>0){p.elan-=dt;sp=9;dir=G.aide??dir}if(p.roll>0){p.roll-=dt;sp=10.5;dir=p.rd}
  if(run)p.st-=dt*9;else if(G.swim)p.st-=dt*2.4;else p.st=Math.min(maxSt(),p.st+dt*(p.f>0&&p.s>0?17:6));if(p.st<=0){p.st=0;if(G.swim)p.hp-=dt*6;if(p.hp<=0)dieP()}
  G.pv=lerp(G.pv||0,sp,dt*10);if(mv||p.roll>0||p.elan>0)G.mdir=dir;
  if(G.pv>.05){const d=G.mdir||0,ox=p.x,oz=p.z,nx=p.x+Math.sin(d)*G.pv*dt,nz=p.z+Math.cos(d)*G.pv*dt,sl=(gy(nx,nz,p.y)-gy(ox,oz,p.y))/(G.pv*dt+1e-4);const gn=gy(nx,nz,p.y);if((sl<1.5||p.y>gn+.05||gn-p.y<.42&&gn>H(nx,nz)+.05)&&(G.sous||borne(nx,nz))){p.x=nx;p.z=nz}else if(sl>=1.5){for(const a of[.9,-.9]){const ax=p.x+Math.sin(d+a)*G.pv*dt*.6,az=p.z+Math.cos(d+a)*G.pv*dt*.6;if((gy(ax,az,p.y)-gy(ox,oz,p.y))/(G.pv*dt*.6+1e-4)<1.3){p.x=ax;p.z=az;break}}}}
  AN.heurte(p,.4);collide(p,.36);const g=gy(p.x,p.z,p.y);
  if(G.swim){p.y=lerp(p.y,wl-1.15+Math.sin(now()*2)*.05,dt*5);G.vy=0}
  else if(p.y<=g+.02||(p.y<g+.35&&G.vy<=0)){p.y=lerp(p.y,g,Math.min(1,dt*18));if(G.vy<-13)hurtP((-G.vy-12)*6);G.vy=0;if(act&&K.Space&&p.st>8&&!p.jl){G.vy=6.6;p.y=g+.4;p.st-=7;p.jl=1}}else{G.vy-=17*dt;p.y=Math.max(g,p.y+G.vy*dt)}
  if(!K.Space)p.jl=0;
  if(p.atk>=0){const o=p.atk;p.atk+=dt/(p.cur.cd*.85);if(G.tend&&p.cur.shot&&o<.4&&p.atk>.38)p.atk=.38;if(o<.4&&p.atk>=.4)strike();if(p.atk>=1)p.atk=-1}
  if(p.face>0||p.atk>=0)p.yaw=angTo(p.yaw,G.tac&&G.aide!=null?G.aide:cy,dt*16);else if(mv)p.yaw=angTo(p.yaw,wa,dt*11);
  p.stp=(p.stp||0)+G.pv*dt;if(p.stp>2.1&&!G.swim&&G.vy==0){p.stp=0;const h=H(p.x,p.z);fx(h<0||inLake(p.x,p.z)?'splash':p.y>h+.25||h>24||W.sur(p.x,p.z)>120||slope(p.x,p.z)>.8?'proc':h<2.3?'psable':'pherbe');if(h>=2.3)fx('step')}
  hero.monte=0;hero.nage=G.swim;hero.roul=p.roll>0&&!S.dead;hero.saut=!G.swim&&(G.vy>1||p.y>g+.45);pose(hero,dt,G.pv,p.atk,S.dead||p.roll>0?1:0,0,p.atk>=0&&!!p.cur?.shot);if(p.roll>0)hero.root.rotation.x=(1-p.roll/.42)*6.28;hero.g.position.set(p.x,p.y-(G.swim?.25:0),p.z);hero.g.rotation.y=p.yaw;if(G.swim)hero.root.rotation.x=.9}
 // besoins
 if(!S.dead){p.f=Math.max(0,p.f-dt*100/900*dif().faim*(G.froid<0?1.8:1));p.s=Math.max(0,p.s-dt*100/680*dif().faim*(G.froid>1?3:G.froid>0?1.9:1));if(G.froid==-2||G.froid==2){p.hp-=dt*.8;p.noReg=1;if(p.hp<=0){p.hp=0;dieP()}}const reg=(blessed('vigueur')?3:1)*(G.abri?1.8:1);if(p.f<=0||p.s<=0){p.hp-=dt*.9;if(p.hp<=0)dieP()}else if(p.f>25&&p.s>25&&!(p.noReg>0))p.hp=Math.min(maxHp(),p.hp+dt*1.1*reg)}
 G.held!=S.bar[S.sel]+(S.inv[S.bar[S.sel]]?1:0)&&(G.held=S.bar[S.sel]+(S.inv[S.bar[S.sel]]?1:0),hold(hero,S.inv[S.bar[S.sel]]?S.bar[S.sel]:null))}
export function roll(){const p=S.p;if(G.mount||NA.enMer()||G.swim||p.roll>0||p.st<18||S.dead)return;const K=G.keys,ix=G.joy?G.joy.x:(K.KeyD?1:0)-(K.KeyA?1:0),iz=G.joy?G.joy.y:(K.KeyW?1:0)-(K.KeyS?1:0);p.rd=ix||iz?G.cam.yaw+Math.atan2(-ix,iz):p.yaw;p.yaw=p.rd;p.roll=.42;p.st-=18;p.atk=-1;fx('swing')}
// feuillages qui boucheraient la vue : [rayon, bas, haut] pour une taille de 1
const FEUIL={};function feuil(k){if(FEUIL[k])return FEUIL[k];let R=0,b=99,h=0;for(const q of nodeMs(k,0)){const P=q.g.attributes.position,L=[];for(let i=0;i<P.count;i+=3){const y=P.getY(i),d=Math.hypot(P.getX(i),P.getZ(i));h=Math.max(h,y);if(d>.55)L.push([d,y])}if(L.length>20){L.sort((a,b)=>a[0]-b[0]);R=Math.max(R,L[L.length*.8|0][0]);L.sort((a,b)=>a[1]-b[1]);b=Math.min(b,L[L.length*.06|0][1])}}return FEUIL[k]=[R,b,h]}
function stepCam(dt){const mer=NA.enMer(),p=S.p,c=G.cam,m=G.mount,tz=G.zoom&&!m;c.dd=lerp(c.dd||c.d,tz&&!VU.enMain()?2.3:c.d*(m?BT.SIEGE[m.k].c:mer?2.9:1),dt*(mer?3:8));const hy=m?BT.SIEGE[m.k].h:mer?2.6:1.62,cp=Math.cos(c.p),sx=-Math.cos(c.yaw),sz=Math.sin(c.yaw),o=m||G.lv||mer?0:cam.aspect<1?.34:.55;c.py=c.py==null||Math.abs(c.py-p.y)>4?p.y:lerp(c.py,p.y,dt*14);
 const hx=p.x+sx*o,hz=p.z+sz*o,h0=c.py+hy;let d=c.dd;const fe=[];if(!G.fly)nodesNear(p.x,p.z,n=>{if(!ARBRE[n.k])return;const [R,b,h]=feuil(n.k),q={x:n.x,z:n.z,r:R*n.s,b:n.y+b*n.s*(n.sy||1),h:n.y+h*n.s*(n.sy||1)};if(!(Math.hypot(hx-q.x,hz-q.z)<q.r&&h0>q.b))fe.push(q)});for(let t=.5;t<=c.dd;t+=.25){const x=hx-Math.sin(c.yaw)*cp*t,z=hz-Math.cos(c.yaw)*cp*t,y=h0+Math.sin(c.p)*t;let b=y<H(x,z)+.25||G.sous&&(AN.mur(x,z)>-.35||y>AN.plafond(x,z)-.25);if(!b)for(const q of fe)if(y>q.b&&y<q.h&&Math.hypot(x-q.x,z-q.z)<q.r){b=true;break}if(!b)for(const s of nearS(x,z)){const q=s.bb;if(x>q.x0-.15&&x<q.x1+.15&&z>q.z0-.15&&z<q.z1+.15&&y>q.y0-.1&&y<q.y1+.1&&!(s.k=='porte'&&s.open)){b=true;break}}if(b){d=Math.max(.5,t-.3);break}}
 c.cd=c.cd==null?d:d<c.cd?d:lerp(c.cd,d,dt*6);d=G.lv?.05:c.cd;hero.g.visible=d>.9;G.shake=Math.max(0,(G.shake||0)-dt);const k=G.shake*.25;
 cam.position.set(hx-Math.sin(c.yaw)*cp*d+rnd(-k,k),h0+Math.sin(c.p)*d+rnd(-k,k),hz-Math.cos(c.yaw)*cp*d);tmp.set(Math.sin(c.yaw)*cp,-Math.sin(c.p),Math.cos(c.yaw)*cp).add(cam.position);cam.lookAt(tmp);const fv=G.lv?VU.V.f:(tz&&!VU.enMain()?48:G.fly?74:64)+(cam.aspect<1?14:0);if(Math.abs(cam.fov-fv)>.1){cam.fov=lerp(cam.fov,fv,Math.min(1,dt*(G.lv?12:8)));cam.updateProjectionMatrix()}}
const C1=new T.Color(),C2=new T.Color(),mix=(o,a,b,t)=>o.copy(C1.set(a)).lerp(C2.set(b),t);
function stepSky(dt){const a=S.t/DAY,n=G.sous?1:nightF(),th=a<.72?a/.72*Math.PI:Math.PI+(a-.72)/.28*Math.PI,el=Math.sin(th),low=clamp(1-Math.abs(el)*2.6,0,1)*(1-n*.6);
 const sun=tmp.set(Math.cos(th)*.8,el,.45).normalize();W.wu.sun.value.copy(sun);W.wu.t.value+=dt;W.wu.day.value=clamp(1-n*.88,.12,1);W.su.night.value=n;
 mix(W.su.top.value,'#2f7fd0','#070d22',n);mix(W.su.bot.value,'#bfe3ee','#16223f',n);W.su.bot.value.lerp(C1.set('#ff9a4c'),low*.72);W.su.top.value.lerp(C1.set('#7a5a9a'),low*.35);
 scene.fog.color.copy(W.su.bot.value);scene.fog.near=90;scene.fog.far=560;W.wu.fogC.value.copy(W.su.bot.value);
 const L=n>.5?tmp.set(-sun.x,Math.max(.45,-sun.y),-sun.z).normalize():tmp.set(sun.x,Math.max(.16,sun.y),sun.z).normalize(),p=S.p;sunL.intensity=n>.5?1.5*(n-.5)*2:3*clamp((.5-n)*2,0,1)*(.45+.55*clamp(el*2.2,0,1));mix(sunL.color,n>.5?'#9db8ff':'#fff1d6','#ff9a55',n>.5?0:low);W.wu.sunC.value.copy(sunL.color).multiplyScalar(n>.5?.5:1);
 const sn=2.2/(2048/110),bx=Math.round(p.x/4)*4,bz=Math.round(p.z/4)*4;sunL.position.set(bx+L.x*120,p.y+L.y*120,bz+L.z*120);sunL.target.position.set(bx,p.y,bz);sunL.target.updateMatrixWorld();
 hemi.intensity=lerp(1.7,2.7,n);mix(hemi.color,'#cfe8ff','#4a64a8',n);mix(hemi.groundColor,'#b39a6a','#1c2238',n);W.sky.position.set(cam.position.x,0,cam.position.z);W.sea.position.set(cam.position.x,0,cam.position.z);
 CI.ciel(dt,scene,hemi,sunL,W,n,cam);if(G.sous)AN.ciel(scene,hemi,sunL);
 // lumières de feu : les plus proches
 const fl=[...G.fires];for(const s of G.structs)if(s.k=='feu'&&!s.et||s.k=='forge'||s.k=='autel'||s.k=='vasque')fl.push(s);else if(s.brule>0){const r=s.lr??rot(s),c=Math.cos(r),i=Math.sin(r),q=(u,h,v,g)=>fl.push({x:s.x+c*u+i*v,y:s.y+h,z:s.z-i*u+c*v,g});q(-.7,.3,.9,1.7);q(.75,1,-.3,2.1)}if(S.bar[S.sel]=='torche'&&S.inv.torche)fl.push({x:p.x-Math.cos(p.yaw)*.5,y:p.y+1.1,z:p.z+Math.sin(p.yaw)*.5,me:1});fl.sort((a,b)=>(a.me?-1:dst(a,p))-(b.me?-1:dst(b,p)));lamps.forEach((l,i)=>{const f=fl[i];if(f&&dst(f,p)<70){l.position.set(f.x,f.y+(f.b?2:1.1),f.z);l.intensity=(G.sous?f.b?26:11:n*26+4)*(1+Math.sin(W.wu.t.value*11+i*3)*.1+Math.sin(W.wu.t.value*23)*.06)}else l.intensity=0});
 vie(dt,p,n,W.wu.t.value,fl,cam);
 if(fl[0]&&dst(fl[0],p)<30&&Math.random()<.12){const f=fl[Math.random()*Math.min(2,fl.length)|0];if(dst(f,p)<30)chips(f.x,f.y+(f.b||f.me?1.5:.7),f.z,'#ffb13b',1,.3)}
 G.fireD=fl[0]?dst(fl[0],p):99}
// fluidité : la finesse d'image et la portée de l'herbe s'adaptent à la machine
const FL={n:0,s:0,k:1,max:1,h:1,att:0,om:1,im:0,pers:150,det:34}; // om : une ombre toutes les om images ; pers : distance d'affichage des personnages
export function fluide(ms){if(ms<=0||ms>1500||document.hidden)return;FL.n++;FL.s+=ms;if(FL.n<70)return;const m=FL.s/FL.n;FL.n=FL.s=0;if(FL.att>0){FL.att--;return}
 const bas=G.tac?20:27;if(m>bas&&(FL.k>.55||FL.h>.55)){FL.k=Math.max(.55,FL.k*(m>45?.75:.86));if(FL.k<.75)FL.h=Math.max(.55,FL.h-.15);FL.att=1}else if(m<18.5&&FL.k<1&&!FL.stop){FL.k=Math.min(1,FL.k*1.1);FL.h=Math.min(1,FL.h+.15);FL.att=3;FL.up=(FL.up||0)+1;if(FL.up>4)FL.stop=1}else return;
 R3.setPixelRatio(FL.max*FL.k);R3.setSize(innerWidth,innerHeight,false);portee.value=FL.pf*FL.h}
let acc=0,sv=0,pop=0,gt=0,chk=0,cit=0;
export function step(dt){const p=S.p;
 S.t+=dt;if(S.t>=DAY){S.t-=DAY;S.day++;newDay();G.ui.toast(`Jour ${S.day}`)}
 if(G.ordre&&(G.ordre.dead||G.ordre.gone||!document.body.classList.contains('roue')&&!G.ents.some(e=>e.fac=='ally'&&e.o.k=='attaquer'&&e.foe===G.ordre)))G.ordre=null;
 stepP(dt);CI.pas(dt);PI.pas(dt);MN.pas(dt);AN.pas(dt);AN.stepVenin(dt);stepChutes(dt);for(const e of G.ents)stepEnt(e,dt);ZO.pas(dt);VI.pas(dt);CT.pas(dt);LA.pas(dt);GM.pas(dt);TA.pas(dt);NA.pas(dt);stepElevage(dt);BT.eclaire(dt);RA.step(dt);LE.step(dt);CF.step(dt);VR.pas(dt);PE.pas(dt);CV.pas(dt);EX.pas(dt);IT.pas(dt);CM.pas(dt);if(S.rep&&!S.rep.id&&dst(S.rep,p)<8){S.rep=null;fx('order');G.ui.toast('Te voilà arrivé à ton repère')}if(G.ents.some(e=>e.gone))G.ents=G.ents.filter(e=>!e.gone);
 // le vol est découpé en petits pas : même à 20 images par seconde, une flèche ne saute pas par-dessus sa cible
 for(let q_=Math.max(1,Math.ceil(dt*75)),ds=dt/q_;q_--;)for(const s of G.shots){if(s.end)continue;s.life-=ds;s.vy-=9*ds;s.x+=s.vx*ds;s.y+=s.vy*ds;s.z+=s.vz*ds;let end=s.life<=0||s.y<gy(s.x,s.z,s.y)||G.sous&&(AN.mur(s.x,s.z)>-.1||s.y>AN.plafond(s.x,s.z));if(!end&&s.k!='carreau')for(const b of nearS(s.x,s.z)){const q=b.bb;if(s.x>q.x0&&s.x<q.x1&&s.z>q.z0&&s.z<q.z1&&s.y>q.y0&&s.y<q.y1&&!(PASSE[b.k]&&b.open)&&!(b.k=='guet'&&s.from?.haut&&b===s.from.tr)&&!(b.k=='fenetre'&&s.y>b.y+1.1&&s.y<b.y+2.15&&Math.abs(b.r?s.z-b.z:s.x-b.x)<.52)){end=true;if(s.from.fac=='bandit')hurtS(b,s.dmg);break}}
  if(!end)for(const o of[p,...G.ents]){if(o===s.from||o.dead||o.down>0||s.vu?.includes(o)||o===G.mount&&s.from===p)continue;if(o===p?s.from===p||s.from.fac=='ally'||s.from.fac=='grec'&&!hostile(s.from,p):human(s.from)?(o.fac=='ally'||o.fac=='neutral'&&!o.duel||o.fac=='grec'&&(o.cache||o.genou||s.from!==p&&!VI.contre(o))):!hostile(s.from,o))continue;const r=o===p?.5:o.rad+(s.from===p?.28:.15),h=o===p?1.8:o.ht;const co=s.from!==o&&corps(o,s.x,s.z);if(Math.hypot(o.x-s.x,o.z-s.z)<r&&s.y>o.y-.1&&s.y<o.y+h+.15||co&&co[0]<.12&&s.y<co[1].y+.8){if(s.k=='venin'&&!(o===p&&p.roll>0))AN.venin(o,2.5);{const ar=o===p?0:o.arm??o.d.arm??0;hurt(o,s.dmg*(s.k=='flecheo'&&ar>0&&ar<=.6?(1-ar*.4)/(1-ar):1),s.from,s.tor)}if(s.k=='bolas')entrave(o);if(s.from===p)G.pt=o;if(s.k=='carreau'){(s.vu||(s.vu=[])).push(o);if(s.vu.length<2&&!(o.sz>1.4))break}end=true;break}}
  if(end){scene.remove(s.m);s.end=1;if(s.k=='venin')AN.flaque(s.x,s.z);if(s.k=='brandon')MN.brandon(s.x,s.z,s.y)}else{s.m.position.set(s.x,s.y,s.z);if(s.k=='bolas')s.m.rotation.set(1.57,0,s.life*22);else if(s.k!='balle'&&s.k!='venin')s.m.quaternion.setFromUnitVectors(UP,tmp.set(s.vx,s.vy,s.vz).normalize())}}
 G.shots=G.shots.filter(s=>!s.end);
  if(G.nes&&G.nes.length){for(const s of G.nes){s.nait+=dt*3.4;const k=Math.min(1,s.nait),e=1+2.2*Math.pow(k-1,3)+1.2*Math.pow(k-1,2);s.m.scale.set(1,Math.max(.02,e),1)}G.nes=G.nes.filter(s=>s.nait<1)}
 for(const n of wob){n.wob-=dt;setNode(n,n.on,n.wob>0?Math.sin(n.wob*40)*.03*n.wob*3:0);if(n.wob<=0||!n.on)wob.delete(n)}
 pousse(dt);stepPortes(dt);stepOff(dt);chk+=dt;if((cit+=dt)>1.5){cit=0;stepCite();for(const e of G.ents)if(e.fac=='ally'&&e.pts>0&&!e.dead)repartit(e)}if(chk>.12){climat(chk);chk=0;G.foc=S.dead?null:focus()}
 pop+=dt;if(pop>9){pop=0;const t=now();for(const n of W.tous())if(!n.on&&n.back<t&&dst(n,p)>22&&!tout().some(s=>dst(s,n)<4)&&W.sur(n.x,n.z)<60)setNode(n,true);if(!ZO.ici()){if(Math.random()<.35)populate(false);see()}}
 gt+=dt;if(gt>.6){gt=0;const g=GOALS[S.goal];if(g&&!g.end){const [a,b]=g.f(G0);if(a>=b){S.goal++;xp(12+S.goal*4);fx('level');G.ui.toast(`Objectif atteint : ${g.t}`,'or')}}for(const c of W.chunks){const d=Math.hypot(c.x-p.x,c.z-p.z);const v=d<c.far*FL.h+30;for(const m of c.ms)m.visible=v}}
 sv+=dt;if(sv>20){sv=0;save()}
 PO.pas();if(G.build){suisCible();PO.tenu(dt);const o=G.bp=place(G.build);ghost.position.set(o.x,o.y,o.z);if(BUILDS[o.k].g=='rue'){const c=[o.x,o.z,o.lt,G.rue0?.x].join();if(c!=G.rk){G.rk=c;ghost.geometry.dispose();ghost.geometry=ruban(o)}ghost.rotation.y=0}else ghost.rotation.y=rot(o);ghost.material=o.ok?(o.ch?chM:okM):noM}
}
const UP=new T.Vector3(0,1,0),G0={get st(){return S.st}};
function see(){const p=S.p,a=S.seen?S.seen.split(''):Array(900).fill('0');for(let j=0;j<30;j++)for(let i=0;i<30;i++)if(Math.hypot((i+.5)*16-240-p.x,(j+.5)*16-240-p.z)<(G.fly?70:42))a[j*30+i]='1';S.seen=a.join('')}
export const seen=(x,z)=>x<-450?ZO.vu(x,z):(S.seen||'')[Math.floor((z+240)/16)*30+Math.floor((x+240)/16)]=='1';
// une arme de trait en main, à pied : on la tend tant que le clic est tenu
export const aTirer=()=>!G.mount&&!G.swim&&!G.build&&!G.casse&&!!tool()?.shot&&!!S.inv[S.bar[S.sel]];
// menu ouvert ou arme changée pendant qu'on vise : la corde se détend, rien ne part
export function detend(){if(G.tend&&S?.p&&S.p.atk>=0&&S.p.atk<.4&&S.p.cur?.shot){S.p.atk=-1;S.p.cd=.2}G.tend=0}
export function click(){if(G.casse)PO.casse();else if(G.build){const o=G.bp;doBuild();if(o&&G.build){G.poser={x:o.x,z:o.z,r:o.r};G.poserT=0}}else if(PE.enMain()&&!NA.enMer()&&!G.bal&&!G.mount)PE.touche();else attack()}
export {tourne,oriente,retablis,nomVu,rendu,casse,mode as modeCasse,touche as touchCasse} from './pose.js';
export function frame(dt){if(!G.pause){acc+=dt;let n=0;while(acc>0&&n<3){const d=Math.min(acc,1/30);step(d);acc-=d;n++}if(n>=3)acc=0;for(const q of parts){if(q.t>0){q.t-=dt;q.vy-=9*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;const s=q.t>0?q.s:0;M4.makeScale(s,s,s).setPosition(q.x,q.y,q.z);pim.setMatrixAt(q.i,M4);pim.instanceMatrix.needsUpdate=true}}
  chaine(dt);if(G.mouse&&!G.build&&!G.casse&&!G.pause)attack();else if(G.tend&&!G.tac&&!G.pause&&S.p.atk<0&&aTirer()&&tool().shot.some(k=>S.inv[k]))attack()}
 VU.step(dt);stepCam(dt);stepSky(G.pause?0:dt);ambient(clamp(1.2-H(S.p.x,S.p.z)/14,0,1),clamp(H(S.p.x,S.p.z)/30,.2,1),G.fireD<9?1:0,nightF(),now(),G.sous?0:foret(S.p.x,S.p.z,H(S.p.x,S.p.z)),G.sous);if(FL.om>1&&FL.im++%FL.om==0)R3.shadowMap.needsUpdate=true;I2.pas(S.p,dt);tri(dt);R3.render(scene,cam)}
const LOIN=[],SOLD=170**2;let foule=1;// au milieu d'une foule, le plein détail se resserre autour du joueur
let lots,VF=new T.Frustum(),VM=new T.Matrix4(),VS=new T.Sphere(tmp.clone(),0);
// avant chaque image : séries à jour, personnages hors champ laissés de côté, formes légères à distance
function tri(dt){lots(G.structs,dt);trie(cam,S.p,G.lv?2.2:G.fly?1.4:1);VF.setFromProjectionMatrix(VM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 const DT=G.lv?FL.det*4:Math.max(Math.min(9.5,FL.det),FL.det*foule);let nb=0;
 for(const e of G.ents){const R=e.R;if(e.vis===undefined)e.vis=R.g.visible;const d=Math.hypot(e.x-cam.position.x,e.z-cam.position.z);VS.center.set(e.x,e.y+1.2,e.z);VS.radius=2.5+(e.sz||1)*1.5;R.g.visible=e.vis&&(d<24||R.serp&&d<60||VF.intersectsSphere(VS));e.hc=!R.g.visible;if(R.leger){R.leger(d>DT*(R.fin?1.08:1));R.fin=d<=DT;if(d<FL.det&&!e.hc)nb++}}
 foule=lerp(foule,Math.sqrt(7/Math.max(7,nb)),.05);
 for(const m of W.sols){const c=m.geometry.boundingSphere.center;m.leger((c.x-cam.position.x)**2+(c.z-cam.position.z)**2>SOLD)}
 for(const m of LOIN)m.leger((m.position.x-cam.position.x)**2+(m.position.z-cam.position.z)**2>(FL.det*1.8)**2)}
export const camera=()=>cam;
export const QUAL={basse:{grass:110,grassFar:40,croix:2,fern:120,lod:42,sh:1024,pr:.8,fin:0,om:3,pers:80,det:17},moyenne:{grass:430,grassFar:58,croix:2,fern:350,lod:75,sh:2048,pr:1,fin:1},mobile:{grass:170,grassFar:44,croix:2,fern:160,lod:48,sh:1024,pr:1.65,fin:0,om:2,pers:95,det:18},haute:{grass:820,grassFar:78,croix:3,fern:700,lod:110,sh:2048,pr:1.75,fin:1}};
export function boot(cv,ql){const q=QUAL[ql]||QUAL.moyenne;R3=new T.WebGLRenderer({canvas:cv,antialias:ql!='basse',powerPreference:'high-performance'});FL.max=Math.min(devicePixelRatio,q.pr);FL.pf=q.grassFar;FL.om=q.om||1;FL.pers=q.pers||150;FL.det=q.det||34;FL.det=q.pers?20:34;if(FL.om>1)FL.k=.92;R3.setPixelRatio(FL.max*FL.k);R3.shadowMap.enabled=true;R3.shadowMap.autoUpdate=FL.om==1;R3.toneMapping=T.ACESFilmicToneMapping;R3.toneMappingExposure=1.05;
 scene=new T.Scene();scene.fog=new T.Fog('#bfe3ee',90,560);cam=new T.PerspectiveCamera(64,1,.1,1200);sunL=new T.DirectionalLight('#fff',3);sunL.castShadow=true;const c=sunL.shadow.camera;c.left=c.bottom=-55;c.right=c.top=55;c.near=10;c.far=260;sunL.shadow.mapSize.set(q.sh,q.sh);sunL.shadow.bias=-.0006;sunL.shadow.normalBias=.05;scene.add(sunL,sunL.target);hemi=new T.HemisphereLight('#fff','#fff',1);scene.add(hemi);for(let i=0;i<3;i++){const l=new T.PointLight('#ff9a45',0,19,1.6);lamps.push(l);scene.add(l)}
 U0.fin.value=q.fin;G.fires=[];W=makeWorld(scene,q);I2.creer(scene,W,q,{now,batis:()=>G.structs.filter(s=>s.x<-450).map(s=>({x:s.x,z:s.z,sol:BUILDS[s.k].g=='sol'}))});T3.creer(scene,W);makeVie(scene,W);CI.creer(scene,ql);G.W=W;pim=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial(),260);pim.frustumCulled=false;for(let i=0;i<260;i++){parts.push({i,t:0});pim.setMatrixAt(i,M4.makeScale(0,0,0));pim.setColorAt(i,col.set('#fff'))}scene.add(pim);lots=reunit(scene,VMAT);decor();AN.creer(scene);
 const rs=()=>{R3.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener('resize',rs);rs();skinP();S.p.y=gy(S.p.x,S.p.z);G.cam.yaw=Math.PI;
 // les effets qui serviront plus tard sont préparés dès l'accueil, pour éviter les à-coups en jeu
 const av=new T.Group();for(const k of['archer','sanglier','loup','pillard','vipere'])av.add(makeUnit(k).g);for(const m of[okM,noM,chM,EAU,VMAT,LUM])av.add(new T.Mesh(buildGeo('mur'),m));R3.compile(av,cam,scene)}
const APRES=GOALS.findIndex(o=>/longue-vue/.test(o.t))-2,METB=GOALS.findIndex(o=>/métier à une bête/.test(o.t))-2,N31=[/Pêche trois/,/Garde tes vivres/,/Envoie un convoi/].map(r=>GOALS.findIndex(o=>r.test(o.t))),N32=[/en expédition/,/un intendant/].map(r=>GOALS.findIndex(o=>r.test(o.t)));
export function begin(cont){AN.raz();ZO.raz();VI.raz();CT.raz();LA.raz();GM.raz();TA.raz();PE.raz();VR.raz();CV.raz();EX.raz();IT.raz();for(const e of G.ents)scene.remove(e.R.g);G.ents=[];for(const s of G.structs){scene.remove(s.m);if(s.k=='porte'&&s.pm)scene.remove(s.pm)}G.structs=[];for(const s of G.sacks)scene.remove(s.m);G.sacks=[];for(const s of G.sites)scene.remove(s.m);G.sites=[];for(const s of G.shots)scene.remove(s.m);G.shots=[];MN.raz();PI.raz();LE.raz();G.mount=null;G.fly=false;G.pt=null;G.vy=0;PO.mode(false);G.defait=[];if(G.off){scene.remove(G.off.m,lum);G.off=null}G.offT=cont?rnd(60,150):150;G.froid=0;G.abri=false;RSPOT.length=0;for(const t of TONTE.splice(0).reverse())if(t.k){t.on=true;setNode(t,true)}else{t[0].setMatrixAt(t[1],t[2]);t[0].instanceMatrix.needsUpdate=true}for(const n of W.nodes)if(!n.on)setNode(n,true);for(const [n,c]of W.blocs)if(!c.on){c.on=true;setNode(n,true)}
 S=fresh();if(cont)try{const o=JSON.parse(brut()),f=fresh();S={...f,...o,p:{...f.p,...o.p,at:{...f.p.at,...o.p.at}},st:{...f.st,...o.st}};if((o.v||1)<2){S.v=2;if(S.goal>=10)S.goal+=2;else if(S.goal>=7)S.goal++}if((o.v||1)<3){S.v=3;if(S.goal>=11)S.goal+=3;else if(S.goal>=1)S.goal++;const J={bois:'bois',pierre:'pierre',cuivre:'minerai',etain:'minerai',baies:'cueil',fibre:'cueil'};for(const a of S.allies||[])if(a.o?.w){a.o.j=J[a.o.w];delete a.o.w}}if((o.v||1)<4){S.v=4;if(S.goal>=14)S.goal+=2}if((o.v||1)<5){S.v=5;if(S.goal>=16)S.goal+=2}if((o.v||1)<6){S.v=6;if(S.goal>=19)S.goal+=2;else if(S.goal>=10)S.goal++}if((o.v||1)<7){S.v=7;if(S.goal>=20)S.goal++}if((o.v||1)<8){S.v=8;if(S.goal>=21)S.goal++}if((o.v||1)<9){S.v=9;if(S.goal>26)S.goal=26}if((o.v||1)<10){S.v=10;if(S.goal>=22)S.goal++}if((o.v||1)<11){S.v=11;if(S.goal>=APRES)S.goal+=2}if((o.v||1)<12){S.v=12;if(S.goal>=METB)S.goal+=2}if((o.v||1)<14&&S.i2)for(const L of[S.structs,S.sites||[],S.sacks||[]])for(const s of L)if(ZO.sur(s.x))s.y+=decale(s.x,s.z);if((o.v||1)<16)for(const i of N31)if(S.goal>=i)S.goal++;if((o.v||1)<17){for(const i of N32)if(S.goal>=i)S.goal++;SA.migre(S)}S.v=17;if(!S.st.beast&&(S.allies||[]).some(a=>U[a.k]?.m=='assommer'&&!U[a.k].h))S.st.beast=1
  // partie venue d'une version plus récente du jeu : on ignore ce que celle-ci ne connaît pas
  S.structs=S.structs.filter(s=>BUILDS[s.k]);S.sites=(S.sites||[]).filter(s=>BUILDS[s.k]);S.allies=S.allies.filter(a=>U[a.k]);for(const k in S.inv)if(!ITEMS[k])delete S.inv[k];S.bar=S.bar.map(k=>ITEMS[k]?k:null);}catch(e){}
 // le Minotaure ne survit pas à un rechargement : tant qu'il n'est pas vaincu, les idoles dépensées reviennent
 if(cont&&!S.st.boss&&['ouest','est','nord'].every(k=>S.camps[k]?.idole)){const n=(S.inv.idole||0)+[...S.structs,...S.sacks].reduce((a,s)=>a+(s.inv?.idole||0),0);if(!n)S.inv.idole=3}
 S.p.atk=-1;S.p.cd=0;S.p.roll=0;S.dead=0;if(S.p.hp<=0)S.p.hp=maxHp()*.5;for(const id in S.lost){const n=W.nodes[id];if(n){setNode(n,false);n.back=now()+S.lost[id]}}I2.raz(S.lost,now());
 W.pave(S.rues,true);if(S.rues.length)tondRues(S.rues);for(const s of S.structs)addStruct({...s});rehash();for(const s of S.sacks)sack(s.x,s.z,s.inv,s.y).dep=s.dep;for(const s of S.sites||[])addSite(s);for(const a of S.allies){if(a.mt?.k){a.tve=a.mt;delete a.mt}}for(const a of S.allies)spawn(a.k,a.x,a.z,{...a,nm:a.n,fac:'ally',o:a.o?.k=='attaquer'?{k:'suivre'}:a.o||{k:'suivre'}});for(const e of G.ents)if(e.haut){const s=GU.garde(e)&&GU.tour(e);if(s)e.y=s.y+GU.HAUT;else e.haut=0}S.p.y=cont?Math.max(S.p.y,H(S.p.x,S.p.z)):gy(S.p.x,S.p.z);G.cam.yaw=cont?S.p.yaw:Math.PI;G.cam.py=null;
 BT.registre();CI.raz();RA.revient((S.err||[]).filter(a=>U[a.k]));CO.revient((S.ko||[]).filter(a=>U[a.k]));LE.reprend();if(ZO.sur(S.p.x)){I2.pret(S.p);ZO.pas(0);if(!cont||S.p.y<H(S.p.x,S.p.z))S.p.y=gy(S.p.x,S.p.z)}populate(true);skinP();see();NA.reprend();GM.reprend();IT.reprend();G.on=true;if(cont)LE.matin();G.wake=2;gt=9;for(const n of G.structs)for(const q of W.nodes)if(q.on&&dst(q,n)<1.2)setNode(q,false),q.back=now()+DAY*3}
