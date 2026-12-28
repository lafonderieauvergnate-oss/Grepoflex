// Le bétail : métiers des bêtes, selles et tireur en croupe, vol, arbre de famille.
// (importé par game.js et réciproquement : rien ici ne touche à game.js avant le premier appel)
import {DAY,ITEMS,BUILDS,APT,SELLES} from './data.js';
import {H,inLake,LAKE} from './world.js';
import {buildMesh,pose} from './models.js';
import {va,depose,depots,flane,RAYON,repos} from './cite.js';
import {vivre,faim} from './foyer.js';
import {rapport,ennemis} from './instinct.js';
import {nomDe,cote} from './elevage.js';
import {garde as deTour} from './guet.js';
import {fx} from './snd.js';
import * as g from './game.js';
const dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),somme=o=>{let n=0;for(const k in o)n+=o[k];return n},S=()=>g.S,G=()=>g.G,ents=()=>g.G.ents;
const tourne=(a,b,t)=>{let d=(b-a+Math.PI)%(Math.PI*2);if(d<0)d+=Math.PI*2;return a+(d-Math.PI)*Math.min(1,t)};
export const eau=(x,z)=>inLake(x,z)?LAKE:0;
// le sol sous une bête : celles qui nagent restent à la surface
export const sol=(e,h=e.y+.4)=>{const y=g.gy(e.x,e.z,h);return e.d.nage?Math.max(y,eau(e.x,e.z)-.62):e.d.vol?Math.max(y,eau(e.x,e.z)+.2):y};

// ---- selles : une seule pour toutes les montures, qu'on améliore
export const selle=()=>S().selle||0,protege=()=>SELLES[selle()].p,allonge=()=>SELLES[selle()].v;
export const suite=()=>SELLES[selle()+1];
export const nomSelle=()=>S().inv.harnais?SELLES[selle()].n:'';
export function couture(payer,assez){const s=suite();if(!s||!S().inv.harnais||S().p.l<s.l||!assez(s.c,1)||!atelier()){fx('no');return false}payer(s.c);S().selle=selle()+1;S().st.selle=S().selle;fx('build');fx('level');g.xp(25*S().selle);G().ui.toast(`${s.n} : ${s.d}`,'or');G().ui.dirty=1;return true}
export const atelier=()=>G().structs.some(s=>s.k=='etabli'&&dst(s,S().p)<50);
// où l'on s'assoit : [hauteur, avance] du cavalier, puis du tireur en croupe ; c : recul de la vue, h : hauteur de la vue
export const SIEGE={griffon:{a:[1.32,.05],b:[1.36,-.62],c:1.7,h:2},cyclope:{a:[3.15,-.15],b:[2.72,-.62],c:2.1,h:3.6},cheval:{a:[1.5,-.02],c:1.6,h:2.2},taureau:{a:[1.5,.02],c:1.7,h:2.2},ours:{a:[1.52,.02],b:[1.45,-.62],c:1.8,h:2.3},tortue:{a:[1.86,.42],b:[1.76,-.5],c:2.1,h:2.7},elephant:{a:[2.5,.32],b:[2.42,-.5],c:2.3,h:3.3}};
// ---- harnachement visible
function piece(e,k,on){const n='h_'+k;if(on&&!e[n]){e[n]=buildMesh(k);e.R.g.add(e[n])}if(e[n])e[n].visible=!!on;return e[n]}
const SEL={taureau:[1.44,-.02],ours:[1.42,-.02],griffon:[1.24,.02],elephant:[2.42,.06]};
function harnache(e,dt){const m=G().mount===e,q=SEL[e.k];if(q){const s=piece(e,'selle',m);if(s){s.position.set(0,q[0],q[1]);s.scale.setScalar(1/e.s0)}}
 if(e.k=='tortue')piece(e,'bat',e.char&&!e.jeune);else if(APT[e.k]?.trait){const c=piece(e,'charrette',e.char&&!e.jeune&&!m&&!(e.down>0)&&!e.dort);if(c&&!e.roues){e.roues=[-1,1].map(s=>{const r=buildMesh('roue_c');r.position.set(s*.8,.55,-2.35);c.add(r);return r});e.pile=buildMesh('charge');c.add(e.pile)}if(c?.visible){for(const r of e.roues)r.rotation.x+=e.v*dt/.55;e.pile.visible=somme(e.bag)>25}}}
