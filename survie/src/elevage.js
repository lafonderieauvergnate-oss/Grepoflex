// L'élevage : bêtes apprivoisées, dons innés, pelages, naissances et soins aux petits.
// (importé par game.js et réciproquement : rien ici ne touche à game.js avant le premier appel)
import {DAY,ITEMS,ROBES,DONS,LEG} from './data.js';
import {fx} from './snd.js';
import {buildMesh} from './models.js';
import {porteA,inscris} from './betail.js';
import * as g from './game.js';
const dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),rnd=(a,b)=>a+Math.random()*(b-a),S=()=>g.S,ents=()=>g.G.ents,toast=(t,c)=>g.G.ui.toast(t,c),D=Math.random;
const REPAS=100/(DAY*.5); // un petit vide son ventre en une demi-journée

// ---- places : les bêtes ne prennent pas celles des soldats
export const cheptel=()=>g.allies().filter(e=>e.d.bt),gens=()=>g.allies().filter(e=>!e.d.bt);
const auges=()=>g.G.structs.filter(s=>s.k=='mangeoire');
export const maxB=()=>2+4*Math.min(3,auges().length);
const enRoute=k=>ents().filter(e=>e.gest&&e.fac=='ally'&&!e.dead&&!!e.d.bt==!!k).length;
export const plein=e=>e.d.bt?cheptel().length+enRoute(1)>=maxB():gens().length+enRoute(0)>=g.maxTroop();
export const pleinTxt=e=>e.d.bt?`Pas plus de ${maxB()} bêtes. Construis une mangeoire`:`Troupe au complet (${g.maxTroop()}). Pose un étendard ou une tente`;

// ---- dons et pelages
export function dons(l){const o={vie:0,force:0,vit:0},K=Object.keys(o);let n=Math.round((l-1)*.6+rnd(0,3));while(n-->0)o[K[D()*3|0]]++;return o}
export function tirage(){let a=D();for(let i=1;i<ROBES.length;i++){if(!ROBES[i].p)continue;if(a<ROBES[i].p)return i;a-=ROBES[i].p}return 0}
export const FEM={chevre:1,tortue:1,salamandre:1};
export const nomDe=e=>e.leg?LEG[e.leg].n:e.d.n+(e.rb?' '+(FEM[e.k]?{sombre:'sombre',roux:'rousse',clair:'claire','doré':'dorée'}[ROBES[e.rb].n]||ROBES[e.rb].n:ROBES[e.rb].n):'');
export const don=(e,k)=>1+(e.don?.[k]||0)*DONS[k][1];
// jeune : plus faible ; bien soigné, il garde un lien qui le rend meilleur toute sa vie
export const age=e=>(e.jeune?.35+.65*e.jeune.c:1)*(1+.04*(e.lien||0));
export function allure(e){if(e.rb&&e.R.robe)e.R.robe(ROBES[e.rb].c);if(e.jeune)taille(e)}
const taille=e=>{const k=.42+.58*e.jeune.c;e.R.g.scale.setScalar(e.s0*k);e.ht=e.ht0*k;e.rad=e.rad0*k};
export const porte=()=>cheptel().reduce((n,e)=>n+(e.k=='sanglier'&&!e.jeune&&!(e.down>0)&&e.o.k=='suivre'&&dst(e,S().p)<60?40:0)+porteA(e),0);
export const meute=e=>e.k=='loup'&&e.fac=='ally'?1+Math.min(.3,.1*ents().filter(o=>o!==e&&o.k=='loup'&&o.fac=='ally'&&!o.dead&&!(o.down>0)&&!o.jeune&&dst(o,e)<22).length):1;

