// Aithalia, la grande île de l'ouest : relief, climat et matières du sol. Rien que du calcul, étalé sur plusieurs images.
import {fbm,PLACES,LAKE,relief2,lac2,AU_LARGE,DEMI3} from './world.js';
export const CX=-1350,CZ=0,DEMI=850,N2=512,CELL2=2*DEMI/N2,OUEST=-450; // à l'ouest de cette ligne, c'est la deuxième île qui répond
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export const VOLCAN={x:CX-190,z:40,r:330,bouche:46,lave:103};
const P=(x,z,r,h,n,o={})=>({x:CX+x,z,r,h,n,i:2,...o});
// lieux aplanis
export const LIEUX2={
 rivage:P(430,-150,20,11,'Fort du rivage',{camp:1,l:10}),glaces:P(-130,-395,20,46,'Camp des glaces',{camp:1,l:15}),steppe:P(230,520,20,13,'Camp de la steppe',{camp:1,l:12}),
 forge2:P(-40,235,32,27,'Forge de Talos',{l:20}),temple2:P(215,-455,17,52,'Temple des neiges',{ru:1}),cercle:P(455,265,17,12,'Cercle de pierres',{ru:1}),bains:P(-440,190,15,16,'Bains de soufre',{ru:1}),phare2:P(-520,-180,14,24,'Vigie de l\'ouest',{ru:1}),
 halia:P(560,-238,30,6,'Halia',{vi:1}),aspis:P(-105,508,30,14.5,'Aspis',{vi:1}),metalla:P(150,-155,30,19,'Métalla',{vi:1})
};
Object.assign(PLACES,LIEUX2);
export const LACS2=[{x:CX+235,z:45,R:92,n:'Grand lac'},{x:CX+60,z:455,R:44,n:'Oasis'}];
const RIAS=[[[640,-470],[470,-360],[330,-290],[235,-215]],[[-700,470],[-520,400],[-360,372],[-215,345]]].map(l=>l.map(([x,z])=>[CX+x,z]));
const COULEES=[[[-205,30],[-300,-30],[-395,-62],[-480,-55]],[[-185,60],[-225,170],[-262,262],[-250,322]]].map(l=>l.map(([x,z])=>[CX+x,z]));
const seg=(l,x,z)=>{let m=1e9;for(let i=1;i<l.length;i++){const [ax,az]=l[i-1],a=l[i][0]-ax,b=l[i][1]-az,t=Math.max(0,Math.min(1,((x-ax)*a+(z-az)*b)/(a*a+b*b))),d=Math.hypot(x-ax-a*t,z-az-b*t);if(d<m)m=d}return m};
const loinDe=(l,x,z,m)=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of l){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1])}return x<a-m||x>b+m||z<c-m||z>d+m};
function brut(x,z,sans){
 const X=x-CX,Z=z-CZ,a=Math.atan2(Z,X),R=690+55*Math.sin(a*3+.6)+42*Math.sin(a*5+2)+18*Math.sin(a*11),e=1-Math.hypot(X,Z)/R+(fbm(x*.0042+50,z*.0042+20)-.47)*.34;
 if(e<-.2)return -16;
 let h=e<0?e*105:0;
 if(e>0){
  const col=fbm(x*.0075+40,z*.0075+7),sud=ss(170,330,Z+(col-.5)*160);
  // plaines vallonnées au centre, plateaux en terrasses au sud
  let t=fbm(x*.0055+9,z*.0055+31)*4.4,k=Math.floor(t),f=t-k;const ter=(k+ss(.28,.62,f))*8.5-9;
  h=Math.min(e*62,7.5+e*10+((col-.44)*44)*(1-sud)+ter*sud+(fbm(x*.03,z*.03)-.47)*5);if(h<.6&&e>.05)h=.6+(h-.6)*.15;
  // chaîne enneigée au nord
  const m=ss(345,70,Math.hypot((X-10)*.52,(Z+455)*1.12)+(fbm(x*.009+4,z*.009)-.5)*110);if(m>0){const r=1-Math.abs(2*fbm(x*.0068+3,z*.0068+77)-1),q=fbm(x*.022,z*.022+15)-.48;h+=m*(26+96*r*r*r+q*34)*Math.min(1,e*4.5)}
  // volcan
  const dv=Math.hypot(x-VOLCAN.x,z-VOLCAN.z);if(dv<VOLCAN.r+30){const av=Math.atan2(z-VOLCAN.z,x-VOLCAN.x),d=dv+(fbm(Math.cos(av)*5+20,Math.sin(av)*5+dv*.006)-.48)*46*ss(40,150,dv),c=Math.max(0,1-d/VOLCAN.r);h+=(160*Math.pow(c,1.55)-h*.7*ss(0,.35,c));if(dv<VOLCAN.bouche+12)h+=(VOLCAN.lave-4-h)*ss(VOLCAN.bouche,VOLCAN.bouche-19,dv)}
 }
 for(const l of RIAS)if(!loinDe(l,x,z,70)){const d=seg(l,x,z)+(fbm(x*.03+8,z*.03)-.5)*22;h+=(-4.5-h)*ss(44,13,d)}
 for(const l of LACS2){const d=Math.hypot(x-l.x,z-l.z)+(fbm(x*.022+3,z*.022)-.5)*26;if(d<l.R+80){h+=(8.2-h)*ss(l.R+75,l.R+14,d);h-=ss(l.R-2,l.R*.45,d)*7}}
 for(const k in LIEUX2){const p=LIEUX2[k];if(sans&&p.vi)continue;const d=Math.hypot(x-p.x,z-p.z);if(d<p.r+34)h+=(p.h-h)*ss(p.r+34,p.r,d)}
 return Math.max(h,-16)}