export const CHARGE={elephant:300,cheval:150,taureau:150,tortue:220};
// un attelage qui suit porte aussi pour le héros ; la tortue porte même sans bât
export const porteA=e=>e.jeune||e.down>0||e!==G().mount&&(e.o.k!='suivre'||dst(e,S().p)>60)?0:(e.k=='tortue'?100:e.k=='elephant'?180:0)+(e.char&&e!==G().mount||e.char&&e.k=='tortue'?100:0);
export const CHAR={bois:40,peau:6,fibre:20};

// ---- le tireur en croupe : un archer ou un frondeur saute derrière toi, et tire en route
const tireur=a=>a.fac=='ally'&&!a.dead&&!(a.down>0)&&!a.dort&&!a.jeune&&a.d.h&&!a.d.heal&&a.d.rng>6&&a.o.k=='suivre';
export const croupe=()=>ents().find(a=>a.sur);
export function embarque(m){if(selle()<1||!SIEGE[m.k]?.b||S().st.seulM)return;const a=ents().filter(a=>tireur(a)&&dst(a,m)<18).sort((a,b)=>b.d.rng-a.d.rng||dst(a,m)-dst(b,m))[0];if(!a)return;repos(a);a.sur=m;a.foe=a.at=null;a.atk=-1;a.goal=null;a.v=0;G().ui.toast(`${a.nm} monte en croupe`)}
export function debarque(a){const m=a.sur;a.sur=null;if(a.R)a.R.monte=0;if(!m)return;a.x=m.x-Math.cos(m.yaw)*1.8;a.z=m.z+Math.sin(m.yaw)*1.8;a.y=g.gy(a.x,a.z,m.y+1)}
function passager(e,dt,vis){const m=e.sur,q=SIEGE[m.k].b;if(G().mount!==m||e.o.k!='suivre'&&e.o.k!='attaquer'){debarque(e);return false}
 const h=.55;e.x=m.x+Math.sin(m.yaw)*q[1];e.z=m.z+Math.cos(m.yaw)*q[1];e.y=m.y+q[0]-h;e.v=0;e.goal=null;
 if(e.foe&&(e.foe.dead||e.foe.gone||e.foe.ko||e.foe.down>0||dst(e,e.foe)>e.d.rng*1.2))e.foe=null;
 e.th-=dt;if(e.th<=0){e.th=.3;if(!e.foe&&!e.pas){let b=e.d.rng*1.1;for(const o of ents())if(!o.duel&&g.hostile(e,o)){const d=dst(e,o);if(d<b){b=d;e.foe=o}}}}
 const t=e.foe,w=t?Math.atan2(t.x-e.x,t.z-e.z):m.yaw;e.yaw=tourne(e.yaw,w,dt*8);
 if(t&&e.cd<=0&&e.atk<0){e.atk=0;e.cd=e.d.cd;e.at=t}if(e.atk>=0){const o=e.atk;e.atk+=dt/.62;if(o<.42&&e.atk>=.42&&e.at&&!e.at.dead)g.hit(e,e.at);if(e.atk>=1)e.atk=-1}
 if(vis){e.R.monte=1;pose(e.R,dt,0,e.atk,0,0);e.R.g.position.set(e.x,e.y,e.z);e.R.g.rotation.y=e.yaw}return true}

// ---- métiers
const champs=e=>G().structs.filter(s=>(s.k=='potager'||s.k=='plantation')&&!(s.lab>g.now())&&dst(s,e.o)<RAYON&&!ents().some(a=>a!==e&&a.fac=='ally'&&a.sil===s)).sort((a,b)=>dst(a,e)-dst(b,e));
export const laboure=s=>s.lab>g.now();
const nuit=()=>g.nightF()>.5||!!G().raid;
// le métier de bête en cours, ou rien si elle travaille comme les autres
export function metier(e){const A=APT[e.k],j=e.o?.j;if(!A||e.o.k!='recolter'||e.jeune)return null;if(j)return BET.includes(j)&&A[j]?j:null;
 if(A.garde&&(nuit()||e.d.vol))return'garde';if(A.labour&&(e.sil||champs(e).length))return'labour';if(A.livre&&e.liv)return'livre';if(A.trait&&(e.char||!A.labour))return'trait';return null}