// ---- douceur : une chèvre laisse approcher qui marche avec des baies
const PRIX=2;
export const calme=e=>e.d.m=='douceur'&&e.fac=='wild'&&!(e.fear>0)&&(S().inv.baies||0)>=PRIX&&(g.G.pv||0)<5.4&&!g.G.mount;
// au doigt, le manche part vite trop loin : près d'une bête douce et des baies en poche, le héros marche de lui-même
export function feutre(){const G=g.G,p=S().p;if(!G.tac||(S().inv.baies||0)<PRIX)return false;let ok=false;for(const e of G.ents){if(e.dead)continue;if(e.foe===p&&dst(e,p)<16)return false;if(e.fac=='wild'&&e.d.m=='douceur'&&!(e.fear>0)&&dst(e,p)<13)ok=true}return ok}
// ce qu'il faut faire pour gagner la confiance d'une bête sauvage : [fait, texte]
export function etapes(e){const i=S().inv,d=e.d,a=k=>i[k]||0;if(d.m=='douceur'){const n=Math.ceil((100-(e.tame||0))/(d.food.baies/(1+.07*(e.l-1))));return[[a('baies')>=PRIX*n,`Aie des baies sur toi : ${a('baies')} sur ${PRIX*n}. Les buissons en donnent.`],[0,g.G.tac?'Approche doucement. Ton héros se met tout seul à marcher.':'Approche en marchant, sans courir.'],[0,`Appuie sur ${g.G.tac?'« Agir »':'{KeyE}'} pour tendre ${PRIX} baies, ${n} fois. Laisse-lui le temps de manger.`]]}
 const arme=['gourdin','fronde'].some(a)||a('arc')&&a('flechep');return[[arme,`Prends de quoi l'assommer : gourdin, fronde avec des balles, ou arc avec des flèches au pavot.${a('gourdin')?' Tu as un gourdin.':a('fronde')?` Tu as une fronde et ${a('balle')} balles.`:''}`],[e.ko,'Frappe jusqu\'à remplir la barre violette sous sa vie. Les autres armes la blessent sans l\'endormir.'],[Object.keys(d.food).some(a),`Une fois à terre, approche, appuie sur ${g.G.tac?'« Agir »':'{KeyE}'} et dépose-lui à manger : ${Object.keys(d.food).map(k=>`${ITEMS[k].n.toLowerCase()} (${a(k)})`).join(' ou ')}.`],[0,'Dépose aussi des pavots : ils la gardent endormie. Elle mange seule, puis rejoint ton camp.']]}
let ditP=0;export function effraye(e){if(e.d.m!='douceur'||S().st.apv||g.now()-ditP<45)return;ditP=g.now();toast((S().inv.baies||0)<PRIX?`${nomDe(e)} s'enfuit : garde ${PRIX} baies sur toi pour l'approcher`:`${nomDe(e)} a eu peur : approche en marchant`)}
export const offreTxt=e=>e.fcd>0?`${nomDe(e)} mange, confiance ${Math.round(e.tame||0)} %`:`Tendre ${PRIX} baies : ${nomDe(e)}${e.tame?`, confiance ${Math.round(e.tame)} %`:''}`;
export function apaise(e){if(e.fcd>0)return;if((S().inv.baies||0)<PRIX){fx('no');toast(`Il te faut ${PRIX} baies`,'mal');return}if(plein(e)){fx('no');toast(pleinTxt(e),'mal');return}
 g.take({baies:PRIX});e.tame=(e.tame||0)+e.d.food.baies/(1+.07*(e.l-1));e.fcd=2.6;fx('eat');g.chips(e.x,e.y+e.ht*.8,e.z,'#c0567a',4,1);if(e.tame>=100){e.tame=0;e.fcd=0;g.join(e,'te fait confiance')}}

