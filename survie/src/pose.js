// Orienter ce qu'on pose, et mode démolir : viser, voir ce qui part, casser, rétablir.
import * as T from '../lib/three.module.js';
import {AMEL,BUILDS} from './data.js';
import {H} from './world.js';
import {fx} from './snd.js';
import {retireRue} from './rues.js';
import {aDeQuoi,payer,delSite} from './cite.js';
import * as g from './game.js';
const Q=Math.PI/2,TOUR=[2,1,3,0],mod=a=>Math.atan2(Math.sin(a),Math.cos(a));
// ---- orientation
export const oriente=k=>{const d=BUILDS[k]?.g;return!!k&&!['sol','toit','peint','rue'].includes(d)};
export function raz(k){const G=g.G;if(k!=G.angK){G.ang=null;G.flip=0;G.angK=k}G.cote=null;G.tenu=0}
// angle voulu : celui qu'on a choisi, sinon face au joueur au moment où l'endroit a été désigné
export const angle=()=>{const G=g.G;return G.cible?.yaw??G.cam.yaw};
// d : 1 vers la droite, -1 vers la gauche ; fin : petit cran
export function tourne(d,fin){const G=g.G,k=G.build;if(!oriente(k))return false;const B=BUILDS[k].g,o=G.bp;if(B=='bord'){if(d<0)G.flip=G.flip?0:1;else{G.cote=TOUR[(TOUR.indexOf(G.cote??o?.q??2)+1)%4];G.ancre=o?.vu}}
 else{const p=B?Q:fin?Q/6:Q/2,a=G.ang??o?.r??0;G.ang=mod((d>0?Math.ceil(a/p-.02)-1:Math.floor(a/p+.02)+1)*p)}fx('ui');return true}
// touche gardée enfoncée : l'objet tourne en continu
export function tenu(dt){const G=g.G,K=G.keys,v=(K.KeyC?1:0)-(K.KeyR?1:0);if(!v||!oriente(G.build)||BUILDS[G.build].g){G.tenu=0;return}G.tenu=(G.tenu||0)+dt;if(G.tenu>.35)G.ang=mod((G.ang??G.bp?.r??0)+v*dt*2)}
// flèche au sol : l'avant de l'objet
const FL=(()=>{const s=new T.Shape();s.moveTo(-.34,0);s.lineTo(0,.42);s.lineTo(.34,0);s.lineTo(.12,.05);s.lineTo(.12,-.3);s.lineTo(-.12,-.3);s.lineTo(-.12,.05);const q=new T.ShapeGeometry(s);q.rotateX(Q);return q})(),FM=new T.MeshBasicMaterial({color:'#fff',side:T.DoubleSide,transparent:true,opacity:.95,depthTest:false});
export function fleche(k,m){if(!oriente(k)||k=='agora')return;m.geometry.computeBoundingBox();const f=new T.Mesh(FL,FM),b=m.geometry.boundingBox,p=BUILDS[k].g=='plan';f.renderOrder=9;f.scale.setScalar(p?2.2:1);f.position.set(0,.12,p?b.min.z-1:b.max.z+.55);if(p)f.rotation.y=Math.PI;m.add(f)}

