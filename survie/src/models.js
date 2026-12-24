// Modèles 3D construits par le code : décor, objets tenus, personnages, créatures, bâtiments.
import * as T from '../lib/three.module.js';
import {habille} from './perso.js';
import {VMAT,DE,ECH} from './matieres.js';
import {nodeParts,lisse} from './flore.js';
export {VMAT};export {chargeMatieres} from './matieres.js';
const C=new T.Color(),V3=T.Vector3;
// assemble des morceaux [géométrie, couleur, x,y,z, rx,ry,rz, sx,sy,sz] en une seule géométrie colorée
export function merge(parts,jit=0){
 let n=0;const gs=parts.map(p=>{let g=p[0];g=g.index?g.toNonIndexed():g.clone();const m=new T.Matrix4().compose(new V3(p[2]||0,p[3]||0,p[4]||0),new T.Quaternion().setFromEuler(new T.Euler(p[5]||0,p[6]||0,p[7]||0)),new V3(p[8]??1,p[9]??p[8]??1,p[10]??p[8]??1)),S=[p[8]??1,p[9]??p[8]??1,p[10]??p[8]??1],l=g.attributes.position.array.slice();for(let i=0;i<l.length;i++)l[i]*=S[i%3];g.applyMatrix4(m);n+=g.attributes.position.count;return [g,l]});
 const P=new Float32Array(n*3),K=new Float32Array(n*3),N=new Float32Array(n*3),M=new Float32Array(n*3);let o=0,seed=1;
 gs.forEach(([g,l],i)=>{const a=g.attributes.position.array,hex=parts[i][1].toLowerCase(),ty=/^#(ff7a1f|ffb13b|ffe28a)$/.test(hex)?10:DE.get(hex)||0,e=ECH[ty]||1;P.set(a,o);C.set(hex);
  // projection de la matière : le fil suit le grand axe de la pièce
  const mn=[9,9,9],mx=[-9,-9,-9];for(let q=0;q<l.length;q++){mn[q%3]=Math.min(mn[q%3],l[q]);mx[q%3]=Math.max(mx[q%3],l[q])}const D=[0,1,2].map(q=>mx[q]-mn[q]),L=D.indexOf(Math.max(...D)),du=(i*.37)%1,dv=(i*.61)%1;
  const T3=[];for(let v=0;v<a.length;v+=3)T3.push(new V3(a[v],a[v+1],a[v+2]));const Q=lisse(T3,.56);
  for(let v=0;v<a.length;v+=9){seed=(seed*16807)%2147483647;const j=1+(seed/2147483647-.5)*(jit||(ty?.02:.07));
   const x1=l[v+3]-l[v],y1=l[v+4]-l[v+1],z1=l[v+5]-l[v+2],x2=l[v+6]-l[v],y2=l[v+7]-l[v+1],z2=l[v+8]-l[v+2],f=[Math.abs(y1*z2-z1*y2),Math.abs(z1*x2-x1*z2),Math.abs(x1*y2-y1*x2)];let ax=f.indexOf(Math.max(...f)),V=ax==L?(L+1)%3:L,U=3-ax-V;
   for(let q=0;q<9;q+=3){K[o+v+q]=C.r*j;K[o+v+q+1]=C.g*j;K[o+v+q+2]=C.b*j;const w=Q[(v+q)/3];N[o+v+q]=w.x;N[o+v+q+1]=w.y;N[o+v+q+2]=w.z;M[o+v+q]=l[v+q+U]*e+du;M[o+v+q+1]=l[v+q+V]*e+dv;M[o+v+q+2]=ty}}
  o+=a.length});
 const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('normal',new T.BufferAttribute(N,3));G.setAttribute('color',new T.BufferAttribute(K,3));G.setAttribute('mt',new T.BufferAttribute(M,3));return G;
}
const box=(x,y,z)=>new T.BoxGeometry(x,y,z),cyl=(a,b,h,s=10)=>new T.CylinderGeometry(a,b,h,s),cone=(r,h,s=10)=>new T.ConeGeometry(r,h,s),ico=(r,d=1)=>new T.IcosahedronGeometry(r,d),sph=(r,a=10,b=7)=>new T.SphereGeometry(r,a,b),tor=(r,t,a=Math.PI*2)=>new T.TorusGeometry(r,t,5,12,a);
function lump(r,k=.25,d=2,s=3){const g=new T.IcosahedronGeometry(r,d),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+k*(Math.sin(x*s/r*1.7+y*2.1/r+s)*.5+Math.sin(z*s/r+y*1.3/r)*.5);p.setXYZ(i,x*f,y*f,z*f)}return g}
const cache={},memo=(k,f)=>cache[k]||(cache[k]=f());
// lame à arête vive : contour [z,y], épaisseur au centre
function lame(pts,ep,cz,cy){const p=[],n=pts.length;for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];p.push(ep,cy,cz,0,a[1],a[0],0,b[1],b[0],-ep,cy,cz,0,b[1],b[0],0,a[1],a[0])}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));return g}
const BOIS='#7a5230',BOISC='#a87a4a',PIER='#9a948a',BRZ='#d09a3c',CUI='#b5652f',ETA='#c9d2d8',PEAU='#c98d62',FEU='#ffb13b',MARB='#efe8da';

const cristaux=(c1,c2)=>[[.85,1.05,.75],[-.6,1.35,.75],[0,1.75,.1],[.55,.6,1.15],[-1.15,.7,.45],[.3,1.2,-1.1],[1.15,.75,-.35],[-.75,.95,-.8]].flatMap((p,i)=>[[cone(.17,.36,5),i%2?c1:c2,...p,p[2]*.8,0,-p[0]*.8],[cone(.12,.26,5),i%2?c2:c1,p[0]+.12,p[1]-.05,p[2]+.08,p[2]*1.1,0,-p[0]*1.1]]);
// morceaux d'un élément naturel : [{g,m}], pour l'affichage en série
export function nodeMs(k,v=0,loin=false){return memo('n'+k+v+loin,()=>k=='veinec'?[...nodeParts('veine','#d9763a'),{g:merge(cristaux('#d97b3e','#46ac90')),m:VMAT}]:k=='veinee'?[...nodeParts('veine','#fff'),{g:merge(cristaux('#dfe6ea','#a9b6c2')),m:VMAT}]:nodeParts(k,v,loin))}

