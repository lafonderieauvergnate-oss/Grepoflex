// Les villages grecs d'Aithalia : habitants, gardes, réputation, diplomatie, services, croissance et conquête.
// (importé par game.js et réciproquement : rien ici ne touche à game.js avant le premier appel)
import * as T from '../lib/three.module.js';
import {U,ITEMS,DAY,VAL,GOALS} from './data.js';
import {H,slope,inLake,PLACES} from './world.js';
import {sobre,buildMesh,buildGeo,hold,VMAT} from './models.js';
import {fx} from './snd.js';
import * as ZO from './zones2.js';
import * as I2 from './ile2.js';
import * as g from './game.js';
const dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),rnd=(a,b)=>a+Math.random()*(b-a),S=()=>g.S,vif=e=>!e.dead&&!e.gone,dit=(t,c)=>g.G.ui.toast(t,c),clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export const VILS={
 halia:{n:'Halia',de:'de Halia',a:'à Halia',m:'pêcheurs',c:'#2f8f9d',chef:'chefh',nc:'Kallirrhoé',l:8,g:['frondeur','epeiste','archer','hoplite','epeiste','archer'],mur:'palissade',teinte:0,
  aime:{bois:40,fibre:50,bandage:5},vend:['viandec','galette','peau','fibre'],achete:['bois','pierre','cuivre','bronze'],dest:['crique','bois'],livre:{fer:6,bandage:5,bois:80},bete:'loup',nb:4},
 aspis:{n:'Aspis',de:'d\'Aspis',a:'à Aspis',m:'guerriers',c:'#b63f34',chef:'chefa',nc:'Lykortas',l:12,g:['hoplite','epeiste','archer','hoplite','cavalier','hoplite'],mur:'rempart',teinte:1,rival:'metalla',
  aime:{viandec:10,bronze:4,fleche:28},vend:['bandage','bronze','fleche','flecheo'],achete:['viandec','peau','fer','bois'],dest:['oasis'],livre:{fer:10,viandec:14,peau:14},bete:'lion',nb:2},
 metalla:{n:'Métalla',de:'de Métalla',a:'à Métalla',m:'mineurs',c:'#c98a2b',chef:'chefm',nc:'Chalkon',l:11,g:['epeiste','hoplite','archer','epeiste','hoplite','archer'],mur:'palissade',teinte:2,rival:'aspis',
  aime:{viandec:10,bois:40,galette:8},vend:['fer','charbon','cuivre','etain'],achete:['viandec','bois','peau','fourrure'],dest:['bois'],livre:{charbon:16,viandec:14,fer:8},bete:'loup',nb:4}};
// les deux cités du large (cites.js) : mêmes règles de confiance, mais bâties d'avance, à leur taille
Object.assign(VILS,{
 emporia:{n:'Emporia',de:'d\'Emporia',a:'à Emporia',m:'marchands',c:'#c98a2b',chef:'chefm',nc:'Philoxène',l:11,cite:1,R:95,g:['epeiste','hoplite','archer','hoplite','epeiste','archer'],teinte:0,
  aime:{bronze:5,peau:14,viandec:12},vend:['vin','huile','galette','pourpre'],achete:['bronze','fer','peau','bois'],dest:['drepane'],livre:{bronze:8,peau:18,viandec:14}},
 drepane:{n:'Drépane',de:'de Drépane',a:'à Drépane',m:'guerriers',c:'#7d2530',chef:'chefa',nc:'Akestor',l:15,cite:1,R:95,seuil:20,g:['hoplite','hoplite','archer','epeiste','hoplite','archer'],teinte:1,
  aime:{vin:3,viandec:12,bois:50},vend:['bronze','fer','fleche','bandage'],achete:['vin','huile','viandec','pourpre'],dest:['emporia'],livre:{vin:6,viandec:16,bois:90}}});
export const TOUS=Object.keys(VILS),IDS=TOUS.filter(k=>!VILS[k].cite),taille=id=>VILS[id].cite?'Cité portuaire':TAILLE[vil(id).t],TAILLE=['','Hameau','Village','Bourg fortifié'],PAL=[['En guerre','mal'],['Méfiance','mal'],['En paix','card'],['Amitié','ali'],['Alliance','ali']];
export const VALV={...VAL,fer:16,charbon:3,soufre:4,obsi:8,fourrure:9,viandec:4,galette:5,flecheo:5,vin:14,huile:12,pourpre:40,poisson:3,poissong:4,poissonf:5,viandef:6,sel:2,salaison:5},DON_J=[7,4,2],GARDES=[0,2,4,6],GENS=[0,3,5,6],MARGE=[9,1.75,1.45,1.25,1.1];
const neuf=()=>({j:S().day,sv:null,ap:null,apJ:S().day+4,v:{halia:{r:10,t:1,c:30},aspis:{r:-5,t:2,c:0},metalla:{r:0,t:1,c:45}}});
export const etat=()=>S().vil||(S().vil=neuf()),vil=id=>{const v=etat().v;return v[id]||(v[id]={r:id=='emporia'?12:0,t:3,c:0})};
export const palier=id=>{const v=vil(id);return v.gu?0:v.al?4:v.r<-15?1:v.r<35?2:3};
const colere={},paix={},P=id=>PLACES[id];
export const ennemi=id=>!!id&&!vil(id).vc&&!(paix[id]>g.now())&&(!!vil(id).gu||colere[id]>g.now());
const moi=e=>e===S().p||e.fac=='ally';
// qui frappe qui, quand un villageois est en cause
export function hostile(a,b){if(a.fac=='grec'){if(a.cache||a.genou||b.fac=='grec')return false;if(moi(b))return ennemi(a.vil)&&!a.renf;return b.fac=='bandit'&&(!b.vil||!!a.renf&&b.vil!=a.vil)||b.fac=='wild'&&b.ang>0&&(b.as||!!b.emb||b.foe?.fac=='grec'||moi(b.foe||a))}
 if(b.cache||b.genou)return false;if(moi(a))return b.garde&&ennemi(b.vil);if(a.fac=='bandit')return!a.vil||!!b.renf&&a.vil!=b.vil;return a.fac=='wild'&&a.ang>0&&a.foe===b}