export const BET=['trait','labour','livre','garde'];
export const enGarde=e=>!!APT[e.k]?.garde&&metier(e)=='garde',paisible=e=>e.d.vol&&!e.d.mount;
// un attelage au travail : chacun récolte deux fois plus avant de rentrer
let chT=-1e9,chL=[];
export function charroi(e){const t=g.now();if(Math.abs(t-chT)>1){chT=t;chL=ents().filter(a=>a.fac=='ally'&&a.char&&!a.dead&&!a.dort&&!(a.down>0)&&metier(a)=='trait')}return chL.some(a=>a!==e&&Math.hypot(a.o.x-e.o.x,a.o.z-e.o.z)<RAYON)}
const RECO={bois:1,pierre:1,minerai:1,cueil:1,ferme:1,chasse:1};
function trait(e){if(!e.char){e.act=e.k=='tortue'?'Attend un bât':'Attend une charrette';flane(e);return}
 const n=somme(e.bag),max=CHARGE[e.k]*(.7+.3*Math.min(1,e.l/10)),L=ents().filter(a=>a!==e&&a.fac=='ally'&&!a.dead&&!(a.down>0)&&!a.dort&&!a.d.bt&&a.o?.k=='recolter'&&RECO[a.dec?.j]&&somme(a.bag)>=12&&Math.hypot(a.o.x-e.o.x,a.o.z-e.o.z)<RAYON&&!ents().some(o=>o!==e&&o.cib===a&&o.char));
 const D=depots(e.o).filter(s=>s.bb),pres=a=>Math.min(99,...D.map(s=>dst(s,a)));
 let b=L.includes(e.cib)&&pres(e.cib)>7?e.cib:null;if(!b){let v=-1e9;for(const a of L){if(pres(a)<9)continue;const w=somme(a.bag)*1.2-dst(a,e)-(a.v>.5?12:0);if(w>v){v=w;b=a}}}e.cib=b;
 if(n&&(n>=max||!b&&!(e.attT>g.now()))){depose(e);if(!somme(e.bag))S().st.char=(S().st.char||0)+n;return}
 if(!b){e.act=n?'Attend un autre chargement':'Attend un chargement';if(!n)flane(e);return}
 e.act=`Va chercher la récolte : ${b.nm}`;if(!e.piste||e.piste.b!==b||dst(e.piste,b)>4)e.piste={b,x:b.x,z:b.z};
 if(dst(b,e)<3.9){for(const k in b.bag)e.bag[k]=(e.bag[k]||0)+b.bag[k];b.bag={};b.tk=b.but=null;e.cib=null;e.attT=g.now()+6;fx('pick',dst(e,S().p));g.chips(e.x,e.y+1,e.z,'#c79a62',6,1.6);g.uxp(e,2);return}va(e,e.piste.x,e.piste.z,3.2)}
function labour(e){const L=champs(e);if(e.sil&&!L.includes(e.sil))e.sil=null;const s=e.sil||(e.sil=L[0]);if(!s){e.act='Tout est labouré';e.bt=0;flane(e);return}
 if(!va(e,s.x,s.z,BUILDS[s.k].r+e.rad+.75)){e.act='Va aux champs';e.bt=0;return}
 e.goal=null;e.act=`Laboure : ${BUILDS[s.k].n.toLowerCase()}`;const t=g.now(),d=Math.min(1,t-(e.btT||t));e.btT=t;e.bt=(e.bt||0)+d*[0,1,1.6,2.4][APT[e.k].labour]*(1+.05*(e.l-1));e.yaw=Math.atan2(s.x-e.x,s.z-e.z);
 if(e.cd<=0&&e.atk<0){e.cd=1.3;e.atk=0;e.at=null;e.wk=0;g.chips(s.x+(Math.random()-.5)*1.6,s.y+.3,s.z+(Math.random()-.5)*1.6,'#6b4a30',6,2);fx('pherbe',dst(e,S().p))}
 if(e.bt>=9){e.bt=0;e.sil=null;s.lab=t+DAY;S().st.lab=(S().st.lab||0)+1;g.uxp(e,5);G().ui.dirty=1}}
