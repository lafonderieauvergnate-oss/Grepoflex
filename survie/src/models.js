// Modèles 3D construits par le code : décor, objets tenus, personnages, créatures, bâtiments.
import * as T from '../lib/three.module.js';
import {habille} from './perso.js';
export const VMAT=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
const C=new T.Color(),V3=T.Vector3;
// assemble des morceaux [géométrie, couleur, x,y,z, rx,ry,rz, sx,sy,sz] en une seule géométrie colorée
export function merge(parts,jit=0){
 let n=0;const gs=parts.map(p=>{let g=p[0];g=g.index?g.toNonIndexed():g.clone();const m=new T.Matrix4().compose(new V3(p[2]||0,p[3]||0,p[4]||0),new T.Quaternion().setFromEuler(new T.Euler(p[5]||0,p[6]||0,p[7]||0)),new V3(p[8]??1,p[9]??p[8]??1,p[10]??p[8]??1));g.applyMatrix4(m);n+=g.attributes.position.count;return g});
 const P=new Float32Array(n*3),K=new Float32Array(n*3);let o=0,seed=1;
 gs.forEach((g,i)=>{const a=g.attributes.position.array;P.set(a,o);C.set(parts[i][1]);for(let v=0;v<a.length;v+=9){seed=(seed*16807)%2147483647;const j=1+(seed/2147483647-.5)*(jit||.07);for(let q=0;q<9;q+=3){K[o+v+q]=C.r*j;K[o+v+q+1]=C.g*j;K[o+v+q+2]=C.b*j}}o+=a.length});
 const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('color',new T.BufferAttribute(K,3));G.computeVertexNormals();return G;
}
const box=(x,y,z)=>new T.BoxGeometry(x,y,z),cyl=(a,b,h,s=7)=>new T.CylinderGeometry(a,b,h,s),cone=(r,h,s=7)=>new T.ConeGeometry(r,h,s),ico=(r,d=1)=>new T.IcosahedronGeometry(r,d),sph=(r,a=10,b=7)=>new T.SphereGeometry(r,a,b),tor=(r,t,a=Math.PI*2)=>new T.TorusGeometry(r,t,5,12,a);
function lump(r,k=.25,d=1,s=3){const g=new T.IcosahedronGeometry(r,d),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+k*(Math.sin(x*s/r*1.7+y*2.1/r+s)*.5+Math.sin(z*s/r+y*1.3/r)*.5);p.setXYZ(i,x*f,y*f,z*f)}return g}
const cache={},memo=(k,f)=>cache[k]||(cache[k]=f());
const BOIS='#7a5230',BOISC='#a87a4a',PIER='#9a948a',BRZ='#d09a3c',CUI='#b5652f',ETA='#c9d2d8',PEAU='#c98d62',FEU='#ffb13b',MARB='#efe8da';