// ---- naissances
const mange=(e,inv)=>Object.keys(e.d.food).concat('lait').filter(k=>inv[k]>0).sort((a,b)=>(a=='lait'?-1:0)-(b=='lait'?-1:0))[0];
const auge=(e,r=24)=>auges().filter(s=>dst(s,e)<r).sort((a,b)=>dst(a,e)-dst(b,e))[0];
const COUT=6,stockA=(e,s)=>Object.keys(e.d.food).reduce((n,k)=>n+(s.inv[k]||0),0);
const apte=e=>e.fac=='ally'&&!e.dead&&!e.jeune&&!e.gest&&!(e.down>0)&&!(e.repos>g.now());
// ce que donnerait le couple : le meilleur des deux parents, don par don
export const promis=(a,b)=>Object.fromEntries(Object.keys(DONS).map(k=>[k,Math.max(a.don?.[k]||0,b.don?.[k]||0)]));const vaut=(a,b)=>Object.values(promis(a,b)).reduce((n,v)=>n+v,0);
// renvoie {p: partenaire} ou {non: ce qui manque}
export function couple(e){if(!e.d.nid||e.jeune)return null;if(e.gest)return{non:`Un petit naîtra dans ${duree(e.gest.t-g.now())}`};if(e.repos>g.now())return{non:`Se repose encore ${duree(e.repos-g.now())}`};
 const s=auge(e);if(!s)return{non:'Viens près d\'une mangeoire'};const p=ents().filter(o=>o!==e&&o.k==e.k&&apte(o)&&dst(o,e)<24).sort((a,b)=>vaut(e,b)-vaut(e,a)||dst(a,e)-dst(b,e))[0];if(!p)return{non:`Il faut un deuxième adulte de la même espèce tout près`};
 if(stockA(e,s)<COUT)return{non:`Mets ${COUT} ${Object.keys(e.d.food).map(k=>ITEMS[k].n.toLowerCase()).join(' ou ')} dans la mangeoire`};if(plein(e))return{non:pleinTxt(e)};return{p,s}}
export const duree=t=>{const m=Math.max(0,t);return m<60?`${Math.ceil(m)} s`:`${Math.ceil(m/60)} min`};
export function accouple(e){const c=couple(e);if(!c?.p){fx('no');return false}let n=COUT;for(const k in e.d.food){const q=Math.min(n,c.s.inv[k]||0);if(q){g.take({[k]:q},c.s.inv);n-=q}}
 const h=promis(e,c.p);for(const o of[e,c.p])if(!o.id)inscris(o);let rb=D()<.5?e.rb||0:c.p.rb||0,mu=0;if(D()<.16){const K=Object.keys(DONS);mu=K[D()*3|0];h[mu]+=2;rb=5+(D()*3|0)}
 e.gest={pa:[e.id,c.p.id],t:g.now()+DAY*.3,don:h,rb,mu,l:Math.max(1,Math.round((e.l+c.p.l)*.3)),ge:Math.max(e.ge||0,c.p.ge||0)+1};c.p.repos=g.now()+DAY*.7;for(const o of[e,c.p]){o.o={k:'garder',x:o.x,z:o.z};o.fete=8;g.chips(o.x,o.y+o.ht,o.z,'#ff8fa3',8,1.4)}fx('join');toast(`${e.nm} et ${c.p.nm} forment un couple. Le petit naîtra dans ${duree(DAY*.3)}`,'or');return true}
function naissance(e){const q=e.gest;e.gest=null;e.repos=g.now()+DAY*.8;const a=e.yaw+1.6,b=g.spawn(e.k,e.x+Math.sin(a)*1.1,e.z+Math.cos(a)*1.1,{fac:'ally',l:q.l,don:q.don,rb:q.rb,ge:q.ge,pa:q.pa,mu:q.mu,pas:1,jeune:{c:0,f:55,v:null,n:g.now()+40},o:e.o.k=='suivre'?{k:'suivre'}:{k:'garder',x:e.o.x??e.x,z:e.o.z??e.z}});b.y=e.y;inscris(b);S().st.nais=(S().st.nais||0)+1;g.xp(e.d.xp);fx('level');g.G.ui.dirty=1;
 toast(`${b.nm} est né${FEM[e.k]?'e':''} ! ${q.mu?`Mutation : +2 en ${DONS[q.mu][0].toLowerCase()} et un pelage ${ROBES[q.rb].n}`:'Prends-en soin, il grandira en une journée'}`,'or')}