// ---- livraisons d'un coffre à l'autre, par les airs
export const coffres=()=>G().structs.filter(s=>s.k=='coffre'||s.k=='cellier'),coffreA=q=>q&&coffres().find(s=>Math.hypot(s.x-q[0],s.z-q[1])<.6);
export function trajet(e){let a=coffreA(e.liv?.a),d=coffreA(e.liv?.de);const C=coffres();if(!a||a===d)a=C.filter(s=>s!==d).sort((p,q)=>dst(p,e.o)-dst(q,e.o))[0];if(!d)d=C.filter(s=>s!==a&&dst(s,a)>12).sort((p,q)=>dst(q,a)-dst(p,a))[0];return a&&d?{a,de:d}:null}
export function regleTrajet(e,k,s){const t=trajet(e)||{},n={...t,[k]:s};if(n.a===n.de)n[k=='a'?'de':'a']=t[k];e.liv={a:n.a&&[n.a.x,n.a.z],de:n.de&&[n.de.x,n.de.z]};e.vol=null}
const PORTE={griffon:120,aigle:30},enVol=e=>e.vol||e.air;
function livre(e){const t=trajet(e);if(!t){e.act='Il lui faut deux coffres éloignés';flane(e);return}const n=somme(e.bag),va_=s=>{const D=dst(s,e)||1;e.vol={x:s.x+(e.x-s.x)/D*1.9,z:s.z+(e.z-s.z)/D*1.9}};
 if(n){if(dst(t.a,e)<3.2){const b=t.a;for(const k in e.bag)b.inv[k]=(b.inv[k]||0)+e.bag[k];e.bag={};S().st.livr=(S().st.livr||0)+1;fx('bois',dst(e,S().p));g.uxp(e,4);G().ui.dirty=1;return}e.act='Livre au coffre';va_(t.a);return}
 if(somme(t.de.inv)){if(dst(t.de,e)<3.2){let q=PORTE[e.k]*(1+.03*(e.l-1))|0;for(const k of Object.keys(t.de.inv)){const m=Math.min(q,t.de.inv[k]);if(m<=0)break;e.bag[k]=(e.bag[k]||0)+m;q-=m;if((t.de.inv[k]-=m)<=0)delete t.de.inv[k]}fx('pick',dst(e,S().p));G().ui.dirty=1;return}e.act='Va chercher une cargaison';va_(t.de);return}
 if(dst(t.a,e)>9){va_(t.a);return}e.act='Attend de quoi livrer'}
// ---- la garde du camp : une ronde, un nez, un cri
const FLAIR={loup:58,ours:42,aigle:115,lion:52,salamandre:40},NEZ={loup:'hurle',ours:'gronde',aigle:'crie',lion:'rugit',salamandre:'siffle'};
function ronde(e){S().st.ronde=1;const t=g.now(),R=e.d.vol?26:21;e.act=e.d.vol?'Tournoie au-dessus du camp':'Fait sa ronde';e.sil=null;
 if(!e.rd||dst(e.rd,e)<2.6||t>e.rdT){for(let i=0;i<8;i++){e.ga=(e.ga??Math.random()*6.28)+.7;const x=e.o.x+Math.sin(e.ga)*R,z=e.o.z+Math.cos(e.ga)*R;if(e.d.vol||H(x,z)>.4&&!inLake(x,z)&&Math.abs(H(x,z)-H(e.o.x,e.o.z))<9){e.rd={x,z};break}}e.rdT=t+16;e.but=null}
 if(e.rd){if(e.d.vol)e.goal={x:e.rd.x,z:e.rd.z,r:2.2,run:1};else va(e,e.rd.x,e.rd.z,2.2,{run:nuit()?1:0})}
 for(const o of ennemis()){const d=Math.hypot(o.x-e.o.x,o.z-e.o.z);if(d>FLAIR[e.k])continue;if(!o.alarme){for(const q of ennemis())if(dst(q,o)<26)q.alarme=1;o.obs=t+90;fx('grogne',Math.min(30,dst(e,S().p)));G().ui.toast(`${e.nm} ${NEZ[e.k]} : ${o.leg?nomDe(o):o.d.n.toLowerCase()} ${cote(e.o,o)} du camp, à ${Math.round(d)} m`,'mal')}
  if(!e.d.vol&&d<34&&o.fac=='wild'&&!(o.ang>0)&&rapport(e,o)>1.15){o.ang=7;e.foe=o}}}
// appelé par la cité à chaque réflexion d'une bête au travail ; vrai si elle s'occupe
export function ouvrage(e){const m=metier(e);if(!m){if(e.cib||e.sil){e.cib=e.sil=null}return false}
 e.dec=e.tk=e.node=null;if(m=='livre'&&somme(e.bag)){livre(e);return true}if(m=='garde'&&faim(e)>=25){ronde(e);return true}
 if(vivre(e))return true;if(m!='trait'&&m!='livre'&&somme(e.bag)){depose(e);return true}
 ({trait,labour,livre,garde:ronde})[m](e);return true}

