'use strict';
/* Thalassa — bataille commandée au tour par tour (attaques du joueur uniquement).
   Partie 1 : règles (sans affichage, testables). Partie 2 : affichage et commandes. */
const TBC=12,TBR=7,TBMAX=10;
// déplacement, portée
const TU={epee:[2,1],archer:[2,3],frondeur:[2,3],hoplite:[2,1],cavalier:[4,1],char:[3,1],catapulte:[1,6],
 heros:[3,1],aigle:[4,1],cyclope:[2,1],taureau:[3,1],griffon:[4,1],centaure:[3,3],colosse:[1,1],milice:[1,1],bete:[2,1]};
const CHARGE=['cavalier','char','taureau','griffon','centaure'];
const TBK=.25,TBKD=.5,TBRET=.5,TBRD=.8;
const AIX={c:0,t:1,j:2};
let TBH=null;
const tuStat=k=>k=='milice'?{n:'Milice',a:3,at:'c',d:[10,10,10]}:k=='heros'?{n:TBH?HEROS[TBH.k].n:'Héros',a:30+4*(TBH?TBH.lv:1),at:'c',d:Array(3).fill(40+5*(TBH?TBH.lv:1)),p:10}:UN[k];
const tAvgD=k=>{const d=tuStat(k).d;return (d[0]+d[1]+d[2])/3};
const tDist=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
function tbInit(m){const c=S.cities[m.t],P=bPrep(m,c),o=P.o;
 const A=JSON.parse(JSON.stringify(m.u)),pools=P.pools.map(p=>({o:p.o,u:Object.assign({},p.u)}));
 fireP(A,pools);const Du=pools.reduce((s,p)=>addTo(s,p.u),{}),nav=calcBattle(A,Du,o);
 const T={mid:m.id,cn:c.n,o,regs:[],turn:1,log:[],over:null,nid:1,navalLost:nav.nD>0&&!nav.win&&nav.lA==null,nav:nav.nA>0||nav.nD>0?[nav.nA,nav.nD]:null};
 const w=c.b.muraille||0;T.wall0=w;T.wallHP=w*100;
 T.AM=(o.mor||1)*(1+(o.luck||0))*(o.force?1.1:1)*(o.nost?.9:1)*(o.hA||1);
 T.DMb=(o.tour?1.1:1)*(o.phal?1.1:1)*(o.dforce?1.1:1)*(o.night?2:1)*(o.hD||1);
 const order=[5,6,4,7,3,8,2,9,1,10,0,11],place=(side,ks,row)=>{let i=0;for(const k of ks){let y=row,x;
   while(true){x=order[i%12];y=row+(side=='a'?-1:1)*Math.floor(i/12);i++;if(!T.regs.some(r=>r.x==x&&r.y==y))break}
   T.regs.push({id:T.nid++,side,k,n:side=='a'?A[k]:k=='milice'?3*w+1+(o.mil||0):Du[k],n0:side=='a'?A[k]:k=='milice'?3*w+1+(o.mil||0):Du[k],x,y,mv:0,act:0})}};
 const land=u=>Object.keys(u).filter(k=>u[k]>0&&UN[k]&&UN[k].l),rng=k=>TU[k]&&TU[k][1]>1;
 const al=land(A),dl=land(Du);
 TBH=o.ah?{k:o.ah.k,lv:o.ah.lv}:null;if(TBH){al.unshift('heros');A.heros=10}
 place('a',al.filter(k=>!rng(k)),TBR-2);place('a',al.filter(rng),TBR-1);
 place('d',dl.filter(k=>!rng(k)).concat(['milice']),1);place('d',dl.filter(rng),0);
 for(const r of T.regs)if(r.y<0||r.y>=TBR)r.y=Math.max(0,Math.min(TBR-1,r.y));
 return T}
