// Gagner la confiance d'une créature assommée : on pose une réserve à côté d'elle, elle mange seule, puis rejoint le camp.
import {ITEMS} from './data.js';
import {H,inLake} from './world.js';
import {fx} from './snd.js';
import {plein,pleinTxt,nomDe} from './elevage.js';
import * as g from './game.js';
const BOUCHEE=6,PAVOT=25,MARGE=12,dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const vaut=(e,k)=>e.d.food[k]/(1+.07*(e.l-1)),dort=e=>e.d.tmax*(1+.08*(e.l-1));
const mets=e=>Object.keys(e.d.food).sort((a,b)=>e.d.food[b]-e.d.food[a]);
// de quoi finir : {f: aliments à poser, p: pavots à poser, manque: confiance qui resterait à couvrir, mp: pavots qui manqueraient, dur: secondes de repas}
export function plan(e){const a=e.auge||{},i=g.S.inv;let r=100-(e.tame||0),n=0;for(const k of mets(e)){r-=(a[k]||0)*vaut(e,k);n+=a[k]||0}
 const f={};for(const k of mets(e)){if(r<=.05)break;const q=Math.min(i[k]||0,Math.ceil(r/vaut(e,k)-.001));if(q>0){f[k]=q;r-=q*vaut(e,k);n+=q}}
 const manque=Math.max(0,r),k0=mets(e)[0],mn=manque>.05?Math.ceil(manque/vaut(e,k0)-.001):0,dur=(n+mn)*BOUCHEE,bp=Math.max(0,Math.ceil((dur+MARGE-e.tor-(a.pavot||0)*PAVOT)/PAVOT)),p=Math.min(bp,i.pavot||0);return{f,p,mn,k0,mp:bp-p,dur}}
export function pose(e,k,n){const q=Math.min(n,g.S.inv[k]||0);if(!e.ko||q<=0)return 0;g.take({[k]:q});const a=e.auge||(e.auge={});a[k]=(a[k]||0)+q;e.dit=0;g.G.ui.dirty=1;return q}
export function poseTout(e){const p=plan(e);let n=0;for(const k in p.f)n+=pose(e,k,p.f[k]);if(p.p)n+=pose(e,'pavot',p.p);if(n)fx('build');return n}
// ce qui reste dans la réserve revient au joueur s'il est là, sinon dans un sac sur place
export function reprends(e){const a=e.auge;e.auge=null;if(!a||!Object.keys(a).some(k=>a[k]>0))return false;if(dst(e,g.S.p)<12)for(const k in a)g.give(k,a[k],true);else g.sack(e.x+1.2,e.z,{...a});g.G.ui.dirty=1;return true}
export const reste=e=>Object.keys(e.auge||{}).filter(k=>k!='pavot').reduce((n,k)=>n+e.auge[k],0);
export function mange(e){const a=e.auge;if(!a)return;const dit=t=>{if(e.dit!=t){e.dit=t;g.G.ui.toast(t,'mal')}};
 if(a.pavot>0&&e.tor<Math.min(30,dort(e)*.45)){if(!--a.pavot)delete a.pavot;e.tor=Math.min(dort(e),e.tor+PAVOT);fx('eat',dst(e,g.S.p));g.G.ui.dirty=1}
 if(e.fcd>0)return;const k=mets(e).find(k=>a[k]>0);
 if((e.tame||0)>=99.95){if(plein(e)){dit(pleinTxt(e));return}fini(e);return}
 if(!k){dit(`${nomDe(e)} n'a plus rien à manger : confiance ${Math.round(e.tame||0)} %`);return}
 if(!--a[k])delete a[k];e.fcd=BOUCHEE;e.tame=Math.min(100,(e.tame||0)+vaut(e,k));e.eff=Math.max(0,(e.eff??100)-.3-1.6*(1-e.d.food[k]/Math.max(...Object.values(e.d.food))));fx('eat',dst(e,g.S.p));g.chips(e.x,e.y+.5,e.z,'#c9803a',3,1);g.G.ui.dirty=1}
