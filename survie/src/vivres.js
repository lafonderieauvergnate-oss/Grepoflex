// Les vivres qui se gâtent : chaque jour, une part de chaque pile est perdue. Fumé ou salé, plus rien ne se perd ; un cellier garde le reste au frais.
import {DAY,ITEMS} from './data.js';
import * as g from './game.js';
// part perdue par jour, dans un sac ou un coffre ordinaire
export const PERTE={viande:.32,poisson:.32,lait:.2,viandec:.12,poissong:.12,galette:.05,baies:.05},FRAIS=.1,GRACE=2;
const reste=new WeakMap();let tT=0;
export function gate(inv,d,f=1){let q=reste.get(inv),n=0;for(const k in PERTE){if(!(inv[k]>0))continue;if(!q)reste.set(inv,q={});const a=(q[k]||0)+inv[k]*(1-Math.exp(-PERTE[k]*f*d)),m=Math.min(inv[k],Math.floor(a));q[k]=a-m;if(m){n+=m;if((inv[k]-=m)<=0)delete inv[k]}}return n}
export const raz=()=>{tT=0};
// le temps passe aussi pendant le sommeil et loin du camp : on compte d'après l'horloge de la partie
export function pas(dt){if((tT-=dt)>0)return;tT=3;const s=g.S,t=g.now(),j=s.viv||(s.viv={t,d:t+DAY*GRACE,n:0});const d=Math.min(1.5,(t-j.t)/DAY);j.t=t;if(d<=0||t<j.d)return;
 let n=gate(s.inv,d),c=0;for(const q of g.G.structs)if(q.inv&&q.k!='mangeoire')c+=gate(q.inv,d,q.k=='cellier'?FRAIS:1);for(const q of g.G.sacks)if(q.dep)c+=gate(q.inv,d);for(const b of[s.nav,...(s.flotte||[])])if(b?.inv)c+=gate(b.inv,d,.6);
 if(n+c){j.n+=n+c;g.G.ui.dirty=1}}
// au matin : combien la veille, et quoi faire. Une phrase, seulement si ça compte
export function matin(){const j=g.S.viv;if(!j)return;const n=j.n;j.n=0;if(n<5)return;const L=g.G.structs,c=L.some(s=>s.k=='cellier'),f=L.some(s=>s.k=='fumoir');g.S.st.gat=(g.S.st.gat||0)+n;
 g.G.ui.toast(`${n} vivres se sont gâtés hier.${!f&&!c?' Un fumoir ou un cellier les garderait':!c?' Un cellier garderait le reste au frais':!f?' Un fumoir garderait viande et poisson':n>14?' Mets un cuisinier au travail, ou range ton sac dans le cellier':''}`)}
export const duree=k=>PERTE[k]>=.3?'Se gâte vite : un tiers se perd chaque jour.':PERTE[k]>=.1?'Se garde quelques jours.':PERTE[k]?'Se garde longtemps.':ITEMS[k].eat&&k!='bandage'?'Ne se gâte pas.':'';
export const perissable=inv=>Object.keys(PERTE).reduce((n,k)=>n+(inv[k]||0),0);