export const contre=o=>o.fac=='grec'&&!!o.garde&&!o.cache&&!o.genou&&ennemi(o.vil);
// la journée en cours : dons et échanges comptés par village
const jour=id=>{const v=vil(id);if(v.dj!=S().day){v.dj=S().day;v.dons=0;v.tr=0;v.n=[4,4,4,4]}return v};
export function bouge(id,n,muet){const v=vil(id),V=VILS[id],a=palier(id);v.r=clamp(Math.round((v.r+n)*10)/10,-100,100);if(v.al&&v.r<20){v.al=0;dit(`${V.n} rompt votre alliance`,'mal')}if(v.r<=-60&&!v.gu&&!v.vc)guerre(id,1);const b=palier(id);if(!muet&&n)dit(`${V.n} : ${n>0?'+':''}${Math.round(n)} de confiance${b!=a?`. ${PAL[b][0]} !`:''}`,n<0?'mal':b!=a?'or':'');if(b>=3)S().st.vila=1;g.G.ui.dirty=1}
const rival=(id,n)=>{const r=VILS[id].rival;if(r&&!vil(r).gu)bouge(r,n)};
// ---- diplomatie
export function guerre(id,eux){const v=vil(id);v.gu=1;v.al=0;v.vc=0;v.r=Math.min(v.r,-70);v.gj=S().day;v.att=S().day+2;v.trib=0;paix[id]=0;if(etat().sv?.v==id)finService(0,1);fx('horn');dit(eux?`${VILS[id].n} te déclare la guerre !`:`Tu es en guerre contre ${VILS[id].n}. Leurs gardes attaquent à vue`,'mal');const r=VILS[id].rival;if(r&&!vil(r).gu)bouge(r,8)}
export const prixTreve=id=>({bronze:6+4*vil(id).t});
export function treve(id){const v=vil(id),c=prixTreve(id);if(!v.gu)return;if(S().day-v.gj<1)return non('Le sang est trop frais : reviens demain');if(!g.has(c))return non('Il te manque du bronze');g.take(c);v.gu=0;v.r=-12;colere[id]=0;calme(id);fx('join');dit(`Trêve signée avec ${VILS[id].n}`,'or');g.save()}
const non=t=>{fx('no');dit(t,'mal')};
export const refusAlliance=id=>{const v=vil(id),r=VILS[id].rival;return v.al?'':v.gu?'Vous êtes en guerre':v.r<60?`Il faut 60 de confiance, tu en as ${Math.round(v.r)}`:r&&vil(r).al?`Impossible : tu es l'allié ${VILS[r].de}`:''};
export function allie(id){if(refusAlliance(id))return non(refusAlliance(id));const v=vil(id);v.al=1;v.r=Math.max(v.r,70);v.offre=0;S().st.alli=(S().st.alli||0)+1;fx('level');g.xp(200);dit(`Alliance signée avec ${VILS[id].n} ! Ses soldats viendront défendre ton camp`,'or');etat().apJ=S().day+3;rival(id,-18);g.save()}
// refuser poliment ne fâche personne : on en reparle dans trois jours
export function decline(id){vil(id).offre=0;vil(id).prop=S().day+3;dit(`${VILS[id].nc} comprend. Vous restez amis`)}
export function rompt(id){const v=vil(id);v.al=0;v.r=25;v.prop=S().day+5;dit(`Tu n'es plus l'allié ${VILS[id].de}`,'mal')}
export const dons=id=>Object.entries(VILS[id].aime).map(([k,n])=>({k,n})),donne=id=>DON_J[jour(id).dons]||0;
export function offre(id,k){const n=VILS[id].aime[k],q=donne(id);if(!q)return non('Assez de cadeaux pour aujourd\'hui');if(!g.has({[k]:n}))return non('Il t\'en manque');g.take({[k]:n});vil(id).dons++;fx('join');bouge(id,q);pousse(id,4)}
export function offres(id){const v=jour(id),V=VILS[id],m=MARGE[palier(id)],d=S().day;return[0,1,2,3].map(i=>{const b=V.vend[(i+d)%4],a=V.achete[(i*3+d*2+(i>1?1:0))%4],val=26+((d*7+i*13)%5)*5,q=Math.max(1,Math.round(val/VALV[b]));return{a,b,q,p:Math.max(1,Math.ceil(q*VALV[b]*m/VALV[a])),n:v.n[i]}}).filter(o=>o.a!=o.b)}
export function echange(id,i){const o=offres(id)[i];if(!o||!o.n||!g.has({[o.a]:o.p}))return fx('no');g.take({[o.a]:o.p});g.give(o.b,o.q);const v=vil(id);v.n[i]--;v.tr++;S().st.troc=(S().st.troc||0)+1;fx('pick');g.xp(4);if(v.tr<5)bouge(id,1);pousse(id,4)}
// ---- croissance : trois tailles, jamais plus
export function pousse(id,n){const v=vil(id);if(v.t>=3){v.c=0;return}v.c+=n;if(v.c>=100){v.c=0;v.t++;refait(id);if(v.vu)dit(`${VILS[id].n} s'agrandit : ${TAILLE[v.t].toLowerCase()}`,'or')}}
const recule=id=>{const v=vil(id);if(VILS[id].cite)return;v.c=0;if(v.t>1){v.t--;refait(id)}};
const refait=id=>{const b=bati[id];if(b)b.t=0};
export function matin(){const e=etat();let n=Math.min(40,S().day-e.j);if(n<=0)return;e.j=S().day;while(n-->0)for(const id of IDS)jourDe(id,n);propositions(IDS)}
// ce qui change chaque jour chez l'un d'eux
export function jourDe(id,n){const v=vil(id),q=palier(id);pousse(id,q==4?14:q==3?11:8);if(!v.gu&&v.r<-16)v.r++;if(v.trib>0){v.trib--;const du=tribut(id),c=g.G.structs.filter(s=>s.k=='coffre'&&ZO.sur(s.x)==ZO.ici())[0]||g.G.structs.find(s=>s.k=='coffre');v.du=v.du||{};for(const k in du)if(c)c.inv[k]=(c.inv[k]||0)+du[k];else v.du[k]=(v.du[k]||0)+du[k];if(!n)dit(`Le tribut ${VILS[id].de} est arrivé${c?' dans ton coffre':' : réclame-le au chef'}`,'or');if(!v.trib)bouge(id,-5)}}
export function propositions(L){for(const id of L){const v=vil(id);if(palier(id)==3&&!refusAlliance(id)&&!(v.prop>S().day)&&!v.offre){v.offre=1;dit(`${VILS[id].n} te propose une alliance : va en parler à ${VILS[id].nc}`,'or')}}}
export const tribut=id=>{const V=VILS[id],t=vil(id).t,o={bronze:2*t};V.vend.slice(0,2).forEach(k=>o[k]=(o[k]||0)+Math.max(1,Math.round(18*t/VALV[k])));return o};
export function reclame(id){const v=vil(id);for(const k in v.du||{})g.give(k,v.du[k]);v.du=null;fx('pick')}
// ---- le chef vaincu : trois issues, et dans tous les cas le village perd une taille
function soumis(e){const id=e.vil,v=vil(id);e.hp=Math.round(e.max*.3);e.genou=1;e.foe=null;e.atk=-1;v.gu=0;v.vc=1;colere[id]=0;calme(id);recule(id);S().st.vaincu=(S().st.vaincu||0)+1;fx('level');g.xp(150+v.t*60);dit(`${VILS[id].nc} plie le genou : ${VILS[id].n} est à toi`,'or');setTimeout(()=>{if(vil(id).vc&&!S().dead&&g.G.on)g.G.ui.open('vaincu',id)},900)}
export function issue(id,k){const v=vil(id),V=VILS[id],autres=n=>IDS.forEach(o=>{if(o!=id&&o!=V.rival&&!vil(o).gu)bouge(o,n)});if(!v.vc)return;v.vc=0;const c=g.G.ents.find(e=>e.vil==id&&e.chef&&vif(e));if(c){c.genou=0;c.hp=c.max}paix[id]=g.now()+DAY*.3;
 if(k=='piller'){const L=butin(id);g.sack(S().p.x+1.2,S().p.z+1,L);v.r=-90;v.gu=1;v.gj=S().day;v.att=S().day+2;if(V.rival&&!vil(V.rival).gu)bouge(V.rival,12);autres(-12);dit(`${V.n} est pillé. Le sac est à tes pieds, et ils ne l'oublieront pas`,'mal')}
 else if(k=='tribut'){v.trib=8;v.r=-30;if(V.rival&&!vil(V.rival).gu)bouge(V.rival,6);autres(-4);dit(`${V.n} te versera un tribut pendant huit jours`,'or');S().st.vilp=1}
 else{v.r=8;autres(6);dit(`Tu tends la main à ${V.nc}. La paix est faite`,'or')}g.save()}