function fini(e){const c=camp(e);if(!g.join(e,c?'accepte ton amitié et part vers ton camp':'accepte ton amitié'))return;e.hp=Math.max(e.hp,e.max*.5);e.tame=0;e.fcd=0;reprends(e);if(c){e.o={k:'garder',x:c.x,z:c.z};e.rentre={x:c.x,z:c.z,t:g.now()}}g.save()}
// ---- le chemin du camp
function camp(e){const L=g.G.structs,q=k=>L.filter(s=>s.k==k).sort((a,b)=>dst(a,e)-dst(b,e))[0],s=e.d.bt&&q('mangeoire')||q('etendard')||q('feu')||q('coffre')||q('paillasse')||q('lit');if(!s)return null;
 for(let i=0;i<60;i++){const a=Math.random()*6.283,d=3.5+i*.09+Math.random()*2,x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;if(H(x,z)<.6||inLake(x,z)||g.gy(x,z)-H(x,z)>.1||L.some(b=>Math.hypot(b.x-x,b.z-z)<1.7+e.rad)||g.gene(x,z,e.rad+.4))continue;return{x,z}}return{x:s.x+3,z:s.z+3}}
// renvoie vrai tant que la créature est en route ; un nouvel ordre l'arrête, et si elle se perd loin de tes yeux, elle finit par arriver
export function rentre(e,D){const r=e.rentre;if(!r)return false;if(e.o.k!='garder'||e.o.x!==r.x){e.rentre=null;return false}const d=Math.hypot(e.x-r.x,e.z-r.z),t=g.now()-r.t,p=g.S.p;
 if(d>3&&t>20+d/4&&D>45&&Math.hypot(r.x-p.x,r.z-p.z)>45){e.x=r.x;e.z=r.z;e.y=g.gy(e.x,e.z)}
 else if(d>3){e.foe=null;e.goal={x:r.x,z:r.z,r:2.2,run:1};return true}
 e.rentre=null;g.G.ui.toast(`${e.nm} (${nomDe(e)}) est au camp`,'or');return false}
// ---- partie sauvegardée : une créature assommée garde son sommeil, sa confiance et sa réserve
export const garde=()=>g.G.ents.filter(e=>e.ko&&!e.dead&&!e.gone&&e.fac=='wild'&&!e.cib).map(({k,nm,x,z,l,hp,tor,tame,eff,don,rb,auge})=>({k,nm,x,z,l,hp,tor,tame,eff,don,rb,auge}));
export function revient(L){for(const a of L)g.spawn(a.k,a.x,a.z,{...a,ko:1})}
// ---- fiche
const s=(n,k)=>`${ITEMS[k].n} × ${n}`;
export function fiche(e,ic){const i=g.S.inv,p=plan(e),a=e.auge||{},L=[...mets(e),'pavot'],pq=[...Object.keys(p.f).map(k=>s(p.f[k],k)),...p.p?[s(p.p,'pavot')]:[]],mq=[...p.mn?[s(p.mn,p.k0)]:[],...p.mp?[s(p.mp,'pavot')]:[]],pret=!pq.length&&!mq.length;
 return`${plein(e)?`<p class="ko">${pleinTxt(e)}, sinon elle ne pourra pas te rejoindre.</p>`:''}${pret?'<p class="or">Tout est prêt : elle mange seule et rejoindra ton camp. Tu peux partir.</p>':`<button data-tout class="on" ${pq.length?'':'disabled'}>${pq.length?`Déposer ${pq.join(', ')}`:'Rien à déposer sur toi'}</button>${mq.length?`<p class="ko">Pour finir, il manque : ${mq.join(', ')}.</p>`:''}`}
 <div class="list aug">${L.map(k=>`<div class="rec">${ic(k)}<div><b>${ITEMS[k].n}</b><p>${a[k]||0} à côté d'elle, ${i[k]||0} sur toi. ${k=='pavot'?`+${PAVOT} s de sommeil`:`+${vaut(e,k).toFixed(0)} % chacun`}</p></div><button data-feed="${k}" class="faire" ${i[k]?'':'disabled'}>+1</button><button data-feed="${k}" data-n="5" class="faire" ${i[k]>1?'':'disabled'}>+5</button></div>`).join('')}</div>${L.some(k=>a[k])?'<button data-repr class="ghost">Tout reprendre</button>':''}<p class="mute">Une bouchée toutes les ${BOUCHEE} secondes. Les pavots servent tout seuls quand elle va se réveiller. Son plat préféré et peu de blessures lui font gagner des niveaux.</p>`}
// ce que montre la fiche en direct
export function duree(e){const a=e.auge||{};let r=100-(e.tame||0),n=0;for(const k of mets(e))for(let q=a[k]||0;q>0&&r>.05;q--){r-=vaut(e,k);n++}if(!n)return'Elle attend à manger.';const t=Math.ceil(Math.max(0,e.fcd||0)+n*BOUCHEE);return r<=.05?`Amie dans ${t>=60?`${Math.floor(t/60)} min ${String(t%60).padStart(2,'0')}`:t+' s'}`:`Réserve pour ${t} s, jusqu'à ${Math.round(100-r)} %`}
