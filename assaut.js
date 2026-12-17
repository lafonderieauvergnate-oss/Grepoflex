'use strict';
/* Thalassa — assaut commandé en temps réel (attaques terrestres du joueur).
   On déploie ses troupes par vagues au pied des remparts, elles avancent seules, combattent,
   les tours tirent depuis la muraille. Trois ordres (foudre, bouclier, soin) une fois par assaut.
   Partie 1 : règles, sans affichage (testables sous Node). Partie 2 : affichage et commandes.
   Contrat : tbFinish(asResult(T)) → battle(m,{win,la,ld,turns,ret,wall,heroDown,sec}). */
const ASW=1600,ASH=905,ASDZ=640,ASTMAX=150,ASK=.055,ASP=globalThis.AS_P??.62,ASAG=430;
const ASTOW=[[598,118],[1002,118]];
const AS_SPR={archer:'du_archer',epee:'du_epee',frondeur:'du_frondeur',hoplite:'du_hoplite',cavalier:'du_cavalier',catapulte:'du_catapulte',cyclope:'du_cyclope',griffon:'du_griffon'};
const ASAB={foudre:{n:'Foudre',img:'fx_foudre',r:130,d:'Frappe les ennemis dans la zone.'},bouclier:{n:'Bouclier',img:'fx_bouclier',r:150,d:'Vos troupes dans la zone subissent 30 % de dégâts en moins pendant 8 s.'},soin:{n:'Soin',img:'fx_soin',r:150,d:'Relève une partie des blessés de vos troupes dans la zone.'}};
const asRng=k=>k=='catapulte'?400:TU[k]&&TU[k][1]>1?270:0;
const asSpd=k=>k=='milice'?34:28+((TU[k]||[2])[0])*20;
const asD=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const asRad=s=>20+Math.min(26,Math.sqrt(s.n0)*2.2);
function asInit(m){const c=S.cities[m.t],P=bPrep(m,c),o=P.o;
 const A=JSON.parse(JSON.stringify(m.u)),pools=P.pools.map(p=>({o:p.o,u:Object.assign({},p.u)}));
 fireP(A,pools);const Du=pools.reduce((s,p)=>addTo(s,p.u),{}),nav=calcBattle(A,Du,o);
 const T={mid:m.id,cn:c.n,co:c.o,o,sq:[],tw:[],t:0,nid:1,over:null,fx:[],pr:[],ab:{foudre:1,bouclier:1,soin:1},log:[],dep:0,
  navalLost:nav.nD>0&&!nav.win&&nav.lA==null,nav:nav.nA>0||nav.nD>0?[nav.nA,nav.nD]:null,auto:nav};
 {const sh=u=>{const r={};for(const k in u)if(u[k]>0&&UN[k]&&!UN[k].l)r[k]=u[k];return r},fa=nav.aLn||0,fd=nav.dLn||0;T.nv={a:sh(A),d:sh(Du)};T.nv.la=Object.fromEntries(Object.entries(T.nv.a).map(([k,n])=>[k,Math.round(n*fa)]));T.nv.ld=Object.fromEntries(Object.entries(T.nv.d).map(([k,n])=>[k,Math.round(n*fd)]));T.nv.win=!T.navalLost;T.nv.title='Bataille navale devant '+c.n}
 const w=c.b.muraille||0;T.wall0=w;
 T.AM=(o.mor||1)*(1+(o.luck||0))*(o.vent?1.1:1)*(o.hA||1);
 T.DMb=(o.tour?1.1:1)*(o.phal?1.1:1)*(o.egide?1.2:1)*(o.night?2:1)*(o.hD||1);
 const land=u=>Object.keys(u).filter(k=>u[k]>0&&UN[k]&&UN[k].l);
 TBH=o.ah?{k:o.ah.k,lv:o.ah.lv}:null;
 T.pool={};T.n0A={};for(const k of land(A)){T.pool[k]=A[k];T.n0A[k]=A[k]}if(TBH){T.pool.heros=10;T.n0A.heros=10}
 const at={c:0,t:0,j:0};for(const k in T.n0A){const s=tuStat(k);at[s.at]+=T.n0A[k]*s.a}T.at=at;const tot=at.c+at.t+at.j||1;
 T.dmix=k=>{const d=tuStat(k).d;return (d[0]*at.c+d[1]*at.t+d[2]*at.j)/tot};
 // défenseurs : mêlée devant la porte, tireurs plus près des murs, milice à la porte
 const dl=land(Du),mel=dl.filter(k=>!asRng(k)),rg=dl.filter(asRng);T.n0D={};
 const put=(ks,y0,sp)=>ks.forEach((k,i)=>{const x=800+(i%2?1:-1)*Math.ceil(i/2)*sp;asSq(T,'d',k,Du[k],x,y0+(i%3)*18)});
 put(mel,330,150);put(rg,250,170);for(const k of dl)T.n0D[k]=Du[k];
 const mil=3*w+1+(o.mil||0);asSq(T,'d','milice',mil,800,270);
 if(w>0)for(const[x,y]of ASTOW)T.tw.push({x,y,hp:120+70*w,hp0:120+70*w,cd:Math.random()});
 T.f0=1;T.g0=1;T.bA=1;if(!m.naive&&!T.navalLost){let N;
  // le déroulé naïf (tout déployer d’un coup) doit donner le même vainqueur que la résolution automatique : on ajuste la force des attaquants
  for(const b of nav.win?[1,1.12,1.25,1.4,1.6,1.85]:[1,.88,.77,.67,.58,.5]){N=asInit(Object.assign({},m,{naive:1}));N.bA=b;asAutoRun(N);T.bA=b;if((N.over=='win')==!!nav.win)break}const aw=k=>tuStat(k).a,sa=(o,f)=>Object.keys(T.n0A).reduce((t,k)=>t+f(k)*aw(k),0);
  const nl=sa(0,k=>N.sq.filter(x=>x.side=='a'&&x.k==k).reduce((t,x)=>t+x.lost,0))/Math.max(1,sa(0,k=>T.n0A[k]));
  if(nav.win&&N.over=='win'&&nl>.01)T.f0=Math.max(.6,Math.min(3,nav.aLl/nl));
  if(!nav.win&&N.over!='win'){const dl=Object.keys(T.n0D).reduce((t,k)=>t+N.sq.filter(x=>x.side=='d'&&x.k==k).reduce((a,x)=>a+x.lost,0)*T.dmix(k),0)/Math.max(1,Object.keys(T.n0D).reduce((t,k)=>t+T.n0D[k]*T.dmix(k),0));if(dl>.01)T.g0=Math.max(.5,Math.min(3,(nav.dLl||0)/dl))}}
 return T}