export const butin=id=>{const V=VILS[id],t=vil(id).t+1,o={bronze:8*t,fer:4*t};V.vend.forEach(k=>o[k]=(o[k]||0)+Math.max(1,Math.round(30*t/VALV[k])));return o};
// un coup porté : le premier vaut un avertissement ; renvoie faux si le coup ne compte pas
const averti={};
export function touche(e,src){if(e.cache||e.genou)return false;if(!src||!moi(src))return true;if(ennemi(e.vil)&&!e.renf)return true;if(src!==S().p)return false;const id=e.vil;
 if(!(averti[id]>g.now())){averti[id]=g.now()+40;bouge(id,-8);dit(`Baisse ton arme : encore un coup et ${VILS[id].n} se défend`,'mal');return false}
 colere[id]=g.now()+45;bouge(id,-14);rival(id,4);return true}
export function mort(e,src){const id=e.vil;if(e.renf)return;const v=vil(id);if(e.garde){if(v.mj!=S().day){v.mj=S().day;v.mn=0}v.mn++}if(e.mar)finService(0);else if(src&&moi(src)&&!v.gu)bouge(id,-18)}
export const aZero=(e,src)=>{if(!e.chef)return false;if(src&&moi(src))soumis(e);else{e.hp=1;e.foe=null}return true};
const calme=id=>{for(const e of g.G.ents)if(e.vil==id&&e.fac=='grec'||e.foe?.vil==id)e.foe=null};
// ---- bâtiments : posés selon la taille du village
export const bati={};const SLOT=[0,2.35,-2.35,1.2,-1.2,3.14,.62,-.62],nM=new T.Matrix4(),nQ=new T.Quaternion(),nV=new T.Vector3(),nS=new T.Vector3(1,1,1),UP=new T.Vector3(0,1,0);
const obst=(b,x,z,r)=>{const W=g.G.W,k=Math.floor(x/8)+','+Math.floor(z/8),o={x,z,y:H(x,z),r,on:true,k:'_'};W.grid.has(k)||W.grid.set(k,[]);W.grid.get(k).push(o);b.ob.push(o)};
function rivage(id){const p=P(id);let m=null;for(let i=0;i<48;i++){const a=i*.1309;for(let r=24;r<90;r+=1.5)if(H(p.x+Math.cos(a)*r,p.z+Math.sin(a)*r)<.5){if(!m||r<m.r)m={r,a};break}}return m}
function batis(id){let b=bati[id];const v=vil(id),p=P(id),V=VILS[id];if(b?.t==v.t)return b;if(b){g.retire(b.o);for(const o of b.ob)o.on=false}
 b=bati[id]={t:v.t,o:new T.Group(),ob:[],maisons:[],postes:[],L:{}};const t=v.t;
 // r : obstacle circulaire ; les formes répétées sont dessinées en un seul appel
 const put=(k,x,z,r=0,rad=0,s=1,y)=>{const X=p.x+x,Z=p.z+z;if(rad&&g.G.structs.some(q=>Math.hypot(q.x-X,q.z-Z)<rad+1.4))return false;(b.L[k]=b.L[k]||[]).push([X,(y??H(X,Z))-.04,Z,r,s]);if(rad)obst(b,X,Z,rad);return true};
 const maison=(k,a,d,n)=>{const x=Math.sin(a)*d,z=Math.cos(a)*d,X=p.x+x,Z=p.z+z,r=a+Math.PI*0;if(g.G.structs.some(q=>Math.hypot(q.x-X,q.z-Z)<n+2.5))return;put(k,x,z,r+Math.PI);const W=n>3?[[-1.6,-1.6],[1.6,-1.6],[-1.6,1.6],[1.6,1.6]]:[[0,-1.6],[0,1.6]];for(const [u,w]of W)obst(b,X+Math.cos(a)*u+Math.sin(a)*w,Z-Math.sin(a)*u+Math.cos(a)*w,n>3?2:1.95);b.maisons.push({x:X-Math.sin(a)*(n+1.3),z:Z-Math.cos(a)*(n+1.3)})};
 maison(t>2?'maison':'maisonnette',SLOT[0],17,t>2?4.4:3.1);for(let i=1;i<[0,4,6,8][t];i++)maison(t>1&&i%3==1?'maison':'maisonnette',SLOT[i],i>4?20:18,t>1&&i%3==1?4.4:3.1);
 put('feu',0,0,0,.7);b.feu={x:p.x,y:H(p.x,p.z),z:p.z};put('ban_'+id,3.2,10.2,0,.3);put('ban_'+id,-3.2,10.2,0,.3);put('banc',-3.4,.6,1.5,.7);put('banc',3.4,.6,-1.5,.7);
 const poste=(x,z,r,o,n)=>b.postes.push({x:p.x+x,z:p.z+z,r,o,n});
 if(t>1){put('etal',7,-5.5,-2.2,1.3);put('etal',-7,-5.5,2.2,1.3);poste(6,-4,.9,null);put('fontaine',0,-7.5,0,1.6)}
 if(id=='halia'){put('sechoir',-10,7,.6,1);put('sechoir',10,7,-.6,1);put('jarre',-8,9,0,.4);put('jarre',8.6,9,0,.4);poste(-9,5.4,3.6,null);poste(9,5.4,2.6,null);const m=rivage(id);if(m){const at=(d,q=0)=>[Math.cos(m.a)*d-Math.sin(m.a)*q,Math.sin(m.a)*d+Math.cos(m.a)*q],r=Math.PI/2-m.a;put('ponton',...at(m.r-3),r,0,1,.45);put('barque',...at(m.r+9,5),r,0,1,-.2);if(t>1)put('barque',...at(m.r+7,-6),r+.5,0,1,-.2);for(const q of[-2.6,2.6]){const [x,z]=at(m.r-2.4,q);poste(x,z,r,'lance',1)}put('sechoir',...at(m.r-9,7),r,1)}}
 if(id=='aspis'){for(const s of[-1,1]){put('mannequin',s*9,6.5,0,.5);poste(s*9,4.9,0,s>0?'epee':'lanceb',1);put('ratelier',s*12,3,s*-1.57,.8)}put('mannequin',0,11.5,0,.5);poste(1,9.9,-.6,'epee',1);if(t>1)put('statue',0,-12,Math.PI,1.2)}
 if(id=='metalla'){put('forge',-9,6.5,2.4,1.5);poste(-7.4,4.8,-.8,'gourdin',1);put('tas',9,7,0,1.4);poste(7.7,5.4,.7,'piocheb',1);put('tas',11.5,3.5,1,1.3);poste(9.8,2.7,1.2,'piocheb',1);if(t>1)put('tas',5,12.5,2,1.3)}
 poste(-4.6,2.4,1.9,null);poste(4.6,2.4,-1.9,null);poste(1.8,-2.2,-.6,null);poste(-6,-9,0,null);
 // le bourg s'entoure d'un mur ; trois larges ouvertures, une tour à deux d'entre elles
 if(t>2){const R=27.4,n=Math.floor(6.2832*R/3);for(let i=0;i<n;i++){const a=i/n*6.2832,o=[Math.PI*.5,Math.PI*1.17,Math.PI*1.83].some(q=>Math.abs(Math.atan2(Math.sin(a-q),Math.cos(a-q)))<.17);if(o)continue;const x=Math.sin(a)*R,z=Math.cos(a)*R;put(V.mur,x,z,a+(V.mur=='palissade'?0:0));for(const u of[-1,0,1])obst(b,p.x+x+Math.cos(a)*u,p.z+z-Math.sin(a)*u,.62)}for(const a of[Math.PI*.5+.26,Math.PI*1.17+.26,Math.PI*1.83+.26])put('guet',Math.sin(a)*24,Math.cos(a)*24,a,1.5)}
 for(const k in b.L){const l=b.L[k],seul=buildMesh(k);if(seul.leger||seul.isGroup||l.length<2){l.forEach((q,i)=>{const m=i?buildMesh(k):seul;m.position.set(q[0],q[1],q[2]);m.rotation.y=q[3];b.o.add(m)});continue}const m=sobre(new T.InstancedMesh(buildGeo(k,['maisonnette','maison'].includes(k)?V.teinte:0),VMAT,l.length));l.forEach((q,i)=>m.setMatrixAt(i,nM.compose(nV.set(q[0],q[1],q[2]),nQ.setFromAxisAngle(UP,q[3]),nS)));m.castShadow=m.receiveShadow=true;m.computeBoundingSphere();b.o.add(m)}
 if(!g.G.fires.some(f=>f.vil==id))g.G.fires.push({...b.feu,vil:id});b.o.visible=false;g.ajoute(b.o);return b}