export const petit={loup:'Louveteau',sanglier:'Marcassin',chevre:'Cabri',griffon:'Griffonneau',cheval:'Poulain',taureau:'Veau',ours:'Ourson',aigle:'Aiglon',tortue:'Petite tortue',elephant:'Éléphanteau',lion:'Lionceau',bouquetin:'Petit bouquetin',salamandre:'Jeune salamandre'};

// ---- soins aux petits : manger, une caresse, une balade ; chaque envie comblée renforce le lien
export const ENVIE={faim:'A faim',caresse:'Veut une caresse',balade:'Veut se promener'};
const comble=e=>{const j=e.jeune;j.v=null;j.n=g.now()+rnd(95,150);if((e.lien||0)<5){e.lien=(e.lien||0)+1;g.maj(e)}e.fete=6;fx('join',dst(e,S().p));g.chips(e.x,e.y+e.ht,e.z,'#ff8fa3',7,1.3);toast(`${e.nm} est comblé${FEM[e.k]?'e':''} : lien ${e.lien} / 5`,'or');g.G.ui.dirty=1};
export function donneAManger(e){const k=mange(e,S().inv);if(!k){fx('no');return false}g.take({[k]:1});fx('eat');const j=e.jeune;if(j){j.f=Math.min(100,j.f+34);if(j.v=='faim')comble(e)}return true}
export function caresse(e){e.fete=6;fx('pick');g.chips(e.x,e.y+e.ht,e.z,'#ff8fa3',4,1);if(e.jeune?.v=='caresse')comble(e)}
export const repasDe=e=>mange(e,S().inv);
function grandit(e,dt){const j=e.jeune;if(j.f<45){const s=auge(e,30),k=s&&mange(e,s.inv);if(k){g.take({[k]:1},s.inv);j.f=Math.min(100,j.f+34);if(j.v=='faim')comble(e)}}
 j.f=Math.max(0,j.f-REPAS*dt);if(j.f>0){j.c=Math.min(1,j.c+dt/DAY);taille(e);const m=e.max;g.maj(e);if(m!=e.max&&e.hp>e.max)e.hp=e.max}
 if(j.c>=1){e.jeune=null;e.pas=e.d.prey?1:0;e.R.g.scale.setScalar(e.s0);e.ht=e.ht0;e.rad=e.rad0;g.maj(e);e.hp=e.max;g.xp(e.d.xp*2);fx('level');toast(`${e.nm} est adulte !`,'or');S().st.adu=(S().st.adu||0)+1;g.G.ui.dirty=1;return}
 const t=g.now();if(!j.v&&t>j.n){j.v=j.f<60?'faim':D()<.5?'caresse':'balade';j.d=0;j.n=t+170;g.G.ui.dirty=1}else if(j.v&&t>j.n){j.v=null;j.n=t+80}
 if(j.v=='balade'&&e.o.k=='suivre'&&dst(e,S().p)<9){j.d+=e.v*dt;if(j.d>70)comble(e)}}
// le temps passé à dormir compte aussi
export function passe(s){for(const e of cheptel().concat(gens().filter(e=>e.jeune)))if(e.jeune)for(let t=0;t<s&&e.jeune;t+=12)grandit(e,12)}