const tbAlive=(T,side)=>T.regs.filter(r=>r.n>0&&(!side||r.side==side));
const tbAt=(T,x,y)=>T.regs.find(r=>r.n>0&&r.x==x&&r.y==y);
const tbWallF=T=>1+.04*Math.ceil(T.wallHP/100);
function tbMoves(T,r){const out=[];if(r.mv||r.act)return out;const mv=(TU[r.k]||[2])[0],fly=UN[r.k]&&UN[r.k].fly;
 const seen={},q=[[r.x,r.y,0]];seen[r.x+','+r.y]=1;
 while(q.length){const[x,y,d]=q.shift();if(d>=mv)continue;for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const nx=x+dx,ny=y+dy,key=nx+','+ny;
  if((!dx&&!dy)||nx<0||ny<0||nx>=TBC||ny>=TBR||seen[key])continue;seen[key]=1;const occ=tbAt(T,nx,ny);if(occ&&!fly)continue;
  if(!occ)out.push({x:nx,y:ny,d:d+1});q.push([nx,ny,d+1])}}return out}
function tbTargets(T,r){if(r.act)return[];const rg=(TU[r.k]||[2,1])[1],t=tbAlive(T).filter(e=>e.side!=r.side&&tDist(r,e)<=rg);
 if(r.side=='a'&&r.k=='catapulte'&&T.wallHP>0&&r.y<=rg)t.push('wall');return t}
function tbMove(T,r,x,y){const ok=tbMoves(T,r).find(c=>c.x==x&&c.y==y);if(!ok)return false;r.dist=ok.d;r.x=x;r.y=y;r.mv=1;return true}
function hit(T,X,Y,f){const sx=tuStat(X.k),sy=tuStat(Y.k);let P,res;
 if(X.side=='a'){P=X.n*sx.a*T.AM*f;res=sy.d[AIX[sx.at]]*T.DMb*tbWallF(T)}
 else{P=X.n*tAvgD(X.k)*TBKD*f;res=Math.max(1,(sy.d[AIX[sx.at]]+tAvgD(Y.k))/2)}
 const k=Math.min(Y.n,Math.round(P/Math.max(.5,res)*TBK));Y.n-=k;return k}
function tbEst(T,X,Y){const n=Y.n,k=hit(T,X,Y,CHARGE.includes(X.k)?1.15:1);Y.n=n;return k*(tuStat(Y.k).p||1)}
function tbSplit(T,r){if(!r||r.side!='a'||r.mv||r.act||r.n<2||r.k=='heros')return false;let c=null;
 for(let d=1;d<=2&&!c;d++)for(let dy=-d;dy<=d&&!c;dy++)for(let dx=-d;dx<=d&&!c;dx++){const x=r.x+dx,y=r.y+dy;if(x>=0&&y>=0&&x<TBC&&y<TBR&&!tbAt(T,x,y))c={x,y}}
 if(!c)return false;const h=Math.floor(r.n/2),h0=Math.round(r.n0*h/r.n);r.n-=h;r.n0-=h0;const z={id:T.nid++,side:'a',k:r.k,n:h,n0:h0,x:c.x,y:c.y,mv:0,act:0};T.regs.push(z);
 T.log.unshift('Le régiment de '+tuStat(r.k).n.toLowerCase()+' se divise en deux.');return z}
function tbAttack(T,r,tg){const ts=tbTargets(T,r);if(!ts.includes(tg))return null;r.act=1;r.mv=1;
 if(tg=='wall'){const d=Math.round(r.n*25*(1+(T.o.luck||0)));const before=Math.ceil(T.wallHP/100);T.wallHP=Math.max(0,T.wallHP-d);const after=Math.ceil(T.wallHP/100);
  const e={t:'wall',from:r.id,lv:before-after};T.log.unshift((after<before?'La muraille perd '+(before-after)+' niveau(x)':'Les pierres frappent la muraille')+' ('+after+' restant(s)).');return e}
 const melee=tDist(r,tg)<=1&&(TU[r.k]||[1,1])[1]<=1,ch=CHARGE.includes(r.k)&&(r.dist||0)>=2?1.3:1;
 const k=hit(T,r,tg,ch),e={t:'hit',from:r.id,to:tg.id,k,ch:ch>1};let back=0;
 if(melee&&tg.n>0&&TU[tg.k]&&TU[tg.k][1]<=1||melee&&tg.k=='milice'&&tg.n>0){back=hit(T,tg,r,tg.side=='d'?TBRD:TBRET);e.back=back}
 const nm=x=>(x.side=='a'?'Vos ':'')+(tuStat(x.k).n);
 T.log.unshift(nm(r)+(ch>1?' chargent ':' frappent ')+nm(tg).toLowerCase()+' : '+k+' tué(s)'+(back?', riposte : '+back+' perte(s)':'')+'.');
 tbCheck(T);return e}