// objets : construits le long de +Y, prise en main à l'origine
const manche=(h,y=0)=>[cyl(.026,.032,h,10),BOIS,0,y,0];
const IT={
 hachep:()=>[manche(.86,.22),[cyl(.037,.037,.2,10),'#5a3a22',0,-.03,0],[tor(.036,.007),'#c79a62',0,.07,0,1.57],[tor(.036,.007),'#c79a62',0,-.12,0,1.57],[lame([[-.09,.44],[-.1,.55],[.05,.6],[.2,.68],[.27,.6],[.29,.5],[.26,.39],[.19,.33],[.05,.42]],.052,.06,.51),'#8f8a82'],[lame([[.17,.62],[.29,.6],[.3,.5],[.27,.4],[.17,.38]],.03,.18,.5),'#b8b2a8'],[cyl(.047,.047,.03),'#d8c79a',0,.45,0,0,0,.12],[cyl(.049,.049,.03),'#e2cf9f',0,.5,0,0,0,-.1],[cyl(.047,.047,.03),'#d8c79a',0,.55,0,0,0,.08]],
 piochep:()=>[manche(.9,.22),[cyl(.037,.037,.2,10),'#5a3a22',0,-.03,0],[tor(.036,.007),'#c79a62',0,.07,0,1.57],[tor(.036,.007),'#c79a62',0,-.12,0,1.57],[cone(.05,.46,6),'#8f8a82',0,.6,.2,1.72,0,0,.8,1,1.15],[cone(.05,.46,6),'#a49e94',0,.6,-.2,-1.72,0,0,.8,1,1.15],[cyl(.047,.047,.03),'#d8c79a',0,.54,0,0,0,.12],[cyl(.049,.049,.03),'#e2cf9f',0,.6,0,0,0,-.1],[cyl(.047,.047,.03),'#d8c79a',0,.66,0,0,0,.08]],
 hacheb:()=>[manche(.9,.22),[cyl(.037,.037,.2,10),'#5a3a22',0,-.03,0],[tor(.036,.007),'#c79a62',0,.07,0,1.57],[tor(.036,.007),'#c79a62',0,-.12,0,1.57],[lame([[-.07,.46],[-.07,.6],[.06,.6],[.2,.72],[.3,.66],[.33,.52],[.3,.38],[.2,.33],[.06,.46]],.04,.04,.53),BRZ],[lame([[.22,.7],[.3,.66],[.33,.52],[.3,.38],[.22,.35]],.018,.24,.52),'#f0c468'],[cyl(.05,.05,.17),'#b8812f',0,.53,0]],
 piocheb:()=>[manche(.94,.22),[cyl(.037,.037,.2,10),'#5a3a22',0,-.03,0],[tor(.036,.007),'#c79a62',0,.07,0,1.57],[tor(.036,.007),'#c79a62',0,-.12,0,1.57],[cone(.045,.5,8),BRZ,0,.62,.22,1.72,0,0,.8,1,1.2],[cone(.045,.5,8),'#f0c468',0,.62,-.22,-1.72,0,0,.8,1,1.2],[cyl(.055,.055,.14),'#b8812f',0,.62,0]],
 lance:()=>[manche(2.1,.35),[cyl(.037,.037,.2,10),'#5a3a22',0,-.03,0],[tor(.036,.007),'#c79a62',0,.07,0,1.57],[tor(.036,.007),'#c79a62',0,-.12,0,1.57],[lame([[0,1.68],[.055,1.48],[.04,1.38],[-.04,1.38],[-.055,1.48]],.022,0,1.47),'#6e6962'],[cyl(.047,.047,.03),'#d8c79a',0,1.33,0,0,0,.12],[cyl(.049,.049,.03),'#e2cf9f',0,1.37,0,0,0,-.1],[cyl(.047,.047,.03),'#d8c79a',0,1.4,0,0,0,.08]],
 lanceb:()=>[manche(2.2,.4),[cyl(.037,.037,.2,10),'#5a3a22',0,-.03,0],[tor(.036,.007),'#c79a62',0,.07,0,1.57],[tor(.036,.007),'#c79a62',0,-.12,0,1.57],[lame([[0,1.86],[.075,1.62],[.05,1.5],[-.05,1.5],[-.075,1.62]],.022,0,1.6),BRZ],[cyl(.03,.045,.16),'#f0c468',0,1.44,0]],
 gourdin:()=>[[cyl(.1,.034,.92,10),'#8a5e36',0,.34,0],[ico(.115,1),'#75502e',0,.78,0],[cyl(.037,.037,.2,10),'#5a3a22',0,-.03,0],[tor(.036,.007),'#c79a62',0,.07,0,1.57],[tor(.036,.007),'#c79a62',0,-.12,0,1.57],...[0,1,2,3,4,5].map(i=>[cone(.022,.09,5),'#8f8a82',Math.cos(i*1.05)*.11,.6+(i%2)*.14,Math.sin(i*1.05)*.11,Math.sin(i*1.05)*1.57,0,-Math.cos(i*1.05)*1.57])],
 epee:()=>[[cyl(.026,.03,.18),'#5a3a22',0,0,0],[tor(.028,.006),'#c79a62',0,.04,0,1.57],[tor(.03,.006),'#c79a62',0,-.04,0,1.57],[box(.05,.045,.24),BRZ,0,.11,0],[ico(.03,1),BRZ,0,.11,.12],[ico(.03,1),BRZ,0,.11,-.12],[lame([[.045,.13],[.036,.4],[.056,.62],[0,.92],[-.056,.62],[-.036,.4],[-.045,.13]],.016,0,.5),'#eec573'],[ico(.045,1),BRZ,0,-.11,0]],
 fronde:()=>[[box(.02,.5,.02),'#c79a62',.03,-.2,0,0,0,.12],[box(.02,.5,.02),'#c79a62',-.03,-.2,0,0,0,-.12],[box(.12,.04,.08),'#8a5a34',0,-.45,0],[ico(.05,0),'#99938a',0,-.41,0]],
 arc:()=>[[tor(.52,.026,2.5),BOIS,-.36,0,0,0,0,-1.25],[cyl(.006,.006,.98,3),'#eee6d2',-.2,0,0]],
 torche:()=>[manche(.62,.14),[cyl(.037,.037,.2,10),'#5a3a22',0,-.03,0],[tor(.036,.007),'#c79a62',0,.07,0,1.57],[tor(.036,.007),'#c79a62',0,-.12,0,1.57],[cyl(.075,.045,.2),'#c79a62',0,.49,0],[tor(.066,.012),'#5a3a22',0,.45,0,1.57],[ico(.095,1),FEU,0,.63,0],[cone(.075,.24,8),'#ff7a1f',0,.75,0],[cone(.04,.2,8),'#ffe28a',.02,.74,.02]],
 bois:()=>[[cyl(.1,.1,.8),'#8a5e36',0,.1,.11,0,0,1.57],[cyl(.1,.1,.8),'#96683d',0,.1,-.11,0,0,1.57],[cyl(.1,.1,.8),'#7a5230',0,.28,0,0,0,1.57]],
 pierre:()=>[[lump(.3,.3),'#a29b8f',0,.2,0],[lump(.18,.3),'#8d877c',.3,.12,.15]],silex:()=>[[cone(.16,.5,4),'#5d5a60',0,.25,0,0,0,.3,1,1,.5],[cone(.1,.34,4),'#77737a',.2,.17,.1,0,0,-.4,1,1,.5]],
 fibre:()=>[0,1,2,3,4,5,6].map(i=>[cyl(.02,.02,.7,4),i%2?'#c9bf62':'#a9ab4c',(i-3)*.035,.35,(i%3)*.04,0,0,(i-3)*.1]).concat([[cyl(.13,.13,.08),'#8a7a3a',0,.33,.03]]),
 peau:()=>[[lump(.4,.3,1),'#b07a4a',0,.1,0,0,0,0,1.2,.16,.9]],pavot:()=>[[cyl(.02,.02,.5,4),'#5f8f3c',0,.25,0],[cone(.2,.2,7),'#e8452f',0,.56,0,Math.PI],[ico(.07,0),'#2d2230',0,.64,0]],
 cuivre:()=>[[lump(.28,.3),'#7f776e',0,.2,0],[ico(.12,0),'#d9763a',.15,.35,.15],[ico(.1,0),'#3fa58b',-.12,.3,.2],[ico(.1,0),'#d9763a',0,.12,.3]],etain:()=>[[lump(.28,.3),'#6f6c70',0,.2,0],[ico(.12,0),'#e4ebf0',.15,.35,.15],[ico(.1,0),'#b8c6d2',-.12,.3,.2],[ico(.1,0),'#e4ebf0',0,.12,.3]],
 bronze:()=>[[box(.5,.14,.22),BRZ,0,.07,.13],[box(.5,.14,.22),'#c08a30',0,.07,-.13],[box(.5,.14,.22),'#efbe5c',0,.21,0]],
 baies:()=>[[ico(.12,1),'#d2344f',0,.12,0],[ico(.12,1),'#b92643',.2,.12,.06],[ico(.12,1),'#e34a62',.08,.3,.02],[box(.2,.02,.1),'#5f9b45',.05,.44,0,0,.4,.3]],
 viande:()=>[[lump(.26,.2),'#c4453f',0,.25,0,0,0,0,1.2,.9,.7],[cyl(.04,.04,.4),'#f1e6d2',.32,.36,0,0,0,-1],[ico(.06,0),'#f1e6d2',.5,.46,0]],viandec:()=>[[lump(.26,.2),'#8a4a24',0,.25,0,0,0,0,1.2,.9,.7],[cyl(.04,.04,.4),'#f1e6d2',.32,.36,0,0,0,-1],[ico(.06,0),'#f1e6d2',.5,.46,0]],
 galette:()=>[[cyl(.32,.34,.1,12),'#d9a758',0,.08,0],...[[.1,.15,.1],[-.14,.15,.05],[.02,.15,-.16],[.18,.15,-.08]].map(p=>[ico(.045,0),'#b92643',...p])],bandage:()=>[[cyl(.18,.18,.26,12),'#f0ead9',0,.18,0,1.57],[cyl(.06,.06,.28,8),'#d6cdb5',0,.18,0,1.57],[box(.3,.02,.24),'#f0ead9',.18,.02,0]],
 outre:()=>[[lump(.28,.12),'#a4683a',0,.28,0,0,0,0,1,1.15,.75],[cyl(.05,.08,.14),'#7a4a28',0,.62,0],[cyl(.055,.055,.05),'#e2cf9f',0,.7,0]],
 idole:()=>[[cyl(.16,.2,.12,6),'#5b7f8c',0,.06,0],[cyl(.09,.14,.4,6),BRZ,0,.32,0],[ico(.12,1),'#efbe5c',0,.62,0],[cone(.04,.2,4),BRZ,.12,.75,0,0,0,-.4],[cone(.04,.2,4),BRZ,-.12,.75,0,0,0,.4]],
 corne:()=>[[cone(.12,.4,7),'#efe3c8',0,.2,0],[cone(.08,.4,7),'#d9c69c',.05,.5,0,0,0,-.4],[cyl(.13,.13,.08),BRZ,0,.03,0]],
 harnais:()=>[[tor(.26,.045),'#8a5a34',0,.3,0],[tor(.18,.035),'#6e4425',0,.3,.08],[box(.12,.12,.06),BRZ,0,.05,.02],[box(.06,.5,.03),'#8a5a34',.24,.1,0,0,0,.3]],
 balle:()=>[[ico(.12,1),'#99938a',0,.1,0],[ico(.12,1),'#b5afa4',.2,.1,.08],[ico(.12,1),'#857f77',.1,.1,-.15],[ico(.12,1),'#a59f95',.1,.27,0]],
 fleche:()=>[[cyl(.014,.014,.8,4),BOISC,0,.4,0],[cone(.04,.12,4),'#6e6962',0,.85,0],[box(.09,.14,.01),'#f4efe2',0,.08,0]],flechep:()=>[[cyl(.014,.014,.8,4),BOISC,0,.4,0],[cone(.045,.13,4),'#e8452f',0,.85,0],[box(.09,.14,.01),'#e8452f',0,.08,0]],
 cuir:()=>[[box(.5,.55,.28),'#9a6236',0,.35,0],[box(.18,.2,.3),'#7d4d29',.32,.52,0],[box(.18,.2,.3),'#7d4d29',-.32,.52,0],[box(.52,.07,.3),'#5a3a22',0,.18,0]],panoplie:()=>[[box(.5,.55,.28),BRZ,0,.35,0],[ico(.13,0),'#efbe5c',.13,.48,.1],[ico(.13,0),'#efbe5c',-.13,.48,.1],[box(.16,.16,.32),'#b8812f',.32,.55,0],[box(.16,.16,.32),'#b8812f',-.32,.55,0],[box(.52,.12,.3),'#c9403a',0,.06,0]]
};
export const itemGeo=k=>memo('i'+k,()=>merge((IT[k]||IT.pierre)()));
export const itemMesh=k=>{const m=new T.Mesh(itemGeo(k),VMAT);m.castShadow=true;return m};

