// Les expéditions : une équipe prend la mer un jour ou deux. Elle revient avec du butin, une recrue, ou des blessés.
// (importé par game.js et réciproquement : rien ici ne touche à game.js avant le premier appel)
import {ITEMS,DAY} from './data.js';
import {fx} from './snd.js';
import {depots} from './cite.js';
import {plein} from './elevage.js';
import {VIVRE} from './foyer.js';
import {chemin} from './cap.js';
import {U} from './data.js';
import * as CV from './convois.js';
import * as NA from './navire.js';
import * as g from './game.js';
const S=()=>g.S,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),rnd=(a,b)=>a+Math.random()*(b-a);
export const liste=()=>S().exp||(S().exp=[]);
// j : jours de mer ; f : force conseillée ; b : butin ; re : chance d'une recrue, u : lesquelles ; p : par où l'on quitte la carte
export const BUTS={
 ilots:{n:'Îlots des pêcheurs',d:'Du bois, des peaux et du poisson fumé. Sans grand danger.',j:1,f:9,b:{bois:70,peau:12,poissonf:14,fibre:50},re:.3,u:['frondeur','epeiste'],p:{x:400,z:330}},
 epaves:{n:'Épaves du détroit',d:'Du métal dans des coques brisées, que des pillards fouillent aussi.',j:1,f:24,b:{cuivre:26,etain:10,bronze:10,drachme:90},re:.25,u:['archer','epeiste'],p:{x:-480,z:-780}},
 filons:{n:'Île aux filons',d:'Du minerai de fer et du charbon, au milieu des bêtes.',j:2,f:44,b:{minfer:22,charbon:22,etain:16,bronze:14},re:.35,u:['hoplite','archer'],p:{x:-300,z:790}},
 ruines:{n:'Ruines englouties',d:'Le trésor d\'une cité disparue. Pour une équipe aguerrie.',j:2,f:72,b:{drachme:380,pourpre:8,fer:10,obsi:14},re:.45,u:['cavalier','pretresse','hoplite'],p:{x:400,z:-790}}};
const VALU={hoplite:1.2,cavalier:1.2,pretresse:.8,frondeur:.9};
export const force=L=>Math.round(L.reduce((a,e)=>a+(e.l+2)*(VALU[e.k]||1),0));
export const blesse=e=>(e.bl||0)>g.now();
export const candidats=n=>CV.candidats(n);
export const chance=(n,b,L)=>L.length?clamp(.5+(force(L)/BUTS[b].f-1)*.55+({triere:.06,barque:.03}[n.k]||0),.12,.96):0;
// ---- les vivres du voyage : un repas par tête et par jour, pris dans les coffres du port puis dans le sac
export const repasDispo=n=>Math.floor(CV.sources(n).reduce((a,d)=>a+VIVRE.reduce((b,[k,v])=>b+(d.inv[k]||0)*v,0),0)/50);
export const repasVoulus=(b,L)=>BUTS[b].j*L.length;
function mange(n,q){let r=q*50;for(const d of CV.sources(n))for(const [k,v]of VIVRE)while(r>0&&d.inv[k]>0){if(--d.inv[k]<=0)delete d.inv[k];r-=v}g.G.ui.dirty=1}
export const manque=(n,b,L)=>!L.length?'Choisis ton équipe':repasDispo(n)<repasVoulus(b,L)?`Il faut ${repasVoulus(b,L)} repas au camp ou sur toi`:NA.cap(n)-NA.poids(n)<20?'Vide d\'abord la cale':'';
// ---- départ : le sort est tiré tout de suite, recharger la partie n'y change rien
export function part(n,b,L){if(n.on||!NA.tous().includes(n)||manque(n,b,L)){fx('no');return false}const q=BUTS[b],t=g.now(),p=chance(n,b,L),ok=Math.random()<p;mange(n,repasVoulus(b,L));
 const P=[{x:n.x,z:n.z},...chemin(n,q.p)].map(a=>({x:Math.round(a.x),z:Math.round(a.z)})),l=CV.long(P),c={i:(S().st.cvn=(S().st.cvn||0)+1),b,n,t,du:q.j*DAY,l,ta:Math.min(q.j*DAY*.4,l/(NA.type(n).v*.42)),P,ok:ok?1:0,q:Math.round((ok?rnd(.9,1.25):rnd(.2,.4))*100)/100,re:ok&&Math.random()<q.re?q.u[Math.random()*q.u.length|0]:null,e:L.length,x:n.x,z:n.z};
 NA.detache(n);liste().push(c);for(const e of L){g.leve(e);e.cv=c.i;e.bw=Math.random()<(ok?(1-p)*.6:.65)?1:0;e.sur=null;e.foe=e.goal=e.at=e.dec=e.tk=e.node=null;e.atk=-1}
 fx('horn');S().st.exp=(S().st.exp||0)+1;g.G.ui.dirty=1;g.G.ui.toast(`${L.length>1?`${L.length} compagnons partent`:`${L[0].nm} part`} pour : ${q.n.toLowerCase()}. Retour dans ${q.j>1?'deux jours':'un jour'}`,'or');g.save();return true}
