// Commandes : un garde, un bateau ou un attelage demandé sans avoir de quoi le payer.
// Rien n'est pris d'avance : dès que les coffres du camp ont tout, la commande est payée et honorée. Tes compagnons au travail rapportent ce qui manque.
// (importé par cite.js et game.js et réciproquement : rien ici ne touche à game.js avant le premier appel)
import {BUILDS,RECIPES,U} from './data.js';
import {stock,centre,depots,manqueTxt,aDeQuoi,payer,RAYON} from './cite.js';
import * as GU from './guet.js';
import * as NA from './navire.js';
import * as BT from './betail.js';
import {fx} from './snd.js';
import * as g from './game.js';
const dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// h.av : la commande en cours, {k: ce qu'on veut} ; h est une tour, une baliste, un ponton ou une bête
const bete=h=>!!h.d;
export const prix=(h,k)=>bete(h)?BT.CHAR:h.k=='ponton'?NA.BATS[k].c:GU.GARDES[k];
export const titre=(h,k)=>bete(h)?`${h.k=='tortue'?'Bât':'Charrette'} pour ${h.nm}`:h.k=='ponton'?NA.BATS[k].n:`${U[k].n}, ${BUILDS[h.k].n.toLowerCase()}`;
export const hotes=()=>[...g.G.structs.filter(s=>s.av),...g.G.ents.filter(e=>e.av&&e.fac=='ally'&&!e.dead)];
// le camp qui paie : celui du bâtiment, ou celui où la bête travaille
const lieu=h=>!bete(h)?centre(h):h.o?.k=='recolter'?h.o:h.av;
const base=p=>g.G.structs.filter(s=>BUILDS[s.k].cof||s.k=='etendard').sort((a,b)=>dst(a,p)-dst(b,p))[0]||p;
const reste=(c,st)=>{const m={};for(const k in c)if((st[k]||0)<c[k])m[k]=c[k]-(st[k]||0);return m};
const fini=h=>bete(h)?h.char:h.k!='ponton'&&GU.gardeDe(h),plein=h=>h.k=='ponton'&&NA.nb()>=NA.places(h);
export function demande(h,k){if(fini(h)||plein(h)){fx('no');return}h.av={k};if(bete(h)){const c=centre(base(h));h.av.x=c.x;h.av.z=c.z}fx('order');g.G.ui.dirty=1;
 g.G.ui.toast(`Commande passée : ${titre(h,k)}. ${g.allies().some(a=>a.o.k=='recolter')?'Tes compagnons au travail rapportent ce qui manque':'Dépose ce qui manque dans un coffre du camp, ou mets un compagnon au travail'}`);g.save()}
export function annule(h){h.av=null;fx('order');g.G.ui.dirty=1}
export function etat(h){if(plein(h))return'Le port est plein : démonte un bateau ou agrandis le ponton';const m=reste(prix(h,h.av.k),stock(lieu(h)));return Object.keys(m).length?`Il manque au camp : ${manqueTxt(m)}`:bete(h)&&dst(h,lieu(h))>RAYON?'Tout est prêt : ramène la bête au camp':'Tout est au camp, ça arrive'}
// ce que les compagnons du camp o doivent rapporter ; la viande grillée se chasse d'abord, le bronze se fond
export function manqueAv(o,st){const b={};for(const h of hotes())if(!plein(h)&&dst(lieu(h),o)<RAYON){const c=prix(h,h.av.k);for(const k in c)b[k]=(b[k]||0)+c[k]}const m=reste(b,st);
 if(m.viandec&&(st.viande||0)<m.viandec)m.viande=(m.viande||0)+m.viandec-(st.viande||0);
 if(m.bronze){const c=RECIPES.find(r=>r.o=='bronze'),n=Math.ceil(m.bronze/(c.q||1));for(const k in c.c){const q=c.c[k]*n+(b[k]||0)-(st[k]||0);if(q>0)m[k]=q}delete m.bronze}return m}
function payeCamp(o,c){for(const k in c){let r=c[k];for(const d of depots(o)){const n=Math.min(r,d.inv[k]||0);if(n<=0)continue;r-=n;if((d.inv[k]-=n)<=0)delete d.inv[k];if(d.dep&&!Object.keys(d.inv).length){g.retire(d.m);g.G.sacks=g.G.sacks.filter(s=>s!==d)}if(!r)break}}g.G.ui.dirty=1}
export function attele(e,paye){if(!paye){if(!aDeQuoi(BT.CHAR,1))return fx('no');payer(BT.CHAR)}e.char=1;e.av=null;fx('build');g.G.ui.toast(e.k=='tortue'?`Bât posé sur ${e.nm} : envoie-la au travail`:`${e.nm} est attelé : envoie-le au travail`,'or');g.G.ui.dirty=1;return true}
let at=0;
export function pas(dt){if((at+=dt)<2)return;at=0;if(g.G.sous)return;for(const h of hotes()){if(fini(h)){h.av=null;continue}if(plein(h))continue;const k=h.av.k,c=prix(h,k),o=lieu(h),st=stock(o);if(Object.keys(reste(c,st)).length||bete(h)&&dst(h,o)>RAYON)continue;
  payeCamp(o,c);if(bete(h))attele(h,1);else if(h.k=='ponton')NA.construit(h,k,1);else GU.recrute(h,k,1);h.av=null}}