// ---- personnages articulés
const shield=(c,e)=>[[cyl(.42,.46,.06,14),c,0,0,0,1.57],[tor(.42,.035),BRZ,0,0,.02],[ico(.1,0),e,0,0,.06],[box(.34,.05,.03),e,0,.0,.045,0,0,.7],[box(.34,.05,.03),e,0,0,.045,0,0,-.7]];
const casque=(crest,o={})=>[[sph(.2,9,6),BRZ,0,.2,0,0,0,0,1,1.05,1.1],[box(.05,.2,.05),'#b8812f',0,.1,.2],[box(.05,.22,.16),'#b8812f',.17,.06,.08],[box(.05,.22,.16),'#b8812f',-.17,.06,.08],...(crest?[[box(.06,.17,.5),crest,0,.46,-.03],[box(.06,.26,.1),crest,0,.3,-.28]]:[])];
const HUM={
 joueur:{t:'#2f8f9d',t2:'#e9dfc6',skin:'#d39a6c',hair:'#4a2f1c'},joueur_cuir:{t:'#9a6236',t2:'#6e4425',skin:'#d39a6c',hair:'#4a2f1c',pad:'#7d4d29'},joueur_bronze:{t:BRZ,t2:'#2f8f9d',skin:'#d39a6c',crest:'#2f8f9d',helm:1,pad:'#b8812f'},
 frondeur:{t:'#d9c58c',t2:'#b58e4a',skin:'#c98d62',hair:'#2f2018',band:'#d9552f',w:'fronde'},epeiste:{t:'#b63f34',t2:'#e3cfa2',skin:'#d39a6c',hair:'#5a3a1f',pad:'#7d4d29',w:'epee',sh:['#e3cfa2','#b63f34'],shs:.72},
 archer:{t:'#4f8052',t2:'#cdb98a',skin:'#b87a50',hair:'#1e1712',hood:'#3d6841',w:'arc',quiver:1},hoplite:{t:BRZ,t2:'#a3322c',skin:'#c98d62',helm:1,crest:'#c9403a',cape:'#a3322c',pad:'#b8812f',w:'lanceb',sh:['#a3322c','#efbe5c'],shs:1.15},
 cavalier:{t:'#365f94',t2:'#e3dcc8',skin:'#d39a6c',helm:1,crest:'#f2efe6',cape:'#365f94',w:'lance'},pretresse:{t:'#f4efe2',t2:'#e4d9bf',skin:'#dba57c',hair:'#7a3b1c',long:1,crown:1,robe:1,w:'baton'},
 pillard:{t:'#4a4038',t2:'#7a2f2a',skin:'#a8704a',hair:'#1c1512',beard:1,band:'#7a2f2a',w:'epee'},pillarda:{t:'#57493c',t2:'#3a3029',skin:'#b87a50',hood:'#3a3029',hair:'#1c1512',w:'arc',quiver:1},chef:{t:'#7a2f2a',t2:'#2e2723',skin:'#a8704a',helm:1,crest:'#1c1512',beard:1,cape:'#2e2723',pad:'#3a3029',w:'hacheb',sh:['#2e2723','#c9403a'],shs:.95},
 cyclope:{big:1,t:'#8b6a45',t2:'#6b4e31',skin:'#8fa07c',eye1:1,w:'tronc'},minotaure:{big:1,t:'#5a2c25',t2:'#c9a04a',skin:'#6e4630',bull:1,pad:'#b8812f',w:'labrys'}
};
IT.baton=()=>[manche(1.7,.3),[tor(.12,.025),BRZ,0,1.28,0],[ico(.07,1),'#6fe0d2',0,1.28,0]];
IT.tronc=()=>[[cyl(.17,.07,1.5,7),'#6d4a30',0,.55,0],[cyl(.03,.05,.3,5),'#6d4a30',.18,.9,0,0,0,-.9],[cone(.04,.2,4),'#cfc6b4',-.18,1.1,0,0,0,1.57],[cone(.04,.2,4),'#cfc6b4',0,1.15,.18,1.57]];
IT.labrys=()=>[manche(1.6,.4),[box(.04,.5,.34),BRZ,0,1.02,.2,0,0,0],[box(.04,.5,.34),BRZ,0,1.02,-.2],[box(.02,.66,.09),'#f3d183',0,1.02,.39],[box(.02,.66,.09),'#f3d183',0,1.02,-.39]];
const piv=(g,x,y,z,p)=>{const o=new T.Group();o.position.set(x,y,z);if(g){const m=new T.Mesh(g,VMAT);m.castShadow=true;o.add(m)}p.add(o);return o};
function human(k,parent,seat){
 const d=HUM[k],b=d.big?1.35:1,R={k:'h',g:parent},sk=d.skin;
 const body=memo('b'+k,()=>merge([[box(.44*b,.52,.25*b),d.t,0,.3,0],[box(.3*b,.16,.24*b),d.big?sk:d.t,0,.6,0],[box(.46*b,.09,.27*b),d.big?d.t2:'#5a3a22',0,.07,0],
  ...(d.robe?[[cone(.36,.95,9),d.t,0,-.38,0]]:[[cyl(.23*b,.34*b,.34,8),d.t2,0,-.1,0,0,.4,0,1,1,.8]]),
  ...(d.pad?[[box(.18*b,.13,.3*b),d.pad,.29*b,.56,0,0,0,-.25],[box(.18*b,.13,.3*b),d.pad,-.29*b,.56,0,0,0,.25]]:[]),...(d.big?[[box(.5*b,.3,.27*b),sk,0,.44,.02],[box(.1,.62,.02),d.t2,.05,.36,.2,0,0,.6]]:[[box(.08,.6,.27),d.t2,.02,.3,0,0,0,.55]]),
  ...(d.cape?[[box(.46,1,.05),d.cape,0,.1,-.2,.14]]:[]),...(d.quiver?[[cyl(.07,.06,.5),'#8a5a34',.08,.4,-.2,0,0,.4],[cone(.05,.14,4),'#f4efe2',-.03,.7,-.2,0,0,.4]]:[]),...(d.long?[[box(.26,.5,.08),d.hair,0,.5,-.17]]:[])]));
 const head=memo('hd'+k,()=>merge(d.bull?[[box(.32,.34,.34),sk,0,.18,0],[box(.22,.2,.24),'#8a5c40',0,.1,.26],[tor(.06,.015),BRZ,0,.03,.38],[ico(.035,0),'#ff4a2a',.1,.24,.17],[ico(.035,0),'#ff4a2a',-.1,.24,.17],[cyl(.045,.07,.3),'#e9ddc0',.28,.34,0,0,0,-1.2],[cone(.045,.3),'#f7eed8',.46,.5,.02,0,0,-.2],[cyl(.045,.07,.3),'#e9ddc0',-.28,.34,0,0,0,1.2],[cone(.045,.3),'#f7eed8',-.46,.5,.02,0,0,.2],[lump(.26,.3),'#3a2218',0,.2,-.14],[box(.14,.07,.04),sk,.24,.2,-.02],[box(.14,.07,.04),sk,-.24,.2,-.02]]:
  d.eye1?[[box(.36,.38,.36),sk,0,.18,0],[box(.4,.1,.14),'#7d8e6b',0,.33,.14],[sph(.09,8,6),'#fff8e6',0,.22,.17],[sph(.045,6,5),'#c8641e',0,.22,.25],[box(.1,.1,.1),'#7d8e6b',0,.1,.21],[box(.22,.05,.05),'#5b3a30',0,.02,.17],[cone(.03,.09,4),'#f4ead2',.08,.05,.2],[cone(.03,.09,4),'#f4ead2',-.08,.05,.2],[box(.06,.14,.1),sk,.21,.18,0],[box(.06,.14,.1),sk,-.21,.18,0],[cone(.05,.14,5),'#e4d6b4',0,.44,.04]]:
  [[box(.26,.3,.27),sk,0,.16,0],[box(.05,.08,.05),sk,0,.14,.15],[box(.035,.045,.02),'#1c1512',.065,.2,.137],[box(.035,.045,.02),'#1c1512',-.065,.2,.137],[cyl(.07,.08,.12),sk,0,-.02,0],...(d.beard?[[box(.24,.14,.08),d.hair||'#1c1512',0,.05,.12]]:[]),
   ...(d.helm?casque(d.crest):d.hood?[[box(.32,.2,.33),d.hood,0,.29,-.03],[box(.33,.32,.12),d.hood,0,.15,-.14]]:[[box(.29,.12,.3),d.hair,0,.33,-.01],[box(.29,.26,.1),d.hair,0,.22,-.13]]),...(d.band?[[box(.29,.05,.3),d.band,0,.27,0]]:[]),...(d.crown?[[tor(.16,.025),'#e8c25a',0,.32,0,1.57],[cone(.03,.09,4),'#e8c25a',0,.36,.15]]:[])]));
 const arm=memo('a'+k,()=>merge([[box(.12*b,.32,.13*b),d.robe||d.hood?d.t:sk,0,-.14,0],[box(.1*b,.32,.11*b),sk,0,-.42,0],...(d.helm||d.pad?[[box(.125*b,.16,.13*b),d.pad||BRZ,0,-.42,0]]:[]),[box(.09*b,.1,.12*b),sk,0,-.6,0]]));
 const leg=memo('l'+k,()=>merge([[box(.16*b,.42,.17*b),sk,0,-.2,0],[box(.13*b,.42,.14*b),d.helm?BRZ:sk,0,-.58,0],[box(.15*b,.1,.26*b),'#5a3a22',0,-.8,.04]]));
 const root=R.root=new T.Group();parent.add(root);root.position.y=seat??.86;
 R.body=piv(body,0,0,0,root);R.head=piv(head,0,.68,d.big?.06:0,R.body);R.aL=piv(arm,.29*b,.54,0,R.body);R.aR=piv(arm,-.29*b,.54,0,R.body);
 if(!d.noleg){R.lL=piv(d.robe?null:leg,.12*b,0,0,root);R.lR=piv(d.robe?null:leg,-.12*b,0,0,root)}
 R.hand=new T.Group();R.hand.position.set(0,-.6,.03);R.hand.rotation.x=1.57;R.aR.add(R.hand);R.w=d.w;if(d.w)R.hand.add(itemMesh(d.w));
 if(d.w=='arc'){R.hand.rotation.set(0,0,0);R.hand.children[0].rotation.set(0,-1.57,0)}
 if(d.w=='fronde')R.hand.rotation.x=0;
 if(d.sh){const s=piv(memo('s'+k,()=>merge(shield(...d.sh))),.09,-.45,.12,R.aL);s.scale.setScalar(d.shs);s.rotation.y=.35}
 R.seat=seat!=null;R.base=root.position.y;return R;
}
const Q={
 chevre:{L:.95,W:.4,Hh:.42,y:.72,c:'#efe6d4',c2:'#c9b48f',lg:.62},sanglier:{L:1.2,W:.56,Hh:.6,y:.66,c:'#5c4433',c2:'#3c2c22',lg:.46},loup:{L:1.15,W:.36,Hh:.42,y:.78,c:'#77787c',c2:'#4f5157',lg:.66},
 centaure:{L:1.5,W:.55,Hh:.6,y:1.15,c:'#8f5a33',c2:'#4a2c1a',lg:.95},cheval:{L:1.55,W:.55,Hh:.6,y:1.15,c:'#e6dfd2',c2:'#8b8174',lg:.95},griffon:{L:1.5,W:.6,Hh:.62,y:1.05,c:'#c99b55',c2:'#f1e8d4',lg:.85}
};
function quad(k,parent){
 const d=Q[k],R={k:'q',g:parent,k2:k},root=R.root=new T.Group();parent.add(root);R.base=root.position.y=d.y;
 const L=d.L,W=d.W,h=d.Hh;
 const bd=[[lump(.5,.08),d.c,0,0,0,0,0,0,W*1.02,h,L],[lump(.5,.08),d.c,0,.03,L*.28,0,0,0,W*1.1,h*1.08,L*.5]];
 if(k=='sanglier')bd.push([box(.1,.16,L*.8),d.c2,0,h*.5,.05]);if(k=='centaure'||k=='cheval')bd.push([cyl(.06,.02,.8,5),d.c2,0,-.1,-L*.55,.35]);if(k=='chevre')bd.push([cone(.06,.18,5),d.c2,0,.14,-L*.5,-.7]);
 if(k=='griffon')bd.push([cyl(.035,.05,.9,5),d.c,0,.02,-L*.72,1.9],[ico(.12,0),'#7a4a28',0,.18,-L*.99],[lump(.4,.2),d.c2,0,.12,L*.42,0,0,0,W*1.5,h*1.5,.8]);if(k=='cheval')bd.push([box(W*1.06,.08,.55),'#365f94',0,h*.46,-.02],[box(W*1.12,.3,.5),'#365f94',0,h*.3,-.02]);
 R.body=piv(memo('qb'+k,()=>merge(bd)),0,0,0,root);
 const hd={
  chevre:()=>[[box(.15,.36,.17),d.c,0,.12,.02,.5],[box(.17,.19,.32),d.c,0,.34,.2,.25],[cone(.035,.3,5),'#8b7a5e',.06,.55,.04,-.7],[cone(.035,.3,5),'#8b7a5e',-.06,.55,.04,-.7],[box(.12,.05,.05),d.c2,.13,.38,.08],[box(.12,.05,.05),d.c2,-.13,.38,.08],[cone(.04,.16,4),d.c2,0,.16,.3,Math.PI]],
  sanglier:()=>[[box(.4,.42,.42),d.c,0,0,.12],[box(.22,.2,.32),d.c2,0,-.08,.42],[cone(.03,.18,4),'#f1e6d2',.12,0,.52,.2],[cone(.03,.18,4),'#f1e6d2',-.12,0,.52,.2],[cone(.07,.16,4),d.c2,.14,.26,.06],[cone(.07,.16,4),d.c2,-.14,.26,.06],[ico(.03,0),'#ffb24a',.14,.08,.33],[ico(.03,0),'#ffb24a',-.14,.08,.33]],
  loup:()=>[[box(.2,.3,.3),d.c2,0,.06,-.02,.6],[box(.25,.24,.27),d.c,0,.22,.15],[box(.13,.12,.24),d.c,0,.16,.37],[ico(.035,0),'#1c1512',0,.2,.5],[cone(.055,.16,4),d.c2,.08,.41,.08],[cone(.055,.16,4),d.c2,-.08,.41,.08],[ico(.025,0),'#ffd24a',.08,.27,.285],[ico(.025,0),'#ffd24a',-.08,.27,.285]],
  cheval:()=>[[box(.2,.72,.28),d.c,0,.28,.06,.5],[box(.2,.22,.5),d.c,0,.66,.36,.45],[box(.06,.74,.14),d.c2,0,.36,-.12,.5],[cone(.04,.12,4),d.c,.06,.82,.16],[cone(.04,.12,4),d.c,-.06,.82,.16]],
  griffon:()=>[[lump(.3,.15),d.c2,0,.25,.08,0,0,0,.85,1.5,.9],[lump(.2,.1),d.c2,0,.68,.18],[cone(.09,.3,5),'#f0a92e',0,.63,.44,1.75],[ico(.035,0),'#1c1512',.13,.72,.31],[ico(.035,0),'#1c1512',-.13,.72,.31],[cone(.05,.2,4),'#c9b48f',.1,.88,.06,-.4],[cone(.05,.2,4),'#c9b48f',-.1,.88,.06,-.4]]}[k];
 if(hd)R.head=piv(memo('qh'+k,()=>merge(hd())),0,h*.3,L*.46,root);
 const lg=memo('ql'+k,()=>merge([[box(W*.26,d.lg*.55,W*.32),d.c,0,-d.lg*.2,0],[box(W*.18,d.lg*.5,W*.2),k=='griffon'?'#f0a92e':d.c2,0,-d.lg*.68,0],[box(W*.22,.09,W*.32),k=='griffon'?'#8a5a1e':'#2e2420',0,-d.lg*.95,.03]]));
 const ly=d.lg-d.y;R.legs=[[1,1],[-1,1],[1,-1],[-1,-1]].map(([a,b])=>piv(lg,a*W*.32,ly,b*L*.33,root));
 if(k=='loup')R.tail=piv(memo('qt',()=>merge([[lump(.12,.2),d.c2,0,0,-.25,0,0,0,.8,.8,2.6]])),0,.08,-L*.45,root);
 if(k=='griffon'){const w=memo('gw',()=>{const a=[[box(1.1,.08,.22),'#a87634',.55,0,.1]];for(let i=0;i<7;i++)a.push([box(.24,.03,.75-Math.abs(i-3)*.03+i*.06),i%2?'#f1e8d4':'#d8bd88',.2+i*.24,-.02+i*.004,-.3-i*.02,0,i*.05]);return merge(a)});R.wL=piv(w,W*.45,h*.45,.15,root);R.wR=piv(w,-W*.45,h*.45,.15,root);R.wR.scale.x=-1}
 return R;
}
export function makeUnit(k){
 const g=new T.Group();let R;
 if(k=='centaure'){R=quad('centaure',g);HUM.centaure=HUM.centaure||{t:'#b57a4c',t2:'#8f5a33',skin:'#b57a4c',hair:'#3a2218',beard:1,w:'arc',quiver:1,noleg:1,band:'#d9b23c'};const s=new T.Group();s.position.set(0,.3,.62);R.root.add(s);R.rider=human('centaure',s,0)}
 else if(k=='cavalier'){R=quad('cheval',g);const s=new T.Group();s.position.set(0,.34,-.05);R.root.add(s);R.rider=human('cavalier',s,0);R.rider.lL.rotation.set(-1.1,0,.45);R.rider.lR.rotation.set(-1.1,0,-.45)}
 else R=Q[k]?quad(k,g):habille(human(k,g),k);
 R.ph=Math.random()*6;return R;
}
// pose : v = vitesse au sol, atk = avancement 0..1 de l'attaque (ou -1), dn = à terre
export function pose(R,dt,v,atk,dn,air,shot){
 if(R.anime){const t=dn?-1.45:0;R.tl=(R.tl||0)+(t-(R.tl||0))*Math.min(1,dt*6);R.root.rotation.x=R.tl;R.root.position.y=R.base*(1-Math.abs(R.tl)*.55);R.anime(dt,v,atk,dn,air,shot);return}
 R.ph+=dt*(R.k=='q'?3+v*1.35:2.2+v*1.75);const s=Math.sin(R.ph),a=Math.min(1,v/4.5),m=R.k=='q'?R.rider:R,br=Math.sin(R.ph*.5)*.02;
 const t=dn?(R.k=='q'?1.45:-1.45):0;R.tl=(R.tl||0)+(t-(R.tl||0))*Math.min(1,dt*6);
 if(R.k=='q'){R.root.rotation.z=R.tl;R.root.position.y=R.base*(1-Math.abs(R.tl)*.42)+Math.abs(s)*.06*a}else{R.root.rotation.x=R.tl;R.root.position.y=R.base*(1-Math.abs(R.tl)*.55)+Math.abs(Math.cos(R.ph))*.05*a}
 if(R.k=='q'){const w=.75*a;R.legs[0].rotation.x=s*w;R.legs[3].rotation.x=s*w;R.legs[1].rotation.x=-s*w;R.legs[2].rotation.x=-s*w;if(R.head)R.head.rotation.x=(atk>=0?Math.sin(atk*Math.PI)*.7:0)+br*3+Math.abs(s)*.08*a;if(R.tail)R.tail.rotation.y=s*.3;
  if(R.wL){const f=air?Math.sin(R.ph*1.6)*.55+.15:.0,y=air?0:1.15;R.wL.rotation.set(0,y,air?f:.55);R.wR.rotation.set(0,-y,air?-f:-.55)}}
 if(m){if(m.lL&&!m.seat){m.lL.rotation.x=s*.8*a;m.lR.rotation.x=-s*.8*a}m.aL.rotation.x=-s*.6*a-.12;let r=s*.5*a-.25,z=0;
  if(m.w=='arc'||shot){r=-.35;if(atk>=0){r=-1.55;m.aL.rotation.x=-1.4;m.aL.rotation.z=-.35*(1-atk)}else m.aL.rotation.z=0}
  else if(atk>=0){if(m.w=='lance'||m.w=='lanceb'){r=-1.35+Math.sin(atk*6.28-1)*.35}else{r=atk<.35?-.3-atk/.35*2.5:-2.8+(atk-.35)/.65*2.5;z=(atk<.5?-.1:.25)}}
  else if(m.sh)m.aL.rotation.x=-.8;m.aR.rotation.x=r;m.aR.rotation.z=z;m.body.rotation.y=atk>=0?Math.sin(atk*6.28)*.3:0;m.body.rotation.x=a*.1;m.head.rotation.y=Math.sin(R.ph*.13)*.15*(1-a)}
}
export function hold(R,k){const h=R.hand;while(h.children.length)h.remove(h.children[0]);R.w=k;if(!k)return;const m=itemMesh(k);h.rotation.set(1.57,0,0);if(k=='arc'){h.rotation.set(0,0,0);m.rotation.y=-1.57}if(k=='fronde')h.rotation.x=0;h.add(m)}