// ---- ce que les bêtes apportent
export const lait=e=>(e.k=='chevre'||e.k=='bouquetin')&&!e.jeune&&g.now()>(e.traite||0);
export function trait(e){if(!lait(e))return;e.traite=g.now()+DAY*.5;const n=1+(e.don?.vie||0)*.12;if(e.k=='bouquetin')g.give('fourrure',5*n);else{g.give('lait',2*n);g.give('fibre',8*n)}S().st.lait=(S().st.lait||0)+1;fx('pick');e.fete=3}
const TROUV=[['baies',6,3],['pavot',2,3],['silex',3,3],['peau',1,1],['cuivre',2,1.2],['etain',1,.8],['bandage',1,.6]];
export const cote=(a,b)=>COINS[Math.round(Math.atan2(b.x-a.x,-(b.z-a.z))/(Math.PI/4)+8)%8];
const COINS=['au nord','au nord-est','à l\'est','au sud-est','au sud','au sud-ouest','à l\'ouest','au nord-ouest'];
let tic=0,fl=0;
export function stepElevage(dt){tic+=dt;if(tic<.5)return;const d=tic,p=S().p;tic=0;fl-=d;
 for(const e of ents()){if(e.fac!='ally'||e.dead)continue;if(e.fete>0)e.fete-=d;const R=e.R;R.joie=e.fete>0||e.k=='loup'&&e.o.k=='suivre'&&!e.foe&&e.v<.3&&dst(e,p)<4;if(e.down>0||e===g.G.mount)continue;
  R.couche=!e.foe&&e.v<.1&&e.o.k=='garder'&&(g.nightF()>.6||(e.gest?1:0));
  if(e.gest&&g.now()>=e.gest.t)naissance(e);if(e.jeune){grandit(e,d);continue}
  if((e.k=='chevre'||e.k=='bouquetin')&&g.now()>(e.traite||0)+DAY*.15){const c=g.G.structs.find(s=>s.k=='coffre'&&dst(s,e)<26);if(c&&e.o.k=='garder'){e.traite=g.now()+DAY*.5;if(e.k=='bouquetin')c.inv.fourrure=(c.inv.fourrure||0)+5;else{c.inv.lait=(c.inv.lait||0)+2;c.inv.fibre=(c.inv.fibre||0)+8}S().st.lait=(S().st.lait||0)+1}}
  if(e.o.k!='suivre'||S().dead)continue;
  if(e.k=='sanglier'){const m=e.gx==null?0:Math.hypot(e.x-e.gx,e.z-e.gz);e.gx=e.x;e.gz=e.z;e.fo=(e.fo||0)+Math.min(m,6);if(e.fo>190&&!e.foe&&!g.G.structs.some(s=>dst(s,e)<30)){e.fo=0;let a=D()*TROUV.reduce((n,q)=>n+q[2],0),q=TROUV[0];for(const o of TROUV){if(a<o[2]){q=o;break}a-=o[2]}g.give(q[0],q[1]);fx('pick',dst(e,p));g.chips(e.x,e.y+.2,e.z,'#6b4a2c',9,2);toast(`${e.nm} a déterré : ${ITEMS[q[0]].n.toLowerCase()}`)}}
  if(e.k=='loup'&&fl<=0){let b=52,o=null;for(const q of ents())if(!q.dead&&!q.ko&&!q.flaire&&(q.fac=='bandit'||q.fac=='wild'&&(q.d.agg||q.men))&&dst(q,e)>16){const n=dst(q,e);if(n<b){b=n;o=q}}if(o){fl=14;for(const q of ents())if(dst(q,o)<22)q.flaire=1;const i=Math.round(Math.atan2(o.x-p.x,-(o.z-p.z))/(Math.PI/4)+8)%8;fx('grogne',dst(e,p));toast(`${e.nm} grogne : ${o.leg?nomDe(o):o.d.n.toLowerCase()} ${COINS[i]}, à ${Math.round(dst(o,p))} m`,'mal')}}}}

// ---- bolas : entrave
export function entrave(e){if(e.sz>1.4||e.men&&e.leg!='chevre'||e.d.boss||e.dead||e.ko){if(!e.dead&&!e.ko)toast(`${nomDe(e)}${e.men&&!e.leg?' meneur':''} : trop puissant pour des bolas`,'mal');return}const n=e.lin=(e.lin||0)+1;e.li=(e.d.h?5:7.5)*Math.pow(.65,n-1);e.atk=-1;e.charge=0;if(!e.lm){e.lm=buildMesh('lien');e.R.g.add(e.lm)}e.lm.visible=true;e.lm.scale.setScalar((e.R.k=='q'?1.5:.85)/1);fx('stun',dst(e,S().p));toast(`${nomDe(e)} : entravé${FEM[e.k]?'e':''} !`,'or')}
export function stepLien(e,dt){if(!(e.li>0))return false;e.li-=dt;e.v=0;if(e.li<=0&&e.lm)e.lm.visible=false;return true}