function asSq(T,side,k,n,x,y){const st=tuStat(k);const s={id:T.nid++,side,k,n,n0:n,x,y,hx:x,hy:y,tg:null,cd:Math.random()*.6,ag:side=='a',sh:0,lost:0,rt:0};
 s.v=side=='a'?st.a*T.AM:T.dmix(k);s.at=st.at;s.spd=asSpd(k)*(UN[k]&&UN[k].fly?1.25:1);s.rng=asRng(k);s.r=asRad(s);T.sq.push(s);return s}
const asAlive=(T,side)=>T.sq.filter(s=>s.side==side&&s.n>.5);
const asShow=(T,s)=>s.side=='a'?Math.max(0,s.n0-s.lost*T.f0):s.n;
// muraille : tant que les tours tiennent, les défenseurs gardent tout le bonus ; tours détruites = moitié du bonus
function asWallMul(T){if(!T.wall0)return 1;const f=T.tw.reduce((t,w)=>t+Math.max(0,w.hp)/w.hp0,0)/T.tw.length;return 1+.04*T.wall0*(.5+.5*f)}
function asDeploy(T,k,x,y,all){const left=T.pool[k]||0;if(left<=0||T.over)return null;y=Math.max(ASDZ+20,Math.min(T.bg=='champ_cote'?795:ASH-40,y));x=Math.max(40,Math.min(ASW-40,x));
 const chunk=all===true||all=='all'||k=='heros'?left:Math.min(left,Math.max(1,Math.ceil(T.n0A[k]/(all=='half'?2:3))));T.pool[k]-=chunk;T.dep++;const s=asSq(T,'a',k,chunk,x,y);s.n0full=T.n0A[k];T.fx.push({k:'dust',x,y,t:0,d:.7});return s}
function asDeployAll(T){const ks=Object.keys(T.pool).filter(k=>T.pool[k]>0);const mel=ks.filter(k=>!asRng(k)),rg=ks.filter(k=>asRng(k));
 mel.forEach((k,i)=>asDeploy(T,k,800+(i%2?1:-1)*Math.ceil(i/2)*170,700,1));rg.forEach((k,i)=>asDeploy(T,k,800+(i%2?1:-1)*Math.ceil(i/2)*190,810,1))}
const asReach=(s,f)=>s.rng?s.rng:s.r+(f.r||40)+6;
function asTarget(T,s){const foes=asAlive(T,s.side=='a'?'d':'a');let best=null,bd=1e9;
 for(const f of foes){const d=asD(s,f);if(d<=asReach(s,f)+4&&d<bd){bd=d;best=f}}if(best)return best;
 if(s.side=='a'){const tw=T.tw.filter(w=>w.hp>0);if(s.k=='catapulte'||s.rng&&!foes.length)for(const w of tw){const d=asD(s,w);if(d<bd){bd=d;best=w}}if(best)return best}
 for(const f of foes){let d=asD(s,f);if(s.side=='a'&&f.k=='milice')d+=120;if(d<bd){bd=d;best=f}}
 if(s.side=='a'&&!best)for(const w of T.tw)if(w.hp>0){const d=asD(s,w);if(d<bd){bd=d;best=w}}
 return best}
// bruit de la mêlée : quelques chocs tirés au hasard parmi les escouades qui se battent, placés dans l’espace
const asS=(T,k,x,o={})=>{if(as.T===T&&typeof sx=='function')sx(k,{...o,x:(x/ASW*2-1)*.8})};
function asHit(T,s,f,dt){const isTw=f.hp0!=null,wm=asWallMul(T);if(Math.random()<dt*.8){const at=s.k=='milice'?'c':tuStat(s.k).at;asS(T,at=='j'?(s.k=='frondeur'?'thwip':'bow'):at=='c'?'blunt':'sword',s.x,{v:.55})}
 const pw=ASK*Math.pow(s.n,ASP)*Math.pow(s.n0,1-ASP)*dt;
 if(isTw){f.hp-=pw*s.v*T.bA*(s.k=='catapulte'?4:1)*.06;if(f.hp<=0&&!f.dead){f.dead=1;asS(T,'crumble',f.x);T.fx.push({k:'boom',x:f.x,y:f.y+40,t:0,d:1.2});T.log.unshift('Une tour s’effondre : la muraille perd de sa force.')}return}
 let dmg;if(s.side=='a')dmg=pw*s.v*T.bA/wm;else dmg=pw*(s.k=='milice'?10:tuStat(s.k).d[AIX[f.at]])*T.DMb*(s.k=='milice'?1:wm);
 if(f.sh>T.t)dmg*=.7;const per=f.side=='a'?f.v:(f.k=='milice'?10:f.v);
 const k=Math.min(f.n,dmg/Math.max(.1,per));f.n-=k;f.lost+=k;if(f.side=='d'&&!f.ag){f.ag=1}if(f.side=='a'&&asShow(T,f)<=.5)f.n=0;
 if(f.n<=.5&&!f.dead){f.dead=1;f.n=0;asS(T,'ko',f.x,{v:.6});T.fx.push({k:'dust',x:f.x,y:f.y,t:0,d:1})}}
