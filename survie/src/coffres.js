// Les coffres : tout déposer d'un geste, ou par type, et des coffres voisins qui se partagent les types tout seuls.
import {ITEMS,BUILDS} from './data.js';
import {fx} from './snd.js';
import {poids,cap} from './navire.js';
import * as g from './game.js';
const PORTEE=60,dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const TYPES={mat:'Matériaux',viv:'Nourriture',arme:'Outils et armes',soin:'Soins et pavots',equip:'Équipement',div:'Trésors'};
const ORDRE=Object.keys(TYPES),MUN=['balle','fleche','flechep','bolas'];
export const type=k=>{const i=ITEMS[k];return i.t||MUN.includes(k)?'arme':i.arm||k=='outre'||k=='harnais'?'equip':k=='bandage'||k=='pavot'?'soin':i.eat?'viv':k=='sel'?'mat':k=='idole'||k=='corne'||k.startsWith('t_')?'div':'mat'};
export const range=inv=>Object.keys(ITEMS).filter(k=>inv[k]).sort((a,b)=>ORDRE.indexOf(type(a))-ORDRE.indexOf(type(b)));
const compte=(inv,t)=>{let n=0;for(const k in inv)if(!t||type(k)==t)n+=inv[k];return n};
// ce qui reste sur toi : outils de la barre, leurs munitions, ce que tu portes, ton outre
export function garde(k){const s=g.S;if(k=='outre'||k==s.arm)return true;const b=s.bar.filter(q=>q&&s.inv[q]&&ITEMS[q].t);return b.includes(k)||MUN.includes(k)&&b.some(q=>ITEMS[q].t.shot?.includes(k))}
export const typesDe=(inv,sac)=>ORDRE.map(t=>[t,Object.keys(inv).filter(k=>type(k)==t&&!(sac&&garde(k))).reduce((n,k)=>n+inv[k],0)]).filter(a=>a[1]>0);
// ---- qui garde quoi
const coffres=()=>g.G.structs.filter(s=>BUILDS[s.k].cof);
export const voisins=c=>{if(c.cale)return[c];const L=[c],R=coffres().filter(s=>s!==c);for(let i=0;i<L.length;i++)for(let j=R.length;j--;)if(dst(R[j],L[i])<PORTEE)L.push(...R.splice(j,1));return L};
// chaque coffre reçoit un ou plusieurs types ; il garde les siens tant que c'est possible, pour ne pas tout déménager
function partage(L){for(const c of L)if(c.k=='cellier')c.tri='viv';const A=L.filter(c=>!c.tri),pris=new Set(L.filter(c=>c.tri&&c.tri!='non').map(c=>c.tri)),T=ORDRE.filter(t=>!pris.has(t));for(const c of L)if(c.tri)c.cat=c.tri=='non'?'':c.tri;if(!A.length)return;
 const n=Math.min(A.length,T.length),G=T.slice(0,n).map(t=>[t]);if(n)G[n-1].push(...T.slice(n));const libre=new Set(A);
 for(const q of G){let b=null,v=-1;for(const c of libre){const s=(c.cat?.split(',')[0]==q[0]?1e6:0)+q.reduce((m,t)=>m+compte(c.inv,t),0);if(s>v){v=s;b=c}}b.cat=q.join(',');libre.delete(b)}for(const c of libre)c.cat=''}
const estC=a=>!!a&&!!BUILDS[a.k]?.cof;
export const seul=c=>voisins(c).length<2;
export function nomC(c){if(c.k=='cellier')return'Cellier';const t=(c.cat||'').split(',').filter(Boolean);return c.tri=='non'?'Non trié':!t.length?'Libre':t.length==1?TYPES[t[0]]:t.length==ORDRE.length?'Tout':t.includes('viv')?'Vivres et divers':'Divers'}
const chez=(L,k,def)=>L.find(c=>c.tri!='non'&&(c.cat||'').split(',').includes(type(k)))||def;
const met=(c,k,n)=>{c.inv[k]=(c.inv[k]||0)+n};
export function trie(c){const L=voisins(c);if(L.length<2){c.cat=c.tri&&c.tri!='non'?c.tri:'';return 0}partage(L);let n=0;for(const a of L){if(a.tri=='non')continue;for(const k of Object.keys(a.inv)){const b=chez(L,k,a);if(b===a)continue;met(b,k,a.inv[k]);n+=a.inv[k];delete a.inv[k]}}return n}
// ---- déposer et reprendre
export function depose(c,t){const L=voisins(c),i=g.S.inv,vers=new Map();partage(L);let n=0;for(const k of Object.keys(i)){if(t&&type(k)!=t||garde(k))continue;const b=c.tri=='non'?c:L.length<2?c:chez(L,k,c);met(b,k,i[k]);vers.set(b,(vers.get(b)||0)+i[k]);n+=i[k];delete i[k]}
 if(!n){fx('no');return 0}g.G.ui.dirty=1;fx('pick');const V=[...vers];g.G.ui.toast(V.length==1&&V[0][0]===c?`${n} objets déposés`:'Rangé : '+V.map(([b,q])=>`${q} dans « ${nomC(b)} »`).join(', '));return n}