// les cases de construction : on ne bâtit pas chez les autres
export const chezEux=(x,z)=>{if(z<-300&&x>-450)return'Cette île appartient à Emporia';if(z>300&&x>-450)return'Cette île appartient à Drépane';if(x>-450)return'';for(const id of IDS)if(Math.hypot(x-P(id).x,z-P(id).z)<P(id).r+7)return`Ces terres sont ${VILS[id].a}`;return''};
// ---- habitants
const ici_=(id,e)=>e.vil==id&&e.fac=='grec'&&!e.renf&&!e.mar&&!e.gone;
function habite(id){const L=g.G.ents.filter(e=>ici_(id,e)),D=dst(S().p,P(id)),v=vil(id),V=VILS[id],b=bati[id];if(D>215){L.forEach(g.removeEnt);if(b)b.pop=0;return}if(D>165||!b||b.pop==b.t+':'+S().day&&L.some(vif))return;if(L.some(vif)&&(D<60||b.pop?.split(':')[0]==b.t))return;L.forEach(e=>vif(e)&&g.removeEnt(e));b.pop=b.t+':'+S().day;
 const l=V.l+2*(v.t-1),p=P(id),ne=(k,x,z,o)=>g.spawn(k,x,z,{fac:'grec',vil:id,...o});
 const c=ne(V.chef,p.x,p.z+5.4,{l:l+3,nm:V.nc,chef:1,garde:1,yaw:0});if(v.vc)c.genou=1;
 const n=Math.max(0,GARDES[v.t]-(v.mj==S().day?v.mn:0));for(let i=0;i<n;i++){const a=i/GARDES[v.t]*6.283+.5,r=v.t>2?23:13.5,e=garde_(id,V.g[i],p.x+Math.sin(a)*r,p.z+Math.cos(a)*r,l);e.gx=e.x;e.gz=e.z;e.yaw=a}
 for(let i=0;i<GENS[v.t];i++){const q=b.postes[i%b.postes.length];ne(i%2?'villageoise':'villageois',q.x,q.z,{l:3,np:i,mais:b.maisons[i%b.maisons.length]})}}
