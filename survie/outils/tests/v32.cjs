// Version 0.32 : savoirs, difficulté, expéditions, deuxième camp. Usage : serveur local à la racine du dépôt (port 8765), puis node v32.cjs [0|1|2]
const {go}=require('./lib.cjs'),tel=+process.argv[2]||0;let ko=0;const dit=(n,ok,x)=>{if(!ok)ko++;console.log(ok?'ok ':'KO ',n,x??'')};
go(tel,async(p,lance)=>{
 const R=await p.evaluate(()=>{const L=[],t=(n,ok,x)=>L.push([n,!!ok,x]),S=()=>g.S;window.g=OPH.g;const G=OPH.G;
  // savoirs
  t('rien appris au départ',!SA.sait('charpente')&&SA.points()==0);t('le feu est libre',SA.okB('feu'));
  const doubles=[];const vus=new Set();for(const k in SA.SAVOIRS)for(const q of[...SA.SAVOIRS[k].b,...SA.SAVOIRS[k].r]){if(vus.has(q))doubles.push(q);vus.add(q)}t('aucun plan en double',!doubles.length,doubles);
  t('restent libres',1,[...Object.keys(DA.BUILDS).filter(k=>!vus.has(k)),...DA.RECIPES.map(r=>r.o).filter(k=>!vus.has(k))].join(' '));
  t('prix total',1,Object.values(SA.SAVOIRS).reduce((a,s)=>a+s.c,0));
  g.xp(g.need(1));t('niveau 2 donne deux points',S().p.l==2&&SA.points()==2,SA.points());t('charpente à portée',SA.peut('charpente')&&!SA.okB('mur'));SA.apprends('charpente');t('murs ouverts',SA.okB('mur')&&SA.points()==1);t('toit : niveau 3',!SA.okB('toit'),SA.fauteB('toit'));t('fronde fermée',!g.canCraft(DA.RECIPES.find(r=>r.o=='fronde')));
  // difficulté
  const p=S().p;G.wake=0;const loup=g.spawn('loup',p.x+300,p.z,{l:1});const coup=d=>{S().dif=d;p.hp=100;p.roll=0;g.hurt(p,20,loup);return Math.round((100-p.hp)*10)/10};t('coups selon la difficulté',1,[0,1,2].map(coup));S().dif=1;
  const f=d=>{S().dif=d;p.f=80;G.froid=0;run(10);return Math.round((80-p.f)*100)/100};const a=f(0),b=f(2);S().dif=1;t('faim selon la difficulté',b>a*1.8,[a,b]);p.hp=100;return L});for(const r of R)dit(...r);
 // un camp et un port
 const Q=await p.evaluate(()=>{const L=[],t=(n,ok,x)=>L.push([n,!!ok,x]),S=()=>g.S,G=OPH.G,P=S().p;camp();for(const k in SA.SAVOIRS)S().sav[k]=1;S().dif=1;S().day=6;S().raidDay=99;S().assJ=99;S().t=100;
  const c=R.c;c.inv={viandec:60,bois:100};P.x=c.x;P.z=c.z;let o=NA.place('ponton');if(!o.ok&&o.loin){P.x=o.loin.x;P.z=o.loin.z;o=NA.place('ponton')}t('ponton posé',o.ok,o.why);window.po=add('ponton',0,0,{});Object.assign(po,{x:o.x,y:o.y,z:o.z,r:o.r,nv:3});po.m?.position.set(o.x,o.y,o.z);NA.amarre(po);
  // un coffre au port
  window.cp=g.addStruct({k:'coffre',x:o.x-Math.sin(o.r)*9,z:o.z-Math.cos(o.r)*9,y:W.H(o.x,o.z),r:0});cp.inv={viandec:60};
  const A=['hoplite','epeiste','archer'].map((k,i)=>g.spawn(k,cp.x+i,cp.z+2,{fac:'ally',l:6,o:{k:'garder',x:cp.x,z:cp.z}}));window.A=A;const n=NA.tous()[0];t('un bateau à quai',!!n);
  t('candidats',EX.candidats(n).length==3,EX.candidats(n).length);t('chances',1,Object.keys(EX.BUTS).map(b=>b+' '+Math.round(EX.chance(n,b,A)*100)+'%'));t('sans équipe : refus',!EX.part(n,'ilots',[]));
  const total=()=>G.structs.reduce((a,s)=>a+(s.inv?.viandec||0),0),v0=total();Math.random_=Math.random;Math.random=()=>.05;t('départ',EX.part(n,'epaves',A));Math.random=Math.random_;const x=S().exp[0];t('vivres pris',total()==v0-3,[v0,total()]);t('bateau parti',NA.tous().length==0&&NA.nb()==1);run(20);t('en mer, absents',A.every(e=>e.cv&&!e.R.g.visible)&&x.x!=x.P[0].x,[Math.round(x.x),Math.round(x.z)]);t('trajet',1,[Math.round(x.ta),x.P.length]);
  g.save();return L});for(const r of Q)dit(...r);
 await lance(true);const Q2=await p.evaluate(()=>{const L=[],t=(n,ok,x)=>L.push([n,!!ok,x]),S=()=>g.S;window.g=OPH.g;const G=OPH.G;t('rechargé en mer',S().exp.length==1&&G.ents.filter(e=>e.cv).length==3);
  const x=S().exp[0];x.re='archer';const nb=g.allies().length;S().day++;S().t+=5;run(3);t('rentrée',!S().exp.length&&NA.tous().length==1&&!G.ents.some(e=>e.cv),S().exr);const cp=G.structs.filter(s=>s.k=='coffre').find(s=>s.inv.cuivre);t('butin au coffre du port',!!cp,cp?.inv);t('une recrue ou un refus',g.allies().length==nb+1||S().exr.non,[g.allies().length,nb,g.maxTroop()]);
  // échec : blessés
  S().dif=1;for(const e of G.ents)e.bl=0;const n=NA.tous()[0],E=EX.candidats(n).slice(0,2);const r=Math.random;Math.random=()=>.99;EX.part(n,'ilots',E);Math.random=()=>.3;EX.liste()[0].ok=0;E.forEach(e=>e.bw=1);S().day++;run(2);Math.random=r;t('blessés',S().exr.bl.length==2&&E.every(EX.blesse),S().exr.p);t('blessés gardés au camp',!EX.candidats(n).some(e=>E.includes(e)));return L});for(const r of Q2)dit(...r);
 // deuxième camp
 const Q3=await p.evaluate(async()=>{const L=[],t=(n,ok,x)=>L.push([n,!!ok,x]),S=()=>g.S,G=OPH.G,P=S().p;t('pas de second camp',!IT.second());const T2=await import('/survie/src/terre2.js');while(T2.avance(1e4)<1);S().i2={vu:1,h:{},cof:{}};
  let q=null;for(const [X,Z] of [[-770,-40],[-800,60],[-760,-140],[-830,150],[-780,200]]){P.x=X;P.z=Z;P.y=W.H(X,Z);I2.pret(P);let o=NA.place('ponton');if(!o.ok&&o.loin){P.x=o.loin.x;P.z=o.loin.z;G.cam.yaw+=.01;run(.5);o=NA.place('ponton')}if(o.ok){q=o;break}}t('ponton sur Aithalia',!!q);if(!q)return L;
  const C=G.structs.filter(s=>s.k=='ponton');window.p2=g.addStruct({k:'ponton',x:q.x,y:q.y,z:q.z,r:q.r});const cx=q.x-Math.sin(q.r)*12,cz=q.z-Math.cos(q.r)*12;window.c2=g.addStruct({k:'coffre',x:cx,z:cz,y:W.H(cx,cz),r:0});c2.inv={viandec:20};const f2=g.addStruct({k:'feu',x:cx+4,z:cz,y:W.H(cx+4,cz),r:0});
  t('second camp vu',IT.second()&&IT.ile(IT.second())=='Aithalia'&&IT.premier()&&IT.ile(IT.premier())=='Ophioussa');
  for(const e of G.ents)if(e.fac=='wild'||e.fac=='bandit')g.removeEnt(e);const M=['hoplite','epeiste','pretresse'].map((k,i)=>g.spawn(k,cx+i-1,cz+2,{fac:'ally',l:5,fa:80,o:{k:'recolter',x:c2.x,z:c2.z}}));window.M=M;P.x=cx;P.z=cz+3;t('candidats intendant',IT.candidats().length==3);t('nommé',IT.nomme(M[0])&&M[0].int);run(5);t('sur place, rien de compté',!Object.keys(S().int.a).length&&!g.gere(M[1]));
  // retour chez soi
  const R0=G.structs.find(s=>s.k=='etendard');P.x=R0.x;P.z=R0.z+3;P.y=g.gy(P.x,P.z);for(const e of A_())if(e.fac=='wild')0;function A_(){return[]}
  run(2);t('pris en charge',M.every(e=>g.gere(e)&&!e.R.g.visible),M.map(e=>e.act));S().t=200;S().raidDay=999;S().assJ=999;run(30);const a1={...S().int.a};t('produit au loin',Object.keys(a1).length>0,a1);
  S().day++;run(3);t('un jour plus tard',1,[S().int.av,S().int.a,c2.inv,'jours '+IT.jours(S().int).toFixed(1)]);
  g.order('suivre');t('ordre général : ils restent',M.every(e=>e.o.k=='recolter'));
  const n=IT.bateaux();t('bateau libre',n.length==1);t('liaison',IT.relie(n[0]),IT.liaisonTxt());const co=G.structs.filter(s=>s.k=='coffre'&&s!==c2),som=k=>co.reduce((a,s)=>a+(s.inv[k]||0),0);const b0=som('bois');run(60);t('en route',1,IT.liaisonTxt());S().day++;run(3);t('livré',Object.keys({...S().int.pv,...S().int.p}).length>0,[S().int.pv,S().int.p,b0,som('bois'),'repas là-bas '+(c2.inv.viandec||0)]);
  g.save();return L});for(const r of Q3)dit(...r);
 await lance(true);const Q4=await p.evaluate(()=>{const L=[],t=(n,ok,x)=>L.push([n,!!ok,x]),S=()=>g.S;window.g=OPH.g;const G=OPH.G;run(3);t('rechargé : intendant',IT.intendant()&&IT.habitants().length==3&&IT.loin()&&S().int.n);
  // affamé
  for(const s of G.structs)if(s.inv&&s.x<-450)s.inv={};S().int.du=0;const r=S().int.r;S().int.r={};S().day++;run(3);t('cueilleurs se nourrissent seuls',S().int.faim==0,S().int.a);const J=IT.habitants?IT.habitants():G.ents.filter(e=>e.fac=='ally'&&e.x<-450),oj=J.map(e=>e.o.j);J.forEach(e=>e.o.j='minerai');for(const s of G.structs)if(s.inv&&s.x<-450)s.inv={};for(const k of['baies','viande','viandec'])delete S().int.h[k];S().day++;run(3);J.forEach((e,i)=>e.o.j=oj[i]);t('ventre vide',S().int.faim==1,[S().int.faim,S().int.du,S().int.av]);{const d=G.structs.find(s=>s.k=='coffre'&&s.x<-450);d.inv.viandec=40;run(30);t('rassasiés',S().int.faim==0,S().int.du)}S().int.r=r;
  IT.delie();t('bateau rendu',NA.tous().length==1&&!S().int.n);const o=S().int,P=S().p;P.x=o.x;P.z=o.z+3;P.y=g.gy(P.x,P.z);I2.pret(P);run(3);t('retour sur place',!g.gere(IT.intendant())&&IT.habitants().every(e=>Math.abs(e.y-g.gy(e.x,e.z))<4),IT.habitants().map(e=>e.act));run(40);const e=IT.intendant();t('il travaille',!!e&&!!e.act,e?.act);if(e){g.order('suivre',e);run(2);t('le rappeler le démet',!S().int&&!e.int)}
  // sommeil
  return L});for(const r of Q4)dit(...r);
 console.log(ko?`${ko} KO`:'TOUT BON')}).then(()=>process.exit(ko?1:0));