function tbCheck(T){if(T.over)return;if(!tbAlive(T,'d').length)T.over='win';else if(!tbAlive(T,'a').length)T.over='lose'}
// IA d'un camp : renvoie la liste des événements
function tbAI(T,side){const ev=[];const mine=tbAlive(T,side).sort((a,b)=>(TU[b.k]||[0,1])[1]-(TU[a.k]||[0,1])[1]);
 for(const r of mine){if(T.over||r.n<=0)break;const foes=()=>tbAlive(T,side=='a'?'d':'a');
  const pickT=()=>{const ts=tbTargets(T,r);if(!ts.length)return null;if(ts.includes('wall')&&r.k=='catapulte')return 'wall';return ts.filter(x=>x!='wall').map(x=>[x,tbEst(T,r,x)]).sort((a,b)=>b[1]-a[1])[0][0]};
  let t=pickT();if(t){const e=tbAttack(T,r,t);if(e)ev.push(e);continue}
  const fs=foes();if(!fs.length)break;const near=fs.reduce((a,b)=>tDist(r,a)<=tDist(r,b)?a:b);
  if(side=='d'){const reach=(TU[r.k]||[1])[0]+(TU[r.k]||[1,1])[1];if(tDist(r,near)>reach&&T.turn<TBMAX-1)continue}
  const rg=(TU[r.k]||[2,1])[1],mvs=tbMoves(T,r);if(!mvs.length)continue;
  const best=mvs.map(c=>{const dd=Math.min(...fs.map(f=>Math.max(Math.abs(c.x-f.x),Math.abs(c.y-f.y)))),dn=Math.max(Math.abs(c.x-near.x),Math.abs(c.y-near.y));return{c,d:Math.abs(dn-rg)+(dn<rg?.5:0)+(rg>1&&dd<=1?3:0)}}).sort((a,b)=>a.d-b.d||b.c.d-a.c.d)[0];
  if(r.k=='catapulte'&&T.wallHP>0&&r.y>rg){const up=mvs.filter(c=>c.y<r.y).sort((a,b)=>a.y-b.y)[0];if(up){tbMove(T,r,up.x,up.y);ev.push({t:'mv',r:r.id})}}
  else{tbMove(T,r,best.c.x,best.c.y);ev.push({t:'mv',r:r.id})}
  t=pickT();if(t){const e=tbAttack(T,r,t);if(e)ev.push(e)}}
 return ev}
function tbEndTurn(T){const ev=T.over?[]:tbAI(T,'d');for(const r of T.regs){r.mv=0;r.act=0;r.dist=0}
 if(!T.over){T.turn++;if(T.turn>TBMAX){T.over='lose';T.timeout=1;T.log.unshift('Le soleil se couche : les défenseurs ont tenu. Vos troupes se replient.')}}return ev}
function tbAutoAll(T){let g=0;while(!T.over&&g++<40){tbAI(T,'a');tbCheck(T);if(T.over)break;tbEndTurn(T)}}
function tbResult(T){const la={},ld={};let hd=0;for(const r of T.regs){const x=r.n0-r.n;if(r.k=='heros'){hd=r.n<=0;continue}if(!x)continue;if(r.side=='a')la[r.k]=(la[r.k]||0)+x;else if(r.k!='milice')ld[r.k]=(ld[r.k]||0)+x}
 return{win:T.over=='win',la,ld,turns:Math.min(T.turn,TBMAX),ret:!!T.ret,wall:Math.ceil(T.wallHP/100),heroDown:hd}}
tacHook=m=>{const c=S.cities[m.t];return !!(S.cfg.tac!==false&&c&&!(c.siege&&c.siege.o===m.o)&&uSum(m.u,x=>x.l?1:0)>0&&typeof document!='undefined')};