export function garde_(id,k,x,z,l,o={}){const e=g.spawn(k,x,z,{fac:'grec',vil:id,garde:1,l,...o});e.d={...e.d,k:'garde',n:`Garde ${VILS[id].de}`,agg:24,loot:{bronze:1,bandage:1},xp:40};return e}
const nuit=()=>g.nightF()>.62;
export function pense(e,D){const p=S().p,id=e.vil,V=VILS[id];if(e.part){e.foe=null;e.goal={x:e.part.x,z:e.part.z,r:2.5,run:1};return}
 if(e.fixe){e.foe=null;const q=e.fixe;if(dst(e,q)>1.3)e.goal={x:q.x,z:q.z,r:.8};else if(D<5)e.look=1;else e.yaw=q.r;return}
 if(e.genou){e.foe=null;e.R.assis=1;return}
 if(e.mar){e.foe=null;const L=g.G.ents.find(o=>o.fac=='bandit'&&vif(o)&&dst(o,e)<11);if(L){const a=Math.atan2(p.x-L.x,p.z-L.z);e.goal={x:p.x+Math.sin(a)*3,z:p.z+Math.cos(a)*3,r:1.2,run:1}}else if(D>3.4&&D<75)e.goal={x:p.x,z:p.z,r:2.6,run:D>6.5};return}
 if(e.garde){const c=e.renf||P(id),R=e.renf?70:V.R||52;if(e.foe&&(!hostile(e,e.foe)||dst(e.foe,c)>R))e.foe=null;let b=e.renf?55:e.chef?17:26,t=null;for(const o of[p,...g.G.ents]){if(o===p&&(S().dead||g.G.wake>0)||!hostile(e,o)||dst(o,c)>R)continue;const d=dst(o,e);if(d<b){b=d;t=o}}if(t)e.foe=t;if(e.foe)return;
  if(e.renf){if(dst(e,c)>9)e.goal={x:c.x,z:c.z,r:7,run:1};return}
  if(e.chef){if(D<7)e.look=1;const q=e.poste||{x:P(id).x,z:P(id).z+5.4};if(dst(e,q)>1.4)e.goal={...q,r:1};return}
  if(D<4.5){e.look=1;return}if(!(e.rt>g.now())){e.rt=g.now()+rnd(12,30);const a=rnd(-.35,.35),x=e.gx-c.x,z=e.gz-c.z;e.ra={x:c.x+x*Math.cos(a)-z*Math.sin(a),z:c.z+x*Math.sin(a)+z*Math.cos(a),r:1}}e.goal=dst(e,e.ra)>1.2?e.ra:null;return}
 // habitants : ils fuient le danger, travaillent le jour, rentrent la nuit
 e.foe=null;const peur=e.hurtT>0||ennemi(id)&&D<22||g.G.ents.some(o=>o.fac=='bandit'&&vif(o)&&dst(o,e)<18);if(peur)e.pe=g.now()+8;const m=e.mais;
 if(m&&(nuit()||e.pe>g.now())){if(dst(e,m)<1.6)e.cache=1;else e.goal={...m,r:1,run:e.pe>g.now()};return}if(e.cache){e.cache=0;e.x=m.x;e.z=m.z}
 if(D<3.2&&!e.oc){e.look=1;return}const b=bati[id];if(!b)return;if(!(e.tw>g.now())){e.tw=g.now()+rnd(22,48);e.np=(e.np+2+(Math.random()*2|0))%b.postes.length;const q=b.postes[e.np];hold(e.R,q.o)}const q=b.postes[e.np%b.postes.length];if(dst(e,q)>1){e.oc=0;e.goal={x:q.x,z:q.z,r:.7};return}
 if(e.oc!=q){e.oc=q;hold(e.R,q.o)}e.yaw=q.r;if(q.n&&e.atk<0&&Math.random()<.32)e.atk=0}