// de combien le sol a bougé là où un village s'est installé (camps bâtis avant lui)
export const decale=(x,z)=>{const D=(i,j)=>{const X=CX-DEMI+i*CELL2,Z=CZ-DEMI+j*CELL2;return brut(X,Z)-brut(X,Z,1)},u=(x-CX+DEMI)/CELL2,v=(z-CZ+DEMI)/CELL2,i=Math.floor(u),j=Math.floor(v),p=u-i,q=v-j,a=D(i,j),b=D(i,j+1),d=D(i+1,j),c=D(i+1,j+1);return p+q<=1?a+(d-a)*p+(b-a)*q:c+(b-c)*(1-p)+(d-c)*(1-q)};
const W1=N2+1;export const HF2=new Float32Array(W1*W1);let fait=0,peint=0;
export function H2(x,z){
 let u=(x-CX+DEMI)/CELL2,v=(z-CZ+DEMI)/CELL2;if(u<0||v<0||u>=N2||v>=N2)return -16;
 const i=u|0,j=v|0;if(j+1>=fait)return brut(x,z);const k=j*W1+i;u-=i;v-=j;const a=HF2[k],d=HF2[k+1],b=HF2[k+W1],c=HF2[k+W1+1];
 return u+v<=1?a+(d-a)*u+(b-a)*v:c+(b-c)*(1-u)+(d-c)*(1-v)}
relief2(H2);
// neige, cendre, steppe, lave : de 0 à 1
export function climat2(x,z,h){const X=x-CX,Z=z-CZ,n=fbm(x*.011+70,z*.011+3,3)-.47,dv=Math.hypot(x-VOLCAN.x,z-VOLCAN.z)+n*120;
 const cendre=ss(345,215,dv),neige=(1-cendre)*Math.max(ss(-170,-300,Z+n*170)*ss(3,13,h+n*8),ss(62,78,h+n*30)),steppe=(1-cendre)*(1-neige)*ss(130,250,Z+n*190);
 let lave=0;if(dv<430)for(const l of COULEES)if(!loinDe(l,x,z,20))lave=Math.max(lave,ss(8.5,4.5,seg(l,x,z)+(fbm(x*.09,z*.09,3)-.47)*11));if(Math.hypot(x-VOLCAN.x,z-VOLCAN.z)<VOLCAN.bouche-9)lave=Math.max(lave,.0);
 return{neige,cendre,steppe,lave}}
