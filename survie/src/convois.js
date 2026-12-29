// Les convois : un bateau chargé part vendre seul dans une cité, et rapporte les drachmes. Une escorte tient les pirates à distance.
import {ITEMS,DAY} from './data.js';
import {monde,QUAI} from './terre3.js';
import {fx} from './snd.js';
import {depots} from './cite.js';
import {chemin} from './cap.js';
import * as VI from './villages.js';
import * as CT from './cites.js';
import * as NA from './navire.js';
import * as g from './game.js';
const S=()=>g.S,dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),ESCALE=40;
export const liste=()=>S().conv||(S().conv=[]);
const V=id=>VI.VILS[id],dit=(t,c)=>g.G.ui.toast(t,c);
export const cites=()=>CT.CITES.filter(id=>CT.vue(id)),peut=id=>VI.palier(id)>0&&CT.ouverte(id);
// ---- avant de partir
export const long=P=>{let l=0;for(let i=1;i<P.length;i++)l+=dst(P[i-1],P[i]);return l};
const routes=new Map();
function route(n,id){const k=[Math.round(n.x/9),Math.round(n.z/9),id].join();if(!routes.has(k)){if(routes.size>12)routes.clear();const P=[{x:n.x,z:n.z},...chemin(n,monde(id,0,QUAI+9))];routes.set(k,{P,l:long(P)})}return routes.get(k)}
export const trajet=(n,id)=>Math.max(50,route(n,id).l/(NA.type(n).v*.42));
export const duree=(n,id)=>trajet(n,id)*2+ESCALE;
export const valeur=(n,id)=>CT.solde(id,n.inv||{},n.k=='marchand').p;
export const bancsDe=n=>Math.min(4,NA.type(n).b.length);
export const candidats=n=>g.allies().filter(e=>e.d.h&&e.d.dmg&&!e.jeune&&!(e.down>0)&&!e.cv&&!e.abord&&!e.int&&!((e.bl||0)>g.now())&&dst(e,n)<150).sort((a,b)=>b.l-a.l);
export const risque=(n,id,esc)=>clamp(.27+Math.min(.09,valeur(n,id)/6000)-esc.reduce((a,e)=>a+.045+e.l*.004,0)-({triere:.12,barque:.06,marchand:-.03}[n.k]||0),.03,.4);
// ---- charger la cale depuis les coffres du camp et le sac
export const pont=n=>NA.pontons().map(s=>[dst(s,n),s]).filter(a=>a[0]<40).sort((a,b)=>a[0]-b[0])[0]?.[1];
export const sources=n=>{const s=pont(n);return[...(s?depots(s):[]),{inv:S().inv}]};
export const dispo=(n,k)=>sources(n).reduce((a,d)=>a+(d.inv[k]||0),0);
export function charge(n,k,q){n.inv||(n.inv={});q=Math.min(q,Math.floor((NA.cap(n)-NA.poids(n))/ITEMS[k].w+.001));let r=q;for(const d of sources(n)){const m=Math.min(r,d.inv[k]||0);if(m<=0)continue;if((d.inv[k]-=m)<=0)delete d.inv[k];r-=m;if(!r)break}const m=q-r;if(m>0){n.inv[k]=(n.inv[k]||0)+m;fx('pick')}else fx('no');g.G.ui.dirty=1;return m}
// ce qu'on ne charge plus retourne au coffre le plus proche, sinon dans le sac
export function decharge(n,k){const m=n.inv?.[k];if(!m)return;delete n.inv[k];const s=pont(n),d=s&&depots(s).find(q=>q.bb);if(d)d.inv[k]=(d.inv[k]||0)+m;else g.give(k,m,true);fx('pick');g.G.ui.dirty=1}
// ---- départ
export function part(n,id,esc){if(n.on||!peut(id)||!valeur(n,id))return fx('no');const R=route(n,id),du=trajet(n,id),t=g.now(),r=risque(n,id,esc),c={i:(S().st.cvn=(S().st.cvn||0)+1),n,v:id,t,du,l:Math.round(R.l),P:R.P.map(p=>({x:Math.round(p.x*10)/10,z:Math.round(p.z*10)/10})),r,e:esc.length,x:n.x,z:n.z};
 if(Math.random()<r)c.at=Math.random()<.6?du*(.3+Math.random()*.6):du+ESCALE+du*(.1+Math.random()*.6);NA.detache(n);liste().push(c);for(const e of esc){g.leve?.(e);e.cv=c.i;e.sur=null;e.foe=e.goal=e.at=e.dec=e.tk=e.node=null;e.atk=-1}
 fx('horn');g.G.ui.dirty=1;dit(`Ton convoi part pour ${V(id).n}. Retour dans ${dans(du*2+ESCALE)}`,'or');g.save()}