const MOTS=[['Va-t\'en, ou j\'appelle la garde !','Tu n\'as rien à faire ici.'],['On t\'a à l\'œil, l\'étranger.','Que veux-tu ?'],['Bonne route, voyageur.','Le chef est sur la place, près du feu.','Belle journée pour travailler.'],['Content de te revoir !','Tu es chez toi ici.','On parle de toi à la veillée.'],['Salut à toi, allié !','Nos lances sont les tiennes.']];
export function focus(e){if(e.cache||e.renf||e.part)return null;if(e.mar)return{k:'vil',e,t:'Parler au marchand'};if(e.nef)return null;if(ennemi(e.vil))return e.chef||e.port?{k:'vil',e,t:`Demander une trêve à ${e.nm}`}:null;if(e.visi)return{k:'visi',e,t:e.visi};if(e.mc)return{k:'marche',e,t:'Commercer au marché'};if(e.port)return{k:'vil',e,t:`Parler au maître du port ${VILS[e.vil].de}`};return{k:'vil',e,t:e.chef?`Parler à ${e.nm}, chef ${VILS[e.vil].de}`:`Saluer ${e.nm}`}}
export function agir(e){if(e.genou)return g.G.ui.open('vaincu',e.vil);if(e.chef||e.port){if(e.chef)S().st.vilv=1;return g.G.ui.open('village',{id:e.vil,port:e.port})}fx('ui');if(e.mar)return dit('« Passe devant, je te suis. »');const L=MOTS[palier(e.vil)];dit(`${e.nm} : « ${L[Math.random()*L.length|0]} »`)}
// ---- services : un à la fois
const TYPES=['livraison','meute','escorte'],TYPES3=['livraison','voyage'];
export function propose(id){const v=vil(id),V=VILS[id],k=V.cite?TYPES3[(S().day+(id=='emporia'?1:0))%2]:TYPES[(S().day+IDS.indexOf(id))%3];if(v.sj==S().day)return null;if(k=='livraison'){const K=Object.keys(V.livre),i=K[S().day%K.length];return{k,i,n:V.livre[i],t:`Livrer ${V.livre[i]} × ${ITEMS[i].n.toLowerCase()}`,d:`Apporte-les ${V.a} avant demain soir.`}}
 if(k=='voyage'){const d=VILS[V.dest[0]];return{k,o:V.dest[0],t:`Porter un message ${d.a}`,d:`Fais voile jusqu'au quai ${d.de} avant demain soir. Le message est déjà dans ta cale.`}}
 if(k=='meute')return{k,t:V.bete=='lion'?'Chasser les lions':'Chasser une meute',d:`Des ${V.bete=='lion'?'lions':'loups'} rôdent près du village. Ils sont signalés sur la boussole.`};
 const h=ZO.HERMES.find(q=>q.k==V.dest[S().day%V.dest.length]);return{k,h:h.k,t:'Escorter un marchand',d:`Jusqu'à la borne « ${h.n} ». Il marche derrière toi, et des pillards guettent la route.`}}
export function accepte(id){const q=propose(id),e=etat();if(!q||e.sv)return;const p=P(id),s=e.sv={v:id,k:q.k,fin:g.now()+DAY*1.5};
 if(q.k=='livraison'){s.i=q.i;s.n=q.n}else if(q.k=='voyage')s.o=q.o;else if(q.k=='meute'){let o=null;for(let i=0;i<300&&!o;i++){const a=rnd(0,6.28),d=rnd(95,170),x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;if(ZO.sain(x,z)&&!chezEux(x,z))o={x,z}}o=o||{x:p.x+60,z:p.z};s.x=o.x;s.z=o.z;s.n=VILS[id].nb}
 else{const h=ZO.HERMES.find(w=>w.k==q.h);s.x=h.x;s.z=h.z;s.h=h.n;s.D=dst(h,p);s.emb=0;marchand(p.x+2,p.z+8)}fx('order');dit(`Service accepté : ${q.t.toLowerCase()}`,'or');g.save()}
const marchand=(x,z)=>g.spawn('villageois',x,z,{fac:'grec',vil:etat().sv.v,mar:1,l:12,nm:'Marchand',hp:260});
const leur=()=>g.G.ents.find(e=>e.mar&&vif(e));
export function livre(){const s=etat().sv;if(s?.k!='livraison'||!g.has({[s.i]:s.n}))return non('Il t\'en manque');g.take({[s.i]:s.n});finService(1)}
export const abandonne=()=>finService(0);
function finService(ok,muet){const e=etat(),s=e.sv;if(!s)return;e.sv=null;const v=vil(s.v),V=VILS[s.v];v.sj=S().day;const m=leur();if(m)m.part={x:m.x+40,z:m.z,t:0};for(const o of g.G.ents)if(o.svc)o.cib=null;if(!ok){if(!muet){fx('no');bouge(s.v,-8)}return}
 S().st.serv=(S().st.serv||0)+1;fx('level');g.xp(110+V.l*8);bouge(s.v,18);rival(s.v,-6);pousse(s.v,18);g.give('bronze',4);const k=V.vend[S().day%4];g.give(k,Math.max(1,Math.round(26/VALV[k])));if(V.cite)g.give('drachme',60);dit(`Service rendu ${V.a} ! Ils te remercient`,'or');g.save()}
