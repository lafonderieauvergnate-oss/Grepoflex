'use strict';
/* Thalassa — moteur : règles, monde, bots. Temps en ms de jeu (S.gt), n'avance que si la partie tourne. */
const SAVE='thalassa_v2',H=3600,RES=['w','s','a'];
const BLD={
senat:{n:'Sénat',c:[90,60,40],t:120,mx:25,pop:1,d:'Cœur politique de la cité : chaque niveau accélère les constructions.'},
bois:{n:'Camp de bûcherons',c:[45,25,10],t:60,mx:35,pop:1,d:'Produit du bois.'},
carriere:{n:'Carrière',c:[40,35,15],t:60,mx:35,pop:1,d:'Produit de la pierre.'},
mine:{n:"Mine d'argent",c:[45,40,25],t:70,mx:35,pop:1,d:"Produit des pièces d'argent."},
ferme:{n:'Ferme',c:[35,45,10],t:70,mx:40,pop:0,d:'Nourrit la population : bâtiments et soldats en consomment.'},
entrepot:{n:'Entrepôt',c:[50,50,20],t:80,mx:30,pop:0,d:'Augmente la capacité de stockage.'},
caserne:{n:'Caserne',c:[80,40,50],t:150,mx:30,pop:1,rq:{senat:2,ferme:2},d:"Forme l'infanterie et la cavalerie ; chaque niveau accélère l'entraînement."},
marche:{n:'Agora',c:[70,60,40],t:150,mx:25,pop:1,rq:{senat:3,entrepot:3},d:'Commerce : 500 de capacité marchande par niveau.'},
port:{n:'Port',c:[110,60,60],t:200,mx:30,pop:2,rq:{senat:5,bois:5},d:'Construit les navires ; chaque niveau accélère les chantiers navals.'},
temple:{n:'Temple',c:[110,150,90],t:240,mx:25,pop:2,rq:{senat:5,carriere:5},d:'Génère la faveur du dieu protecteur de la cité.'},
grotte:{n:'Grotte',c:[100,120,80],t:200,mx:10,pop:1,rq:{senat:6,marche:2},d:"Permet d'espionner ; chaque niveau protège des espions."},
muraille:{n:'Muraille',c:[40,160,20],t:180,mx:25,pop:1,rq:{caserne:3},d:'+4 % de défense terrestre et une milice par niveau.'}};
const UN={
epee:{n:'Porte-épée',l:1,a:5,at:'c',d:[14,8,30],c:[95,0,85],p:1,t:120,v:80,cap:16,rq:['caserne',1]},
archer:{n:'Archer',l:1,a:8,at:'j',d:[7,25,13],c:[120,0,75],p:1,t:140,v:120,cap:24,rq:['caserne',2]},
frondeur:{n:'Frondeur',l:1,a:23,at:'j',d:[7,8,2],c:[55,100,40],p:1,t:150,v:140,cap:8,rq:['caserne',3]},
hoplite:{n:'Hoplite',l:1,a:16,at:'t',d:[18,12,7],c:[0,75,150],p:1,t:160,v:100,cap:8,rq:['caserne',5]},
cavalier:{n:'Cavalier',l:1,a:60,at:'c',d:[18,1,24],c:[240,120,360],p:3,t:400,v:260,cap:72,rq:['caserne',8]},
char:{n:'Char',l:1,a:56,at:'t',d:[76,16,56],c:[200,440,320],p:4,t:600,v:180,cap:64,rq:['caserne',12]},
catapulte:{n:'Catapulte',l:1,a:100,at:'j',d:[30,30,30],c:[700,700,700],p:15,t:1200,v:40,cap:0,rq:['caserne',15]},
transport:{n:'Navire de transport',l:0,a:0,d:0,hold:26,c:[500,500,400],p:7,t:500,v:160,rq:['port',1]},
bireme:{n:'Birème',l:0,a:24,d:160,c:[800,700,180],p:8,t:600,v:220,rq:['port',2]},
galere:{n:"Galère d'assaut",l:0,a:200,d:60,c:[1300,300,800],p:10,t:700,v:260,rq:['port',4]},
colon:{n:'Navire colonisateur',l:0,a:0,d:0,c:[6000,6000,6000],p:80,t:6000,v:60,rq:['port',10],rq2:['senat',10]}};
const ATN={c:'contondant',t:'tranchant',j:'de jet'};
const GODS={
zeus:{n:'Zeus',pw:{foudre:{n:'Foudre',c:60,tg:'city',d:'Tue 10 % des troupes terrestres d’une cité ennemie.'},vent:{n:'Vent porteur',c:35,tg:'self',d:'La prochaine attaque lancée depuis cette cité gagne +10 %.'}}},
poseidon:{n:'Poséidon',pw:{maree:{n:'Marée généreuse',c:30,tg:'self',d:'Offre du bois à la cité.'},tempete:{n:'Tempête',c:70,tg:'move',d:'Une attaque entrante perd 20 % de ses navires.'}}},
hera:{n:'Héra',pw:{moisson:{n:'Moisson',c:30,tg:'self',d:'Offre pierre et argent à la cité.'},ferveur:{n:'Ferveur',c:60,tg:'self',d:'Achève instantanément 5 unités en formation.'}}},
athena:{n:'Athéna',pw:{egide:{n:'Égide',c:55,tg:'self',d:'+20 % de défense pendant 1 h (vitesse x1).'},sagesse:{n:'Sagesse',c:45,tg:'city',d:'Révèle troupes et bâtiments d’une cité.'}}}};
const DIFF={easy:{n:'Facile',prod:.8,think:1.6,agg:.4,noise:.4,sup:0,pcd:12,pmax:1,drift:.3},normal:{n:'Normal',prod:1,think:1,agg:1,noise:.25,sup:.6,pcd:6,pmax:2,drift:.6},hard:{n:'Difficile',prod:1.3,think:.6,agg:1.7,noise:.1,sup:1,pcd:2.5,pmax:4,drift:1}};
const PERS={
conq:{n:'Conquérant',agg:1.6,b:{caserne:1.3,port:1,muraille:.5},mix:{frondeur:3,hoplite:3,cavalier:3,char:2,catapulte:.2,transport:2.2,galere:2,epee:1,archer:1,bireme:1}},
batis:{n:'Bâtisseur',agg:.5,b:{caserne:.7,port:.7,muraille:1},mix:{epee:3,archer:3,hoplite:1,bireme:2,transport:1,frondeur:1}},
march:{n:'Marchand',agg:.6,b:{caserne:.8,port:1,muraille:.8,marche:1.5},mix:{epee:2,archer:2,hoplite:2,bireme:3,transport:1,frondeur:1,galere:1}},
garde:{n:'Gardien',agg:.8,b:{caserne:1,port:.9,muraille:1.4},mix:{epee:3,archer:3,char:1,bireme:3,hoplite:2,frondeur:1,transport:1}}};
const ST={war:'Guerre',neutral:'Neutre',peace:'Paix',ally:'Alliance'};
const BOTN=['Démétrios','Kallias','Théano','Lysandra','Phokion','Néarque','Myrtis','Alkibia','Xénon','Aspasie','Kléon','Ione','Thrasybule','Doris','Hippias','Korinna','Mélas','Phèdre','Agis','Daphné','Timon','Elpis','Lykos','Nikaia','Pausanias','Rhéa','Sostratos','Thaïs','Ariston','Zénobie'];
const CN1=['Ka','Mé','Ther','Pha','Ly','Kor','Ari','Del','Sy','Nax','Tel','Hel','Kyr','Lam','Pel','Myr','Ak','Eu','Lé','Pyl','Sa','Té','Or','Kal'];
const CN2=['os','ia','ène','ée','ion','ante','opolis','ysse','ade','ma','thos','ra','ké','nis'];
let S=null;
const R=Math.round,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const cname=()=>pick(CN1)+pick(CN2);
const me=()=>S.players[S.pid];
const citiesOf=o=>Object.values(S.cities).filter(c=>c.o===o);
const uSum=(u,f)=>{let s=0;for(const k in u)if(u[k])s+=u[k]*f(UN[k],k);return s};
const uPop=u=>uSum(u,x=>x.p);
const uCount=u=>uSum(u,()=>1);
const landPop=u=>uSum(u,x=>x.l?x.p:0);
const hold=u=>(u.transport||0)*UN.transport.hold;
const lvq=(c,b)=>c.b[b]+c.bq.filter(q=>q.b==b).length;
const bcost=(c,b)=>BLD[b].c.map(x=>R(x*1.26**lvq(c,b)));
const btime=(c,b)=>BLD[b].t*1.2**lvq(c,b)/(1+.04*c.b.senat)/S.speed;
const RB={w:'bois',s:'carriere',a:'mine'};
const prodH=(c,k)=>{const l=c.b[RB[k]];return (l?60+25*l*1.12**l:10)*S.speed*(c.o===S.pid?1:DIFF[S.diff].prod)};
const cap=c=>R(1500*1.17**(c.b.entrepot-1));
const popMax=c=>R(90+14*c.b.ferme*1.06**c.b.ferme);
function popUsed(c){let p=0;for(const b in BLD)p+=c.b[b]*BLD[b].pop;p+=uPop(c.u);
 for(const q of c.uq.concat(c.nq))p+=q.n*UN[q.k].p;
 for(const m of S.mv)if((m.k=='ret'?m.t:m.f)===c.id&&m.o===c.o)p+=uPop(m.u);
 for(const id in S.cities)for(const s of S.cities[id].sup)if(s.f===c.id)p+=uPop(s.u);return p}
