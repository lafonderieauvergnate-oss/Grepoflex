// Modèles 3D construits par le code : décor, objets tenus, personnages, créatures, bâtiments.
import {PIECES,NUANCES} from './data.js';
import * as T from '../lib/three.module.js';
import {habille} from './perso.js';
import {pelage,aBete,lieu,arme} from './bete.js';
import {VMAT,DE,ECH} from './matieres.js';
import {nodeParts,lisse} from './flore.js';
import {BAT,toitGeo,SEUL} from './batis.js';
import {serpent,anime,SERP} from './serpent.js';
export {VMAT};export {chargeMatieres} from './matieres.js';
const C=new T.Color(),V3=T.Vector3;
// assemble des morceaux [géométrie, couleur, x,y,z, rx,ry,rz, sx,sy,sz] en une seule géométrie colorée
export function merge(parts,jit=0){
 let n=0;const gs=parts.map(p=>{let g=p[0];g=g.index?g.toNonIndexed():g.clone();const m=new T.Matrix4().compose(new V3(p[2]||0,p[3]||0,p[4]||0),new T.Quaternion().setFromEuler(new T.Euler(p[5]||0,p[6]||0,p[7]||0)),new V3(p[8]??1,p[9]??p[8]??1,p[10]??p[8]??1)),S=[p[8]??1,p[9]??p[8]??1,p[10]??p[8]??1],l=g.attributes.position.array.slice();for(let i=0;i<l.length;i++)l[i]*=S[i%3];g.applyMatrix4(m);n+=g.attributes.position.count;return [g,l]});
 const P=new Float32Array(n*3),K=new Float32Array(n*3),N=new Float32Array(n*3),M=new Float32Array(n*3);let o=0,seed=1;
 gs.forEach(([g,l],i)=>{const a=g.attributes.position.array,hex=parts[i][1].toLowerCase(),ty=/^#(ff7a1f|ffb13b|ffe28a)$/.test(hex)?10:DE.get(hex)||0,e=ECH[ty]||1,vt=parts[i][11];P.set(a,o);C.set(hex);
  // projection de la matière : le fil suit le grand axe de la pièce
  const mn=[9,9,9],mx=[-9,-9,-9];for(let q=0;q<l.length;q++){mn[q%3]=Math.min(mn[q%3],l[q]);mx[q%3]=Math.max(mx[q%3],l[q])}const D=[0,1,2].map(q=>mx[q]-mn[q]),L=D.indexOf(Math.max(...D)),du=(i*.37)%1,dv=(i*.61)%1;
  const T3=[];for(let v=0;v<a.length;v+=3)T3.push(new V3(a[v],a[v+1],a[v+2]));const Q=lisse(T3,.56);
  for(let v=0;v<a.length;v+=9){seed=(seed*16807)%2147483647;const j=1+(seed/2147483647-.5)*(jit||(ty?.02:.07));
   const x1=l[v+3]-l[v],y1=l[v+4]-l[v+1],z1=l[v+5]-l[v+2],x2=l[v+6]-l[v],y2=l[v+7]-l[v+1],z2=l[v+8]-l[v+2],f=[Math.abs(y1*z2-z1*y2),Math.abs(z1*x2-x1*z2),Math.abs(x1*y2-y1*x2)];let ax=f.indexOf(Math.max(...f)),V=ty==12&&ax!=1?1:ax==L?(L+1)%3:L,U=3-ax-V;
   for(let q=0;q<9;q+=3){K[o+v+q]=C.r*j;K[o+v+q+1]=C.g*j;K[o+v+q+2]=C.b*j;const w=Q[(v+q)/3];N[o+v+q]=w.x;N[o+v+q+1]=w.y;N[o+v+q+2]=w.z;M[o+v+q]=l[v+q+U]*e+du;M[o+v+q+1]=l[v+q+V]*e+dv;M[o+v+q+2]=ty+(vt?.42*Math.min(.99,vt(a[v+q+1])):0)}}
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
export function nodeMs(k,v=0,loin=false){return memo('n'+k+v+loin,()=>k=='veinec'?[...nodeParts('veine','#d9763a',loin),{g:merge(cristaux('#d97b3e','#46ac90')),m:VMAT}]:k=='veinee'?[...nodeParts('veine','#fff',loin),{g:merge(cristaux('#dfe6ea','#a9b6c2')),m:VMAT}]:PLUS2[k]?PLUS2[k](v,loin):nodeParts(k,v,loin))}
// nœuds de la deuxième île : la neige sur les sapins, les éclats d'obsidienne, les fumerolles de soufre
const eclats=(c1,c2,n,h0)=>{const L=[];for(let i=0;i<n;i++){const a=i*2.4,d=.25+.7*Math.sqrt(i/n),h=h0*(1.2-d*.6)*(.8+(i*37%10)/25);L.push([cone(.2+h*.08,h,4),i%3?c1:c2,Math.cos(a)*d,.55+h*.3,Math.sin(a)*d,Math.sin(a)*.5*d,a,-Math.cos(a)*.5*d])}return L};
const PLUS2={
 sapin:(v,l)=>{const H=v?6.4:7.4,L=[],n=l?3:7;for(let j=0;j<n;j++){const q=j/(n-1),y=1.35+q*(H-1.9),R=(1.35-1.12*q);for(let i=0;i<(l?3:5);i++){const a=i*6.283/(l?3:5)+j*1.1;L.push([lump(.5,.1),i%2?'#eaf1f8':'#dfe9f3',Math.cos(a)*R*.62,y,Math.sin(a)*R*.62,Math.sin(a)*.42,0,-Math.cos(a)*.42,R*.95,.16,R*.8])}}L.push([cone(.16,.6,6),'#eaf1f8',0,H-.1,0]);return[...nodeParts('sapin',v,l),{g:merge(L),m:VMAT}]},
 veinef:(v,l)=>[...nodeParts('roche',31,{l}),{g:merge(cristaux('#9a4a2c','#6d7078')),m:VMAT}],
 obsi:(v,l)=>[...nodeParts('roche',47,{l,c:'#3b3638'}),{g:merge(eclats('#1b1720','#34283f',l?6:13,1.25)),m:VMAT}],
 soufre:(v,l)=>[...nodeParts('roche',53,{l,c:'#8d8462'}),{g:merge(eclats('#e2c62f','#f2e07a',l?6:14,.62)),m:VMAT}]};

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
 arc0:()=>[[tor(.52,.026,2.5),BOIS,-.36,0,0,0,0,-1.25],[cyl(.034,.034,.16,10),'#5a3a22',.158,0,0],[tor(.03,.008),'#c79a62',-.19,.48,0,1.57],[tor(.03,.008),'#c79a62',-.19,-.48,0,1.57]],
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
 bolas:()=>[[box(.016,.46,.016),'#c79a62',.07,-.22,0,0,0,.3],[box(.016,.46,.016),'#c79a62',-.07,-.22,.02,0,0,-.3],[box(.016,.5,.016),'#b58a55',0,-.25,-.03,.16],[ico(.062,1),'#99938a',.14,-.45,0],[ico(.062,1),'#857f77',-.14,-.45,.03],[ico(.066,1),'#a59f95',0,-.5,-.07]],
 lait:()=>[[cyl(.13,.17,.3,14),'#b5652f',0,.16,0],[cyl(.09,.13,.12,14),'#a5592a',0,.37,0],[cyl(.11,.09,.04,14),'#c67a45',0,.45,0],[cyl(.085,.085,.012,14),'#fbf6ea',0,.468,0],[tor(.135,.012),'#f0dcb0',0,.27,0,1.57]],
 ecaille:()=>[[.0,.06,0,0],[.2,.05,.1,.5],[-.17,.05,.12,-.6]].map(([x,y,z,r],i)=>[lame([[-.24,0],[-.12,.16],[.1,.17],[.3,0],[.1,-.17],[-.12,-.16]],.05,.02,0),['#2f6b52','#3f8a68','#c79a3a'][i],x,y+.05,z,0,r,1.2]),
 croc:()=>[[cyl(.026,.03,.2),'#5a3a22',0,-.01,0],[tor(.028,.006),'#c79a62',0,.05,0,1.57],[tor(.03,.006),'#c79a62',0,-.05,0,1.57],[ico(.045,1),BRZ,0,-.13,0],[box(.06,.05,.2),BRZ,0,.11,0],[ico(.036,1),'#6fbf5a',.035,.11,0],[ico(.036,1),'#6fbf5a',-.035,.11,0],[lame([[-.07,.13],[.07,.13],[.1,.36],[.09,.58],[.02,.78],[-.13,.95],[-.04,.7],[-.03,.42]],.024,.03,.42),'#f1e6cf'],[lame([[-.02,.72],[.03,.74],[-.13,.955]],.012,-.03,.82),'#8df05a']],
 cuirasse:()=>[[box(.5,.55,.28),'#2f6b52',0,.35,0],...[0,1,2,3].flatMap(j=>[-1.5,-.5,.5,1.5].map(i=>[cone(.085,.17,5),(i+j*2)%4<1?'#c79a3a':'#3f8a68',(i+(j%2?.25:-.25))*.115,.17+j*.13,.15,Math.PI-.18,0,0,1,1,.35])),[ico(.17,1),'#c79a3a',.32,.56,0,0,0,0,1,.7,1.1],[ico(.17,1),'#c79a3a',-.32,.56,0,0,0,0,1,.7,1.1],[box(.53,.08,.31),'#5a3a22',0,.09,0]],
 balle:()=>[[ico(.12,1),'#99938a',0,.1,0],[ico(.12,1),'#b5afa4',.2,.1,.08],[ico(.12,1),'#857f77',.1,.1,-.15],[ico(.12,1),'#a59f95',.1,.27,0]],
 carreau:()=>[[cyl(.03,.03,1.1,6),BOISC,0,.55,0],[cone(.065,.22,6),'#4f5157',0,1.2,0],[box(.16,.26,.012),'#b63f34',0,.16,0],[box(.012,.26,.16),'#b63f34',0,.16,0]],
 fleche:()=>[[cyl(.014,.014,.8,4),BOISC,0,.4,0],[cone(.04,.12,4),'#6e6962',0,.85,0],[box(.09,.14,.01),'#f4efe2',0,.08,0]],flechep:()=>[[cyl(.014,.014,.8,4),BOISC,0,.4,0],[cone(.045,.13,4),'#e8452f',0,.85,0],[box(.09,.14,.01),'#e8452f',0,.08,0]],
 cuir:()=>[[box(.5,.55,.28),'#9a6236',0,.35,0],[box(.18,.2,.3),'#7d4d29',.32,.52,0],[box(.18,.2,.3),'#7d4d29',-.32,.52,0],[box(.52,.07,.3),'#5a3a22',0,.18,0]],panoplie:()=>[[box(.5,.55,.28),BRZ,0,.35,0],[ico(.13,0),'#efbe5c',.13,.48,.1],[ico(.13,0),'#efbe5c',-.13,.48,.1],[box(.16,.16,.32),'#b8812f',.32,.55,0],[box(.16,.16,.32),'#b8812f',-.32,.55,0],[box(.52,.12,.3),'#c9403a',0,.06,0]]
};
Object.assign(IT,{
 longuevue:()=>[[cyl(.05,.045,.3,14),'#8a4a2a',0,.02,0],[cyl(.041,.038,.26,14),BRZ,0,.28,0],[cyl(.034,.031,.22,14),'#efbe5c',0,.5,0],[tor(.05,.01),BRZ,0,-.12,0,1.57],[tor(.047,.01),BRZ,0,.17,0,1.57],[tor(.039,.008),'#b8812f',0,.4,0,1.57],[tor(.035,.009),'#b8812f',0,.61,0,1.57],[cyl(.042,.042,.01,14),'#9fd4e6',0,-.135,0]],
 t_chevre:()=>[[lump(.17,.12,2),'#efe3c8',0,.2,0,0,0,0,.9,1.1,.95],[box(.16,.2,.16),'#e2d3b2',0,.1,.13,-.35],[ico(.035,1),'#2a211b',.085,.24,.13],[ico(.035,1),'#2a211b',-.085,.24,.13],...[-1,1].flatMap(s=>[[tor(.2,.045,3.7,18),'#f2c14e',s*.2,.42,-.06,.25,s*.5,s>0?-1.1:1.1+Math.PI-3.7],...[.5,1.3,2.1].map(a=>[tor(.047,.011),'#c98f2a',s*.2+Math.cos(a)*.2*s,.42+Math.sin(a)*.2,-.05,1.57])])],
 t_sanglier:()=>[[lump(.25,.16,2),'#5b4334',0,.28,-.05,0,0,0,1,1,1],[cyl(.1,.15,.26,12),'#6e5342',0,.2,.22,1.4],[cyl(.095,.1,.04,12),'#c08d78',0,.18,.36,1.4],[ico(.02,1),'#2a211b',.035,.19,.385],[ico(.02,1),'#2a211b',-.035,.19,.385],...[-1,1].flatMap(s=>[[tor(.15,.035,2.3,12),'#f3e8cf',s*.19,.2,.2,0,1.1*s,s>0?-1.7:-.6+Math.PI*.46],[cone(.075,.2,6),'#4a3528',s*.17,.52,-.08,0,0,-s*.4],[ico(.026,1),'#ff9a3c',s*.12,.35,.15]]),[box(.07,.12,.34),'#2f241d',0,.52,-.12]],
 t_loup:()=>[[lump(.24,.14,2),'#3b3d52',0,.3,-.04],[cone(.125,.36,8),'#4a4c64',0,.24,.24,1.62,0,0,1,1,.85],[ico(.04,1),'#15151c',0,.25,.41],[lump(.3,.3,1),'#2c2d3d',0,.2,-.16,0,0,0,1.05,.95,.6],...[-1,1].flatMap(s=>[[cone(.085,.26,5),'#2c2d3d',s*.14,.58,-.06,0,0,-s*.22],[ico(.032,1),'#ffd34d',s*.095,.36,.15],[cone(.02,.1,5),'#f7efdc',s*.055,.14,.3,Math.PI]])],
 t_centaure:()=>[[tor(.23,.05,4.5,20),'#6f7681',0,.3,0,0,0,-.68+Math.PI*1.5-2.25+.68],...[[-.12,.3],[0,0],[.12,-.3]].flatMap(([x,r])=>[[cyl(.017,.017,.85,6),'#4a3a2c',x*.4,.42,.07,0,0,r],[cone(.045,.13,5),'#22242b',x*.4-Math.sin(r)*.47,.42+Math.cos(r)*.47,.07,0,0,r],[box(.1,.16,.012),'#b63f34',x*.4+Math.sin(r)*.36,.42-Math.cos(r)*.36,.07,0,0,r]]),[box(.34,.07,.2),'#5a3a22',0,.035,0]],
 t_griffon:()=>[[box(.3,.08,.2),'#5a3a22',0,.04,0],[cyl(.07,.09,.12,10),BRZ,0,.13,0],...[-2,-1,0,1,2].map(i=>[lame([[0,0],[.075,.2],[.085,.42],[0,.68],[-.06,.44],[-.05,.2]],.02,0,.36),['#8fa6cf','#dfe9f2','#6f86b8','#dfe9f2','#8fa6cf'][i+2],0,.16,i*.012,-i*.33,1.57,0]),...[-1,0,1].map(i=>[cone(.03,.15,6),'#efbe5c',i*.075,.1,.14,2.2])],
 t_cyclope:()=>[[cyl(.19,.23,.1,14),BRZ,0,.05,0],[tor(.2,.035,6.3,20),'#b8812f',0,.34,0],[sph(.2,14,10),'#f4efe2',0,.34,0],[sph(.115,12,8),'#3f8fc4',0,.34,.115,0,0,0,1,1,.75],[sph(.06,10,8),'#101820',0,.34,.175,0,0,0,1,1,.6],[ico(.02,1),'#ffffff',.045,.39,.2],...[-1,1].map(s=>[cone(.045,.2,6),'#efe3c8',s*.17,.58,0,0,0,-s*.5])]});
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
 cyclope:{big:1,t:'#8b6a45',t2:'#6b4e31',skin:'#8fa07c',eye1:1,w:'tronc'},talos:{big:1,t:'#a8793a',t2:'#6b4a22',skin:'#b98a45',helm:1,crest:'#e2571e',pad:'#8a6128',w:'marteau'},minotaure:{big:1,t:'#5a2c25',t2:'#c9a04a',skin:'#6e4630',bull:1,pad:'#b8812f',w:'labrys'}
};
Object.assign(HUM,{villageois:{t:'#cdb98a',t2:'#8f7a52',skin:'#c98d62',hair:'#3a2a1e'},villageoise:{t:'#d8a878',t2:'#a8794e',skin:'#dba57c',hair:'#4a2f1c',long:1,robe:1},chefh:{t:'#2f8f9d',t2:'#e9dfc6',skin:'#dba57c',hair:'#4a2f1c',long:1,crown:1,robe:1,w:'lance'},chefa:{t:'#a3322c',t2:'#2e2723',skin:'#c98d62',helm:1,crest:'#efbe5c',cape:'#a3322c',pad:'#b8812f',w:'lanceb',sh:['#a3322c','#efbe5c'],shs:1.2},chefm:{t:'#8a6a34',t2:'#4a3a26',skin:'#b87a50',hair:'#1e1712',beard:1,pad:'#6e4425',w:'marteau'}});
IT.marteau=()=>[[cyl(.035,.045,1.7,10),'#4a3626',0,.45,0],[box(.3,.32,.62),'#6d7078',0,1.28,0],[box(.33,.1,.65),'#b98a45',0,1.28,0],[box(.27,.27,.04),'#ff7a1f',0,1.28,.32],[box(.27,.27,.04),'#ff7a1f',0,1.28,-.32]];
// deuxième île : le fer reprend les formes du bronze, en gris bleuté
const FERC={[BRZ]:'#7f8791','#f0c468':'#c3cbd6','#eec573':'#b9c2cd','#b8812f':'#5c636d','#efbe5c':'#a9b2bd','#c9403a':'#365f94'},enFer=f=>()=>f().map(p=>FERC[p[1]]?[p[0],FERC[p[1]],...p.slice(2)]:p);
Object.assign(IT,{hachef:enFer(IT.hacheb),piochef:enFer(IT.piocheb),epeef:enFer(IT.epee),lancef:enFer(IT.lanceb),armuref:enFer(IT.panoplie),fer:enFer(IT.bronze),
 minfer:()=>[[lump(.28,.3),'#6d6864',0,.2,0],[ico(.12,0),'#a3482a',.15,.35,.15],[ico(.1,0),'#7d8794',-.12,.3,.2],[ico(.1,0),'#a3482a',0,.12,.3]],
 obsi:()=>[[cone(.17,.62,4),'#1b1720',0,.3,0,0,.3,.15],[cone(.12,.46,4),'#3a2d47',.2,.22,.08,0,0,-.4],[cone(.1,.36,4),'#2a2233',-.2,.17,.1,0,.5,.5]],
 soufre:()=>[[lump(.24,.3),'#e2c62f',0,.17,0],[ico(.13,0),'#f2e07a',.2,.14,.12],[ico(.1,0),'#c9a81f',-.2,.12,.08],[ico(.08,0),'#f7ec9a',.02,.36,.06]],
 charbon:()=>[[lump(.22,.35),'#1f1c1d',0,.17,0],[lump(.17,.35),'#2e2a2b',.24,.13,.08],[lump(.15,.35),'#151314',-.2,.12,.12],[ico(.05,0),'#5a5456',.06,.33,.1]],
 fourrure:()=>[[lump(.42,.3,2),'#cfc4b2',0,.12,0,0,0,0,1.2,.3,.95],[lump(.3,.35,2),'#e9e1d2',.04,.2,.02,0,.4,0,1.1,.3,.9],[lump(.16,.3,1),'#a28c70',-.32,.14,.18,0,0,0,1,.4,1]],
 flecheo:()=>[[cyl(.014,.014,.8,4),BOISC,0,.4,0],[cone(.05,.17,4),'#241d2c',0,.87,0],[box(.09,.14,.01),'#8a6bd0',0,.08,0]],
 manteau:()=>[[cone(.42,.72,12),'#7a5a3c',0,.34,0],[box(.18,.3,.28),'#8a6846',.31,.42,0,0,0,.25],[box(.18,.3,.28),'#8a6846',-.31,.42,0,0,0,-.25],[tor(.2,.1),'#e9e1d2',0,.62,0,1.57],[tor(.4,.06),'#e9e1d2',0,.03,0,1.57]],
 lin:()=>[[box(.46,.6,.22),'#f2ead6',0,.34,0],[box(.18,.18,.22),'#f2ead6',.31,.55,0,0,0,.3],[box(.18,.18,.22),'#f2ead6',-.31,.55,0,0,0,-.3],[box(.48,.06,.24),'#2f8f9d',0,.28,0],[box(.48,.05,.24),'#2f8f9d',0,.05,0]],
 coeur:()=>[[lump(.27,.2,2),'#b98a45',0,.32,0,0,0,0,1,1.05,.85],[ico(.17,1),'#ff7a1f',.02,.34,.12],[ico(.1,1),'#ffd34d',.02,.36,.22],[cyl(.06,.08,.2,8),'#8a6128',.12,.6,0,0,0,-.3],[cyl(.045,.06,.16,8),'#8a6128',-.1,.6,0,0,0,.35],[tor(.25,.03),'#8a6128',0,.3,0,1.2]]});
IT.baton=()=>[manche(1.7,.3),[tor(.12,.025),BRZ,0,1.28,0],[ico(.07,1),'#6fe0d2',0,1.28,0]];
IT.tronc=()=>[[cyl(.17,.07,1.5,7),'#6d4a30',0,.55,0],[cyl(.03,.05,.3,5),'#6d4a30',.18,.9,0,0,0,-.9],[cone(.04,.2,4),'#cfc6b4',-.18,1.1,0,0,0,1.57],[cone(.04,.2,4),'#cfc6b4',0,1.15,.18,1.57]];
// double hache : deux lames en croissant, tranchant clair
const crois=(r,e)=>{const s=new T.Shape();s.moveTo(.03,.1);s.quadraticCurveTo(.16,.14,.3*r,.4*r);s.quadraticCurveTo(.47*r,0,.3*r,-.4*r);s.quadraticCurveTo(.16,-.14,.03,-.1);const g=new T.ExtrudeGeometry(s,{depth:e,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1,curveSegments:8});g.translate(0,0,-e/2);return g};
IT.labrys=()=>[manche(1.7,.4),...[-1,1].flatMap(s=>[[crois(1.06,.012),'#f3d183',0,1.02,0,0,s*1.5708,0],[crois(.94,.05),BRZ,0,1.02,0,0,s*1.5708,0]]),[cyl(.055,.055,.3),'#8a5c24',0,1.02,0],[cone(.045,.2),'#f3d183',0,1.32,0],[tor(.045,.012),BRZ,0,.0,0,1.57],[tor(.045,.012),BRZ,0,-.35,0,1.57]];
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
// ---- bêtes faites par le code, en attendant de vrais dessins : mêmes gestes que les autres quadrupèdes
const oeuf=(x,y,z,c,sx,sy,sz,rx=0,ry=0,rz=0)=>[lump(.5,.05),c,x,y,z,rx,ry,rz,sx,sy,sz],deux=f=>[f(1),f(-1)].flat();
const FAUNE={
 taureau:{y:1.02,corps:()=>[oeuf(0,0,-.08,'#4b3022',.82,.86,1.7),oeuf(0,.17,.5,'#432a1e',.86,1,.95),oeuf(0,.05,-.68,'#4b3022',.76,.8,.72),oeuf(0,-.22,.78,'#3a2419',.34,.62,.5),oeuf(0,.3,.86,'#432a1e',.52,.56,.6,.5)],
  tete:[0,.36,1.16],crane:()=>[oeuf(0,.02,.04,'#3a2419',.42,.46,.5),oeuf(0,-.12,.3,'#5a3c2c',.3,.3,.46,.35),oeuf(0,-.2,.48,'#c3a08a',.25,.18,.14),oeuf(0,.23,.02,'#2b1a12',.34,.18,.3),...deux(s=>[[cyl(.05,.075,.3,8),'#e4d7b8',s*.3,.17,-.02,0,0,s*-1.35],[cone(.052,.34,8),'#f3ead2',s*.5,.33,.03,.15,0,s*-.35],oeuf(s*.29,.03,-.08,'#3a2419',.26,.09,.14,0,0,s*-.35),[ico(.034,1),'#120c09',s*.17,.06,.21],[ico(.018,0),'#120c09',s*.06,-.19,.545]])],
  pat:[[.27,-.18,.56],[.25,-.12,-.62]],patte:()=>[oeuf(0,-.05,0,'#432a1e',.27,.6,.34),[cyl(.085,.065,.44,8),'#3a2419',0,-.45,0],oeuf(0,-.34,0,'#3a2419',.17,.18,.17),[cyl(.075,.1,.14,8),'#1d1613',0,-.77,.02]],
  queue:[0,.24,-1.02,()=>[[cyl(.022,.03,.72,6),'#3a2419',0,-.36,-.06,.12],oeuf(0,-.76,-.1,'#1d1410',.11,.22,.11)]]},
 ours:{y:.98,corps:()=>[oeuf(0,0,-.1,'#5d3f29',1.02,.98,1.62),oeuf(0,.2,.42,'#553823',1,1,.92),oeuf(0,.02,-.62,'#5d3f29',.98,.96,.86),oeuf(0,.2,.82,'#553823',.66,.7,.66,.4)],
  tete:[0,.3,1.1],crane:()=>[oeuf(0,.1,.08,'#5d3f29',.54,.5,.52),oeuf(0,-.02,.36,'#b08a63',.27,.24,.38,.12),oeuf(0,.05,.55,'#1d1512',.13,.1,.09),oeuf(0,-.12,.34,'#8f6d4c',.2,.1,.3,.12),...deux(s=>[oeuf(s*.21,.34,.0,'#4b3020',.18,.18,.09),oeuf(s*.21,.33,.035,'#9a7552',.1,.1,.05),[ico(.03,1),'#120c09',s*.13,.16,.31]])],
  pat:[[.33,-.16,.5],[.33,-.12,-.6]],patte:()=>[oeuf(0,-.1,0,'#553823',.36,.72,.42),oeuf(0,-.48,.02,'#4b3020',.27,.5,.28),oeuf(0,-.74,.09,'#4b3020',.3,.17,.42),...[-.09,0,.09].map(x=>[cone(.022,.11,5),'#e8dcc0',x,-.77,.31,1.75])],
  queue:[0,.22,-1.03,()=>[oeuf(0,0,-.03,'#553823',.16,.16,.17)]]},
 aigle:{y:.46,plat:.6,corps:()=>[oeuf(0,.02,0,'#54371f',.3,.34,.62,-.35),oeuf(0,.1,.16,'#5f4027',.29,.33,.34),...[-2,-1,0,1,2].map(i=>[box(.085,.018,.36),i%2?'#efe6d2':'#e2d5b8',i*.055,-.1,-.42,-.22,i*-.13])],
  tete:[0,.26,.22],crane:()=>[oeuf(0,-.02,0,'#efe6d2',.19,.3,.2,.3),oeuf(0,.12,.05,'#f6efdf',.19,.18,.23),oeuf(0,.1,.17,'#f0a92e',.075,.085,.13),[cone(.032,.1,7),'#e39a20',0,.065,.232,2.75],...deux(s=>[[ico(.019,1),'#1c1512',s*.075,.14,.125],[box(.03,.014,.08),'#c9b48f',s*.075,.168,.115,.15]])],
  pat:[[.09,-.1,.03]],patte:()=>[oeuf(0,-.05,0,'#4a2f1a',.12,.22,.14),[cyl(.02,.02,.2,6),'#f0a92e',0,-.22,0],...[-.5,0,.5].map(a=>[cyl(.014,.01,.13,5),'#f0a92e',Math.sin(a)*.06,-.335,Math.cos(a)*.06,1.5,0,-a]),[cyl(.014,.01,.09,5),'#f0a92e',0,-.335,-.045,-1.5]],
  aile:[.13,.13,.06,()=>[oeuf(.3,.0,.03,'#4a2f1a',.66,.07,.2),...[0,1,2,3,4,5,6,7,8].map(i=>[box(.12,.014,.34+i*.022),i%2?'#5f4027':'#3d2716',.08+i*.1,-.004*i,-.17-i*.012,0,i*.085-.05])]]},
 tortue:{y:.86,plat:.2,corps:()=>[[lump(1,.03,3),'#6b7142',0,.0,0,0,0,0,1.16,.92,1.42],[lump(1,.02,3),'#c9b67e',0,-.12,0,0,0,0,1.08,.42,1.32],[tor(1.12,.1),'#8a7f4c',0,-.04,0,1.57,0,0,1.02,1.26,1],...[[0,.86,0,.42],[0,.74,.68,.36],[0,.74,-.68,.36],[.62,.62,.34,.34],[-.62,.62,.34,.34],[.62,.62,-.36,.34],[-.62,.62,-.36,.34]].map(([x,y,z,r],i)=>[cyl(r*.62,r,.16,6),i%2?'#a39a5c':'#928b50',x*1.03,y*1.05,z*1.03,z*.62,0,-x*.75]),oeuf(.5,.72,-.62,'#5f8f3c',.4,.2,.34),oeuf(-.42,.83,-.12,'#6f9b45',.3,.14,.36),[cyl(.012,.018,.3,5),'#5f8f3c',.46,.93,-.58,.1,0,-.15],oeuf(.44,1.09,-.56,'#e8a7b8',.12,.09,.12)],
  tete:[0,-.06,1.32],crane:()=>[oeuf(0,-.02,.1,'#7f8a5a',.36,.34,.72,-.25),oeuf(0,.12,.46,'#8b9664',.42,.38,.5),oeuf(0,.05,.64,'#a3a874',.3,.22,.24),...deux(s=>[[ico(.045,1),'#14110c',s*.17,.2,.58],oeuf(s*.17,.25,.56,'#7f8a5a',.13,.07,.16)])],
  pat:[[.86,-.24,.74],[.82,-.24,-.78]],patte:()=>[oeuf(0,-.16,0,'#7f8a5a',.46,.62,.5),oeuf(0,-.46,.06,'#737d50',.44,.32,.5),...[-.12,0,.12].map(x=>oeuf(x,-.55,.29,'#d8caa0',.09,.09,.12))],
  queue:[0,-.16,-1.36,()=>[[cone(.12,.42,7),'#7f8a5a',0,-.03,-.12,-1.75]]]}
};
Object.assign(FAUNE,{
 elephant:{y:1.62,plat:.3,corps:()=>[oeuf(0,0,-.1,'#8d8680',1.42,1.4,2.1),oeuf(0,.18,.5,'#948d86',1.3,1.3,1.1),oeuf(0,.02,-.85,'#87807a',1.3,1.25,.95),oeuf(0,-.3,0,'#7c756f',1.2,.95,1.7)],
  tete:[0,.42,1.22],crane:()=>[oeuf(0,.05,.1,'#948d86',.86,.9,.8),oeuf(0,.36,.08,'#9b948d',.62,.42,.56),...[0,1,2,3,4,5,6].map(i=>[cyl(.2-i*.021,.18-i*.021,.3,10),i%2?'#8d8680':'#948d86',0,-.14-i*.235,.5+Math.sin(i*.55)*.13-(i>4?(i-4)*-.1:0),.16-i*.07]),
   ...deux(s=>[[cone(.075,.72,9),'#f3ead2',s*.24,-.34,.66,2.1,0,s*-.12],[cyl(.085,.085,.12,9),'#7c756f',s*.23,-.18,.42,2.1],oeuf(s*.62,.05,-.12,'#857e78',.72,.86,.1,0,s*.55,s*.1),oeuf(s*.62,.04,-.075,'#b79a90',.54,.66,.07,0,s*.55,s*.1),[ico(.045,1),'#14100d',s*.36,.16,.36]])],
  pat:[[.42,-.35,.62],[.4,-.35,-.72]],patte:()=>[oeuf(0,-.05,0,'#8d8680',.56,.8,.6),[cyl(.2,.22,.95,11),'#87807a',0,-.62,0],[cyl(.24,.25,.2,12),'#7c756f',0,-1.16,.02],...[-.13,0,.13].map(x=>oeuf(x,-1.2,.2,'#d8ccb8',.11,.11,.1))],
  queue:[0,.2,-1.28,()=>[[cyl(.025,.04,.85,6),'#7c756f',0,-.42,-.06,.12],oeuf(0,-.88,-.1,'#3a3230',.1,.2,.1)]]},
 lion:{y:.92,corps:()=>[oeuf(0,0,-.12,'#c89a55',.62,.68,1.45),oeuf(0,.05,.45,'#c08f4b',.64,.76,.72),oeuf(0,.02,-.66,'#c89a55',.6,.68,.62),oeuf(0,-.2,.05,'#e0c08a',.44,.36,1.1)],
  tete:[0,.3,.86],crane:()=>[oeuf(0,.02,-.1,'#6b3d1f',.86,.94,.5),oeuf(0,-.16,-.02,'#7a4824',.66,.72,.5),oeuf(0,.05,.02,'#84502a',.7,.74,.36),oeuf(0,.08,.2,'#cfa25d',.4,.42,.42),oeuf(0,0,.42,'#e3c593',.25,.2,.26),oeuf(0,.07,.54,'#3a201a',.11,.07,.07),oeuf(0,-.1,.38,'#e8d3ab',.18,.1,.2),...deux(s=>[oeuf(s*.22,.36,.08,'#c08f4b',.15,.16,.08),[ico(.03,1),'#1a120c',s*.1,.15,.385],[ico(.013,0),'#f6c545',s*.105,.16,.41]])],
  pat:[[.22,-.14,.5],[.21,-.12,-.6]],patte:()=>[oeuf(0,-.06,0,'#c08f4b',.26,.58,.32),[cyl(.075,.07,.46,9),'#c89a55',0,-.46,.01],oeuf(0,-.72,.06,'#d3a763',.2,.14,.28)],
  queue:[0,.16,-.94,()=>[[cyl(.022,.032,.5,7),'#c08f4b',0,-.18,-.14,.65],[cyl(.02,.022,.4,7),'#c08f4b',0,-.52,-.26,.05],oeuf(0,-.76,-.26,'#5d3419',.12,.22,.12)]]},
 bouquetin:{y:.82,corps:()=>[oeuf(0,0,-.05,'#9a8468',.5,.56,1.08),oeuf(0,.08,.32,'#a28c70',.48,.56,.5),oeuf(0,-.18,0,'#e3dac8',.36,.26,.8),oeuf(0,.06,-.45,'#9a8468',.46,.5,.42)],
  tete:[0,.36,.6],crane:()=>[oeuf(0,-.12,-.08,'#a28c70',.24,.5,.28,.55),oeuf(0,.12,.08,'#9a8468',.22,.24,.36,.25),oeuf(0,.05,.25,'#c9b99f',.15,.15,.18,.25),oeuf(0,-.1,.17,'#6d5b45',.09,.24,.08,.1),...deux(s=>[[tor(.4,.045,2.2,22),'#5b4c3a',s*.12,-.02,-.22,0,s*1.42,s>0?.35:.35],oeuf(s*.17,.17,-.02,'#9a8468',.17,.08,.09,0,0,s*.3),[ico(.024,1),'#17110c',s*.1,.17,.14]])],
  pat:[[.15,-.16,.32],[.15,-.14,-.42]],patte:()=>[oeuf(0,-.02,0,'#8d785e',.17,.42,.22),[cyl(.04,.035,.5,8),'#7a674f',0,-.4,0],[cyl(.045,.055,.09,8),'#2a221c',0,-.65,.01]],
  queue:[0,.16,-.6,()=>[oeuf(0,0,-.05,'#6d5b45',.1,.16,.12,.4)]]},
 salamandre:{y:.42,plat:.1,corps:()=>[oeuf(0,0,0,'#211a1c',.86,.5,1.9),oeuf(0,.05,.5,'#2a2022',.82,.5,.8),oeuf(0,-.1,0,'#7a2c14',.72,.34,1.7),...[-.7,-.38,-.06,.26,.58].flatMap((z,i)=>[[cone(.09,.34,5),'#ff7a1f',0,.32,z,-.35],oeuf(.24,.19,z+.12,i%2?'#ff8a26':'#ffb43a',.16,.07,.22),oeuf(-.24,.19,z+.05,i%2?'#ffb43a':'#ff8a26',.18,.07,.19)])],
  tete:[0,.02,1.0],crane:()=>[oeuf(0,.02,.14,'#2a2022',.62,.36,.72),oeuf(0,.02,.45,'#211a1c',.46,.26,.4),oeuf(0,-.07,.3,'#c4481a',.48,.12,.7),oeuf(0,.18,.1,'#ff8a26',.18,.06,.3),...deux(s=>[oeuf(s*.22,.16,.24,'#2a2022',.17,.16,.18),[ico(.055,1),'#ffd34d',s*.25,.19,.29],[ico(.024,0),'#120c09',s*.275,.2,.33]])],
  pat:[[.4,-.02,.55],[.4,-.02,-.6]],patte:()=>[oeuf(0,-.02,0,'#2a2022',.3,.26,.3),[cyl(.075,.09,.3,8),'#211a1c',0,-.2,.03],...[-.09,0,.09].map(x=>oeuf(x,-.36,.12,'#ff7a1f',.08,.07,.18))],
  queue:[0,.02,-.86,()=>[oeuf(0,0,-.2,'#211a1c',.46,.3,.7),oeuf(0,-.03,-.66,'#2a2022',.3,.22,.7),oeuf(0,-.05,-1.1,'#7a2c14',.17,.15,.6),oeuf(0,-.04,-1.42,'#ff7a1f',.11,.11,.3)]]}
});
const ROB={};
function faune(k,parent){const d=FAUNE[k],R={k:'q',g:parent,k2:k,simple:1,plat:d.plat},root=R.root=new T.Group(),q=(n,f)=>memo('f'+n+k,()=>merge(f()));parent.add(root);R.base=root.position.y=d.y;
 R.body=piv(q('b',d.corps),0,0,0,root);R.head=piv(q('t',d.crane),...d.tete,root);const p=q('p',d.patte),[a,b]=d.pat;R.legs=[[1,a],[-1,a],[1,b],[-1,b]].map(([s,o])=>o?piv(p,s*o[0],o[1],o[2],root):new T.Group());
 if(d.queue)R.tail=piv(q('q',d.queue[3]),d.queue[0],d.queue[1],d.queue[2],root);if(d.aile){const[x,y,z,f]=d.aile,w=q('a',f);R.wL=piv(w,x,y,z,root);R.wR=piv(w,-x,y,z,root);R.wR.scale.x=-1}
 R.robe=c=>{const m=c?ROB[c]||(ROB[c]=Object.assign(VMAT.clone(),{onBeforeCompile:VMAT.onBeforeCompile,customProgramCacheKey:VMAT.customProgramCacheKey,color:new T.Color(...c)})):VMAT;root.traverse(o=>{if(o.isMesh)o.material=m})};return R}
export function makeUnit(k){
 const g=new T.Group();let R;if(SERP[k])return serpent(k,g);if(FAUNE[k]){R=faune(k,g);R.ph=Math.random()*6;return R}
 if(k=='centaure'&&aBete(k)){R=pelage(quad(k,g),k);arme(R,itemMesh('arc0'));R.ph=0;return R}
 if(k=='centaure'){R=quad('centaure',g);HUM.centaure=HUM.centaure||{t:'#b57a4c',t2:'#8f5a33',skin:'#b57a4c',hair:'#3a2218',beard:1,w:'arc',quiver:1,noleg:1,band:'#d9b23c'};const s=new T.Group();s.position.set(0,.3,.62);R.root.add(s);R.rider=human('centaure',s,0)}
 else if(k=='cavalier'){R=quad('cheval',g);const s=new T.Group();s.position.set(0,.34,-.05);R.root.add(s);R.rider=human('cavalier',s,0);R.rider.lL.rotation.set(-1.1,0,.45);R.rider.lR.rotation.set(-1.1,0,-.45);if(aBete('cheval')){R.sel=s;s.y0=.2;s.position.set(0,.2,.12);habille(R.rider,k)}}
 else R=Q[k]?quad(k,g):habille(human(k,g),k);
 if(R.k=='q')pelage(R,k=='cavalier'?'cheval':k);
 if(R.P&&R.w=='arc')hold(R,'arc');
 R.ph=Math.random()*6;return R;
}
// pose : v = vitesse au sol, atk = avancement 0..1 de l'attaque (ou -1), dn = à terre
const FAUX={x:0,y:0,z:0,yaw:0},plat=()=>0;
export function pose(R,dt,v,atk,dn,air,shot){
 if(R.serp)return anime(R,R.e||FAUX,dt,v,atk,dn,R.sol||plat);
 if(R.bete){const t=dn&&!R.dodo?1.45:0;R.tl=(R.tl||0)+(t-(R.tl||0))*Math.min(1,dt*6);R.root.rotation.z=R.tl;R.root.position.y=R.base*(1-Math.abs(R.tl)*R.plat);R.bete(dt,v,atk,dn,air);if(R.rider?.anime){R.rider.monte=1;pose(R.rider,dt,0,atk,0,0)}return}
 if(R.anime){const t=dn?-1.45:0;R.tl=(R.tl||0)+(t-(R.tl||0))*Math.min(1,dt*6);R.root.rotation.x=R.tl;R.root.position.y=R.base*(1-Math.abs(R.tl)*.55);R.anime(dt,v,atk,dn,air,shot);return}
 R.ph+=dt*(R.k=='q'?3+v*1.35:2.2+v*1.75);const s=Math.sin(R.ph),a=Math.min(1,v/4.5),m=R.k=='q'?R.rider:R,br=Math.sin(R.ph*.5)*.02;
 const t=dn&&!(R.k=='q'&&R.dodo)?(R.k=='q'?R.k2=='tortue'?.25:1.45:-1.45):0;R.co=(R.co||0)+((R.k=='q'&&(R.dodo||R.couche&&v<.15&&atk<0&&!air)?1:0)-(R.co||0))*Math.min(1,dt*3);R.tl=(R.tl||0)+(t-(R.tl||0))*Math.min(1,dt*6);
 if(R.k=='q'){R.root.rotation.z=R.tl;R.root.position.y=R.base*(1-Math.abs(R.tl)*(R.plat??.42)*(R.k2=='tortue'?6:1)*(R.k2=='tortue'?.3:1)-R.co*(R.k2=='aigle'?.3:.42))+Math.abs(s)*.06*a*(R.k2=='tortue'?.3:1)}else{R.root.rotation.x=R.tl;R.root.position.y=R.base*(1-Math.abs(R.tl)*.55)+Math.abs(Math.cos(R.ph))*.05*a}
 if(R.k=='q'){const w=.75*a,c=R.co,F=v=>v*(1-c)*(air?.2:1);R.legs[0].rotation.x=F(s*w)-c*1.35+(air?1.1:0);R.legs[3].rotation.x=F(s*w)+c*1.3;R.legs[1].rotation.x=F(-s*w)-c*1.35+(air?1.1:0);R.legs[2].rotation.x=F(-s*w)+c*1.3;if(R.head)R.head.rotation.x=(atk>=0?Math.sin(atk*Math.PI)*.7:0)+br*3+Math.abs(s)*.08*a;if(R.tail)R.tail.rotation.y=s*.3;
  if(R.wL){const f=air?Math.sin(R.ph*1.6)*.55+.15:.0,ai=R.k2=='aigle',y=air?0:ai?1.42:1.15,z=ai?-.12:.55;R.wL.rotation.set(!air&&ai?.32:0,y,air?f:z);R.wR.rotation.set(!air&&ai?.32:0,-y,air?-f:-z)}}
 if(m){if(m.lL&&!m.seat){m.lL.rotation.x=s*.8*a;m.lR.rotation.x=-s*.8*a}m.aL.rotation.x=-s*.6*a-.12;let r=s*.5*a-.25,z=0;
  if(m.w=='arc'||shot){r=-.35;if(atk>=0){r=-1.55;m.aL.rotation.x=-1.4;m.aL.rotation.z=-.35*(1-atk)}else m.aL.rotation.z=0}
  else if(atk>=0){if(m.w=='lance'||m.w=='lanceb'){r=-1.35+Math.sin(atk*6.28-1)*.35}else{r=atk<.35?-.3-atk/.35*2.5:-2.8+(atk-.35)/.65*2.5;z=(atk<.5?-.1:.25)}}
  else if(m.sh)m.aL.rotation.x=-.8;m.aR.rotation.x=r;m.aR.rotation.z=z;m.body.rotation.y=atk>=0?Math.sin(atk*6.28)*.3:0;m.body.rotation.x=a*.1;m.head.rotation.y=Math.sin(R.ph*.13)*.15*(1-a)}
}
export function hold(R,k){const h=R.hand;while(h.children.length)h.remove(h.children[0]);R.w=k;if(!k)return;const m=itemMesh(R.P&&k=='arc'?'arc0':k);h.rotation.set(1.57,0,0);if(k=='arc'){h.rotation.set(0,0,0);m.rotation.y=-1.57}if(k=='fronde'||k=='bolas')h.rotation.x=0;h.add(m)}

// ---- constructions
const planks=(w,h,d,c,x=0,y=0,z=0)=>{const n=Math.round(w/.5),a=[];for(let i=0;i<n;i++)a.push([box(w/n-.03,h,d),i%2?c:BOISC,x-w/2+(i+.5)*w/n,y,z]);return a};
const flam=(y,s=1)=>[[cone(.2*s,.6*s,6),'#ff7a1f',0,y+.25*s,0],[cone(.13*s,.75*s,5),FEU,.04,y+.3*s,.03],[cone(.08*s,.4*s,5),'#ffe28a',-.05,y+.18*s,.06]];
// fût cannelé
function fut(a,b,h){const g=new T.CylinderGeometry(a,b,h,60,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z);if(r<.01)continue;const w=Math.atan2(z,x),k=1-.055*Math.abs(Math.sin(w*10));p.setX(i,x*k);p.setZ(i,z*k)}return g}
const chap=y=>[[cyl(.62,.5,.18,24),MARB,0,y,0],[cyl(.7,.62,.12,24),'#e9e0cf',0,y+.15,0],[box(1.5,.24,1.5),MARB,0,y+.33,0],[box(1.66,.1,1.66),'#e2d8c3',0,y+.5,0]];
export const BG={
 // harnachement : tapis et selle, bât de la tortue, charrette et ses roues, une prise en main au milieu du dos
 selle:()=>[[box(.74,.05,.72),'#8c3b32',0,0,0],[box(.78,.3,.6),'#8c3b32',0,-.13,0],[box(.8,.05,.62),'#d8b25a',0,-.27,0],[lump(.5,.02),'#7a4a28',0,.05,-.02,0,0,0,.46,.16,.6],[box(.4,.16,.07),'#6b3f22',0,.12,-.29,-.25],[cyl(.035,.045,.16,7),'#6b3f22',0,.13,.27,.2]],
 charrette:()=>[[box(1.3,.08,1.9),'#8d6238',0,.72,-2.35],...[-1,1].flatMap(s=>[[box(.07,.34,1.9),'#9c6f42',s*.64,.92,-2.35],[box(.07,.07,3.2),'#75502e',s*.46,.74,-.9,-.05],[cyl(.05,.05,.3,7),'#5a3a22',s*.72,.55,-2.35,0,0,1.57]]),[box(1.3,.34,.07),'#9c6f42',0,.92,-1.42],[box(1.3,.34,.07),'#9c6f42',0,.92,-3.28],[box(1.1,.06,.09),'#5a3a22',0,.78,.62]],
 roue_c:()=>[[tor(.52,.055),'#6b4526',0,0,0,0,1.57],...[0,1,2,3].map(i=>[box(.05,1,.05),'#8d6238',0,0,0,i*.785]),[cyl(.1,.1,.16,9),'#5a3a22',0,0,0,0,0,1.57]],
 charge:()=>[[lump(.34,.15),'#b07a4a',-.28,1.02,-2,0,0,0,1,1,.9],[lump(.3,.15),'#a06c40',.3,1,-2.1],[cyl(.11,.11,1.1,8),'#8a5e36',.1,.95,-2.75,0,0,1.57],[cyl(.11,.11,1.1,8),'#96683d',-.05,.95,-3,0,0,1.57],[cyl(.11,.11,1.1,8),'#7a5230',.05,1.13,-2.88,0,0,1.57]],
 bat:()=>[-1,1].flatMap(s=>[[cyl(.42,.34,.62,10),'#b98f55',s*1.16,.98,.05,0,0,s*.12],[tor(.42,.05),'#9c7440',s*1.2,1.29,.05,1.57],[box(.95,.05,.12),'#6b3f22',s*.62,1.6,.05,0,0,s*-.62],[lump(.3,.15),s>0?'#b07a4a':'#8d877c',s*1.2,1.3,.05,0,0,0,1,.6,1]]),
 lien:()=>[[tor(.3,.028),'#c79a62',0,.2,0,1.45],[tor(.27,.026),'#b58a55',.02,.29,0,1.7],[ico(.085,1),'#99938a',.33,.12,.05],[ico(.085,1),'#857f77',-.3,.1,.16],[ico(.09,1),'#a59f95',.02,.1,-.34]],
 sac:()=>[[lump(.35,.15),'#b07a4a',0,.32,0,0,0,0,1,1.05,.9],[cyl(.08,.15,.16),'#8a5a34',0,.7,0],[tor(.1,.03),'#e2cf9f',0,.66,0,1.57]],
 // décor des lieux
 tentep:()=>[[cone(2.05,2.45,16),'#6b4a3a',0,1.2,0],[tor(1.99,.05),'#c79a62',0,.12,0,1.57],[tor(1.05,.04),'#c79a62',0,1.25,0,1.57],[cone(.42,.5,12),'#3a2a22',0,2.42,0],...[0,1,2,3,4].map(i=>[cyl(.03,.035,1.1,6),BOIS,Math.cos(i*1.26)*.14,2.65,Math.sin(i*1.26)*.14,Math.sin(i*1.26)*.35,0,-Math.cos(i*1.26)*.35]),[box(.85,1.35,.07),'#1c1512',0,.62,1.5,-.66],[box(.42,1.4,.06),'#cdb98a',-.6,.66,1.5,-.66,0,.12],[box(.16,.16,.05),'#a3322c',.75,1.25,1.0,-.66,.6],...[0,1,2,3,4,5].map(i=>[lump(.16,.3),PIER,Math.cos(i*1.05+.5)*2.12,.06,Math.sin(i*1.05+.5)*2.12])],
 epave:()=>{const a=[],W=z=>1.15*Math.sqrt(Math.max(.02,1-Math.pow(Math.abs(z)/3.3,2.6))),c=['#7d6a52','#8d785d','#75502e'],T1=.24; // coque couchée : quille, membrures, bordés manquants
  a.push([box(.16,.2,6.4),'#6d4a30',0,-.08,0],[box(.14,1.3,.16),'#6d4a30',0,.5,3.15,.35],[box(.14,1,.16),'#6d4a30',0,.35,-3.15,-.3]);
  for(let i=0;i<9;i++){const z=-2.6+i*.65,w=W(z);for(const s of[-1,1]){const h=s<0&&i>4?.55:1;a.push([box(.09,.62,.1),'#75502e',s*w*.42,.12,z,0,0,s*-1.05],[box(.09,.75*h,.1),'#75502e',s*w*.86,.3+.36*h,z,0,0,s*-.22])}}
  for(const s of[-1,1])for(let r=0;r<5;r++)for(let i=0;i<8;i++){if(s<0&&r>2&&i>3||(i*7+r*5+(s>0?1:4))%6==0&&r>0)continue;const z=-2.28+i*.65,w=(W(z-.32)+W(z+.32))/2,q=r/4,ang=Math.atan2(W(z+.32)-W(z-.32),.65);a.push([box(.05,.27,.69),c[(i+r)%3],s*w*(.45+.55*Math.sin(.35+q*1.25)),.04+q*1.02,z,0,s*ang,s*(-1.15+q*1.05)])}
  for(let i=0;i<4;i++)a.push([box(1.7*W(-1.9+i*.55),.06,.4),c[i%3],0,.42,-1.9+i*.55]);
  a.push([cyl(.08,.12,3.4),'#7d6a52',.5,1.35,.6,.35,0,-.75],[cyl(.05,.06,2.2),'#8d785d',1.7,.35,1.9,1.5,0,.9],[box(.04,1.5,1.9),'#e4d9bf',1.5,.75,.5,0,.2,-1.1],[tor(.2,.045),'#c79a62',-1.5,-.02,1.2,1.57],[tor(.15,.04),'#c79a62',-1.48,.05,1.22,1.57],[cyl(.24,.2,.6,12),'#b5652f',-1.7,.12,-.9,1.4,0,.5],[cyl(.1,.13,.16,10),'#b5652f',-1.55,.15,-.55,1.4,0,.5]);
  return a.map(p=>{const m=new T.Matrix4().makeRotationZ(T1).multiply(new T.Matrix4().compose(new V3(p[2]||0,p[3]||0,p[4]||0),new T.Quaternion().setFromEuler(new T.Euler(p[5]||0,p[6]||0,p[7]||0)),new V3(1,1,1))),o=new V3(),q=new T.Quaternion(),k=new V3();m.decompose(o,q,k);const e=new T.Euler().setFromQuaternion(q);return [p[0],p[1],o.x,o.y+.12,o.z,e.x,e.y,e.z]})}

};
Object.assign(BG,BAT);
// ---- deuxième île : ponton, borne de voyageur, pierres dressées, atelier du géant, bateau
const coque=(L,la,ho)=>{const n=22,m=9,P=[],I=[],w=t=>la*Math.pow(Math.max(0,1-Math.pow(Math.abs(t*2-1.04),2.7)),.62),haut=t=>ho+Math.pow(Math.abs(t-.48)*2,3)*1.15*ho;for(let i=0;i<=n;i++){const t=i/n;for(let j=0;j<=m;j++){const a=(j/m-.5)*Math.PI,W=w(t)+.03,h=haut(t);P.push(Math.sin(a)*W,-Math.cos(a)*.62+(1-Math.cos(a))*h,(t-.5)*L)}}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j;I.push(a,a+1,a+m+1,a+1,a+m+2,a+m+1,a,a+m+1,a+1,a+1,a+m+1,a+m+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);const o=g.toNonIndexed();o.computeVertexNormals();return o};
Object.assign(BG,{
 ponton:()=>{const a=[];for(let i=0;i<30;i++)a.push([box(1.9,.08,.4),['#8d6238','#9c6f42','#7a5230'][i*7%3],(i*5%3-1)*.03,.42,-.9+i*.46]);for(const s of[-1,1]){a.push([box(.12,.14,13.7),'#6b4526',s*.72,.32,5.75]);for(const z of[-.8,2.45,5.7,8.95,12.2])a.push([cyl(.12,.14,3.6,9),'#6b4526',s*.98,-.85,z],[cyl(.135,.135,.06,9),'#c79a62',s*.98,.62,z])}
  a.push([tor(.15,.035),'#c79a62',.98,.5,12.2,1.57],[tor(.17,.035),'#b58a55',-.98,.45,8.95,1.57],[cyl(.05,.06,2.2,8),'#6b4526',-.98,1.6,12.2],[box(.5,.05,.05),'#6b4526',-.76,2.6,12.2],[box(.2,.28,.2),'#ffb13b',-.55,2.32,12.2],[box(.26,.05,.26),'#5c636d',-.55,2.49,12.2],[box(.26,.05,.26),'#5c636d',-.55,2.16,12.2],[box(.7,.5,.55),'#9c6f42',.45,.71,-.3,0,.2],[lump(.3,.15),'#b07a4a',.5,1.02,.5]);return a},
 herme:()=>[[box(1.1,.16,1.1),'#d9d1bf',0,.08,0],[box(.8,.16,.8),'#e6dfd0',0,.24,0],[cyl(.3,.24,1.35,4),'#efe9dc',0,.98,0,0,.785],[box(.62,.08,.46),'#d9d1bf',0,1.62,0],[lump(.2,.08,2),'#efe9dc',0,1.9,0,0,0,0,.9,1.15,1],[box(.2,.18,.12),'#d9d1bf',0,1.78,.15],[box(.05,.09,.06),'#e6dfd0',0,1.91,.2],[tor(.2,.03),'#e8c25a',0,2.02,0,1.57],[cone(.06,.26,4),'#e8c25a',.22,2.08,-.02,0,0,-.9],[cone(.06,.26,4),'#e8c25a',-.22,2.08,-.02,0,0,.9],[box(.3,.3,.03),'#2f8f9d',0,1.1,.21]],
 caillou:()=>[[lump(.42,.3,1),'#a59f94',0,.1,0,0,0,0,1.15,.7,1]],
 menhir:()=>[[lump(.7,.22,2),'#9b958a',0,1.35,0,0,0,.04,.95,2.3,.62],[lump(.5,.25,1),'#8b867b',.25,.25,.2,0,0,0,1.2,.6,1]],
 enclume:()=>[[box(1.5,.5,1),'#3b3e44',0,.25,0],[box(.8,.7,.6),'#4a4e55',0,.8,0],[box(2.3,.5,.95),'#5c636d',0,1.35,0],[cone(.36,1.1,9),'#6d757f',1.6,1.38,0,0,0,-1.57],[box(.9,.06,.4),'#ff7a1f',-.3,1.62,0],[box(.3,.04,.3),'#ffd34d',-.2,1.66,0]],
 foyer2:()=>[[cyl(1.7,2,.9,14),'#4a4744',0,.45,0],[tor(1.65,.2),'#5b5652',0,.92,0,1.57],[cyl(1.5,1.5,.1,14),'#ff6a1a',0,.88,0],[lump(.9,.3,2),'#ff9a2e',0,.95,0,0,0,0,1.2,.35,1.2],[lump(.5,.3,1),'#ffd34d',.2,1.12,.1,0,0,0,1.1,.35,1.1]],
 bateau:()=>{const a=[[coque(8.6,1.28,.95),'#7a4f2c']];for(let i=0;i<13;i++){const z=-3+i*.5,w=1.1*Math.pow(Math.max(0,1-Math.pow(Math.abs(z/4.2),2.7)),.62);a.push([box(w*2+.1,.07,.46),['#a37747','#96683d','#b08450'][i%3],0,.33,z])}
  for(const s of[-1,1]){for(const z of[-2.1,-1.05,0,1.05,2.1]){const w=1.24*Math.pow(1-Math.pow(Math.abs(z/4.3),2.7),.62);a.push([cyl(.022,.022,2.5,6),'#d0a86c',s*(w+.95),.42,z-.25,0,s*.12,s*1.22],[box(.26,.03,.62),'#d9b984',s*(w+2.05),.02,z-.38,0,s*.12,s*-.35]);a.push([cyl(.27,.27,.05,14),s*z>0?'#2f8f9d':'#c9403a',s*(w+.1),.82,z+.5,0,0,1.57],[ico(.07,0),BRZ,s*(w+.14),.82,z+.5])}
   a.push([sph(.17,12,8),'#f4efe2',s*.42,.75,3.45,0,s*.45,0,.35,1,1],[sph(.09,10,8),'#1c3f5e',s*.48,.75,3.5,0,s*.45,0,.3,1,1],[cyl(.03,.03,2.4,6),'#d0a86c',s*.95,.5,-3.9,.75]);a.push([box(.4,.03,.6),'#d9b984',s*.95,-.38,-4.7,.75])}
  a.push([cyl(.09,.13,6.4,10),'#8a5e36',0,3.3,.35],[cyl(.06,.06,4.6,8),'#8a5e36',0,5.6,.42,0,0,1.57],[ico(.14,1),'#e8c25a',0,6.55,.35],[tor(.55,.09,2.4,12),'#8a5e36',0,1.75,-4.15,0,1.57,.4],[cone(.11,.5,6),'#e8c25a',0,2.35,-4.5,-.9],[cone(.17,.95,8),BRZ,0,-.05,4.6,1.57],[box(.8,.5,.6),'#9c6f42',-.35,.6,-2.6],[cyl(.24,.2,.62,10),'#b5652f',.5,.65,-2.5]);
  for(const s of[-1,1])a.push([cyl(.012,.012,5.3,4),'#c79a62',s*.62,3.1,-.6,.18,0,s*.24]);return a},
 voile:()=>{const n=8,P=[],C=[];const f=(i,j)=>{const u=i/n-.5,v=j/n;return[u*4.3*(1-.06*v),-v*3.5,(1-4*u*u)*Math.sin(v*2.6+.3)*.85]};for(let i=0;i<n;i++)for(let j=0;j<n;j++){const q=[f(i,j),f(i+1,j),f(i,j+1),f(i+1,j+1)];for(const k of[0,2,1,1,2,3,0,1,2,1,3,2])P.push(...q[k])}const mk=t=>{const L=[];for(let i=0;i<n;i++){if((i==1||i==6)!=t)continue;L.push(...P.slice(i*n*36,(i+1)*n*36))}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(L,3));g.computeVertexNormals();return g};return[[mk(false),'#efe4c9',0,0,0],[mk(true),'#2f8f9d',0,0,0],[tor(.42,.07),'#c9403a',0,-1.6,.98],[ico(.16,1),'#c9403a',0,-1.6,1]]}
});
const banniere=(c,m)=>()=>[[cyl(.05,.07,4.6,8),'#6b4526',0,2.3,0],[ico(.11,1),BRZ,0,4.66,0],[cyl(.035,.035,1.3,6),'#8a5e36',0,4.3,.02,0,0,1.57],[box(1.15,1.9,.03),c,0,3.32,.05],[box(1.15,.13,.04),'#efbe5c',0,2.44,.055],[box(1.15,.1,.04),'#efbe5c',0,4.2,.055],...m,...[0,1,2,3].map(i=>[lump(.17,.3),PIER,Math.cos(i*1.57)*.17,.06,Math.sin(i*1.57)*.17])];
Object.assign(BG,{
 ban_halia:banniere('#2f8f9d',[[lump(.27,.02),'#f4efe2',.05,3.35,.075,0,0,0,1.25,.62,.2],[cone(.17,.24,3),'#f4efe2',-.36,3.35,.08,0,0,-1.57]]),ban_aspis:banniere('#a3322c',[[tor(.32,.05),'#efbe5c',0,3.35,.08],[ico(.13,1),'#efbe5c',0,3.35,.08]]),ban_metalla:banniere('#b5792a',[[box(.09,.8,.04),'#f4efe2',0,3.3,.08,0,0,.7],[box(.6,.12,.05),'#4a4e55',-.25,3.58,.09,0,0,.7]]),
 sechoir:()=>[...[-1.3,1.3].flatMap(x=>[[cyl(.05,.06,2,7),'#7a5230',x,.95,.3,.3],[cyl(.05,.06,2,7),'#7a5230',x,.95,-.3,-.3]]),...[1.85,1.2].flatMap((y,j)=>[[cyl(.03,.03,2.9,6),'#a87a4a',0,y,j*.2,0,0,1.57],...[0,1,2,3,4,5].map(i=>[lump(.17,.04),i%2?'#9fb4bd':'#c4a184',-1.05+i*.42,y-.26,j*.2,0,0,0,.42,1.35,.22])])],
 mannequin:()=>[[cyl(.07,.09,1.9,8),'#6b4526',0,.9,0],[cyl(.05,.05,1.3,7),'#7a5230',0,1.4,0,0,0,1.57],[lump(.33,.12),'#d9c07a',0,1.25,0,0,0,0,.95,1.25,.75],[lump(.2,.1),'#e2cc8a',0,1.88,0],[tor(.3,.03),'#8a5a34',0,1.12,0,1.57],[cyl(.3,.3,.06,16),'#a3322c',-.58,1.32,.16,1.57],[ico(.08,1),BRZ,-.58,1.32,.21]],
 ratelier:()=>[[box(2.2,.1,.14),'#7a5230',0,1.25,0],[box(2.2,.1,.4),'#7a5230',0,.12,0],...[-1.05,1.05].map(x=>[box(.12,1.4,.14),'#6b4526',x,.7,0]),...[-.75,-.35,.05,.45,.8].flatMap((x,i)=>[[cyl(.025,.03,2.2,6),'#a87a4a',x,1.12,.1,-.09],[cone(.055,.28,5),BRZ,x,2.32,-.01,-.09]]),[cyl(.36,.36,.06,18),'#a3322c',-.55,.62,.24,1.4],[cyl(.36,.36,.06,18),'#e9dfc6',.35,.62,.24,1.4]],
 tas:()=>[[lump(.95,.3,2),'#7d766d',0,.3,0,0,0,0,1.25,.75,1],...[[.5,.75,.3,'#c2683f'],[-.4,.8,.2,'#46ac90'],[.1,.95,-.2,'#8a8f98'],[-.75,.45,.45,'#c2683f'],[.85,.4,.5,'#46ac90'],[.2,.6,.75,'#8a8f98']].map(([x,y,z,c])=>[lump(.24,.35),c,x,y,z]),[box(.9,.42,.6),'#8d6238',1.35,.3,-.7,0,.4],[lump(.3,.3),'#c2683f',1.35,.55,-.7]]
});
export const toit=(vides,t=0)=>{const c=vides.map(v=>v.join()).join(' ');return memo('T'+t+c,()=>toitGeo(vides,merge,NUANCES[t]))};
// repeint les pièces d'une maison selon sa teinte
const N0=NUANCES[0],teinte=(L,t)=>{if(!t)return L;const n=NUANCES[t],m={[N0.e]:n.e,[N0.v]:n.v,[N0.t]:n.t,[N0.f]:n.f};return L.map(p=>m[p[1]]?[p[0],m[p[1]],...p.slice(2)]:p)};
// plan de maison : ses pièces réunies en une seule géométrie
function assemble(P){const L=P.l.map(s=>{const v=[];if(s.k=='toit')for(let i=-3;i<4;i++)for(let j=-3;j<4;j++){const a=s.i+i,b=s.j+j;if((i||j)&&!P.l.some(q=>q.k=='toit'&&q.y==s.y&&q.i==a&&q.j==b))v.push([i,j])}const q=(s.k=='toit'?s.pl?buildGeo('toitplat'):toit(v):buildGeo(s.k)).clone(),ry=s.r==1?Math.PI/2:s.r||0;if(s.k=='place')q.scale(4.67,1,4.67);if(ry||s.f)q.rotateY(ry+(s.f?Math.PI:0));return q.translate(s.x,s.y,s.z)}),o=new T.BufferGeometry();
 for(const n in L[0].attributes){const A=L[0].attributes[n],t=new A.array.constructor(L.reduce((a,q)=>a+q.attributes[n].array.length,0));let i=0;for(const q of L){t.set(q.attributes[n].array,i);i+=q.attributes[n].array.length}o.setAttribute(n,new T.BufferAttribute(t,A.itemSize,A.normalized))}return o}
export const perron=n=>memo('P'+n,()=>merge(BG.perron(n)));
// vignette d'un plan : sans les fondations
export const planGeo=k=>assemble({l:PIECES[k].l.filter(s=>s.k!='sol')});
export const buildGeo=(k,t=0)=>memo('B'+k+(t||''),()=>PIECES[k]?assemble(PIECES[k]):k=='toit'?toit(SEUL,t):merge(teinte(BG[k](),t)));
export function buildMesh(k,t){const L=lieu(k);if(L)return L;const m=new T.Mesh(buildGeo(k,t),VMAT);m.castShadow=m.receiveShadow=true;return m}