function suis(dt){const s=etat().sv,p=S().p;if(!s)return;const V=VILS[s.v];if(g.now()>s.fin){dit(`Trop tard pour le service ${V.de}`,'mal');return finService(0)}if(s.k=='voyage'){if(dst(p,P(s.o))<96&&!S().nav?.on){finService(1);if(!vil(s.o).gu)bouge(s.o,4)}return}if(!ZO.ici())return;
 if(s.k=='meute'){let L=g.G.ents.filter(e=>e.svc&&!e.gone);if(s.la){const m=L.filter(e=>e.dead||e.ko||e.fac=='ally').length;if(m>=s.la)return finService(1);if(!L.length||dst(p,s)>240){const r=L.filter(e=>!e.dead&&!e.ko&&e.fac!='ally').length||s.la;L.forEach(e=>{if(e.fac=='wild'&&!e.dead&&!e.ko)g.removeEnt(e)});s.n=r;s.la=0}}
  else if(dst(p,s)<150){for(let i=0;i<s.n;i++)g.spawn(V.bete,s.x+Math.cos(i*2)*3,s.z+Math.sin(i*2)*3,{l:V.l+(i?0:1),svc:1,q:1,cib:s});s.la=s.n}return}
 if(s.k=='escorte'){let m=leur();if(!m){if(s.fini)return;m=marchand(p.x+2,p.z+2);m.y=g.gy(m.x,m.z)}const D=Math.hypot(m.x-s.x,m.z-s.z);if(D<11){s.fini=1;return finService(1)}if(dst(m,p)>75&&!m.dit){m.dit=1;dit('Le marchand ne te voit plus : va le rechercher','mal')}else if(dst(m,p)<20)m.dit=0;
  // coincé derrière un mur ou un rocher : il retrouve la route tout seul
  if(dst(m,p)>9&&!(m.bx&&Math.hypot(m.x-m.bx,m.z-m.bz)>2)){m.bt=(m.bt||0)+dt;if(m.bt>6){const a=Math.atan2(m.x-p.x,m.z-p.z);for(let r=7;r>2;r--){const x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;if(ZO.sain(x,z)||r==3){m.x=x;m.z=z;m.y=g.gy(x,z);break}}m.bt=0}}else{m.bx=m.x;m.bz=m.z;m.bt=0}
  if(s.emb<2&&D<s.D*(s.emb?.32:.68)){s.emb++;const a=Math.atan2(s.x-m.x,s.z-m.z),n=2+s.emb;for(let i=0;i<n;i++){const b=a+(i-(n-1)/2)*.35,x=m.x+Math.sin(b)*27,z=m.z+Math.cos(b)*27;if(H(x,z)>.6&&!inLake(x,z))g.spawn(i%3==2?'pillarda':'pillard',x,z,{fac:'bandit',l:V.l-1,emb:1,alert:20})}fx('horn');dit('Une embuscade ! Protège le marchand','mal')}}}
// ligne d'aide sous l'objectif
export function ligne(){const e=etat(),a=e.ap,s=e.sv;if(a)return{t:`${VILS[a.v].n} appelle à l'aide : ${Math.max(1,Math.ceil((a.fin-g.now())/60))} min`,c:P(a.v)};if(!s)return null;const V=VILS[s.v];if(s.k=='voyage')return{t:`Message ${V.de} pour ${VILS[s.o].n}`,c:P(s.o)};if(s.k=='livraison')return{t:`${V.n} : ${Math.min(S().inv[s.i]||0,s.n)} / ${s.n} ${ITEMS[s.i].n.toLowerCase()}`,c:P(s.v)};
 if(s.k=='meute'){const o=g.G.ents.filter(q=>q.svc&&!q.dead&&!q.ko&&!q.gone&&q.fac=='wild').sort((a,b)=>dst(a,S().p)-dst(b,S().p));return{t:`${V.n} : chasse la meute${o.length?` (${o.length})`:''}`,c:o[0]||s}}return{t:`Escorte jusqu'à « ${s.h} »`,c:s}}
// ---- alliés : ils viennent, et t'appellent
let troupes=[],att=null;
export function renforts(c){const al=TOUS.filter(id=>vil(id).al);if(!al.length||!c||att||troupes.length)return;att={id:al[Math.random()*al.length|0],c:{x:c.x,z:c.z},t:10}}
function arrive(){const {id,c}=att,V=VILS[id],i2=ZO.sur(c.x);att=null;let o=null,m=null;
 if(i2)for(let i=0;i<60&&!o;i++){const a=Math.atan2(P(id).x-c.x,P(id).z-c.z)+rnd(-1,1)*i/20,x=c.x+Math.sin(a)*46,z=c.z+Math.cos(a)*46;if(H(x,z)>.8&&!inLake(x,z)&&slope(x,z)<.8)o={x,z}}
 else{const R=g.G.raid;let b=1e9;for(let i=0;i<36;i++){const a=i*.1745;for(let r=18;r<260;r+=3){const x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r;if(H(x,z)<.1){if(r<b&&(!R||Math.hypot(R.x-x,R.z-z)>45)){b=r;o={x:c.x+Math.sin(a)*(r-4),z:c.z+Math.cos(a)*(r-4),X:x,Z:z,a}}break}}}if(o){m=buildMesh('barque');m.position.set(o.X,-.1,o.Z);m.rotation.y=o.a+Math.PI;g.ajoute(m)}}
 if(!o)return;const L=[];for(let i=0;i<1+vil(id).t;i++)L.push(garde_(id,V.g[i],o.x+rnd(-2,2),o.z+rnd(-2,2),V.l+2*vil(id).t,{renf:c}));troupes.push({L,m,o,id});fx('cor');dit(`${L.length} soldats ${V.de} ${m?'débarquent':'accourent'} pour défendre ton camp !`,'or')}