const can=(c,cost)=>RES.every((k,i)=>c.r[k]>=cost[i]);
const pay=(c,cost)=>RES.forEach((k,i)=>c.r[k]-=cost[i]);
const rqOk=(c,rq)=>!rq||Object.entries(rq).every(([b,l])=>c.b[b]>=l);
const uOk=(c,k)=>{const u=UN[k];return c.b[u.rq[0]]>=u.rq[1]&&(!u.rq2||c.b[u.rq2[0]]>=u.rq2[1])};
const pts=c=>Object.keys(BLD).reduce((s,b)=>s+c.b[b]*(b=='senat'?14:b=='temple'?12:8),0);
const ppts=o=>citiesOf(o).reduce((s,c)=>s+pts(c),0);
function tpos(id){if(id[0]=='S'){const[i,s]=id.slice(1).split('_').map(Number),sl=S.islands[i].slots[s];return{x:sl.x,y:sl.y,isl:i}}const c=S.cities[id];return c?{x:c.x,y:c.y,isl:c.isl}:null}
function travelSec(f,t,u,k){const d=Math.max(12,Math.hypot(f.x-t.x,f.y-t.y));let v=1e9;
 if(k=='spy')v=320;else if(k=='trade')v=200;else for(const x in u)if(u[x]>0)v=Math.min(v,UN[x].v);
 if(v>=1e9)v=200;return (d/v*H+90)/S.speed}
function clock(gt){const s=Math.floor(gt/1000)+8*H,d=Math.floor(s/86400)+1,h=Math.floor(s%86400/H),m=Math.floor(s%H/60),x=s%60;
 return 'Jour '+d+' · '+String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':'+String(x).padStart(2,'0')}