// ---- démolir
const ROUGE=new T.MeshBasicMaterial({color:'#ff4a3a',transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});let hl=null;
const PORTEE=16,o=new T.Vector3(),d=new T.Vector3(),ol=new T.Vector3(),dl=new T.Vector3(),pt=new T.Vector3(),ray=new T.Ray(),bx=new T.Box3(),Y=new T.Vector3(0,1,0);
export function mode(v,s){const G=g.G;if(v&&(G.mount||g.S.dead))return;if(v&&G.build)g.setBuild(null);G.casse=v?1:0;G.vis=null;G.doigtS=v&&s||null;if(!v)montre(null);else fx('ui')}
export const nomVu=v=>v.rue?'Rue pavée':v.gr&&v.gn?`Plan : ${BUILDS[v.gn].n}`:v.mis?`Chantier : ${BUILDS[v.k].n}`:BUILDS[v.k].n+(v.nv>1?` niveau ${v.nv}`:'');
// ce que rend la démolition : tout, ou moins si l'objet est abîmé
export function rendu(s){const c={},f=Math.min(1,s.hp/BUILDS[s.k].hp),add=q=>{for(const k in q)c[k]=(c[k]||0)+q[k]};add(BUILDS[s.k].c);for(let i=1;i<(s.nv||1);i++)add(AMEL[s.k][i-1]);for(const k in c)c[k]=Math.ceil(c[k]*f);return c}
// premier objet touché par le regard (sans doigt) ou sous le doigt (px, py)
export function vise(px,py){const G=g.G,p=g.S.p,cam=g.camera(),doigt=px!=null;o.copy(cam.position);if(doigt)d.set(px/innerWidth*2-1,1-py/innerHeight*2,.5).unproject(cam).sub(o).normalize();else cam.getWorldDirection(d);
 const t0=doigt?0:Math.max(0,(p.x-o.x)*d.x+(p.y+1-o.y)*d.y+(p.z-o.z)*d.z)-.6;let b=1e9,f=null;
 for(const s of G.structs.concat(G.sites)){if(!s.m||Math.hypot(s.x-p.x,s.z-p.z)>PORTEE)continue;const q=s.m.geometry;if(!q.boundingBox)q.computeBoundingBox();bx.copy(q.boundingBox).expandByScalar(.05);const r=-s.m.rotation.y;ol.copy(o).sub(s.m.position).applyAxisAngle(Y,r);dl.copy(d).applyAxisAngle(Y,r);if(bx.containsPoint(ol))continue;ray.set(ol,dl);if(!ray.intersectBox(bx,pt))continue;const t=pt.distanceTo(ol);if(t>=t0&&t<b-(s.mis?0:.02)){b=t;f=s}}
 for(let t=Math.max(t0,.5);t<Math.min(b,40);t+=.3){const x=o.x+d.x*t,z=o.z+d.z*t;if(o.y+d.y*t<H(x,z)){if(t<b-.8){f=null;if(G.W.sur(x,z)>95&&Math.hypot(x-p.x,z-p.z)<PORTEE)f={rue:1,x,z}}break}}
 return f}
function montre(v){if(!v||v.rue||!v.m){if(hl)hl.visible=false;return}if(!hl){hl=new T.Mesh(v.m.geometry,ROUGE);hl.renderOrder=8;g.ajoute(hl)}hl.visible=true;hl.geometry=v.m.geometry;hl.position.copy(v.m.position);hl.rotation.copy(v.m.rotation)}
const la=s=>s&&(s.rue||g.G.structs.includes(s)||g.G.sites.includes(s))&&Math.hypot(s.x-g.S.p.x,s.z-g.S.p.z)<PORTEE+2;
export function pas(){const G=g.G;if(!G.casse)return;if(G.mount||g.S.dead)return mode(false);if(!la(G.doigtS))G.doigtS=null;G.vis=G.doigtS||vise();montre(G.vis)}
// au doigt : toucher désigne, toucher encore casse
export function touche(x,y){const G=g.G,s=vise(x,y);if(!s)return false;if(!s.rue&&s===G.doigtS){casse(s);return true}G.doigtS=G.vis=s;fx('order');return true}
export function casse(s=g.G.vis){const G=g.G;if(!s||!la(s)){fx('no');G.ui.toast(G.tac?'Touche ce que tu veux casser':'Vise ce que tu veux casser','mal');return false}
 if(s.rue){const ok=retireRue(s);fx(ok?'pierre':'no');G.doigtS=G.vis=null;return ok}
 if(s.mis){const L=s.gr?G.sites.filter(c=>c.gr==s.gr):[s];for(const c of L)delSite(c,true);fx('build');G.ui.toast(s.gr?'Plan annulé, matériaux rendus':'Chantier annulé, matériaux rendus')}
 else{const c=rendu(s),{k,x,y,z,r,f,t,nv,pl,eau,cr,ch,cmd,hp}=s,plein=s.inv&&Object.keys(s.inv).length;g.delStruct(s);for(const q in c)g.give(q,c[q]);(G.defait||(G.defait=[])).push([{k,x,y,z,r,f,t,nv,pl,eau,cr,ch,cmd,hp},c]);if(G.defait.length>20)G.defait.shift();fx('build');if(plein)G.ui.toast('Son contenu est resté dans un sac, juste là','or')}
 G.doigtS=G.vis=null;montre(null);G.ui.vibre(18);return true}
// revenir en arrière : l'objet reprend sa place contre ses matériaux
export function retablis(){const G=g.G,D=G.defait;if(!D?.length)return fx('no');const [s,c]=D[D.length-1];if(!aDeQuoi(c)){fx('no');G.ui.toast('Tu n\'as plus les matériaux pour le remettre','mal');return}if(G.structs.some(q=>q.k==s.k&&Math.abs(q.x-s.x)+Math.abs(q.z-s.z)+Math.abs(q.y-s.y)<.3)){D.pop();return}if(s.k=='etendard'&&g.tout().some(q=>q.k==s.k)){D.pop();fx('no');G.ui.toast('Tu as déjà un autre étendard','mal');return}D.pop();payer(c);g.addStruct(s);fx('build');G.ui.toast(`${BUILDS[s.k].n} : remis en place`)}