function asStep(T,dt){if(T.over)return;T.t+=dt;
 for(const s of T.sq){if(s.n<=.5)continue;
  if(s.side=='d'&&!s.ag){if(asAlive(T,'a').some(a=>asD(a,s)<ASAG))s.ag=1;else continue}
  s.cd-=dt;if(!s.tg||s.cd<=0||s.mv&&s.cd<.3||(s.tg.n!=null&&s.tg.n<=.5)||(s.tg.hp0!=null&&s.tg.hp<=0)){s.tg=asTarget(T,s);s.cd=.5}
  const f=s.tg;if(!f)continue;const isTw=f.hp0!=null,tp=isTw?{x:f.x,y:f.y+100}:f,reach=s.rng?s.rng:(isTw?40:s.r+(f.r||40)+6),d=asD(s,tp);
  if(d>reach){const sp=s.spd*dt,dx=(tp.x-s.x)/d,dy=(tp.y-s.y)/d;s.x+=dx*Math.min(sp,d-reach+1);s.y+=dy*Math.min(sp,d-reach+1);s.mv=1}
  else{s.mv=0;asHit(T,s,f,dt);s.sw=(s.sw||0)+dt;if(s.rng&&s.sw>.7){s.sw=0;T.pr.push({k:s.k=='catapulte'?'boulet':s.k=='frondeur'?'rock':s.k=='archer'||s.k=='centaure'?'arrow':'jav',x:s.x,y:s.y-20,tx:f.x+(Math.random()-.5)*20,ty:(isTw?f.y+30:f.y)-10,t:0,d:s.k=='catapulte'?.9:.45})}
   else if(!s.rng&&s.sw>1.1){s.sw=0;T.fx.push({k:'clash',x:(s.x+f.x)/2,y:(s.y+(isTw?f.y+70:f.y))/2,t:0,d:.5})}}}
 // séparation douce
 const al=T.sq.filter(s=>s.n>.5);for(let i=0;i<al.length;i++)for(let j=i+1;j<al.length;j++){const a=al[i],b=al[j],d=asD(a,b)||.1,mn=(a.r+b.r)*(a.side==b.side?1.3:.85);if(d<mn){const p=(mn-d)/2,ux=(a.x-b.x)/d,uy=(a.y-b.y)/d;a.x+=ux*p;a.y+=uy*p;b.x-=ux*p;b.y-=uy*p}}
 for(const s of al){s.x=Math.max(30,Math.min(ASW-30,s.x));s.y=Math.max(225,Math.min(ASH-30,s.y))}
 // tours
 for(const w of T.tw){if(w.hp<=0)continue;w.cd-=dt;let best=null,bd=470;for(const a of asAlive(T,'a')){const d=asD(a,w);if(d<bd){bd=d;best=a}}
  if(best){const dmg=ASK*(14*T.wall0+20)*T.DMb*dt*(best.sh>T.t?.7:1),k=Math.min(best.n,dmg/best.v);best.n-=k;best.lost+=k;if(asShow(T,best)<=.5)best.n=0;if(best.n<=.5&&!best.dead){best.dead=1;best.n=0}
   if(w.cd<=0){w.cd=1;T.pr.push({k:'volley',x:w.x,y:w.y+30,tx:best.x,ty:best.y-10,t:0,d:.5})}}}
 for(const p of T.pr)p.t+=dt;T.pr=T.pr.filter(p=>p.t<p.d);for(const f of T.fx)f.t+=dt;T.fx=T.fx.filter(f=>f.t<f.d);
 const dA=asAlive(T,'d').length,aA=asAlive(T,'a').length,left=Object.values(T.pool).some(n=>n>0);
 if(!dA){T.over='win';T.log.unshift('Les défenseurs sont anéantis : la cité est à vous.')}
 else if(!aA&&!left&&T.dep){T.over='lose';T.log.unshift('Vos troupes sont tombées devant les remparts.')}
 else if(T.t>=ASTMAX){T.over='lose';T.tout=1;T.log.unshift('Le temps est écoulé : vos troupes se replient.')}}
function asCast(T,k,x,y){if(!T.ab[k]||T.over)return false;const a=ASAB[k];T.ab[k]=0;asS(T,{foudre:'thunder',bouclier:'shield',soin:'heal'}[k]||'cast',x);T.fx.push({k:'ab_'+k,x,y,t:0,d:k=='bouclier'?8:1.4,r:a.r});
 if(k=='foudre'){for(const s of asAlive(T,'d'))if(asD(s,{x,y})<a.r+s.r){const kk=Math.min(s.n,s.n0*.06+1);s.n-=kk;s.lost+=kk;s.ag=1;if(s.n<=.5){s.dead=1;s.n=0}}for(const w of T.tw)if(w.hp>0&&asD(w,{x,y:y-60})<a.r+60)w.hp-=w.hp0*.3}
 if(k=='bouclier')for(const s of asAlive(T,'a'))if(asD(s,{x,y})<a.r+s.r)s.sh=T.t+8;
 if(k=='soin')for(const s of T.sq)if(s.side=='a'&&asD(s,{x,y})<a.r+s.r&&s.lost>0){const h=Math.min(s.lost,s.lost*.2+1);s.n+=h;s.lost-=h;if(s.dead&&s.n>.5)s.dead=0}
 T.log.unshift(a.n+' !');return true}
