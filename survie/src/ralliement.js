// Rallier : soldats rencontrés, épreuves et repères. Tout ce qu'on te demande se passe près de toi et se retrouve à l'écran, sur la boussole et sur la carte.
import {H,slope,inLake,PLACES} from './world.js';
import {ITEMS} from './data.js';
import {fx} from './snd.js';
import {plein,nomDe} from './elevage.js';
import * as LE from './legendes.js';
import * as g from './game.js';
const dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),rnd=(a,b)=>a+Math.random()*(b-a),vif=e=>!e.dead&&!e.gone;
const NOMS={loup:['Loup','Loups','loups'],pillard:['Pillard','Pillards','pillards']};
// ---- ce que chacun demande
export const gift=e=>{const n={};for(const k in e.d.need)n[k]=Math.ceil(e.d.need[k]*(1+.15*(e.l-1)));return n};
const OU={baies:'sur les buissons',viandec:'au feu de camp',peau:'sur les bêtes chassées',fleche:'à fabriquer dans ton sac'};
export const manquants=e=>{const n=gift(e),i=g.S.inv;return Object.keys(n).filter(k=>(i[k]||0)<n[k]).map(k=>[k,n[k]-(i[k]||0),OU[k]])};
export const actif=e=>!!e.ep&&e.fac=='neutral'&&e.ep.n<e.d.q.n,reussi=e=>!!e.ep&&e.fac=='neutral'&&e.ep.n>=e.d.q.n;
export const connus=()=>g.G.ents.filter(e=>e.fac=='neutral'&&e.vu&&vif(e));
export const cibles=o=>g.G.ents.filter(e=>e.cib===o&&vif(e)&&e.fac!='ally');
export const rencontre=e=>{if(!e.vu){e.vu=1;e.suiv=1}};
export function etat(e){if(e.d.m=='duel')return'Attend un duel';if(e.d.m=='don'){const m=manquants(e);return m.length?'Il manque '+m.map(([k,n])=>`${ITEMS[k].n.toLowerCase()} (${n})`).join(', '):'Tu as ce qu\'il faut'}
 return!e.ep?'Propose une épreuve':reussi(e)?'Épreuve réussie : va lui parler':`${e.d.q.t} : ${e.ep.n} / ${e.d.q.n}`}
// ---- épreuves : les cibles arrivent en petits groupes, à quelques dizaines de pas du soldat
const passe=(a,x,z)=>{const n=Math.ceil(Math.hypot(x-a.x,z-a.z)/4);for(let i=1;i<=n;i++){const X=a.x+(x-a.x)*i/n,Z=a.z+(z-a.z)*i/n;if(H(X,Z)<.7||inLake(X,Z)||slope(X,Z)>1)return false}return true};
function endroit(o,pris){const p=g.S.p;for(let t=0;t<900;t++){const large=t>450,a=rnd(0,6.283),d=rnd(26,large?85:50),x=o.x+Math.cos(a)*d,z=o.z+Math.sin(a)*d;
  if(H(x,z)<1.6||slope(x,z)>.6||inLake(x,z)||Math.hypot(x-p.x,z-p.z)<22||pris.some(q=>Math.hypot(q[0]-x,q[1]-z)<20)||g.G.structs.some(s=>Math.hypot(s.x-x,s.z-z)<24)||Object.values(PLACES).some(q=>Math.hypot(x-q.x,z-q.z)<q.r+8)||!large&&!passe(o,x,z))continue;return[x,z]}return null}
function lance(o){const q=o.d.q,loup=q.k=='loup',pris=[];let m=q.n-o.ep.n-cibles(o).length;const l=Math.max(1,Math.min(loup?8:6,Math.round(g.S.p.l*(loup?.35:.3))));
 while(m>0){const s=endroit(o,pris);if(!s)return;pris.push(s);const n=Math.min(m,loup?2:3);for(let i=0;i<n;i++){const a=i*2.1+1,x=s[0]+Math.cos(a)*2.2,z=s[1]+Math.sin(a)*2.2;g.spawn(loup?'loup':i==2?'pillarda':'pillard',x,z,{l,cib:o,hx:s[0],hz:s[1],...(loup?{}:{fac:'bandit'})})}m-=n}}