export const reste=c=>Math.max(0,c.t+c.du-g.now()),dansTxt=s=>s>DAY*.95?`${(s/DAY).toFixed(1).replace('.',',').replace(',0','')} jour${s>=DAY*1.95?'s':''}`:s>DAY*.55?'moins d\'un jour':`${CV.dans(s)}`;
export const etat=c=>{const u=g.now()-c.t;return u<c.ta?'Prend le large':u>c.du-c.ta?'Sur le chemin du retour':BUTS[c.b].n};
export const equipe=c=>g.G.ents.filter(e=>e.cv==c.i&&!e.dead);
// ---- retour : le butin rejoint les coffres du port, sinon la cale
function rentre(c){const L=liste();L.splice(L.indexOf(c),1);const q=BUTS[c.b],s=NA.pontons().sort((a,b)=>dst(a,c.P[0])-dst(b,c.P[0]))[0],n=c.n,E=equipe(c),bl=[];NA.rattache(n,s,c);const b=s||c.P[0],r=s?.r||0;
 const pose=(e,i)=>{e.x=b.x-Math.sin(r)*(2+i)+i%2;e.z=b.z-Math.cos(r)*(2+i);e.y=g.gy(e.x,e.z,30);e.but=null;e.ch=null};
 E.forEach((e,i)=>{e.cv=0;pose(e,i);g.uxp(e,(c.ok?35:18)*q.j);if(e.bw){e.hp=Math.min(e.hp,e.max*.3);e.bl=g.now()+DAY;bl.push(e.nm)}e.bw=0});
 // la cale borne ce qu'on rapporte
 const co=s&&depots(s).find(d=>d.bb),inv=co?co.inv:(n.inv||(n.inv={})),pris={};let pl=NA.cap(n)-NA.poids(n);for(const k in q.b){const m=Math.min(Math.round(q.b[k]*c.q),Math.floor(pl/ITEMS[k].w));if(m<=0)continue;pl-=m*ITEMS[k].w;pris[k]=m;if(k=='drachme')g.give(k,m,true);else{inv[k]=(inv[k]||0)+m;S().st.got[k]=(S().st.got[k]||0)+m}}
 let re=null,non=0;if(c.re&&E.length){const l=Math.max(1,Math.round(E.reduce((a,e)=>a+e.l,0)/E.length*.75));if(plein({d:U[c.re]}))non=1;else{const e=g.spawn(c.re,b.x,b.z,{fac:'ally',l,o:{k:'garder',x:b.x,z:b.z}});pose(e,E.length);e.o={k:'garder',x:e.x,z:e.z};e.pts=l-1;g.repartit(e);e.hp=e.max;re=e.nm;S().st.tamed=(S().st.tamed||0)+1;fx('join')}}
 S().exr={b:c.b,ok:c.ok,j:S().day,p:pris,bl,re,ru:c.re,non,ou:co?'dans les coffres du port':'dans la cale du bateau'};S().st.expr=(S().st.expr||0)+1;g.xp((c.ok?70:25)*q.j);fx(c.ok?'level':'bois');
 g.G.ui.dirty=1;g.G.ui.toast(`Ton équipe est rentrée : ${q.n.toLowerCase()}. ${c.ok?'Butin complet':'Elle a dû fuir avec une petite part du butin'}${re?`, et ${re} rejoint ta troupe`:''}${bl.length?`. ${bl.length>1?'Blessés':'À soigner'} : ${bl.join(', ')}`:''}`,c.ok?'or':'mal');g.save()}
export const butinTxt=(p,ic)=>Object.keys(p).map(k=>`<span class="c">${ic(k)}${p[k]}</span>`).join('');
// ---- à chaque pas : on voit le bateau partir et revenir ; le reste du temps, il est au loin
const vues=new Map();
export function raz(){for(const m of vues.values())g.retire(m);vues.clear()}
export function pas(dt){const L=S().exp;if(!L?.length){if(vues.size)raz();return}const t=g.now(),p=S().p;for(const c of[...L]){const u=t-c.t;let m=vues.get(c.i);if(u>=c.du){if(m){g.retire(m);vues.delete(c.i)}rentre(c);continue}
  const al=u<c.ta,la=al||u>c.du-c.ta,q=CV.lieu(c,al?u/c.ta:clamp((c.du-u)/c.ta,0,1));c.x=q.x;c.z=q.z;if(!la||dst(c,p)>420||g.G.sous){if(m)m.visible=false;continue}if(!m){m=NA.coque3(c.n);g.ajoute(m);vues.set(c.i,m)}m.visible=true;m.position.set(q.x,Math.sin(t*1.1+c.i)*.07,q.z);m.rotation.y=al?q.yaw:q.yaw+Math.PI;m.v.scale.y=1}}