function asResult(T){const la={},ld={};let hd=0;
 for(const s of T.sq){const x=Math.round(Math.min(s.n0,s.side=='a'?(s.n<=.5?s.n0:s.lost*T.f0):T.over=='win'?s.n0:s.lost*T.g0));if(s.k=='heros'){hd=s.n<=.5;continue}if(x<=0)continue;if(s.side=='a')la[s.k]=(la[s.k]||0)+x;else if(s.k!='milice')ld[s.k]=(ld[s.k]||0)+x}
 if(T.over=='win')for(const s of T.sq)if(s.side=='d'&&s.k!='milice')ld[s.k]=Math.max(ld[s.k]||0,T.n0D[s.k]||0);
 const f=T.tw.length?T.tw.reduce((t,w)=>t+Math.max(0,w.hp)/w.hp0,0)/T.tw.length:1;
 return{win:T.over=='win',la,ld,turns:Math.max(1,Math.round(T.t)),sec:Math.round(T.t),ret:!!T.ret,wall:Math.ceil(T.wall0*(.5+.5*f)),heroDown:hd}}
function asAutoRun(T,dtS=1/20){asDeployAll(T);while(!T.over)asStep(T,dtS);return asResult(T)}

// ---------- Partie 2 : affichage ----------
const as={T:null,sel:null,cast:null,img:{},raf:0,last:0,spd:1,pause:0,mx:-1,my:-1};
function asImg(k){if(as.img[k]!==undefined)return as.img[k];const u=A(k);if(!u){as.img[k]=null;return null}const im=new Image();im.src=u;as.img[k]=im;return im}
// figurine : couleurs d’équipe (bleu = vous, rouge = défenseurs), sinon figurine neutre, sinon pion rond
function asSprK(k,side){if(k=='heros'&&TBH){const h=HEROS[TBH.k].img,d='du_'+h.replace('_','');return A(d)?d:h}
 const t='as_'+(side=='d'?'r':'b')+'_'+k;if(A(t))return t;if(A('du_'+k))return 'du_'+k;return AS_SPR[k]||'t_'+(k=='milice'?'epee':k)}
const asTok=k=>/^t_|^h_/.test(k);
function asStart(){const m=S.pend;closeM();const T=asInit(m);
 const go=()=>{if(T.navalLost){toast('Votre flotte est vaincue avant d’accoster','bad');return tbFinish(null)}tb.T=T;asRun(T)};
 if(typeof nvPlay=='function'&&T.nv&&Object.keys(T.nv.a).length&&Object.keys(T.nv.d).length)nvPlay(T.nv,go);else go()}
function asRun(T){as.T=T;as.sel=Object.keys(T.pool)[0]||null;as.cast=null;as.spd=1;as.pause=0;
 T.log.unshift(T.nav?'Bataille navale gagnée ('+F(T.nav[0])+' contre '+F(T.nav[1])+'). Vos troupes débarquent.':'Vos troupes sont devant '+T.cn+'.');
 T.log.unshift('Choisissez une troupe en bas, puis cliquez dans la zone de débarquement.');
 T.bg=T.o.sea!==false&&A('champ_cote')?'champ_cote':'champ';[T.bg,'dx_explosion','dx_ruine','br_fleche','br_javelot','fx_pierre','fx_boulet','fx_volee','fx_poussiere','fx_etincelles','fx_feu','fx_fumee','fx_foudre','fx_bouclier','fx_soin','as_tour_abimee','as_tour_ruine','as_porte_brisee','fx_banniere'].forEach(asImg);for(const s of T.sq)asImg(asSprK(s.k,s.side));for(const k in T.pool)asImg(asSprK(k,'a'));
 sx('atk');asFrame();as.last=performance.now();cancelAnimationFrame(as.raf);as.raf=requestAnimationFrame(asLoop)}
function asLoop(now){const T=as.T;if(!T)return;let dt=Math.min(.1,(now-as.last)/1000);as.last=now;
 if(!as.pause&&!T.over){dt*=as.spd;while(dt>1e-6){const d=Math.min(dt,1/30);asStep(T,d);dt-=d}}
 asDraw();if(!as.hud||now-as.hud>250||T.over&&!as.ended){as.hud=now;asHud()}if(T.over&&!as.ended){as.ended=1;sx(T.over=='win'?'win':'lose');asHud(1)}
 as.raf=requestAnimationFrame(asLoop)}
function asFrame(){let el=$('#tb');if(!el){el=document.createElement('div');el.id='tb';document.body.appendChild(el)}as.ended=0;
 el.className='as';el.innerHTML=`<div class="ashead"><h2>Assaut sur ${esc(as.T.cn)}</h2><span class="astime" id="astime"></span><div class="mods">${modChips(Object.assign({},as.T.o,{wall:null}))}<span class="mchip" id="aswall"></span></div>
 <div class="asctl"><button class="mini" data-as="pause" id="aspause">Pause</button><button class="mini" data-as="spd" id="asspd">Vitesse ×1</button><button class="mini red" data-as="retreat">Sonner la retraite</button></div></div>
 <div class="asbody"><div class="asfield"><canvas id="ascv" width="${ASW}" height="${ASH}" aria-label="Champ de bataille"></canvas><div id="asover"></div></div>
 <div class="asside"><div class="asbar"><span class="sub">Vos forces</span><div class="asbg"><i id="asfa"></i></div><span class="sub">Défenseurs</span><div class="asbg d"><i id="asfd"></i></div></div><div class="tblog" id="aslog"></div></div></div>
 <div class="asdeck" id="asdeck"></div>`;
 const cv=$('#ascv');cv.addEventListener('pointerdown',asClick);cv.addEventListener('pointermove',e=>{const p=asPt(e);as.mx=p.x;as.my=p.y});cv.addEventListener('pointerleave',()=>{as.mx=-1});cv.addEventListener('contextmenu',e=>e.preventDefault());asHud()}