export function reprend(c,t){for(const k of Object.keys(c.inv))if(type(k)==t){g.give(k,c.inv[k],true);delete c.inv[k]}g.G.ui.dirty=1;fx('pick')}
export function regle(c,v){c.tri=v||undefined;trie(c);g.G.ui.dirty=1}
// ce que rapportent les compagnons finit au bon endroit ; le coffre ouvert attend qu'on le referme
let pas=0;export function step(dt){if((pas-=dt)>0)return;pas=6;if(estC(g.G.ui.arg)&&g.G.ui.pan)return;const vus=new Set();for(const c of coffres())if(!vus.has(c)){voisins(c).forEach(v=>vus.add(v));trie(c)}}
// la moitié d'une pile : clic molette, ou appui long au doigt, dans un sens comme dans l'autre
export function moitie(x,k,versCoffre){const s=g.S,a=versCoffre?s.inv:x.inv,b=versCoffre?x.inv:s.inv,n=Math.ceil((a[k]||0)/2);if(!n)return 0;b[k]=(b[k]||0)+n;if((a[k]-=n)<=0)delete a[k];if(s.arm&&!s.inv[s.arm])g.wear(s.arm);g.G.ui.dirty=1;fx('pick');return n}
export function gestes(zone,fait){const la=e=>estC(g.G.ui.arg)&&e.target.closest?.('[data-in],[data-out]'),va=b=>{const k=b.dataset.in||b.dataset.out,n=moitie(g.G.ui.arg,k,!!b.dataset.in);if(n)fait(k,n,!!b.dataset.in)};let t=0,o=null,mange=0;
 zone.addEventListener('mousedown',e=>{if(e.button!=1)return;const b=la(e);if(b){e.preventDefault();va(b)}});
 const fin=()=>{clearTimeout(t);t=0;o=null};
 zone.addEventListener('pointerdown',e=>{mange=0;if(e.pointerType!='touch')return;fin();const b=la(e);if(!b)return;o=[e.clientX,e.clientY];t=setTimeout(()=>{fin();mange=1;va(b)},430)});
 zone.addEventListener('pointermove',e=>{if(o&&Math.hypot(e.clientX-o[0],e.clientY-o[1])>10)fin()});for(const n of['pointerup','pointercancel'])zone.addEventListener(n,fin);
 zone.addEventListener('contextmenu',e=>{if(la(e)&&(mange||t||g.G.tac))e.preventDefault()});
 // le clic qui suit un appui long ne dépose pas le reste
 zone.addEventListener('click',e=>{if(mange){mange=0;e.stopPropagation();e.preventDefault()}},true)}
// ---- fenêtre
export function fiche(x,slot,ic){const s=g.S,L=voisins(x),bts=(inv,at,sac)=>typesDe(inv,sac).map(([t,n])=>`<button class="faire" ${at}="${t}">${TYPES[t]} <small>${n}</small></button>`).join(''),grille=(inv,at)=>`<div class="grid">${range(inv).map(q=>slot(q,inv[q],at)).join('')||'<p class="mute">Vide</p>'}</div>`,mien=bts(s.inv,'data-dtype',1);
 return`<div class="two cof2"><section><h3>Ton sac</h3><div class="row"><button data-stash class="on" ${mien?'':'disabled'}>Tout déposer</button>${mien}</div>${grille(s.inv,'data-in')}<p class="cof">${g.G.tac?'Toucher : tout. Appui long : la moitié.':'Clic : tout. Clic molette : la moitié.'}</p><p class="mute">Tes outils en barre, leurs munitions, ta tenue et ton outre restent sur toi.</p></section>
 <section>${x.cale?`<h3>Cale du bateau <small>${poids(x.n).toFixed(0)} / ${cap(x.n)} kg</small></h3>${poids(x.n)>cap(x.n)?'<p class="ko">Trop chargé : le bateau se traîne.</p>':''}`:x.k=='cellier'?'<h3>Au frais <small>les vivres s\'y gardent dix fois plus longtemps</small></h3>':`<h3>Coffre <small>${L.length>1||x.tri?nomC(x):''}</small></h3>`}<div class="row">${bts(x.inv,'data-ptype')?`<span class="mute">Prendre :</span>${bts(x.inv,'data-ptype')}`:''}</div>${grille(x.inv,'data-out')}
 ${L.length>1?`${x.k=='cellier'?'':`<label class="tri">Ce coffre garde <select id="tri"><option value="">Automatique</option>${ORDRE.map(t=>`<option value="${t}" ${x.tri==t?'selected':''}>${TYPES[t]}</option>`).join('')}<option value="non" ${x.tri=='non'?'selected':''}>Ne pas trier</option></select></label>`}<h4>Coffres du camp</h4><div class="vois">${L.filter(c=>c!==x).map(c=>`<button data-autre="${g.G.structs.indexOf(c)}"><b>${nomC(c)}</b><p>${range(c.inv).slice(0,5).map(k=>ic(k)).join('')||'Vide'}</p><small>${compte(c.inv)} objets, à ${Math.round(dst(c,s.p))} m</small></button>`).join('')}</div>`:x.cale?'<p class="mute">Au port, tout ce qui est dans la cale se vend directement au marché.</p>':'<p class="mute">Pose un deuxième coffre près d\'ici : ils se partageront les objets par type, tout seuls.</p>'}</section></div>`}