function appel(){const e=etat(),p=S().p;if(!e.ap){if(S().day<e.apJ||S().dead||e.sv||g.G.raid||g.G.assaut||nuit())return;const L=IDS.filter(id=>vil(id).al);if(!L.length)return;const id=L[S().day%L.length];if(dst(p,P(id))<90)return;e.ap={v:id,fin:g.now()+DAY*.5,s:0};fx('horn');dit(`${VILS[id].n} est attaqué et t'appelle à l'aide !`,'mal');return}
 const a=e.ap,c=P(a.v),V=VILS[a.v],fin=ok=>{e.ap=null;e.apJ=S().day+4;bouge(a.v,ok?14:-16);if(ok){g.xp(180);g.give('bronze',8);fx('level');pousse(a.v,14);rival(a.v,-4);dit(`${V.n} est sauvé !`,'or')}else recule(a.v)};
 if(!vil(a.v).al){e.ap=null;return}const L=g.G.ents.filter(o=>o.app&&!o.gone);if(a.s&&!L.some(vif)){if(L.length)return fin(1);a.s=0}if(g.now()>a.fin&&!(a.s&&dst(p,c)<90)){dit(`Tu n'es pas venu : ${V.n} a payé cher`,'mal');L.forEach(o=>vif(o)&&g.removeEnt(o));return fin(0)}
 if(!a.s&&dst(p,c)<130){a.s=1;const b=Math.atan2(p.x-c.x,p.z-c.z)+1.6,n=4+vil(a.v).t;for(let i=0;i<n;i++){const x=c.x+Math.sin(b+i*.09)*36,z=c.z+Math.cos(b+i*.09)*36;if(H(x,z)>.5)g.spawn(i==0?'chef':i%3==2?'pillarda':'pillard',x,z,{fac:'bandit',l:V.l-1,app:1,alert:60,hx:c.x,hz:c.z,cib:a})}}}
// un village en guerre marche sur ton camp d'Aithalia
function expedition(){if(g.G.raid||g.G.assaut||S().dead||S().t<DAY*.25||S().t>DAY*.62)return;const c=g.G.structs.find(s=>s.k=='etendard'&&ZO.sur(s.x));if(!c||dst(c,S().p)>200)return;for(const id of IDS){const v=vil(id);if(!v.gu||S().day<v.att)continue;let o=null;for(let i=0;i<50&&!o;i++){const a=Math.atan2(P(id).x-c.x,P(id).z-c.z)+rnd(-1,1)*i/18,x=c.x+Math.sin(a)*58,z=c.z+Math.cos(a)*58;if(H(x,z)>.8&&!inLake(x,z)&&slope(x,z)<.8)o={x,z}}if(!o)return;v.att=S().day+3;const L=[],V=VILS[id];
  for(let i=0;i<2+v.t;i++){const e=g.spawn(V.g[i],o.x+rnd(-3,3),o.z+rnd(-3,3),{fac:'bandit',vil:id,raid:1,l:V.l+v.t-1});e.d={...e.d,k:'garde',n:`Soldat ${V.de}`,agg:22,loot:{bronze:2,bandage:1}};L.push(e)}
  g.G.raid={k:'voisins',m:new T.Group(),L,n:L.length,x:o.x,z:o.z,vole:0};fx('horn');dit(`Les soldats ${V.de} marchent sur ton camp !`,'mal');renforts(c);return}}
// ---- repères
export function reperes(){const M=[],p=S().p,e=etat();for(const id of IDS){const q=P(id),v=vil(id),D=dst(q,p);if(!v.vu&&D>430&&!ZO.connu(id)||e.ap?.v==id)continue;M.push({t:v.vu||ZO.connu(id)?VILS[id].n:'?',x:q.x,z:q.z,c:v.vu?PAL[palier(id)][1]=='card'?'or':PAL[palier(id)][1]:'or',d:1,pr:2})}
 if(e.ap)M.push({t:`Aider ${VILS[e.ap.v].n}`,x:P(e.ap.v).x,z:P(e.ap.v).z,c:'sos',d:1,pr:0});if(e.sv&&e.sv.k!='livraison'){const l=ligne().c;M.push({t:e.sv.k=='meute'?'Meute':'Arrivée',x:l.x,z:l.z,c:e.sv.k=='meute'?'mal':'or',d:1,pr:0});const m=e.sv.k=='escorte'&&leur();if(m&&dst(m,p)>14)M.push({t:'Marchand',x:m.x,z:m.z,c:'ali',d:1,pr:0})}return M}
export const soldats=t=>troupes.push(t);
export const monde=()=>g.G.ents.filter(e=>e.fac=='grec'&&!e.gone).length;
let t1=0,t2=0;
export function raz(){for(const id of TOUS){colere[id]=paix[id]=averti[id]=0;if(bati[id]){bati[id].pop=0}}for(const q of troupes)if(q.m)g.retire(q.m);troupes=[];att=null;t1=t2=0}
export function pas(dt){if((t1-=dt)>0)return;const d=.4-t1;t1=.4;const p=S().p,on=I2.charge();if(etat().ici||(etat().ici=ZO.ici()?1:0))matin();else etat().j=S().day;if(att&&(att.t-=d)<=0)arrive();
 for(const q of troupes)if(!g.G.raid&&!g.G.assaut){for(const e of q.L)if(vif(e)&&!e.part){e.part={x:q.o.x,z:q.o.z,t:0};e.foe=null}if(!q.L.some(vif)){if(q.m)g.retire(q.m);q.f=1;if(q.L.some(e=>e.gone&&!e.dead))dit(`Les soldats ${VILS[q.id].de} repartent chez eux`,'')}}troupes=troupes.filter(q=>!q.f);
 if(!ZO.ici()||!on){if(on)for(const id of IDS)if(bati[id])bati[id].o.visible=false;for(const e of g.G.ents)if(e.fac=='grec'&&!e.renf&&!e.mar&&!e.large)g.removeEnt(e);return}
 for(const id of IDS){const D=dst(p,P(id));if(D<470)batis(id).o.visible=D<430;else if(bati[id])bati[id].o.visible=false;habite(id);const v=vil(id);if(D<P(id).r+8&&!v.vu){v.vu=1;fx('level');g.xp(70);dit(`${VILS[id].n}, ${TAILLE[v.t].toLowerCase()} de ${VILS[id].m}. ${VILS[id].nc}, ${id=='halia'?'leur cheffe':'leur chef'}, t'attend près du feu`,'or')}if(v.vc&&D>70){v.vc=0;v.r=-20;const c=g.G.ents.find(e=>e.vil==id&&e.chef);if(c)c.genou=0}}
 for(const e of g.G.ents)if(e.fac=='grec'&&e.genou)e.R.assis=1;suis(d);appel();if((t2-=d)<=0){t2=3;expedition()}}