// ---------- Partie 2 : affichage ----------
const tb={T:null,sel:null,fx:[]};
const TCW=1600/TBC,TY0=205,TCH=(905-TY0)/TBR;
const tcx=x=>x*TCW+TCW/2,tcy=y=>TY0+y*TCH+TCH/2;
function tbAsk(){const m=S.pend,c=S.cities[m.t],o=bPrep(m,c).o,land=Object.keys(m.u).filter(k=>m.u[k]>0&&UN[k].l);
 return ['Vos troupes arrivent devant '+esc(c?c.n:'?'),`${IMG('champ','tbprev')}<p>L’armée est en vue des remparts de <b>${esc(c.n)}</b> (${esc(S.players[c.o].name)}). Le temps est suspendu : voulez-vous commander la bataille vous-même ?</p>
<div class="units">${unitsH(Object.fromEntries(land.map(k=>[k,m.u[k]])))}</div><div class="mods">${modChips(o)}</div>
<div class="acts"><button class="up" data-tb="cmd">⚔ Commander la bataille</button><button class="mini" data-tb="auto">Résoudre automatiquement</button></div>
<p class="sub">La bataille navale éventuelle se joue d’abord automatiquement. Vous avez ${TBMAX} tours pour vaincre les défenseurs ; les pertes sont réelles.</p>`]}
function modChips(o){const ch=(ic,t,cl='')=>`<span class="mchip ${cl}">${IMG(ic,'ri')}${t}</span>`;
 return ch('ic_moral','Moral '+R((o.mor??1)*100)+' %',(o.mor??1)<1?'bad':'')+ch('ic_chance','Chance '+((o.luck||0)>=0?'+':'')+R((o.luck||0)*100)+' %',(o.luck||0)<0?'bad':'good')+(o.night?ch('ic_nuit','Nuit : défense ×2','bad'):'')+(o.wall!=null?ch('ic_def','Muraille '+(o.wall||0)):'')+
 (o.ah?ch('ic_xp',HEROS[o.ah.k||o.ah[0]].n+' niv. '+(o.ah.lv||o.ah[1]),'good'):'')+(o.dh?ch('ic_xp','Héros adverse : '+HEROS[o.dh.k||o.dh[0]].n,'bad'):'')+(o.force?ch('ic_atk','Ardeur héroïque +10 %','good'):'')+(o.nost?ch('ic_atk','Mal du pays −10 %','bad'):'')+(o.dforce?ch('ic_def','Défenseurs ardents +10 %','bad'):'')}
function tbStart(){const m=S.pend;closeM();const T=tbInit(m);
 if(T.navalLost){toast('Votre flotte est vaincue avant d’accoster','bad');return tbFinish(null)}
 tb.T=T;tb.sel=null;tb.fx=[];if(T.nav)T.log.unshift('Bataille navale gagnée ('+F(T.nav[0])+' contre '+F(T.nav[1])+'). Vos troupes débarquent.');
 T.log.unshift('Tour 1 : choisissez un régiment, déplacez-le puis attaquez.');sx('atk');tbRender()}
function tbFinish(res){const m=S.pend;S.pend=null;tb.T=null;const el=$('#tb');if(el)el.remove();if(res)battle(m,res);else battle(m);
 ui.view='rap';ui.rep=S.rep[0]&&S.rep[0].id;last=performance.now();refresh();saveW();sx(S.rep[0]&&S.rep[0].win?'win':'lose')}