export const dans=s=>s<70?`${Math.max(5,Math.round(s/5)*5)} s`:`${Math.round(s/60)} min`;
export const lieu=(c,a)=>{let r=a*c.l;for(let i=1;i<c.P.length;i++){const d=dst(c.P[i-1],c.P[i]);if(r<=d||i==c.P.length-1){const u=d?Math.min(1,r/d):0;return{x:c.P[i-1].x+(c.P[i].x-c.P[i-1].x)*u,z:c.P[i-1].z+(c.P[i].z-c.P[i-1].z)*u,yaw:Math.atan2(c.P[i].x-c.P[i-1].x,c.P[i].z-c.P[i-1].z)}}r-=d}return{...c.P[0],yaw:0}};
export const reste=c=>Math.max(0,c.t+c.du*2+ESCALE-g.now());
export const etat=c=>{const t=g.now()-c.t;return t<c.du?`En route vers ${V(c.v).n}`:t<c.du+ESCALE?`Vend à ${V(c.v).n}`:`Rentre avec ${c.g||0} drachmes`};
const equipage=c=>g.G.ents.filter(e=>e.cv==c.i&&!e.dead);
function attaque(c){c.at=null;const E=equipage(c),M=NA.type(c.n).pv,f=Math.min(.75,E.length*.17+E.reduce((a,e)=>a+e.l*.006,0)),ok=Math.random()<f,al=g.now()-c.t<c.du;c.n.pv=Math.max(M*.15,NA.sante(c.n)-M*(ok?.12:.3));for(const e of E)e.hp=Math.max(e.max*.25,e.hp-e.max*(ok?.2:.45));
 if(ok){for(const e of E)g.uxp(e,30);c.m='Ton escorte a repoussé des pirates.';dit(`Des pirates ont attaqué ton convoi : ton escorte les a repoussés !`,'or');fx('join');return}
 if(al)for(const k in c.n.inv){c.n.inv[k]=Math.floor(c.n.inv[k]*.55);if(!c.n.inv[k])delete c.n.inv[k]}else c.g=Math.floor((c.g||0)*.55);c.m='Des pirates ont pris près de la moitié du butin.';dit(`Ton convoi a été attaqué : les pirates ont pris près de la moitié ${al?'de la cargaison':'des drachmes'}`,'mal');fx('hurt')}
function vend(c){const r=CT.solde(c.v,c.n.inv||{},c.n.k=='marchand',1);c.vd=1;c.g=r.p;if(r.p)VI.bouge(c.v,2);S().st.dra=(S().st.dra||0)+r.p}
function rentre(c){const L=liste();L.splice(L.indexOf(c),1);const s=NA.pontons().sort((a,b)=>dst(a,c)-dst(b,c))[0],n=c.n;NA.rattache(n,s,c);const b=s?{x:s.x,z:s.z}:c;equipage(c).forEach((e,i)=>{e.cv=0;e.x=b.x-Math.sin(s?.r||0)*(2+i)+i%2;e.z=b.z-Math.cos(s?.r||0)*(2+i);e.y=g.gy(e.x,e.z,30);e.but=null;e.ch=null;g.uxp(e,20)});
 const rs=Object.keys(n.inv||{}).length;if(c.g)g.give('drachme',c.g);S().st.conv=(S().st.conv||0)+1;g.xp(40+Math.min(120,(c.g||0)/4));fx(c.g?'level':'bois');dit(c.g?`Convoi de retour ${CT.de(V(c.v).n)} : ${c.g} drachmes.${rs?' Le reste de la cale n\'a pas trouvé preneur':''}`:`Convoi de retour ${CT.de(V(c.v).n)}, les mains vides`,c.g?'or':'mal');g.save()}
// ---- à chaque pas : chacun avance sur sa route, même pendant ton sommeil
let vues=new Map();
export function raz(){for(const m of vues.values())g.retire(m);vues.clear()}
export function pas(dt){const L=S().conv;if(!L?.length){if(vues.size)raz();return}const t=g.now(),p=S().p;for(const c of[...L]){const u=t-c.t,T=c.du*2+ESCALE;if(c.at!=null&&u>=c.at&&(c.at>c.du||!c.vd))attaque(c);if(!c.vd&&u>=c.du)vend(c);if(c.at!=null&&u>=c.at)attaque(c);if(u>=T){const m=vues.get(c.i);if(m){g.retire(m);vues.delete(c.i)}rentre(c);continue}
  const al=u<c.du+ESCALE,q=lieu(c,al?Math.min(1,u/c.du):1-(u-c.du-ESCALE)/c.du),y=al?q.yaw:q.yaw+Math.PI;c.x=q.x;c.z=q.z;const d=dst(c,p);let m=vues.get(c.i);if(d<420&&!g.G.sous){if(!m){m=NA.coque3(c.n);g.ajoute(m);vues.set(c.i,m);m.rotation.y=y}m.visible=true;m.position.set(q.x,Math.sin(t*1.1+c.i)*.07,q.z);const e=Math.atan2(Math.sin(y-m.rotation.y),Math.cos(y-m.rotation.y));m.rotation.y+=clamp(e,-dt*1.2,dt*1.2);m.v.scale.y=u<c.du||!al?1:.13}else if(m)m.visible=false}}
const ou=e=>S().conv?.find(c=>c.i==e.cv)||S().exp?.find(c=>c.i==e.cv);
export const ouTxt=e=>ou(e)?.b?'En expédition':'En convoi';
// un compagnon parti en escorte ou en expédition n'est plus là jusqu'au retour
export function passager(e){const c=ou(e);if(!c){e.cv=0;return false}e.x=c.x;e.z=c.z;e.y=.3;e.v=0;e.foe=e.goal=null;e.act=ouTxt(e);e.vis=e.R.g.visible=false;return true}
export const reperes=()=>S().conv?.length&&NA.enMer()?S().conv.filter(c=>dst(c,S().p)<450).map(c=>({t:'Convoi',x:c.x,z:c.z,c:'moi',d:1,pr:2})):[];