const proche=L=>L.reduce((a,e)=>!a||dst(e,g.S.p)<dst(a,g.S.p)?e:a,null);
export function accepte(o){o.ep={n:0};o.vu=o.suiv=1;lance(o);const c=proche(cibles(o)),q=o.d.q;fx('order');g.G.ui.toast(c?`${q.n} ${NOMS[q.k][2]} signalés, les premiers à ${Math.round(dst(c,g.S.p))} m`:'Épreuve acceptée','or');g.save()}
function compte(o){o.ep.n++;const q=o.d.q;if(o.ep.n<q.n){g.G.ui.toast(`Épreuve de ${o.nm} : ${o.ep.n} / ${q.n}`);return}
 for(const e of cibles(o))e.cib=null;fx('level');g.G.ui.toast(`Épreuve réussie ! ${o.nm} ${plein(o)?'t\'attend, mais ta troupe est complète':'vient à ta rencontre'}`,'or')}
// une cible compte quelle que soit la façon dont elle tombe ; une autre bête de la même espèce, si c'est ta troupe qui l'a eue
export function tombe(e,parNous){const k=e.d.k||e.k;for(const o of g.G.ents)if(actif(o)&&(e.cib===o||parNous&&o.d.q.k==k))compte(o);e.cib=null}
export function rallie(e){const o=e.cib;e.cib=null;e.suiv=e.vu=0;e.ep=null;if(o&&actif(o))compte(o)}
let pas=0;
export function step(dt){if((pas-=dt)>0||g.G.sous)return;pas=3;for(const o of g.G.ents)if(actif(o)&&dst(o,g.S.p)<170)lance(o)}
// épreuve réussie : le soldat vient à toi
export function vient(e,D){if(!reussi(e)||D>75||D<3.5||plein(e))return false;e.hx=e.x;e.hz=e.z;const p=g.S.p;e.goal={x:p.x,z:p.z,r:2.6,run:1};return true}
// ---- partie sauvegardée
export const garde=()=>connus().map(({k,nm,l,x,z,ep,suiv})=>({k,nm,l,x,z,ep,suiv}));
export function revient(L){for(const a of L||[])g.spawn(a.k,a.x,a.z,{...a,vu:1,fac:'neutral'})}
// ---- repères
// un compagnon à terre : 75 s pour le relever, on le montre de partout
export const aTerre=e=>e.fac=='ally'&&e.down>0&&!e.dead;
export const blesses=()=>g.G.ents.filter(aTerre).sort((a,b)=>a.down-b.down);
export const marque=e=>!!e.cib||e===g.G.elu||aTerre(e)||e===g.G.ordre||!!e.ko||e.obs>g.now()||e.leg&&!!LE.etat().vu||!!e.suiv&&e.fac=='wild'||reussi(e);
export function reperes(){const r=[];for(const o of g.G.ents){if(!vif(o))continue;
  if(o.fac=='neutral'&&o.vu){if(actif(o)){const vus=[];for(const e of cibles(o).sort((a,b)=>dst(a,g.S.p)-dst(b,g.S.p))){if(vus.some(v=>dst(v,e)<25))continue;vus.push(e);const n=cibles(o).filter(v=>dst(v,e)<25).length;r.push({t:NOMS[o.d.q.k][n>1?1:0],x:e.x,z:e.z,c:'mal',d:1,pr:0})}}
   if(reussi(o))r.push({t:o.d.n,x:o.x,z:o.z,c:'or',d:1,pr:.5});else if(o.suiv)r.push({t:o.d.n,x:o.x,z:o.z,c:'or',d:1,pr:o.d.m=='don'&&!manquants(o).length?1:3.5})}
  else if(o.ko)r.push({t:'Assommé',x:o.x,z:o.z,c:'or',d:1,pr:0});else if(o.suiv&&o.fac=='wild')r.push({t:nomDe(o),x:o.x,z:o.z,c:'or',d:1,pr:1});else if(o.obs>g.now()&&!o.leg&&o.fac!='neutral')r.push({t:nomDe(o),x:o.x,z:o.z,c:o.fac=='bandit'?'mal':'or',d:1,pr:2})}const l=LE.repere();if(l)r.push(l);return r}
// la ligne sous l'objectif : l'épreuve en cours la plus proche, et vers où aller
export function ligne(){const L=g.G.ents.filter(e=>vif(e)&&(actif(e)||reussi(e)));if(!L.length)return null;const o=L.sort((a,b)=>reussi(b)-reussi(a)||dst(a,g.S.p)-dst(b,g.S.p))[0],c=reussi(o)?o:proche(cibles(o));
 return{t:reussi(o)?`${o.nm} veut te rejoindre`:`Épreuve${g.G.tac?'':' de '+o.nm} : ${o.ep.n} / ${o.d.q.n} ${NOMS[o.d.q.k][2]}`,c:g.G.sous?null:c,m:c&&!g.G.sous?Math.round(dst(c,g.S.p)):0}}
export function suis(e){const v=!e.suiv;if(e.fac=='wild')for(const o of g.G.ents)if(o.fac=='wild')o.suiv=0;e.suiv=v?1:0}