// ---- constructions
const planks=(w,h,d,c,x=0,y=0,z=0)=>{const n=Math.round(w/.5),a=[];for(let i=0;i<n;i++)a.push([box(w/n-.03,h,d),i%2?c:BOISC,x-w/2+(i+.5)*w/n,y,z]);return a};
const flam=(y,s=1)=>[[cone(.2*s,.6*s,6),'#ff7a1f',0,y+.25*s,0],[cone(.13*s,.75*s,5),FEU,.04,y+.3*s,.03],[cone(.08*s,.4*s,5),'#ffe28a',-.05,y+.18*s,.06]];
// fût cannelé
function fut(a,b,h){const g=new T.CylinderGeometry(a,b,h,60,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z);if(r<.01)continue;const w=Math.atan2(z,x),k=1-.055*Math.abs(Math.sin(w*10));p.setX(i,x*k);p.setZ(i,z*k)}return g}
const chap=y=>[[cyl(.62,.5,.18,24),MARB,0,y,0],[cyl(.7,.62,.12,24),'#e9e0cf',0,y+.15,0],[box(1.5,.24,1.5),MARB,0,y+.33,0],[box(1.66,.1,1.66),'#e2d8c3',0,y+.5,0]];
export const BG={
 feu:()=>[...[0,1,2,3,4,5,6,7].map(i=>[lump(.17,.3),PIER,Math.cos(i*.785)*.55,.1,Math.sin(i*.785)*.55]),[cyl(.08,.08,.9),BOIS,0,.18,0,1.3,.3],[cyl(.08,.08,.9),BOIS,0,.18,0,1.3,2.2],[cyl(.08,.08,.9),BOIS,0,.18,0,1.3,4.2],...flam(.2)],
 paillasse:()=>[[box(.95,.14,1.9),'#cdb560',0,.08,0],[box(.8,.05,1.2),'#2f8f9d',0,.17,-.25],[box(.6,.12,.35),'#efe6d4',0,.2,.7]],
 coffre:()=>[[box(1.1,.55,.7),BOIS,0,.3,0],[cyl(.35,.35,1.1,10),BOISC,0,.57,0,0,0,1.57],[box(.08,.8,.74),BRZ,.35,.42,0],[box(.08,.8,.74),BRZ,-.35,.42,0],[box(.16,.2,.06),'#efbe5c',0,.52,.37]],
 etabli:()=>[[box(2,.12,.95),BOISC,0,.92,0],...[[-.85,-.35],[.85,-.35],[-.85,.35],[.85,.35]].map(p=>[box(.13,.9,.13),BOIS,p[0],.45,p[1]]),[box(1.7,.08,.7),BOIS,0,.3,0],[box(.4,.05,.3),'#9a6236',-.5,1,.1,0,.3],[cyl(.03,.03,.5),BOIS,.4,1.02,0,1.57,.6],[box(.12,.1,.2),PIER,.52,1.03,.18,0,.6],[cyl(.1,.08,.2),CUI,.75,1.08,-.2]],
 etendard:()=>[[cyl(.4,.5,.25,8),PIER,0,.12,0],[cyl(.05,.07,4.4),BOIS,0,2.3,0],[ico(.12,0),BRZ,0,4.55,0],[cyl(.03,.03,1.4),BOIS,0,4.1,0,0,0,1.57],[box(1.2,1.7,.04),'#2f8f9d',0,3.2,.05],[box(1.2,.14,.05),'#f2b632',0,2.42,.05],[tor(.3,.05),'#f7f1df',0,3.35,.09],[box(.06,.85,.03),'#f7f1df',0,3.3,.09]],
 tente:()=>[[box(2.6,.06,2.9),'#d9c69c',-.72,.98,0,0,0,.92,.95],[box(2.6,.06,2.9),'#e8dabb',.72,.98,0,0,0,-.92,.95],[cyl(.05,.05,3.1),BOIS,0,2,0,1.57],[cyl(.05,.05,2),BOIS,0,1,1.4],[cyl(.05,.05,2),BOIS,0,1,-1.4],[box(1.6,.08,2),'#b63f34',0,.05,0]],
 forge:()=>[[box(1.7,.9,1.4),PIER,0,.45,0],[box(1.2,1,1),'#847d73',0,1.3,-.1],[cyl(.28,.42,1.2,8),'#756f66',0,2.3,-.15],[box(.7,.5,.1),'#1c1512',0,1.15,.42],[box(.55,.3,.12),'#ff7a1f',0,1.06,.43],[box(.5,.12,.25),'#4f5157',.4,.98,.62],[lump(.2,.3),FEU,0,1.05,.4]],
 autel:()=>[[box(1.8,.25,1.3),MARB,0,.12,0],[box(1.3,.7,.85),'#e2d8c3',0,.6,0],[box(1.6,.15,1.1),MARB,0,1.02,0],[cyl(.3,.18,.2,9),BRZ,0,1.2,0],...flam(1.25,.6)],
 sol:()=>[...planks(3,.14,3,'#96683d',0,-.07),[box(2.9,2,2.9),'#847d73',0,-1.15,0]],
 mur:()=>[...planks(3,2.9,.14,'#96683d',0,1.45),[box(3,.16,.22),BOIS,0,.3,0],[box(3,.16,.22),BOIS,0,2.6,0]],
 porte:()=>[[box(.75,2.9,.16),'#96683d',-1.12,1.45,0],[box(.75,2.9,.16),'#96683d',1.12,1.45,0],[box(1.5,.6,.16),BOISC,0,2.6,0],[box(3,.14,.22),BOIS,0,2.84,0]],
 battant:()=>[...planks(1.46,2.26,.1,'#8a5e36',.73,1.14),[box(1.4,.12,.16),BRZ,.73,.5,0],[box(1.4,.12,.16),BRZ,.73,1.8,0],[tor(.09,.02),'#efbe5c',1.25,1.15,.09]],
 toit:()=>[...planks(3.2,.12,3.2,'#b98a4e',0,.06),[box(3.3,.16,.16),BOIS,0,.02,1.55],[box(3.3,.16,.16),BOIS,0,.02,-1.55]],
 palissade:()=>{const a=[];for(let i=0;i<7;i++){const x=-1.29+i*.43;a.push([cyl(.2,.22,3.4,6),i%2?'#7a5230':'#8a5e36',x,.9,0],[cone(.2,.45,6),'#c49a64',x,2.82,0])}a.push([box(3,.12,.1),BOIS,0,1.9,.2]);return a},
 sac:()=>[[lump(.35,.15),'#b07a4a',0,.32,0,0,0,0,1,1.05,.9],[cyl(.08,.15,.16),'#8a5a34',0,.7,0],[tor(.1,.03),'#e2cf9f',0,.66,0,1.57]],
 // décor des lieux
 colonne:()=>[[box(1.6,.22,1.6),MARB,0,.11,0],[cyl(.7,.74,.14,24),'#e2d8c3',0,.29,0],[fut(.47,.57,5),'#e9e0cf',0,2.85,0],...chap(5.42)],
 ruine:()=>[[box(1.6,.22,1.6),MARB,0,.11,0],[cyl(.7,.74,.14,24),'#e2d8c3',0,.29,0],[fut(.53,.57,1.9),'#e9e0cf',0,1.3,0],[lump(.5,.3,2),'#d9cfbb',.05,2.2,0,.2,0,.3,1,.45,1],[lump(.3,.35,2),'#e2d8c3',1.1,.15,.7],[lump(.22,.35,2),'#d9cfbb',-.95,.1,1]],
 couche:()=>[[fut(.5,.56,3.4),'#e2d8c3',0,.42,0,1.57,0,.1],[lump(.32,.35,2),'#e2d8c3',.9,.12,1.6],[lump(.24,.35,2),'#d9cfbb',-.7,.1,-1.7]],
 dalle:()=>[[cyl(13,13.4,.5,28),'#d9cfbb',0,0,0],[cyl(9,9,.54,28),'#eae1cf',0,.02,0],[cyl(3.2,3.2,.6,20),'#c9ab6a',0,.02,0]],
 socle:()=>[[cyl(1.5,1.7,.4,10),MARB,0,.2,0],[box(1.6,.9,1.1),'#e2d8c3',0,.8,0],[box(1.9,.18,1.4),MARB,0,1.32,0],[ico(.1,0),BRZ,.6,1.46,0],[ico(.1,0),BRZ,0,1.46,0],[ico(.1,0),BRZ,-.6,1.46,0]],
 tentep:()=>[[cone(2.05,2.45,16),'#6b4a3a',0,1.2,0],[tor(1.99,.05),'#c79a62',0,.12,0,1.57],[tor(1.05,.04),'#c79a62',0,1.25,0,1.57],[cone(.42,.5,12),'#3a2a22',0,2.42,0],...[0,1,2,3,4].map(i=>[cyl(.03,.035,1.1,6),BOIS,Math.cos(i*1.26)*.14,2.65,Math.sin(i*1.26)*.14,Math.sin(i*1.26)*.35,0,-Math.cos(i*1.26)*.35]),[box(.85,1.35,.07),'#1c1512',0,.62,1.5,-.66],[box(.42,1.4,.06),'#cdb98a',-.6,.66,1.5,-.66,0,.12],[box(.16,.16,.05),'#a3322c',.75,1.25,1.0,-.66,.6],...[0,1,2,3,4,5].map(i=>[lump(.16,.3),PIER,Math.cos(i*1.05+.5)*2.12,.06,Math.sin(i*1.05+.5)*2.12])],
 pique:()=>[[cyl(.05,.07,3),BOIS,0,1.5,0],[box(.9,1.1,.04),'#7a2f2a',.45,2.3,0],[ico(.16,1),'#e9ddc0',.45,2.4,.04]],
 barque:()=>[[box(1.4,.2,4),'#6d4a30',0,.3,0],[box(.15,.7,4.2),'#8a5e36',.75,.6,0,0,0,-.2],[box(.15,.7,4.2),'#8a5e36',-.75,.6,0,0,0,.2],[cone(.8,1.4,4),'#7a5230',0,.6,2.5,1.57,.78],[cyl(.06,.07,3.6),BOIS,0,2,0],[box(2.4,1.9,.05),'#7a2f2a',0,2.7,.1]],
 epave:()=>{const a=[],W=z=>1.15*Math.sqrt(Math.max(.02,1-Math.pow(Math.abs(z)/3.3,2.6))),c=['#7d6a52','#8d785d','#75502e'],T1=.24; // coque couchée : quille, membrures, bordés manquants
  a.push([box(.16,.2,6.4),'#6d4a30',0,-.08,0],[box(.14,1.3,.16),'#6d4a30',0,.5,3.15,.35],[box(.14,1,.16),'#6d4a30',0,.35,-3.15,-.3]);
  for(let i=0;i<9;i++){const z=-2.6+i*.65,w=W(z);for(const s of[-1,1]){const h=s<0&&i>4?.55:1;a.push([box(.09,.62,.1),'#75502e',s*w*.42,.12,z,0,0,s*-1.05],[box(.09,.75*h,.1),'#75502e',s*w*.86,.3+.36*h,z,0,0,s*-.22])}}
  for(const s of[-1,1])for(let r=0;r<5;r++)for(let i=0;i<8;i++){if(s<0&&r>2&&i>3||(i*7+r*5+(s>0?1:4))%6==0&&r>0)continue;const z=-2.28+i*.65,w=(W(z-.32)+W(z+.32))/2,q=r/4,ang=Math.atan2(W(z+.32)-W(z-.32),.65);a.push([box(.05,.27,.69),c[(i+r)%3],s*w*(.45+.55*Math.sin(.35+q*1.25)),.04+q*1.02,z,0,s*ang,s*(-1.15+q*1.05)])}
  for(let i=0;i<4;i++)a.push([box(1.7*W(-1.9+i*.55),.06,.4),c[i%3],0,.42,-1.9+i*.55]);
  a.push([cyl(.08,.12,3.4),'#7d6a52',.5,1.35,.6,.35,0,-.75],[cyl(.05,.06,2.2),'#8d785d',1.7,.35,1.9,1.5,0,.9],[box(.04,1.5,1.9),'#e4d9bf',1.5,.75,.5,0,.2,-1.1],[tor(.2,.045),'#c79a62',-1.5,-.02,1.2,1.57],[tor(.15,.04),'#c79a62',-1.48,.05,1.22,1.57],[cyl(.24,.2,.6,12),'#b5652f',-1.7,.12,-.9,1.4,0,.5],[cyl(.1,.13,.16,10),'#b5652f',-1.55,.15,-.55,1.4,0,.5]);
  return a.map(p=>{const m=new T.Matrix4().makeRotationZ(T1).multiply(new T.Matrix4().compose(new V3(p[2]||0,p[3]||0,p[4]||0),new T.Quaternion().setFromEuler(new T.Euler(p[5]||0,p[6]||0,p[7]||0)),new V3(1,1,1))),o=new V3(),q=new T.Quaternion(),k=new V3();m.decompose(o,q,k);const e=new T.Euler().setFromQuaternion(q);return [p[0],p[1],o.x,o.y+.12,o.z,e.x,e.y,e.z]})}

};
export const buildGeo=k=>memo('B'+k,()=>merge(BG[k]()));
export function buildMesh(k){const m=new T.Mesh(buildGeo(k),VMAT);m.castShadow=m.receiveShadow=true;return m}