function asPt(e){const cv=$('#ascv'),r=cv.getBoundingClientRect(),sc=Math.min(r.width/ASW,r.height/ASH),ox=(r.width-ASW*sc)/2,oy=(r.height-ASH*sc)/2;return{x:(e.clientX-r.left-ox)/sc,y:(e.clientY-r.top-oy)/sc}}
function asClick(e){const T=as.T;if(!T||T.over)return;const p=asPt(e);
 if(as.cast){if(asCast(T,as.cast,p.x,p.y)){as.cast=null;asHud()}return}
 if(!as.sel||!(T.pool[as.sel]>0))return;if(p.y<ASDZ){toast('Débarquez dans la zone claire, en bas du champ','bad');return}
 const all=e.button==2||e.ctrlKey||e.metaKey?'all':e.shiftKey?'half':0;if(asDeploy(T,as.sel,p.x,p.y,all)){sx('deploy',{x:(p.x/ASW*2-1)*.8});if(!(T.pool[as.sel]>0)){as.sel=Object.keys(T.pool).find(k=>T.pool[k]>0)||null}asHud()}}
function asHud(full){const T=as.T;if(!T)return;const t=$('#astime');if(!t)return;
 const rem=Math.max(0,ASTMAX-T.t);t.textContent=Math.floor(rem/60)+':'+String(Math.floor(rem%60)).padStart(2,'0');t.classList.toggle('low',rem<30);
 const wm=$('#aswall');if(wm){wm.innerHTML=T.wall0?`${IMG('ic_def','ri')}Muraille ${Math.round((asWallMul(T)-1)/.04)} / ${T.wall0} · tours ${T.tw.filter(w=>w.hp>0).length}/${T.tw.length}`:`${IMG('ic_def','ri')}Sans muraille`;}
 const sum=(side)=>T.sq.filter(s=>s.side==side).reduce((t,s)=>t+(s.n>.5?asShow(T,s):0)*(s.side=='a'?s.v:(s.k=='milice'?10:s.v)),0)+(side=='a'?Object.entries(T.pool).reduce((t,[k,n])=>t+n*tuStat(k).a*T.AM,0):0);
 if(!T.s0)T.s0=[sum('a'),sum('d')];const fa=$('#asfa'),fd=$('#asfd');if(fa)fa.style.width=Math.max(0,100*sum('a')/T.s0[0])+'%';if(fd)fd.style.width=Math.max(0,100*sum('d')/Math.max(1,T.s0[1]))+'%';
 const lg=$('#aslog');if(lg)lg.innerHTML=T.log.slice(0,9).map(l=>`<p>${esc(l)}</p>`).join('');
 $('#aspause').textContent=as.pause?'Reprendre':'Pause';$('#asspd').textContent='Vitesse ×'+as.spd;
 const dk=$('#asdeck');if(dk&&(!T.over||full)){const ks=Object.keys(T.n0A);
  dk.innerHTML=T.over?`<p class="sub ashelp">Assaut terminé en ${Math.round(T.t)} s. Le rapport détaille les pertes et le butin.</p>`:`<div class="ascards">${ks.map(k=>{const n=T.pool[k]||0,st=tuStat(k);return `<button class="ascard${as.sel==k&&!as.cast?' on':''}${n?'':' empty'}" data-ask="${k}" ${n?'':'disabled'} title="${esc(st.n)} : att. ${st.a} · ${asRng(k)?'tir à distance':'mêlée'}">${k=='heros'&&TBH?IMG(HEROS[TBH.k].img,'asci'):portrait(k=='milice'?'epee':k,'big')}<b>${k=='heros'?(n?'1':'0'):F(n)}</b><span>${esc(st.n)}</span>${ks.indexOf(k)<9?`<kbd>${ks.indexOf(k)+1}</kbd>`:''}</button>`}).join('')}</div>
  <div class="asabs">${Object.entries(ASAB).map(([k,a])=>`<button class="asab${as.cast==k?' on':''}" data-asab="${k}" ${T.ab[k]?'':'disabled'} title="${esc(a.d)}">${IMG(a.img,'asai')}<span>${a.n}</span><kbd>${ASKEY[k].toUpperCase()}</kbd></button>`).join('')}<button class="up" data-as="all" ${Object.values(T.pool).some(n=>n>0)?'':'disabled'}>Tout déployer</button></div>
  <div class="ashelp">${as.cast?`<span><b>${esc(ASAB[as.cast].n)}</b> : cliquez sur le champ pour lancer. ${esc(ASAB[as.cast].d)} <kbd>Échap</kbd> annule.</span>`:`<span><b>Clic</b> : un tiers de la troupe</span><span><kbd>Maj</kbd>+clic : la moitié</span><span><kbd>Ctrl</kbd>+clic ou clic droit : toute la troupe</span><span><kbd>1</kbd>…<kbd>9</kbd> (touches & é " ' ( - è _ ç) : choisir la troupe</span><span><kbd>A</kbd> <kbd>Z</kbd> <kbd>E</kbd> : ordres</span><span><kbd>Espace</kbd> : pause</span>`}</div>`}
 const ov=$('#asover');if(ov&&full&&T.over){const r=asResult(T),li=(u,side)=>Object.entries(u).filter(([,n])=>n>0).map(([k,n])=>`<span class="asl" title="${esc(tuStat(k).n)}">${portrait(k,'big')}${F(n)}</span>`).join('')||'<span class="sub">aucune</span>';
  ov.innerHTML=`<div class="tbover ${T.over}">${IMG(T.over=='win'?'fx_laurier':'fx_defaite','asend')}<h3>${T.over=='win'?'Victoire !':T.ret?'Retraite':'Défaite'}</h3><p>${esc(T.log[0]||'')}</p><p class="sub">Vos pertes</p><div class="asls">${li(r.la)}</div><p class="sub">Pertes ennemies</p><div class="asls">${li(r.ld)}</div><button class="up" data-tb="done">Voir le rapport</button></div>`}}
function asDraw(){const T=as.T,cv=$('#ascv');if(!T||!cv)return;const g=cv.getContext('2d'),im=k=>{const i=asImg(k);return i&&i.complete&&i.naturalWidth?i:null};
 const bg=im(T.bg||'champ');if(bg)g.drawImage(bg,0,0,ASW,ASH);else{g.fillStyle='#7a8c4a';g.fillRect(0,0,ASW,ASH)}
 // zone de débarquement
 const dep=Object.values(T.pool).some(n=>n>0)&&!T.over;if(dep){g.fillStyle=as.sel&&!as.cast?'rgba(120,190,255,.16)':'rgba(255,255,255,.07)';g.fillRect(0,ASDZ,ASW,ASH-ASDZ);g.setLineDash([14,10]);g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=3;g.beginPath();g.moveTo(0,ASDZ);g.lineTo(ASW,ASDZ);g.stroke();g.setLineDash([])}
 // tours
 const ovl=(k,x,yb,w)=>{const i=im(k);if(!i)return 0;const h=w*i.naturalHeight/i.naturalWidth;g.drawImage(i,x-w/2,yb-h,w,h);return 1};
 for(const w of T.tw){if(w.hp<=0){if(!ovl('as_tour_ruine',w.x,w.y+100,170)){const r=im('dx_ruine');if(r)g.drawImage(r,w.x-70,w.y-20,140,104)}const sm=im('fx_fumee');if(sm){g.globalAlpha=.55+.15*Math.sin(T.t*2+w.x);const k=(T.t*.25+w.x)%1;g.drawImage(sm,w.x-60,w.y-150-k*30,120,130);g.globalAlpha=1}continue}
  if(w.hp<w.hp0*.5)ovl('as_tour_abimee',w.x,w.y+100,165);
  g.fillStyle='#0009';g.fillRect(w.x-45,w.y-58,90,10);g.fillStyle='#d8513b';g.fillRect(w.x-45,w.y-58,90*w.hp/w.hp0,10)}
 if(T.over=='win'){ovl('as_porte_brisee',814,212,150);ovl('fx_banniere',840,330,90)}
 // ordres en cours
 for(const f of T.fx)if(f.k.startsWith('ab_')){const k=f.k.slice(3),i=im(ASAB[k].img),a=k=='bouclier'?Math.min(1,(f.d-f.t)/1)*.75:1-f.t/f.d;if(!i)continue;g.globalAlpha=Math.max(0,a);
  if(k=='foudre'){g.drawImage(i,f.x-70,f.y-230,140,240);g.fillStyle='rgba(180,220,255,.25)';g.beginPath();g.arc(f.x,f.y,f.r,0,7);g.fill()}else g.drawImage(i,f.x-f.r,f.y-f.r*.75,f.r*2,f.r*1.5);g.globalAlpha=1}
 // escouades (du fond vers l’avant)
 const ss=T.sq.filter(s=>s.n>.5).sort((a,b)=>a.y-b.y);
 for(const s of ss){const r=s.r,col=s.side=='a'?'#3d7bd9':'#c8412f',sk=asSprK(s.k,s.side),i=im(sk),cnt=s.n>=60?3:s.n>=15?2:1,sz=r*2.3;
  g.fillStyle=col+'aa';g.beginPath();g.ellipse(s.x,s.y+r*.55,r*1.15,r*.45,0,0,7);g.fill();if(s.sh>T.t){g.strokeStyle='#7fe7ff';g.lineWidth=4;g.beginPath();g.ellipse(s.x,s.y+r*.55,r*1.3,r*.55,0,0,7);g.stroke()}
  const bob=s.mv?Math.sin(T.t*12+s.id)*3:0;
  for(let c=cnt-1;c>=0;c--){const ox=c==0?0:(c==1?-r*.6:r*.6),oy=c==0?0:-r*.25,ww=sz*(c?.78:1);
   if(i){const isTok=asTok(sk);const h=isTok?ww:ww*i.naturalHeight/i.naturalWidth;g.save();if(s.side=='d'&&!isTok){g.translate(s.x+ox,0);g.scale(-1,1);g.translate(-(s.x+ox),0)}
    if(isTok){g.beginPath();g.arc(s.x+ox,s.y+oy-ww*.35+bob,ww*.42,0,7);g.closePath();g.fillStyle=col;g.fill();g.clip();g.drawImage(i,s.x+ox-ww*.42,s.y+oy-ww*.77+bob,ww*.84,ww*.84)}
    else g.drawImage(i,s.x+ox-ww/2,s.y+oy-h*.85+bob,ww,h);g.restore()}
   else{g.fillStyle=col;g.beginPath();g.arc(s.x+ox,s.y+oy-r*.4,r*.7,0,7);g.fill()}}
  const bw=r*2.2,top=s.y-sz*.95;g.fillStyle='#000a';g.fillRect(s.x-bw/2,top,bw,7);g.fillStyle=col;g.fillRect(s.x-bw/2,top,bw*Math.max(0,asShow(T,s)/s.n0),7);
  g.font='700 20px system-ui,sans-serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#000c';const lb=s.k=='heros'?'★ '+Math.ceil(100*asShow(T,s)/s.n0)+' %':F(Math.ceil(asShow(T,s)));g.strokeText(lb,s.x,top-6);g.fillStyle='#fff';g.fillText(lb,s.x,top-6)}
 // projectiles et effets
 for(const p of T.pr){const k=p.t/p.d,x=p.x+(p.tx-p.x)*k,y=p.y+(p.ty-p.y)*k-Math.sin(k*Math.PI)*(p.k=='rock'?90:40),i=im(p.k=='boulet'?'fx_boulet':p.k=='rock'?'fx_pierre':p.k=='volley'?'fx_volee':p.k=='arrow'?'br_fleche':'br_javelot');
  if(i){g.save();g.translate(x,y);g.rotate(Math.atan2(p.ty-p.y-Math.cos(k*Math.PI)*(p.k=='rock'?90:40)*Math.PI*.8,p.tx-p.x));const w=p.k=='boulet'?60:p.k=='rock'?38:p.k=='volley'?80:52,hh=w*i.naturalHeight/i.naturalWidth;g.drawImage(i,-w/2,-hh/2,w,hh);g.restore()}else{g.fillStyle='#222';g.fillRect(x-2,y-2,4,4)}}
 for(const f of T.fx){if(f.k.startsWith('ab_'))continue;const a=1-f.t/f.d,i=im(f.k=='boom'?'dx_explosion':f.k=='clash'?'fx_etincelles':'fx_poussiere');if(!i)continue;g.globalAlpha=Math.max(0,a);const w=f.k=='boom'?220:f.k=='clash'?70:110,hh=w*i.naturalHeight/i.naturalWidth;g.drawImage(i,f.x-w/2,f.y-hh*.75-(1-a)*20,w,hh);
  if(f.k=='boom'){const fi=im('fx_feu');if(fi)g.drawImage(fi,f.x-70,f.y-60,140,110)}g.globalAlpha=1}
 // aperçu du déploiement / de l’ordre
 if(as.mx>=0&&!T.over){if(as.cast){g.strokeStyle='#ffe27a';g.lineWidth=3;g.setLineDash([8,6]);g.beginPath();g.arc(as.mx,as.my,ASAB[as.cast].r,0,7);g.stroke();g.setLineDash([])}
  else if(as.sel&&T.pool[as.sel]>0&&as.my>=ASDZ){const pk=asSprK(as.sel,'a'),i=im(pk);g.globalAlpha=.55;if(i){const w=70,h=asTok(pk)?w:w*i.naturalHeight/i.naturalWidth;g.drawImage(i,as.mx-w/2,as.my-h,w,h)}g.globalAlpha=1}}
 if(as.pause&&!T.over){g.fillStyle='rgba(8,22,37,.45)';g.fillRect(0,0,ASW,ASH);g.fillStyle='#fff';g.font='700 54px system-ui,sans-serif';g.textAlign='center';g.fillText('Pause',ASW/2,ASH/2)}}
function asStop(){cancelAnimationFrame(as.raf);as.T=null}
if(typeof document!='undefined')document.addEventListener('click',e=>{const T=as.T;if(!T||!e.target.closest('#tb'))return;const q=a=>e.target.closest('['+a+']');let x;
 if((x=q('data-tb'))&&x.dataset.tb=='done'){e.stopPropagation();return T.train?asTrainEnd(T):tbFinish(asResult(T))}
 if(x=q('data-ask')){as.sel=x.dataset.ask;as.cast=null;return asHud()}
 if(x=q('data-asab')){as.cast=as.cast==x.dataset.asab?null:x.dataset.asab;return asHud()}
 if(x=q('data-as')){const k=x.dataset.as;
  if(k=='all'){asDeployAll(T);sx('deploy');sx('deploy',{dl:.1});return asHud()}
  if(k=='pause'){as.pause=!as.pause;return asHud()}
  if(k=='spd'){as.spd=as.spd==1?2:as.spd==2?3:1;return asHud()}
  if(k=='retreat'){if(T.over)return;if(!confirmTwice(x))return;T.over='lose';T.ret=1;for(const q of asAlive(T,'a')){const k=q.n*.4;q.n-=k;q.lost+=k}T.log.unshift('Vous sonnez la retraite : les troupes engagées perdent du monde en rompant le combat, celles restées aux navires rentrent intactes.');return}}},true);
// raccourcis clavier : chiffres de la rangée du haut (AZERTY ou QWERTY), A Z E pour les ordres, Espace pour la pause
const ASKEY={foudre:'a',bouclier:'z',soin:'e'};
if(typeof document!='undefined')document.addEventListener('keydown',e=>{const T=as.T;if(!T||T.over||!$('#tb.as')||e.target.closest&&e.target.closest('input,textarea,select'))return;
 const d=/^(Digit|Numpad)([1-9])$/.exec(e.code);if(d){const ks=Object.keys(T.n0A),k=ks[+d[2]-1];if(k&&T.pool[k]>0){as.sel=k;as.cast=null;asHud()}e.preventDefault();return}
 const ab=Object.keys(ASKEY).find(k=>ASKEY[k]==(e.key||'').toLowerCase());if(ab&&T.ab[ab]){as.cast=as.cast==ab?null:ab;asHud();e.preventDefault();return}
 if(e.code=='Space'){as.pause=!as.pause;asHud();e.preventDefault();return}
 if(e.key=='Escape'&&as.cast){as.cast=null;asHud();e.preventDefault()}});
// branchement : l’ancien bouton « Commander la bataille » ouvre désormais l’assaut
if(typeof document!='undefined'){tbStart=asStart;const f0=tbFinish;tbFinish=res=>{asStop();f0(res)};
 tbAsk=function(){const m=S.pend,c=S.cities[m.t],o=bPrep(m,c).o,land=Object.keys(m.u).filter(k=>m.u[k]>0&&UN[k].l);
 return ['Vos troupes arrivent devant '+esc(c?c.n:'?'),`${IMG('champ','tbprev')}<p>L’armée est en vue des remparts de <b>${esc(c.n)}</b> (${esc(S.players[c.o].name)}). Le temps est suspendu : voulez-vous mener l’assaut vous-même ?</p>
<div class="units">${unitsH(Object.fromEntries(land.map(k=>[k,m.u[k]])))}</div><div class="mods">${modChips(o)}</div>
<div class="acts"><button class="up" data-tb="cmd">⚔ Mener l’assaut</button><button class="mini" data-tb="auto">Résoudre automatiquement</button></div>
<p class="sub">Assaut en temps réel : vous débarquez vos troupes par vagues (clic : un tiers, Maj+clic : la moitié, Ctrl+clic ou clic droit : tout ; touches 1 à 9 pour choisir la troupe), elles combattent seules, vous gardez trois ordres (foudre, bouclier, soin). Bien mené, l’assaut coûte moins de pertes et rapporte plus de butin ; il ne renverse pas une bataille perdue d’avance. La bataille navale éventuelle se joue d’abord automatiquement.</p>`]}}

// ---------- assauts d’entraînement : rien n’est perdu, le monde est en pause ----------
const ASX=[
 {id:'decouverte',n:'Premier assaut',d:'Facile, pour prendre en main le débarquement et les ordres.',A:{hoplite:120,frondeur:180,cavalier:30},D:{epee:60,archer:40},w:4,q:2.2},
 {id:'serre',n:'Bataille serrée',d:'En automatique, vous gagnez de justesse et perdez presque tout. Faites mieux.',A:{hoplite:200,frondeur:220,cavalier:40,catapulte:8},D:{epee:120,archer:100,hoplite:40},w:10,q:1.08},
 {id:'muraille',n:'Grande muraille',d:'Muraille 20 et deux tours : vos catapultes doivent les abattre.',A:{frondeur:300,hoplite:150,catapulte:25},D:{archer:150,epee:100},w:20,q:1.25},
 {id:'cavalerie',n:'Charge de cavalerie',d:'Cavaliers et chars contre des tireurs postés devant les murs.',A:{cavalier:120,char:40,hoplite:60},D:{archer:200,frondeur:80},w:6,q:1.3},
 {id:'defi',n:'Défi : perdue d’avance ?',d:'Perdue en automatique, gagnable seulement bien menée : formation, bouclier, foudre et soin.',A:{hoplite:180,frondeur:200,cavalier:50},D:{epee:150,archer:120,hoplite:60},w:8,q:.9}];
function asxModal(){const best=S.asx||{};return ['Assauts d’entraînement',`<p>Rejouez l’assaut autant que vous voulez : <b>rien n’est perdu</b>, le temps du monde est suspendu pendant l’entraînement. À la fin, vos pertes sont comparées à la résolution automatique.</p>
 <div class="asxl">${ASX.map(x=>`<div class="asx"><div><b>${x.n}</b><p class="sub">${x.d}</p><div class="units">${unitsH(x.A)}</div><p class="sub">Contre ${Object.entries(x.D).map(([k,n])=>F(n)+' '+UN[k].n.toLowerCase()+(n>1&&!/s$/.test(UN[k].n)?'s':'')).join(', ')}*, muraille ${x.w}${best[x.id]?` · <b>meilleur : ${best[x.id]}</b>`:''}</p></div><button class="up" data-asx="${x.id}">Lancer</button></div>`).join('')}</div>
 <p class="sub">* effectifs ajustés pour que le rapport de force soit toujours le même, quelle que soit votre cité.</p>`]}
function asTrain(id){const x=ASX.find(z=>z.id==id);if(!x||!S)return;const me=cur()||citiesOf(S.pid)[0],base=Object.values(S.cities).find(c=>c.o!=S.pid&&c.isl!==me.isl)||Object.values(S.cities).find(c=>c.o!=S.pid);if(!base)return toast('Aucune cité adverse sur la carte','bad');
 const f=JSON.parse(JSON.stringify(base));Object.assign(f,{id:'TRAIN',n:'Cité d’entraînement',sup:[],siege:null,dg:null,egide:0,mil:0,sp:[null,null],u:{}});f.b.muraille=x.w;
 const A=Object.assign({transport:60},x.A),D=Object.assign({},x.D);S.cities.TRAIN=f;
 const m={id:-1,k:'atk',o:S.pid,f:me.id,t:'TRAIN',u:A,st:S.gt,at:S.gt,luck:0};
 try{for(let i=0;i<8;i++){f.u=Object.assign({},D);const r=calcBattle(A,f.u,bPrep(m,f).o);const q=r.lA/r.lD,k=q/x.q;for(const u in D)D[u]=Math.max(5,Math.round(D[u]*k))}f.u=Object.assign({},D);
  var T=asInit(m)}finally{delete S.cities.TRAIN}
 T.train=x.id;T.cn=x.n;as.trP=S.paused;S.paused=true;closeM();asRun(T)}
function asTrainEnd(T){const r=asResult(T),ks=Object.keys(T.n0A).filter(k=>k!='heros'),a=k=>tuStat(k).a,tot=ks.reduce((t,k)=>t+T.n0A[k]*a(k),0)||1,lo=ks.reduce((t,k)=>t+(r.la[k]||0)*a(k),0)/tot,au=T.auto.win?T.auto.aLl:1;
 asStop();tb.T=null;const el=$('#tb');if(el)el.remove();S.paused=as.trP;if(typeof last!='undefined')last=performance.now();
 const sc=r.win?Math.round(100*lo)+' % de pertes':'défaite';S.asx=S.asx||{};if(r.win&&(!S.asx[T.train]||parseInt(S.asx[T.train])>Math.round(100*lo)||S.asx[T.train]=='défaite'))S.asx[T.train]=sc;else if(!S.asx[T.train])S.asx[T.train]=sc;
 openM('asx');toast(r.win?'Victoire avec '+Math.round(100*lo)+' % de pertes (en automatique : '+(T.auto.win?Math.round(100*au)+' %':'défaite')+')':'Défaite'+(T.ret?' (retraite)':'')+(T.auto.win?' : l’automatique aurait gagné':' : l’automatique perd aussi'),r.win?'':'bad')}
if(typeof document!='undefined')document.addEventListener('click',e=>{const x=e.target.closest('[data-asx]');if(x)asTrain(x.dataset.asx);const y=e.target.closest('[data-asxopen]');if(y)openM('asx')});