function tbToken(T,r){const st=tuStat(r.k),im=r.k=='heros'&&TBH?A(HEROS[TBH.k].img):A('t_'+(r.k=='milice'?'epee':r.k)),x=tcx(r.x),y=tcy(r.y),rad=Math.min(TCW,TCH)*.46,sel=tb.sel==r.id,col=r.side=='a'?'#3d7bd9':'#c8412f';
 const tg=tb.sel&&T.regs.find(z=>z.id==tb.sel),can=tg&&tg.side=='a'&&tbTargets(T,tg).includes(r);
 return `<g class="tok ${r.side} ${sel?'sel':''} ${can?'tgt':''} ${r.side=='a'&&(r.act)?'done':''}" data-tbr="${r.id}" style="transform:translate(${x}px,${y}px)">
 <circle r="${rad+5}" fill="${col}" opacity=".9"/>${im?`<image href="${im}" x="${-rad}" y="${-rad}" width="${rad*2}" height="${rad*2}"/>`:`<circle r="${rad}" fill="#e9dcc0"/><text y="8" text-anchor="middle" font-size="28">${r.side=='a'?'⚔':'🛡'}</text>`}
 ${can?`<circle r="${rad+9}" fill="none" stroke="#ff4b3a" stroke-width="5" class="pulse"/>`:''}${sel?`<circle r="${rad+9}" fill="none" stroke="#ffd35a" stroke-width="5"/>`:''}
 <rect x="${-rad}" y="${rad-4}" width="${rad*2}" height="9" rx="4" fill="#0008"/><rect x="${-rad}" y="${rad-4}" width="${rad*2*r.n/Math.max(1,r.n0)}" height="9" rx="4" fill="${col}"/>
 <text class="cnt" y="${-rad+4}" text-anchor="middle">${F(r.n)}</text><title>${st.n} : ${F(r.n)} / ${F(r.n0)}</title></g>`}
function tbRender(){const T=tb.T;if(!T)return;let el=$('#tb');if(!el){el=document.createElement('div');el.id='tb';document.body.appendChild(el)}
 const s=tb.sel&&T.regs.find(r=>r.id==tb.sel&&r.n>0),mv=s&&s.side=='a'?tbMoves(T,s):[],wallT=s&&s.side=='a'&&tbTargets(T,s).includes('wall');
 const bg=A('champ');
 const svg=`<svg id="tbmap" viewBox="0 0 1600 905" preserveAspectRatio="xMidYMid meet">${bg?`<image href="${bg}" width="1600" height="905"/>`:'<rect width="1600" height="905" fill="#7a8c4a"/><rect width="1600" height="200" fill="#a89a80"/>'}
 ${T.wall0?`<rect x="0" y="150" width="1600" height="55" fill="${T.wallHP>0?'#0000':'#6b2a1a55'}" class="${wallT?'wallt':''}" ${wallT?'data-tbwall="1"':''}/>`:''}
 <g class="grid">${Array.from({length:TBC*TBR},(_,i)=>{const x=i%TBC,y=Math.floor(i/TBC),m=mv.find(c=>c.x==x&&c.y==y);return `<rect x="${x*TCW+2}" y="${TY0+y*TCH+2}" width="${TCW-4}" height="${TCH-4}" rx="10" class="${m?'mv':''}" ${m?`data-tbc="${x},${y}"`:''}/>`}).join('')}</g>
 ${T.regs.filter(r=>r.n>0).map(r=>tbToken(T,r)).join('')}<g id="tbfx">${tb.fx.map(f=>`<text class="dmg" x="${f.x}" y="${f.y}" text-anchor="middle">${f.t}</text>`).join('')}</g></svg>`;
 const st=s?tuStat(s.k):null;
 el.innerHTML=`<div class="tbhead"><h2>Bataille de ${esc(T.cn)}</h2><span class="turn">Tour ${Math.min(T.turn,TBMAX)} / ${TBMAX}</span><div class="mods">${modChips(Object.assign({},T.o,{wall:null}))}${T.wall0?`<span class="mchip">${IMG('ic_def','ri')}Muraille ${Math.ceil(T.wallHP/100)} / ${T.wall0}</span>`:''}</div></div>
 <div class="tbbody"><div class="tbfield">${svg}</div><div class="tbside">
 ${T.over?`<div class="tbover ${T.over}"><h3>${T.over=='win'?'Victoire !':'Défaite'}</h3><p>${T.over=='win'?'Les défenseurs sont anéantis.':T.ret?'Vous avez sonné la retraite.':'Vos troupes n’ont pas percé.'}</p><button class="up" data-tb="done">Voir le rapport</button></div>`:
 s?`<div class="tbsel">${s.k=='heros'&&TBH?IMG(HEROS[TBH.k].img,'big'):portrait(s.k=='milice'?'epee':s.k,'big')}<div><b>${st.n}</b> ${s.side=='a'?'':'<span class="noc">(ennemi)</span>'}<p class="sub">${F(s.n)} / ${F(s.n0)} · att. ${st.a} ${ATN[st.at]||''} · déf. ${st.d.join('/')}<br>Mouvement ${(TU[s.k]||[0])[0]} · portée ${(TU[s.k]||[0,1])[1]}${CHARGE.includes(s.k)?' · charge +30 %':''}${UN[s.k]&&UN[s.k].fly?' · vole':''}</p>
 ${s.side=='a'?(s.act?'<p class="sub">A déjà attaqué ce tour.</p>':`<p class="sub">${s.mv?'Choisissez une cible (cercle rouge) ou passez.':'Cases vertes : déplacement. Cercles rouges : cibles.'}${wallT?' La muraille est à portée : cliquez dessus.':''}</p>${!s.mv&&s.n>=2&&s.k!='heros'?'<button class="mini" data-tb="split">Diviser le régiment</button>':''}${s.k=='heros'?'<p class="sub">S’il tombe, le héros rentre blessé.</p>':''}`):''}</div></div>`:'<p class="sub">Cliquez sur un de vos régiments (cercle bleu) pour le commander.</p>'}
 ${T.over?'':`<div class="acts col"><button class="up" data-tb="end">Fin du tour</button><button class="mini" data-tb="autorest">Terminer automatiquement</button><button class="mini red" data-tb="retreat">Sonner la retraite</button></div>`}
 <div class="tblog">${T.log.slice(0,14).map(l=>`<p>${esc(l)}</p>`).join('')}</div></div></div>`;
 if(tb.fx.length)setTimeout(()=>{tb.fx=[];const g=$('#tbfx');if(g)g.innerHTML=''},1100)}