export const foret2=(x,z,h,c)=>ss(.44,.54,fbm(x*.016+31,z*.016+15))*ss(2.6,4.5,h)*(1-c.cendre)*(1-c.steppe*.85)*ss(75,55,h);
// poids des matières, par sommet : sable, herbe, roche, terre, sous-bois, teinte (3), neige, cendre, lave, steppe
export const PO=12,SOL2=new Uint8Array(W1*W1*PO);
function peins(j){const pente=(i)=>{const k=j*W1+i,a=HF2[k-(i>0?1:0)],b=HF2[k+(i<N2?1:0)],c=HF2[k-(j>0?W1:0)],d=HF2[k+(j<N2?W1:0)];return Math.hypot(b-a,d-c)/(2*CELL2)};
 for(let i=0,k=j*W1*PO;i<=N2;i++,k+=PO){const h=HF2[j*W1+i];if(h<-9){SOL2[k]=255;SOL2[k+5]=SOL2[k+6]=SOL2[k+7]=140;continue}
  const x=CX-DEMI+i*CELL2,z=CZ-DEMI+j*CELL2,s=pente(i),n=fbm(x*.05,z*.05),c=climat2(x,z,h);
  let sable=ss(2.8,1.2,h+n*1.4),roche=Math.min(1,ss(.58,.92,s)+ss(70,100,h+n*8)*.6*(1-c.neige)),terre=ss(.55,.68,fbm(x*.03+90,z*.03+20))*.8;
  terre=Math.max(terre,c.steppe*ss(.42,.6,fbm(x*.02+12,z*.02+44))*.85,c.cendre*.9);for(const q in LIEUX2){const p=LIEUX2[q],d=Math.hypot(x-p.x,z-p.z);if(d<p.r+3)terre=Math.max(terre,ss(p.r+3,p.r-5,d)*.9)}
  for(const l of LACS2)if(Math.hypot(x-l.x,z-l.z)<l.R+22)sable=Math.max(sable,ss(LAKE+.9,LAKE+.1,h));
  sable*=1-roche;terre*=(1-roche)*(1-sable);const v=.82+n*.4,sec=fbm(x*.015+3,z*.015+60)+c.steppe*1.5;
  const V=[sable,Math.max(0,1-sable-roche-terre),roche,terre,foret2(x,z,h,c),v*(1+.25*(sec-.45))/2,v/2,v*(1-.2*(sec-.45))/2,c.neige,c.cendre*ss(.5,2,h),c.lave,c.steppe];for(let q=0;q<PO;q++)SOL2[k+q]=Math.max(0,Math.min(255,V[q]*255))}}
// calcul étalé : rend la part accomplie, de 0 à 1
export function avance(ms){const t=performance.now();while(fait<=N2||peint<=N2){if(fait<=N2){const j=fait;for(let i=0;i<=N2;i++)HF2[j*W1+i]=brut(CX-DEMI+i*CELL2,CZ-DEMI+j*CELL2);fait++}else peins(peint++);if(performance.now()-t>ms)break}return(fait+peint)/(2*N2+2)}
export const pret2=()=>peint>N2;
// matière au point voulu, sans recalcul : q = rang dans SOL2
export const sol2=(x,z,q)=>{const i=Math.round((x-CX+DEMI)/CELL2),j=Math.round((z-CZ+DEMI)/CELL2);return i<0||j<0||i>N2||j>N2?0:j<peint?SOL2[(j*W1+i)*PO+q]/255:q>7?climat2(x,z,H2(x,z))[['neige','cendre','lave','steppe'][q-8]]:0};
export const inLake2=(x,z)=>LACS2.some(l=>Math.hypot(x-l.x,z-l.z)<l.R+20)&&H2(x,z)<LAKE;
lac2(inLake2);
// jusqu'où l'on va : les eaux de chaque île ; le détroit ne se passe qu'en bateau (large = 1)
const pres3=(x,z)=>(z<-300||z>300)&&Object.values(AU_LARGE).some(c=>Math.hypot(x-c.x,z-c.z)<DEMI3+8);
export const borne=(x,z,large)=>Math.hypot(x,z)<245||pres3(x,z)||x<OUEST-60&&x>CX-DEMI+15&&Math.abs(z)<DEMI-15||large&&x>CX-DEMI+15&&x<430&&Math.abs(z)<DEMI-15;
