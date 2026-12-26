// La longue-vue : tenir le clic (ou « Observer ») pour voir loin, reconnaître ce qu'on regarde et le garder sur la boussole.
import {ITEMS,LEG} from './data.js';
import {H} from './world.js';
import {fx} from './snd.js';
import * as T from '../lib/three.module.js';
import * as CI from './ciel.js';
import * as RA from './ralliement.js';
import * as LE from './legendes.js';
import * as g from './game.js';
export const PORTEE=220,DUREE=120;
export const V={on:false,e:null,t:0,f:13};
export const enMain=()=>{const k=g.S.bar[g.S.sel];return!!(k&&ITEMS[k].t?.vue&&g.S.inv[k])};
export const repere=e=>e.obs>g.now();
const dir=new T.Vector3(),v=new T.Vector3();let at=0;
// rien entre l'œil et la bête : on suit la ligne au-dessus du relief
function libre(c,x,y,z){for(let i=1;i<28;i++){const u=i/28,X=c.x+(x-c.x)*u,Z=c.z+(z-c.z)*u;if(c.y+(y-c.y)*u<H(X,Z)-.2)return false}return true}
export function step(dt){const G=g.G,on=enMain()&&!!(G.zoom||G.mouse)&&!G.mount&&!G.pause&&!g.S.dead&&!G.build&&!G.casse&&!G.bal&&!G.swim;
 if(on!=V.on){V.on=G.lv=on;V.e=null;V.t=0;at=0;document.body.classList.toggle('lv',on);if(on)fx('bois')}
 if(!on)return;if((at-=dt)<=0){at=.1;const cam=g.camera(),c=cam.position;cam.getWorldDirection(dir);let b=1e9,n=null;
  for(const e of G.ents){if(e.dead||e.gone||e.fac=='ally'&&!(e.down>0))continue;const D=Math.hypot(e.x-c.x,e.z-c.z);if(D>PORTEE||D<4||CI.cache(e,D*.4))continue;v.set(e.x-c.x,e.y+e.ht*.55-c.y,e.z-c.z);const a=v.angleTo(dir),r=e.ht*.6/D+.014;if(a>r)continue;if(a/r+D*.002<b&&libre(c,e.x,e.y+e.ht*.8,e.z)){b=a/r+D*.002;n=e}}
  if(n!==V.e){V.e=n;V.t=0}}
 const e=V.e;if(!e)return;V.t+=dt;if(V.t>.7&&!V.fait?.has(e)){(V.fait||(V.fait=new WeakSet())).add(e);fx('order');g.G.ui.vibre(14)}
 if(V.t>.7){const neuf=!repere(e);e.obs=g.now()+DUREE;if(neuf){g.S.st.obs=(g.S.st.obs||0)+1;if(e.fac=='neutral')RA.rencontre(e);if(e.leg)LE.decouvre();const L=G.ents.filter(repere).sort((a,b)=>b.obs-a.obs);for(const o of L.slice(4))o.obs=0}}}
export const molette=s=>{V.f=Math.max(7,Math.min(26,V.f+s*2.5))};
// ce qu'on lit dans l'oculaire
const NOMF={baies:'baies',galette:'galettes',viande:'viande crue',viandec:'viande grillée',lait:'lait',pavot:'pavot'};
export function danger(e){if(!e.d.dmg||e.d.prey)return['Inoffensif','ve'];const s=g.S;let w=11;for(const k in s.inv){const t=ITEMS[k].t;if(t?.dmg)w=Math.max(w,t.dmg/t.cd)}w*=1+s.p.at.force*.08;const r=e.max/w/(g.maxHp()/(g.dmE(e)/e.d.cd*(1-(s.arm?ITEMS[s.arm].arm:0))));return r>1.6?['Bien plus fort que toi','ko']:r>.75?['Combat serré','or']:['À ta portée','ve']}
export function comment(e){const d=e.d;if(e.leg)return LEG[e.leg].a;if(e.fac=='bandit')return'Pillard : il attaque à vue';if(e.men)return'Meneur : impossible à assommer, mais son butin vaut le détour';
 if(d.m=='don'){const n=RA.gift(e);return'Se rallie contre '+Object.keys(n).map(k=>`${n[k]} ${ITEMS[k].n.toLowerCase()}`).join(', ')}if(d.m=='duel')return'Se rallie après un duel';if(d.m=='epreuve')return`Se rallie après une épreuve : ${d.q.t.toLowerCase()}`;
 const f=Object.keys(d.food||{}).map(k=>NOMF[k]||ITEMS[k].n.toLowerCase()).join(' ou ');if(d.m=='douceur')return`S'apprivoise en douceur, avec des ${f}`;if(d.m=='assommer')return`À assommer, puis nourrir : ${f}`;return''}