function tbFx(ev){const T=tb.T;for(const e of ev){if(e.t!='hit')continue;const a=T.regs.find(r=>r.id==e.to),b=T.regs.find(r=>r.id==e.from);
 if(a)tb.fx.push({x:tcx(a.x),y:tcy(a.y)-10,t:'−'+e.k});if(b&&e.back)tb.fx.push({x:tcx(b.x),y:tcy(b.y)-10,t:'−'+e.back})}}
if(typeof document!='undefined')document.addEventListener('click',e=>{const q=a=>e.target.closest('['+a+']');let x;
 if(x=q('data-tb')){const k=x.dataset.tb,T=tb.T;
  if(k=='auto'){closeM();return tbFinish(null)}
  if(k=='cmd')return tbStart();
  if(!T)return;
  if(k=='done')return tbFinish(tbResult(T));
  if(k=='retreat'){if(!confirmTwice(x))return;T.over='lose';T.ret=1;T.log.unshift('Vous sonnez la retraite.');return tbRender()}
  if(k=='split'){const z=tbSplit(T,T.regs.find(r=>r.id==tb.sel));if(z)sfx('click');return tbRender()}
  if(k=='autorest'){tbAutoAll(T);tb.sel=null;return tbRender()}
  if(k=='end'){tb.sel=null;const ev=tbEndTurn(T);tbFx(ev);{const h=ev.filter(z=>z.t=='hit').length;for(let i=0;i<Math.min(4,h);i++)sx(i%2?'blunt':'sword',{dl:i*.12});if(!h)sx('click')}if(!T.over)T.log.unshift('Tour '+T.turn+' : à vous.');return tbRender()}
  return}
 const T=tb.T;if(!T||!e.target.closest('#tb'))return;
 if(x=q('data-tbwall')){const s=T.regs.find(r=>r.id==tb.sel);if(s&&tbAttack(T,s,'wall')){sx('stone');sx('blunt',{dl:.1});tbRender()}return}
 if(x=q('data-tbc')){const s=T.regs.find(r=>r.id==tb.sel);const[cx,cy]=x.dataset.tbc.split(',').map(Number);if(s&&tbMove(T,s,cx,cy)){sfx('click');tbRender()}return}
 if(x=q('data-tbr')){const r=T.regs.find(z=>z.id==+x.dataset.tbr);const s=T.regs.find(z=>z.id==tb.sel);
  if(s&&s.side=='a'&&r.side=='d'&&tbTargets(T,s).includes(r)){const ev=tbAttack(T,s,r);tbFx([ev]);sx('sword');sx('blunt',{dl:.12});return tbRender()}
  tb.sel=r.id;return tbRender()}});