export function nodeGeo(k){return memo('n'+k,()=>merge(({
 pin:()=>[[cyl(.16,.32,4.4),'#6d4a30',0,2.2,0,0,0,.03],[cyl(.05,.1,1.6),'#6d4a30',.5,3.9,0,0,0,-1],[lump(1.6,.2),'#3f7038',.1,5.2,0,0,0,0,1.25,.62,1.2],[lump(1.1,.2),'#4d8241',1,4.6,.5,0,1,0,1.1,.6,1.1],[lump(1,.2),'#356232',-.9,4.7,-.4,0,2,0,1.1,.6,1.1]],
 olivier:()=>[[cyl(.2,.42,1.7),'#8a7358',0,.8,0,.1,0,.16],[cyl(.1,.2,1.3),'#8a7358',.35,1.9,.1,0,0,-.6],[cyl(.1,.2,1.3),'#8a7358',-.45,1.9,0,0,0,.5],[lump(1.15,.22),'#8b9d62',.75,2.8,.1,0,0,0,1,.75,1],[lump(1.05,.22),'#7b8f57',-.8,2.7,-.1,0,1,0,1,.75,1],[lump(.95,.22),'#9aab70',0,3.2,.4,0,2,0,1,.75,1]],
 cypres:()=>[[cyl(.13,.2,1),'#6d4a30',0,.5,0],[lump(1,.12),'#2f5a34',0,3.1,0,0,0,0,.72,2.7,.72],[lump(.6,.1),'#3b6b3c',.1,1.7,.1,0,0,0,1.1,1.6,1.1]],
 palmier:()=>{const a=[[cyl(.15,.24,2.2),'#93734c',0,1.1,0,0,0,-.1],[cyl(.12,.15,2.2),'#a07f55',.32,3.2,0,0,0,-.2]];for(let i=0;i<8;i++){const t=i*.785;a.push([box(1.5,.05,.42),i%2?'#6fa045':'#5b8c3d',.55+Math.cos(t)*.75,4.35,-Math.sin(t)*.75,0,t,.12]);a.push([box(1.3,.04,.32),i%2?'#7eae4e':'#669745',.55+Math.cos(t)*1.95,4.05,-Math.sin(t)*1.95,0,t,-.55])}a.push([ico(.17,0),'#b8812f',.75,4.15,.15],[ico(.17,0),'#b8812f',.4,4.12,-.12]);return a},
 rocher:()=>[[lump(1.25,.28),'#a29b8f',0,.55,0,0,0,0,1.15,.85,1],[lump(.65,.3),'#8d877c',1.1,.25,.5,0,1],[lump(.4,.3),'#b0a99c',-.9,.2,.8,0,2]],
 veinec:()=>[[lump(1.25,.28),'#7f776e',0,.6,0,0,0,0,1.1,.95,1],...[[.8,1,.7],[-.6,1.2,.7],[0,1.6,.1],[.5,.6,1.1],[-1,.6,.4],[.3,1.1,-1]].map((p,i)=>[ico(.27,0),i%2?'#d9763a':'#3fa58b',...p,i,i])],
 veinee:()=>[[lump(1.2,.3),'#6f6c70',0,.6,0,0,1,0,1.1,.95,1],...[[.8,1,.7],[-.6,1.2,.7],[0,1.6,.1],[.5,.6,1.1],[-1,.6,.4]].map((p,i)=>[ico(.26,0),i%2?'#e4ebf0':'#b8c6d2',...p,i,i])],
 buisson:()=>[[lump(.62,.25),'#4f8a3c',0,.42,0,0,0,0,1.1,.8,1],[lump(.42,.25),'#5f9b45',.5,.32,.2],...[[.3,.75,.35],[-.3,.7,.4],[0,.9,-.1],[.6,.55,.45],[-.55,.5,.1],[.1,.55,.62]].map(p=>[ico(.085,0),'#d2344f',...p])],
 herbe:()=>{const a=[];for(let i=0;i<11;i++){const t=i*2.4,r=.06+i*.03;a.push([cone(.05,1+((i*7)%5)*.12,3),i%3?'#b9b85a':'#d6c878',Math.cos(t)*r,.5,Math.sin(t)*r,Math.sin(t)*.3,0,-Math.cos(t)*.3])}return a},
 fleur:()=>{const a=[];for(let i=0;i<5;i++){const t=i*2.4,r=.1+i*.05,x=Math.cos(t)*r,z=Math.sin(t)*r,h=.45+(i%3)*.12;a.push([cyl(.015,.02,h,4),'#5f8f3c',x,h/2,z],[cone(.12,.12,6),i%2?'#e8452f':'#f2684b',x,h+.02,z,Math.PI],[ico(.04,0),'#2d2230',x,h+.06,z])}return a},
 galet:()=>[[lump(.2,.3),'#a8a196',0,.1,0,0,0,0,1.2,.7,1],[lump(.15,.3),'#7f7a74',.28,.07,.12],[lump(.13,.3),'#c0b9ac',-.12,.06,.26]],
 branche:()=>[[cyl(.05,.07,1.3,5),'#c2ab8a',0,.08,0,Math.PI/2,0,.3],[cyl(.04,.05,.9,5),'#ad9675',.2,.1,.1,Math.PI/2,0,-.7],[cyl(.02,.03,.4,4),'#c2ab8a',-.12,.16,.3,.9]]
 })[k]()))}
export const grassGeo=()=>memo('gr',()=>{const p=[],c=[];for(let i=0;i<5;i++){const t=i*1.26,x=Math.cos(t)*.13,z=Math.sin(t)*.13,w=.045,h=.32+(i%3)*.1,a=Math.cos(t+1)*w,b=Math.sin(t+1)*w;p.push(x-a,0,z-b,x+a,0,z+b,x+x*.8,h,z+z*.8);C.set('#7d9a45');c.push(C.r,C.g,C.b,C.r,C.g,C.b);C.set('#c3d477');c.push(C.r,C.g,C.b)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));const n=new Float32Array(p.length);for(let i=1;i<n.length;i+=3)n[i]=1;g.setAttribute('normal',new T.BufferAttribute(n,3));return g});