function dur(sec){sec=Math.max(0,Math.ceil(sec));const h=Math.floor(sec/H),m=Math.floor(sec%H/60),x=sec%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')}
const F=n=>R(n).toLocaleString('fr-FR');
const fmtR=r=>F(r[0])+' bois, '+F(r[1])+' pierre, '+F(r[2])+' argent';
const notes=[];const note=(t,kind)=>notes.push({t,kind});
// ---- monde
function newGame(o){
 S={v:2,gt:0,speed:o.speed,diff:o.diff,nid:1,pid:'p0',islands:[],cities:{},players:{},mv:[],rep:[],msg:[],news:[],fav:{zeus:0,poseidon:0,hera:0,athena:0},prot:6*H*1000/o.speed,cur:null,paused:false,bb:{}};
 const W=1000;let tries=0;
 while(S.islands.length<24&&tries++<4000){const r=rnd(42,82),x=rnd(70,W-70),y=rnd(70,W-70);
  if(S.islands.some(i=>Math.hypot(i.x-x,i.y-y)<i.r+r+55))continue;
  const n=14,ph=rnd(0,6),pts=[];for(let k=0;k<n;k++){const a=k/n*Math.PI*2;pts.push(+(r*(.82+.2*Math.sin(a*3+ph)+rnd(-.07,.07))).toFixed(1))}
  const ns=r>70?5:r>55?4:3,slots=[],vil=[];
  for(let k=0;k<ns;k++){const a=(k+rnd(.1,.4))/ns*Math.PI*2,rr=pts[Math.round(a/(Math.PI*2)*n)%n]*.68;slots.push({x:R(x+Math.cos(a)*rr),y:R(y+Math.sin(a)*rr*.85)})}
  for(let k=0;k<2;k++){const a=(k+.5+rnd(-.1,.1))/2*Math.PI*2+ph,rr=r*.32;vil.push({x:R(x+Math.cos(a)*rr),y:R(y+Math.sin(a)*rr),n:cname(),lv:1+(Math.random()*3|0)})}
  S.islands.push({id:S.islands.length,x:R(x),y:R(y),r:R(r),pts,slots,vil,tree:Math.random()*1e6|0})}
 const free=[];S.islands.forEach((i,ii)=>i.slots.forEach((s,si)=>free.push([ii,si])));
 free.sort((a,b)=>{const A=S.islands[a[0]],B=S.islands[b[0]];return Math.hypot(A.x-500,A.y-500)-Math.hypot(B.x-500,B.y-500)});
 S.players.p0={id:'p0',name:o.name||'Vous',hum:1};
 const start=free.shift();addCity('p0',start[0],start[1],o.city||'Thalassa');
 free.sort(()=>Math.random()-.5);
 const pk=Object.keys(PERS);
 for(let k=0;k<30&&free.length;k++){const id='b'+k,ai=pk[k%pk.length];
  S.players[id]={id,name:BOTN[k],ai,st:ai=='conq'&&Math.random()<.5?'neutral':pick(['neutral','neutral','peace']),sc:R(rnd(-15,25)),next:rnd(0,600)*1000};
  const [ii,si]=free.shift(),c=addCity(id,ii,si,cname());
  for(const b of['bois','carriere','mine','ferme','entrepot','senat'])c.b[b]+=Math.random()*3|0}
 const bots=Object.keys(S.players).filter(x=>x!='p0');
 for(let k=0;k<12;k++){const a=pick(bots),b=pick(bots);if(a!=b)S.bb[[a,b].sort().join('|')]='war'}
 S.cur=citiesOf('p0')[0].id;
 S.msg.push({id:S.nid++,at:0,from:null,t:'Bienvenue, archonte. Développez votre cité, nouez des alliances ou soumettez vos voisins. Vous êtes sous protection divine pendant '+dur(S.prot/1000)+' : personne ne peut vous attaquer, et vous ne pouvez attaquer personne.'});
 return S}
function addCity(o,ii,si,name){const sl=S.islands[ii].slots[si],id='c'+(S.nid++);
 const b={};for(const k in BLD)b[k]=0;Object.assign(b,{senat:1,bois:1,carriere:1,mine:1,ferme:1,entrepot:1});
 const u={};for(const k in UN)u[k]=0;
 S.cities[id]={id,n:name,o,isl:ii,sl:si,x:sl.x,y:sl.y,b,r:{w:500,s:500,a:500},u,bq:[],uq:[],nq:[],sup:[],god:null,egide:0,vent:0,vil:{}};
 sl.city=id;return S.cities[id]}
// ---- statut diplomatique
const bbKey=(a,b)=>[a,b].sort().join('|');
function rel(a,b){if(a===b)return 'self';if(a==S.pid)return S.players[b].st;if(b==S.pid)return S.players[a].st;return S.bb[bbKey(a,b)]||'neutral'}
function setRel(a,b,st){if(a==S.pid||b==S.pid){const bot=S.players[a==S.pid?b:a];if(bot.st!=st){bot.st=st;news(bot.name+' : '+ST[st].toLowerCase()+' avec vous.')}}else S.bb[bbKey(a,b)]=st}
const hostile=(a,b)=>rel(a,b)=='war';
function news(t){S.news.unshift({at:S.gt,t});S.news.length=Math.min(S.news.length,60)}
function msg(from,t,act){if(act&&from){const p=S.players[from];if(S.gt-(p.lm??0)<8*H*1000/S.speed)return;p.lm=S.gt}S.msg.unshift({id:S.nid++,at:S.gt,from,t,act});S.msg.length=Math.min(S.msg.length,60);if(act)note('Message de '+S.players[from].name,'msg')}
function report(o){S.rep.unshift(Object.assign({id:S.nid++,at:S.gt,read:0},o));S.rep.length=Math.min(S.rep.length,80)}
// ---- actions (communes joueur & bots)
function build(c,b){const d=BLD[b];if(lvq(c,b)>=d.mx)return 'Niveau maximum atteint';if(!rqOk(c,d.rq))return 'Prérequis manquants';
 if(c.bq.length>=(c.o==S.pid?3:2))return 'File de construction pleine';
 const cost=bcost(c,b);if(!can(c,cost))return 'Ressources insuffisantes';
 if(d.pop&&popUsed(c)+d.pop>popMax(c))return 'Population insuffisante : agrandissez la ferme';
 const tm=btime(c,b)*1000;pay(c,cost);const st=c.bq.length?c.bq[c.bq.length-1].end:S.gt;c.bq.push({b,st,end:st+tm});return ''}
function cancelBuild(c,i){const q=c.bq[i];if(!q||i!=c.bq.length-1)return;c.bq.pop();
 const l=lvq(c,q.b);BLD[q.b].c.forEach((x,j)=>c.r[RES[j]]=Math.min(cap(c),c.r[RES[j]]+R(x*1.26**l*.9)))}
function maxTrain(c,k){const u=UN[k];let n=Math.floor((popMax(c)-popUsed(c))/u.p);u.c.forEach((x,i)=>{if(x)n=Math.min(n,Math.floor(c.r[RES[i]]/x))});return Math.max(0,n)}
function train(c,k,n){const u=UN[k];if(!uOk(c,k))return 'Bâtiment requis';n=Math.min(n|0,maxTrain(c,k));if(n<1)return 'Ressources ou population insuffisantes';
 const q=u.l?c.uq:c.nq;if(q.length>=7)return 'File pleine';pay(c,u.c.map(x=>x*n));
 const per=u.t*1000/S.speed/(1+.06*(u.l?c.b.caserne:c.b.port));q.push({k,n,per,next:q.length?0:S.gt+per});return ''}
function needTr(f,t,u){return f.isl!==t.isl&&landPop(u)>0}
function send(k,f,tid,u,extra){const t=tpos(tid);if(!t)return 'Cible introuvable';u=Object.fromEntries(Object.entries(u||{}).filter(([x,n])=>n>0));
 for(const x in u)if((f.u[x]||0)<u[x])return 'Troupes insuffisantes';
 if((k=='atk'||k=='sup'||k=='col')&&!uCount(u))return 'Choisissez des unités';
 if(needTr(f,t,u)&&landPop(u)>hold(u))return 'Transports insuffisants : '+landPop(u)+' places requises, '+hold(u)+' disponibles';
 const tc=S.cities[tid];
 if(k=='atk'){if(!tc)return 'Cible invalide';if(tc.o===f.o)return 'Vous ne pouvez pas attaquer vos propres cités';
  if(S.gt<S.prot&&(tc.o==S.pid||f.o==S.pid))return 'Protection divine encore active';
  const r=rel(f.o,tc.o);if(r=='ally'||r=='peace'){if(f.o!=S.pid)return 'Paix en vigueur';}}
 if(k=='col'&&(tc||!u.colon))return 'Il faut un navire colonisateur et un emplacement libre';
 if(u.colon&&k=='atk'&&!uSum(u,x=>x.l?1:0))return 'Le colonisateur doit être escorté de troupes terrestres';
 const r=extra&&extra.r||[0,0,0];if(r.some((x,i)=>f.r[RES[i]]<x))return 'Ressources insuffisantes';
 for(const x in u)f.u[x]-=u[x];RES.forEach((x,i)=>f.r[x]-=r[i]);
 const sec=travelSec(f,t,u,k),m=Object.assign({id:S.nid++,k,o:f.o,f:f.id,t:tid,u,r,st:S.gt,at:S.gt+sec*1000},extra||{},{r});
 if(k=='atk'&&f.vent){m.vent=1;f.vent=0}
 S.mv.push(m);
 if(k=='atk'){if(f.o==S.pid&&S.players[tc.o]&&!S.players[tc.o].hum){const b=S.players[tc.o];b.sc=Math.max(-100,b.sc-30);if(b.st!='war')setRel(S.pid,b.id,'war')}
  if(f.o!=S.pid&&tc.o!=S.pid&&!hostile(f.o,tc.o))setRel(f.o,tc.o,'war');
  if(tc.o==S.pid)note('Attaque entrante sur '+tc.n+' !','atk');respond(m)}
 return ''}
function cancelMove(m){const lim=Math.min(600*1000/S.speed,(m.at-m.st)/2);if(m.k=='ret'||S.gt-m.st>lim)return 'Trop tard pour annuler';
 const back=S.gt-m.st;Object.assign(m,{k:'ret',t:m.f,f:m.t,st:S.gt,at:S.gt+back,canceled:1});return ''}
// renforts automatiques des bots (alliés du joueur, et défense de leurs propres cités)
function respond(m){const tc=S.cities[m.t],D=DIFF[S.diff];
 for(const p of Object.values(S.players)){if(p.hum)continue;const ownDef=p.id===tc.o,ally=tc.o==S.pid&&p.st=='ally';
  if(!ownDef&&!ally)continue;if(Math.random()>(ownDef?D.sup:Math.max(.5,D.sup)))continue;
  for(const c of citiesOf(p.id)){if(c.id===tc.id)continue;const u={};
   for(const k of['epee','archer','hoplite','bireme','char'])if(c.u[k]>0)u[k]=Math.floor(c.u[k]*(ownDef?.5:.35));
   if(needTr(c,tc,u)){const h=(c.u.transport||0)*UN.transport.hold;let need=landPop(u);if(need>h){for(const k of['epee','archer','hoplite','char'])if(u[k]){const cut=Math.min(u[k],Math.ceil((need-h)/UN[k].p));u[k]-=cut;need-=cut*UN[k].p}}
    if(landPop(u))u.transport=Math.min(c.u.transport,Math.ceil(landPop(u)/UN.transport.hold))}
   if(uCount(u)<3)continue;
   if(S.gt+travelSec(c,tc,u,'sup')*1000>=m.at)continue;
   send('sup',c,tc.id,u,{auto:1,until:m.at+1800*1000/S.speed});
   if(ally)note(p.name+' envoie des renforts à '+tc.n,'sup')}}}
// ---- combat
function fight(a,d){if(d<=0)return{win:a>0,aL:0,dL:a>0?1:0};if(a<=0)return{win:false,aL:1,dL:0};return a>d?{win:true,aL:(d/a)**1.5,dL:1}:{win:false,aL:1,dL:(a/d)**1.5}}
function lose(u,frac,f){const dead={};for(const k in u)if(u[k]&&f(UN[k])){const n=frac>=1?u[k]:Math.round(u[k]*frac);dead[k]=n;u[k]-=n}return dead}
function addTo(a,b){for(const k in b)if(b[k])a[k]=(a[k]||0)+b[k];return a}
function battle(m){const c=S.cities[m.t];if(!c)return goBack(m);
 const A=m.u,pools=[{o:c.o,u:c.u}].concat(c.sup),before={a:Object.assign({},A),d:pools.reduce((s,p)=>addTo(s,p.u),{})};
 const lossA={},lossD={},L=[];let win=true,buf=(m.vent?1.1:1);
 const nA=uSum(A,x=>x.l?0:x.a)*buf,nD=pools.reduce((s,p)=>s+uSum(p.u,x=>x.l?0:x.d),0);
 if(nD>0){const f=fight(nA,nD);L.push('Bataille navale : '+F(nA)+' contre '+F(nD));
  if(!f.win){addTo(lossA,lose(A,1,()=>1));pools.forEach(p=>addTo(lossD,lose(p.u,f.dL,x=>!x.l)));win=false}
  else{addTo(lossA,lose(A,f.aL,x=>!x.l));pools.forEach(p=>addTo(lossD,lose(p.u,1,x=>!x.l)))}}
 let conquered=false,loot=[0,0,0];
 if(win&&uSum(A,x=>x.l?1:0)){const at={c:0,t:0,j:0};for(const k in A)if(A[k]&&UN[k].l)at[UN[k].at]+=A[k]*UN[k].a*buf;
  const tot=at.c+at.t+at.j,wall=Math.max(0,c.b.muraille-Math.floor((A.catapulte||0)/2));
  let D=pools.reduce((s,p)=>s+uSum(p.u,x=>x.l?(x.d[0]*at.c+x.d[1]*at.t+x.d[2]*at.j)/(tot||1):0),0);
  D=(D*(1+.04*wall)+30*wall+10)*(c.egide>S.gt?1.2:1);
  const f=fight(tot,D);L.push('Bataille terrestre : '+F(tot)+' contre '+F(D)+(wall?' (muraille '+wall+')':''));
  if(!f.win){addTo(lossA,lose(A,1,x=>x.l));pools.forEach(p=>addTo(lossD,lose(p.u,f.dL,x=>x.l)));win=false}
  else{addTo(lossA,lose(A,f.aL,x=>x.l));pools.forEach(p=>addTo(lossD,lose(p.u,1,x=>x.l)));
   let carry=uSum(A,x=>x.cap||0);const tl=RES.reduce((s,k)=>s+c.r[k],0);
   if(tl>0)RES.forEach((k,i)=>{const x=Math.min(c.r[k],R(carry*c.r[k]/tl));loot[i]=x;c.r[k]-=x});
   if(A.colon>0){conquered=true}}}
 else if(win)L.push('Aucune troupe terrestre : pas de pillage.');
 c.sup=c.sup.filter(s=>uCount(s.u)>0);
 const prev=c.o,pa=S.players[m.o],pd=S.players[prev];
 if(conquered){A.colon--;c.o=m.o;c.u=Object.assign(Object.fromEntries(Object.keys(UN).map(k=>[k,0])),A);c.sup=[];c.bq=[];c.uq=[];c.nq=[];c.god=null;
  RES.forEach((k,i)=>c.r[k]+=loot[i]);loot=[0,0,0];L.push(c.n+' est conquise par '+pa.name+' !');news(pa.name+' a conquis '+c.n+' ('+pd.name+')');
  for(const mv of S.mv)if(mv.t===c.id&&mv.k=='ret')mv.lost=1;
  if(!citiesOf(prev).length){if(prev==S.pid)S.over=1;else{news(pd.name+' a disparu du monde égéen.');pd.dead=1}}
  if(m.o==S.pid&&S.cur==null)S.cur=c.id}
 const involve=[m.o,prev].concat(pools.slice(1).map(p=>p.o));
 if(involve.includes(S.pid)){const mine=m.o==S.pid;
  report({kind:'atk',win:mine?win:!win,title:(mine?(win?'Victoire':'Défaite')+' — attaque sur ':(win?'Défaite':'Victoire')+' — défense de ')+c.n,
   who:pa.name+' ('+S.cities[m.f]?.n+') → '+pd.name+' ('+c.n+')',lines:L,before,lossA,lossD,loot,conquered})}
 if(conquered){if(prev==S.pid)note(c.n+' est tombée !','atk');return}
 if(uCount(A))goBack(m,loot);
 }
function goBack(m,loot){const f=S.cities[m.f];const pos=tpos(m.t);if(!f||!pos)return;
 const sec=travelSec(pos,f,m.u,'ret');S.mv.push({id:S.nid++,k:'ret',o:m.o,f:m.t,t:m.f,u:m.u,r:loot||[0,0,0],st:S.gt,at:S.gt+sec*1000})}
function spyRep(c){return{units:addTo(Object.assign({},c.u),c.sup.reduce((s,p)=>addTo(s,p.u),{})),b:Object.assign({},c.b),r:Object.assign({},c.r)}}
function arrive(m){const c=S.cities[m.t];
 if(m.k=='atk')return battle(m);
 if(m.k=='ret'){const o=S.cities[m.t];if(!o||o.o!==m.o||m.lost)return;addTo(o.u,m.u);RES.forEach((k,i)=>o.r[k]=Math.min(cap(o),o.r[k]+m.r[i]));return}
 if(m.k=='sup'){if(!c)return goBack(m);if(c.o===m.o){addTo(c.u,m.u);return}c.sup.push({o:m.o,f:m.f,u:m.u,until:m.until||0});
  if(c.o==S.pid&&m.o!=S.pid)report({kind:'info',win:1,title:'Renforts de '+S.players[m.o].name+' arrivés à '+c.n,lines:[F(uCount(m.u))+' unités défendent désormais votre cité.']});return}
 if(m.k=='trade'){if(!c)return;RES.forEach((k,i)=>c.r[k]=Math.min(cap(c),c.r[k]+m.r[i]));
  if(m.back&&m.back.some(x=>x>0)){const back=m.back;RES.forEach((k,i)=>c.r[k]=Math.max(0,c.r[k]-back[i]));const f=S.cities[m.f];
   if(f)S.mv.push({id:S.nid++,k:'trade',o:c.o,f:c.id,t:f.id,u:{},r:back,st:S.gt,at:S.gt+travelSec(c,f,{},'trade')*1000})}
  if(c.o==S.pid&&m.o!=S.pid)report({kind:'info',win:1,title:'Marchandises reçues à '+c.n,lines:['De '+S.players[m.o].name+' : '+fmtR(m.r)]});return}
 if(m.k=='spy'){if(!c)return;const ok=m.r[2]>c.b.grotte*900+200;
  if(m.o==S.pid)report({kind:'spy',win:ok,title:(ok?'Espionnage réussi : ':'Espion capturé à ')+c.n,lines:ok?['Cité de '+S.players[c.o].name]:['La grotte de la cité a démasqué votre espion.'],spy:ok?spyRep(c):null});
  else if(c.o==S.pid&&!ok)report({kind:'info',win:1,title:'Espion démasqué à '+c.n,lines:['Un espion de '+S.players[m.o].name+' a été capturé.']});
  if(ok&&m.o!=S.pid)S.players[m.o].intel=Object.assign(S.players[m.o].intel||{},{[c.id]:S.gt});
  else if(!ok&&c.o!=S.pid&&m.o==S.pid){const b=S.players[c.o];b.sc-=8}
  c.r.a+=m.r[2]*(ok?0:.5);return}
 if(m.k=='col'){const pos=tpos(m.t);const[i,s]=m.t.slice(1).split('_').map(Number);
  if(S.islands[i].slots[s].city){return goBack(m)}
  m.u.colon--;const nc=addCity(m.o,i,s,m.o==S.pid?'Colonie '+citiesOf(m.o).length:cname());addTo(nc.u,m.u);
  news(S.players[m.o].name+' a fondé '+nc.n);if(m.o==S.pid)report({kind:'info',win:1,title:'Nouvelle cité fondée : '+nc.n,lines:['Vos colons ont fondé une cité. Sélectionnez-la en haut de l’écran.']})}}
// ---- pouvoirs divins
function cast(c,pw,target){const g=c.god;if(!g||!c.b.temple)return 'Aucun dieu vénéré dans cette cité';const P=GODS[g].pw[pw];if(!P)return 'Pouvoir inconnu';
 if(S.fav[g]<P.c)return 'Faveur insuffisante';
 if(pw=='foudre'){const t=S.cities[target];if(!t||t.o==S.pid)return 'Choisissez une cité ennemie';lose(t.u,.1,x=>x.l);if(!S.players[t.o].hum)S.players[t.o].sc-=10}
 if(pw=='vent')c.vent=1;
 if(pw=='maree')c.r.w=Math.min(cap(c),c.r.w+300+80*c.b.temple);
 if(pw=='moisson'){c.r.s=Math.min(cap(c),c.r.s+200+60*c.b.temple);c.r.a=Math.min(cap(c),c.r.a+200+60*c.b.temple)}
 if(pw=='ferveur'){let n=5;for(const q of[c.uq,c.nq])while(n>0&&q[0]){c.u[q[0].k]++;q[0].n--;n--;if(!q[0].n){q.shift();if(q[0])q[0].next=S.gt+q[0].per}}}
 if(pw=='egide')c.egide=S.gt+H*1000/S.speed;
 if(pw=='tempete'){const m=S.mv.find(x=>x.id==target);if(!m||m.k!='atk'||m.o==S.pid)return 'Choisissez une attaque entrante';lose(m.u,.2,x=>!x.l);
  if(needTr({isl:-1},{isl:-2},m.u)){const h=hold(m.u);let lp=landPop(m.u);for(const k in m.u)if(UN[k].l&&lp>h&&m.u[k]){const cut=Math.min(m.u[k],Math.ceil((lp-h)/UN[k].p));m.u[k]-=cut;lp-=cut*UN[k].p}}}
 if(pw=='sagesse'){const t=S.cities[target];if(!t)return 'Cible invalide';report({kind:'spy',win:1,title:'Vision d’Athéna : '+t.n,lines:['Cité de '+S.players[t.o].name],spy:spyRep(t)})}
 S.fav[g]-=P.c;return ''}
// ---- villages paysans
function canFarm(c,isl){return c.isl===isl}
function farm(c,isl,vi){const v=S.islands[isl].vil[vi],key=isl+'_'+vi;if(!canFarm(c,isl))return 'Il faut une cité sur cette île';
 const cd=(c.vil[key]||0);if(S.gt<cd)return 'Le village a déjà donné';const amt=R((40+35*v.lv)*Math.sqrt(S.speed)*(1+c.b.senat*.05));
 RES.forEach(k=>c.r[k]=Math.min(cap(c),c.r[k]+amt));c.vil[key]=S.gt+2400*1000/S.speed;return ''}
// ---- diplomatie & commerce joueur
function diplo(id,act){const b=S.players[id],st=b.st;let ok=false,t='';
 if(act=='war'){setRel(S.pid,id,'war');b.sc=Math.min(b.sc,-40);return 'Vous avez déclaré la guerre à '+b.name}
 if(act=='peace'){ok=(st=='war'&&(b.sc>-60||ppts(S.pid)>ppts(id)*1.3))||(st=='neutral'&&b.sc>-10);if(ok){setRel(S.pid,id,'peace');b.sc+=10}t=ok?b.name+' accepte la paix.':b.name+' refuse la paix.'}
 if(act=='ally'){ok=st=='peace'&&b.sc>=45&&b.ai!='conq'||st=='peace'&&b.sc>=70;if(ok)setRel(S.pid,id,'ally');t=ok?b.name+' rejoint votre alliance !':b.name+' refuse l’alliance (relation insuffisante).'}
 if(act=='break'){setRel(S.pid,id,'neutral');b.sc-=25;t='Alliance rompue avec '+b.name}
 return t}
function botValue(c,k){return 1/(c.r[k]+400)}
function tradeOffer(f,tc,give,get){const b=S.players[tc.o];if(!b||b.hum)return{ok:false,t:'Cible invalide'};if(b.st=='war')return{ok:false,t:b.name+' refuse de commercer en temps de guerre.'};
 const capM=f.b.marche*500;if(!f.b.marche)return{ok:false,t:'Construisez une Agora'};const g=give.reduce((a,b)=>a+b,0);if(g>capM)return{ok:false,t:'Capacité marchande : '+F(capM)};
 if(get.some((x,i)=>x>tc.r[RES[i]]))return{ok:false,t:b.name+' n’a pas ces ressources.'};
 const vg=give.reduce((s,x,i)=>s+x*botValue(tc,RES[i]),0),vr=get.reduce((s,x,i)=>s+x*botValue(tc,RES[i]),0);
 const fac={ally:.8,peace:.95,neutral:1.1}[b.st]*(b.ai=='march'?.9:1);const ok=vg>=vr*fac;
 if(!ok)return{ok:false,t:b.name+' juge l’offre insuffisante.'};
 const e=send('trade',f,tc.id,{},{r:give,back:get});if(e)return{ok:false,t:e};
 b.sc=Math.min(100,b.sc+(get.every(x=>!x)?Math.min(30,g/150):3));return{ok:true,t:get.every(x=>!x)?'Cadeau envoyé à '+b.name+'.':b.name+' accepte l’échange.'}}
function answer(mid,yes){const m=S.msg.find(x=>x.id==mid);if(!m||!m.act||m.done)return'';m.done=yes?'Accepté':'Refusé';const b=S.players[m.from],a=m.act,c=S.cities[S.cur];
 if(!yes){if(a.type=='tribute')setRel(S.pid,b.id,'war');b.sc-=5;return''}
 if(a.type=='peace')setRel(S.pid,b.id,'peace');
 if(a.type=='ally')setRel(S.pid,b.id,'ally');
 if(a.type=='tribute'){if(!can(c,a.r)){m.done='';return 'Ressources insuffisantes dans '+c.n}pay(c,a.r);b.sc+=20}
 if(a.type=='trade'){const bc=S.cities[a.c];if(!bc||!can(c,a.give)){m.done='';return 'Ressources insuffisantes'}pay(c,a.give);
  S.mv.push({id:S.nid++,k:'trade',o:S.pid,f:c.id,t:bc.id,u:{},r:a.give,st:S.gt,at:S.gt+travelSec(c,bc,{},'trade')*1000});
  S.mv.push({id:S.nid++,k:'trade',o:b.id,f:bc.id,t:c.id,u:{},r:a.get,st:S.gt,at:S.gt+travelSec(c,bc,{},'trade')*1000});b.sc+=5}
 return''}
// ---- IA
function botThink(p){const D=DIFF[S.diff],P=PERS[p.ai],cs=citiesOf(p.id);if(!cs.length){p.dead=1;return}
 for(const c of cs){botBuild(c,p);botTrain(c,p);botAct(c,p,D,P)}
 botDiplo(p,D,P);
 p.next=S.gt+rnd(500,800)*1000/S.speed*D.think}
function botBuild(c,p){if(c.bq.length>=2)return;const P=PERS[p.ai],s=c.b.senat,pm=popMax(c),pu=popUsed(c);
 const want={bois:s*1.4+3,carriere:s*1.3+3,mine:s*1.3+3,senat:99,ferme:pu>pm*.82?99:s*1.2,entrepot:RES.some(k=>c.r[k]>cap(c)*.8)?99:s*1.1,
  caserne:s*.9*(P.b.caserne||1),marche:s*.4*(P.b.marche||1),port:s>4?s*.8*(P.b.port||1):0,temple:s>5?s*.5:0,grotte:s>6?3:0,muraille:s*.7*(P.b.muraille||1)};
 const opts=Object.keys(BLD).filter(b=>rqOk(c,BLD[b].rq)&&lvq(c,b)<BLD[b].mx).map(b=>[b,(want[b]-lvq(c,b))*(b=='senat'?.35:1)+rnd(0,1.5)]).sort((a,b)=>b[1]-a[1]);
 for(const[b,sc]of opts.slice(0,3))if(sc>0&&!build(c,b))return}
function botTrain(c,p){const P=PERS[p.ai],free=popMax(c)-popUsed(c);if(free<8)return;
 if(c.b.senat>=10&&c.b.port>=10&&!c.u.colon&&!c.nq.some(q=>q.k=='colon')&&Math.random()<.25&&can(c,UN.colon.c)){train(c,'colon',1);return}
 const ks=Object.keys(P.mix).filter(k=>uOk(c,k));if(!ks.length)return;
 for(let i=0;i<2;i++){let tot=ks.reduce((s,k)=>s+P.mix[k],0),r=Math.random()*tot,k=ks[0];for(const x of ks){r-=P.mix[x];if(r<=0){k=x;break}}
  const q=UN[k].l?c.uq:c.nq;if(q.length>1)continue;const n=Math.floor(maxTrain(c,k)*rnd(.3,.6));if(n>0)train(c,k,n)}}
function botAct(c,p,D,P){if(S.gt<S.prot)return;
 // colonisation
 if(c.u.colon>0){const t=nearFree(c);const tc=null;if(t&&Math.random()<.6){const esc={colon:1};if(t.isl!==c.isl&&c.u.transport)esc.transport=1;send('col',c,t.id,esc);return}}
 if(Math.random()>.45*P.agg*D.agg)return;
 const offK=['frondeur','hoplite','cavalier','char','catapulte','epee'],u={};for(const k of offK)if(c.u[k])u[k]=c.u[k];
 const la=uSum(u,x=>x.a);if(la<120)return;
 const pin=S.mv.filter(m=>m.k=='atk'&&m.o!=S.pid&&S.cities[m.t]&&S.cities[m.t].o==S.pid).length,okP=pin<D.pmax&&S.gt-(p.lpa??-1e15)>D.pcd*H*1000/S.speed&&(S.diff!='easy'||ppts(S.pid)>=ppts(p.id)*.3);
 const targets=Object.values(S.cities).filter(t=>t.o!==p.id&&(t.o!=S.pid||okP)&&Math.hypot(t.x-c.x,t.y-c.y)<520&&(hostile(p.id,t.o)||(t.o!=S.pid&&rel(p.id,t.o)=='neutral'&&P.agg>1&&Math.random()<.3)||(t.o==S.pid&&p.st=='neutral'&&P.agg*D.agg>1.5&&Math.random()<.25)));
 let best=null,bs=0;
 for(const t of targets){const noise=1+rnd(-D.noise,D.noise),ld=uSum(t.u,x=>x.l?(x.d[0]+x.d[1]+x.d[2])/3:0)*(1+.04*t.b.muraille)*noise+30*t.b.muraille,nd=uSum(t.u,x=>x.l?0:x.d)*noise;
  const na=(c.u.galere||0)*200;if(nd>0&&na<nd*1.3)continue;const ratio=la/(ld+1);if(ratio<1.4)continue;
  const sc=ratio*(t.o==S.pid?1.3:1)/(1+Math.hypot(t.x-c.x,t.y-c.y)/300);if(sc>bs){bs=sc;best={t,nd}}}
 if(!best)return;const t=best.t;if(best.nd>0)u.galere=c.u.galere;
 if(c.u.colon&&P.agg>1&&Math.random()<.5&&!(t.o==S.pid&&S.diff!='hard'&&citiesOf(S.pid).length<2))u.colon=1;
 if(needTr(c,t,u)){const h=(c.u.transport||0)*UN.transport.hold;if(h<landPop(u)){let need=landPop(u)-h;for(const k of offK)if(u[k]&&need>0){const cut=Math.min(u[k],Math.ceil(need/UN[k].p));u[k]-=cut;need-=cut*UN[k].p}}
  u.transport=Math.min(c.u.transport||0,Math.ceil(landPop(u)/UN.transport.hold));if(!u.transport)return}
 if(uSum(u,x=>x.a)<100)return;if(!send('atk',c,t.id,u)&&t.o==S.pid)p.lpa=S.gt}
function nearFree(c){let best=null,bd=1e9;S.islands.forEach((i,ii)=>i.slots.forEach((s,si)=>{if(s.city)return;const d=Math.hypot(s.x-c.x,s.y-c.y);if(d<bd){bd=d;best={id:'S'+ii+'_'+si,isl:ii}}}));return bd<600?best:null}
function botDiplo(p,D,P){const r=Math.random(),pp=ppts(S.pid),bp=ppts(p.id);
 // dérive de la relation
 p.sc+=({conq:-.6,batis:.5,march:.6,garde:.2}[p.ai])*D.drift-(S.diff=='hard'?.4:0);p.sc=Math.max(-100,Math.min(100,p.sc));
 if(p.st=='neutral'&&p.sc<-45&&S.gt>S.prot){setRel(S.pid,p.id,'war');msg(p.id,p.name+' vous déclare la guerre !')}
 else if(p.st=='war'&&(p.sc>-30||pp>bp*1.6)&&r<.15&&!S.msg.some(m=>m.from==p.id&&m.act&&!m.done))msg(p.id,p.name+' propose de faire la paix.',{type:'peace'});
 else if(p.st=='peace'&&p.sc>55&&r<.12&&!S.msg.some(m=>m.from==p.id&&m.act&&!m.done))msg(p.id,p.name+' vous propose une alliance : ses troupes défendront vos cités.',{type:'ally'});
 else if(p.st=='neutral'&&P.agg>1&&bp>pp*1.2&&S.gt>S.prot&&r<.08&&!S.msg.some(m=>m.from==p.id&&m.act&&!m.done)){const x=R(bp*4);msg(p.id,p.name+' exige un tribut de '+F(x)+' de chaque ressource, sinon ce sera la guerre.',{type:'tribute',r:[x,x,x]})}
 else if(p.st!='war'&&r>.9&&!S.msg.some(m=>m.from==p.id&&m.act&&!m.done)){const bc=citiesOf(p.id)[0];if(bc){const hi=RES.reduce((a,k)=>bc.r[k]>bc.r[a]?k:a,'w'),lo=RES.reduce((a,k)=>bc.r[k]<bc.r[a]?k:a,'w');
  if(hi!=lo){const amt=R(Math.min(bc.r[hi]*.3,2000)/100)*100;if(amt>=200){const give=[0,0,0],get=[0,0,0];get[RES.indexOf(hi)]=amt;give[RES.indexOf(lo)]=R(amt*.85);
   msg(p.id,p.name+' propose un échange : vous recevez '+F(amt)+' '+{w:'bois',s:'pierre',a:'argent'}[hi]+' contre '+F(give[RES.indexOf(lo)])+' '+{w:'bois',s:'pierre',a:'argent'}[lo]+'.',{type:'trade',c:bc.id,give,get})}}}}
 // relations entre bots
 if(Math.random()<.04){const o=pick(Object.values(S.players).filter(x=>!x.hum&&x.id!=p.id&&!x.dead));if(o){const k=bbKey(p.id,o.id),cur=S.bb[k]||'neutral',nx=cur=='war'?'peace':Math.random()<.5*P.agg?'war':'neutral';S.bb[k]=nx;if(nx=='war')news(p.name+' déclare la guerre à '+o.name)}}}
// ---- boucle
function step(dt){S.gt+=dt*1000;const now=S.gt;
 for(const c of Object.values(S.cities)){const k=cap(c);for(const r of RES)if(c.r[r]<k)c.r[r]=Math.min(k,c.r[r]+prodH(c,r)*dt/H);
  if(c.o===S.pid&&c.god&&c.b.temple)S.fav[c.god]=Math.min(500,S.fav[c.god]+(2+c.b.temple)*S.speed*dt/H);
  while(c.bq[0]&&c.bq[0].end<=now){const q=c.bq.shift();c.b[q.b]++;if(c.o==S.pid)note(BLD[q.b].n+' niveau '+c.b[q.b]+' à '+c.n,'bld')}
  for(const q of[c.uq,c.nq])while(q[0]&&q[0].next<=now){const x=q[0];c.u[x.k]++;x.n--;if(x.n<=0){q.shift();if(q[0])q[0].next=x.next+q[0].per}else x.next+=x.per}
  if(c.sup.length){c.sup=c.sup.filter(s=>{if(s.until&&now>s.until&&uCount(s.u)){const m={k:'sup',o:s.o,f:s.f,t:c.id,u:s.u};goBack(m);return false}return uCount(s.u)>0})}}
 for(;;){let due=null;for(const m of S.mv)if(m.at<=now&&(!due||m.at<due.at))due=m;if(!due)break;S.mv.splice(S.mv.indexOf(due),1);arrive(due)}
 for(const p of Object.values(S.players))if(!p.hum&&!p.dead&&now>=p.next)botThink(p)}
function save(){try{localStorage.setItem(SAVE,JSON.stringify(S));return true}catch(e){return false}}
function load(){try{const x=JSON.parse(localStorage.getItem(SAVE));if(x&&x.v===2){S=x;return true}}catch(e){}return false}