// ---- vol : le griffon en livraison, et l'aigle qui ne touche terre que pour se poser
const vise=e=>e.fac!='ally'?e.goal||e.foe?e.foe?1:5:0:e.foe?1.2:e.o.k=='suivre'?6.5:enGarde(e)?10:0;
export const alt=(e,dt)=>{e.vh=(e.vh||0)+(vise(e)-(e.vh||0))*Math.min(1,dt*1.6);return e.vh<.05?0:e.vh};
// abattu en plein ciel : il tombe
export function tombe(e,dt){const s=Math.max(g.gy(e.x,e.z,e.y+.4),eau(e.x,e.z)-.2);e.vh=0;if(e.y>s+.02)e.y=Math.max(s,e.y-dt*11);else e.air=0}
function vole(e,dt,vis){const s=()=>Math.max(g.gy(e.x,e.z,e.y+.4),eau(e.x,e.z)+.2),t=e.vol;let D=0,h=s();
 if(t){const dx=t.x-e.x,dz=t.z-e.z;D=Math.hypot(dx,dz);const v=g.spE(e)*1.7*Math.min(1,D/12+.12);if(D>.05){const u=Math.min(D,v*dt);e.x+=dx/D*u;e.z+=dz/D*u;if(D>1)e.yaw=tourne(e.yaw,Math.atan2(dx,dz),dt*4)}h=s();let c=h;for(const a of[6,14,24]){const k=Math.min(1,a/(D||1));c=Math.max(c,H(e.x+dx*k,e.z+dz*k))}
  const y=D>11?c+13:h+D*1.05;e.y=Math.max(h,e.y+Math.max(-10*dt,Math.min(9*dt,(y-e.y)*dt*3)));e.air=1;if(D<.6&&e.y<h+.12){e.vol=null;e.air=0;e.y=h;e.but=null;e.th=0}}
 else{e.y=Math.max(h,e.y-dt*10);if(e.y<=h+.05)e.air=0}
 e.v=0;e.goal=null;if(e.air){e.act=t?somme(e.bag)?'Livre, en vol':'En vol':e.act}if(vis){pose(e.R,dt,2.5,-1,0,1);e.R.g.position.set(e.x,e.y,e.z);e.R.g.rotation.y=e.yaw}return true}
// avant tout le reste, à chaque image : vrai si la bête (ou le tireur en croupe) a déjà bougé
export function step(e,dt,vis){if(e.sur)return passager(e,dt,vis);if(e===G().mount||e.fac!='ally'){if(e.vol)e.vol=null;if(e===G().mount&&vis)harnache(e,dt);return false}
 if(e.d.h)return false;if(vis&&(e.d.mount||e.char))harnache(e,dt);if(e.vol&&metier(e)!='livre')e.vol=null;if(enVol(e))return vole(e,dt,vis);return false}
// l'aigle qui te suit repère ce qui rôde
let eT=0;export function eclaire(dt){eT+=dt;if(eT<2)return;eT=0;for(const e of ents()){if(e.fac!='ally'||!e.d.vol||e.d.mount||e.dead||e.down>0||e.jeune||e.o.k!='suivre'||dst(e,S().p)>40)continue;const p=S().p,L=ents().filter(o=>!o.dead&&!o.ko&&(o.fac=='bandit'||o.fac=='wild'&&(o.d.agg||o.men))&&dst(o,p)<95&&dst(o,p)>14).sort((a,b)=>dst(a,p)-dst(b,p)).slice(0,3);for(const o of L)o.obs=Math.max(o.obs||0,g.now()+3);return}}

// ---- lignées : un registre qui garde les parents, même disparus
const reg=()=>S().lig||(S().lig={n:0,b:{}});
export function inscris(e){if(!e.d.nid||e.fac!='ally')return;const L=reg();if(!e.id)e.id=++L.n;L.b[e.id]={k:e.k,n:e.nm,rb:e.rb||0,d:e.don||{},ge:e.ge||0,pa:e.pa||null,mu:e.mu||0,f:0};
 const c=Object.keys(L.b);if(c.length>260){const u=new Set();for(const i of c)for(const p of L.b[i].pa||[])u.add(p);for(const i of c)if(L.b[i].f&&!u.has(+i)&&Object.keys(L.b).length>220)delete L.b[i]}}
export const perdu=(e,f)=>{const q=e.id&&reg().b[e.id];if(q)q.f=f;for(const k of['selle','bat','charrette'])if(e['h_'+k])e['h_'+k].visible=false};
export const fiche=i=>reg().b[i],vivant=i=>ents().find(e=>e.id==i&&e.fac=='ally'&&!e.dead);
export const enfants=i=>{const b=reg().b;return Object.keys(b).filter(k=>b[k].pa?.includes(+i)).map(Number)};
// les bêtes d'avant les lignées reçoivent un numéro
export function registre(){for(const e of ents())inscris(e)}