// objets : construits le long de +Y, prise en main à l'origine
const manche=(h,y=0)=>[cyl(.03,.036,h,6),BOIS,0,y,0];
const IT={
 hachep:()=>[manche(.8,.2),[box(.07,.2,.3),'#8f8a82',0,.5,.12],[box(.02,.26,.08),'#b8b2a8',0,.5,.29],[cyl(.045,.045,.1),'#d8c79a',0,.5,0]],
 piochep:()=>[manche(.85,.2),[cone(.055,.42,5),'#8f8a82',0,.57,.2,1.75],[cone(.055,.42,5),'#a49e94',0,.57,-.2,-1.75],[cyl(.05,.05,.1),'#d8c79a',0,.56,0]],
 hacheb:()=>[manche(.85,.2),[box(.05,.2,.24),BRZ,0,.52,.12],[box(.02,.36,.1),'#f0c468',0,.52,.27]],
 piocheb:()=>[manche(.9,.2),[cone(.05,.46,5),BRZ,0,.6,.22,1.75],[cone(.05,.46,5),'#f0c468',0,.6,-.22,-1.75]],
 lance:()=>[manche(2.1,.35),[cone(.06,.24,5),'#6e6962',0,1.5,0],[cyl(.045,.045,.1),'#d8c79a',0,1.36,0]],
 lanceb:()=>[manche(2.2,.4),[cone(.075,.36,4),BRZ,0,1.66,0],[cyl(.045,.045,.12),'#f0c468',0,1.46,0]],
 gourdin:()=>[[cyl(.11,.04,.85,7),'#8a5e36',0,.35,0],[ico(.13,0),'#75502e',0,.76,0]],
 epee:()=>[[cyl(.03,.03,.18),'#5a3a22',0,0,0],[box(.05,.05,.24),BRZ,0,.11,0],[box(.025,.6,.1),'#eec573',0,.43,0],[cone(.052,.16,4),'#eec573',0,.8,0,0,.785,0,.35,1,1],[ico(.045,0),BRZ,0,-.11,0]],
 fronde:()=>[[box(.02,.5,.02),'#c79a62',.03,-.2,0,0,0,.12],[box(.02,.5,.02),'#c79a62',-.03,-.2,0,0,0,-.12],[box(.12,.04,.08),'#8a5a34',0,-.45,0],[ico(.05,0),'#99938a',0,-.41,0]],
 arc:()=>[[tor(.52,.026,2.5),BOIS,-.36,0,0,0,0,-1.25],[cyl(.006,.006,.98,3),'#eee6d2',-.2,0,0]],
 torche:()=>[manche(.6,.15),[cyl(.07,.045,.18),'#5a3a22',0,.5,0],[ico(.11,0),FEU,0,.64,0],[cone(.07,.2,5),'#ff7a1f',0,.76,0]],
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
 colonne:()=>[[box(1.5,.3,1.5),MARB,0,.15,0],[cyl(.48,.58,5,10),'#e9e0cf',0,2.8,0],[cyl(.75,.5,.35,10),MARB,0,5.45,0],[box(1.6,.3,1.6),MARB,0,5.75,0]],
 ruine:()=>[[box(1.5,.3,1.5),MARB,0,.15,0],[cyl(.52,.58,2.1,10),'#e9e0cf',0,1.3,0],[lump(.5,.2,0),'#d9cfbb',.2,2.3,0,0,0,.3]],
 couche:()=>[[cyl(.5,.56,3.4,10),'#e2d8c3',0,.45,0,1.57,0,.1]],
 dalle:()=>[[cyl(13,13.4,.5,28),'#d9cfbb',0,0,0],[cyl(9,9,.54,28),'#eae1cf',0,.02,0],[cyl(3.2,3.2,.6,20),'#c9ab6a',0,.02,0]],
 socle:()=>[[cyl(1.5,1.7,.4,10),MARB,0,.2,0],[box(1.6,.9,1.1),'#e2d8c3',0,.8,0],[box(1.9,.18,1.4),MARB,0,1.32,0],[ico(.1,0),BRZ,.6,1.46,0],[ico(.1,0),BRZ,0,1.46,0],[ico(.1,0),BRZ,-.6,1.46,0]],
 tentep:()=>[[cone(2.1,2.5,6),'#6b4a3a',0,1.25,0],[cone(.5,.6,6),'#3a2a22',0,2.4,0],[box(.8,1.3,.1),'#1c1512',0,.6,1.62,-.68]],
 pique:()=>[[cyl(.05,.07,3),BOIS,0,1.5,0],[box(.9,1.1,.04),'#7a2f2a',.45,2.3,0],[ico(.16,1),'#e9ddc0',.45,2.4,.04]],
 barque:()=>[[box(1.4,.2,4),'#6d4a30',0,.3,0],[box(.15,.7,4.2),'#8a5e36',.75,.6,0,0,0,-.2],[box(.15,.7,4.2),'#8a5e36',-.75,.6,0,0,0,.2],[cone(.8,1.4,4),'#7a5230',0,.6,2.5,1.57,.78],[cyl(.06,.07,3.6),BOIS,0,2,0],[box(2.4,1.9,.05),'#7a2f2a',0,2.7,.1]],
 epave:()=>[[box(2,.2,5),'#7d6a52',0,.2,0,.06,0,.25],[box(.15,1.1,5),'#8d785d',1.05,.75,0,0,0,-.1],[box(.15,.5,3),'#8d785d',-.95,.1,-.6,0,0,.5],[cyl(.09,.12,4.6),'#7d6a52',.2,1.6,.4,.7,0,-.6],[box(1.7,1.4,.04),'#e4d9bf',-.9,1.4,1.3,.9,.3,.4]]
};
export const buildGeo=k=>memo('B'+k,()=>merge(BG[k]()));
export function buildMesh(k){const m=new T.Mesh(buildGeo(k),VMAT);m.castShadow=m.receiveShadow=true;return m}
