'use strict';
/* Thalassa — La course de chars : course en temps réel vue de dessus sur un hippodrome (4 tours, 4 attelages). */
const CW=1600,CH=900,CX=800,CY=455,CSL=420,CRC=250,CLW=46,CLAPS=4,CLc=4*CSL+2*Math.PI*CRC,CSTART=CSL;
const CCRUISE=262,CWHIP=392,CTIRED=222,CCOL=['#2f6fd0','#c0392b','#2e9a52','#d4a017'];
const crl=l=>CRC-1.5*CLW+l*CLW,cVmax=l=>250*Math.sqrt(crl(l)/CRC);
function cSeg(s){s=((s%CLc)+CLc)%CLc;const a=2*CSL,b=a+Math.PI*CRC,c=b+2*CSL;return s<a?[0,s]:s<b?[1,s-a]:s<c?[2,s-b]:[3,s-c]}
function cPos(s,l){const [g,d]=cSeg(s),r=crl(l);
 if(g==0)return {x:CX-CSL+d,y:CY+r,h:0};if(g==2)return {x:CX+CSL-d,y:CY-r,h:Math.PI};
 const th=g==1?Math.PI/2-d/CRC:-Math.PI/2-d/CRC,ox=g==1?CX+CSL:CX-CSL;return {x:ox+r*Math.cos(th),y:CY+r*Math.sin(th),h:Math.atan2(-Math.cos(th),Math.sin(th))}}
const cCurve=s=>cSeg(s)[0]%2==1;
function cToCurve(s){const [g,d]=cSeg(s);return g%2==1?0:2*CSL-d}
function cP(){return S.chr=S.chr||{w:0,n:0,best:0}}
const CIMG={};function ci(k){if(!A(k))return null;let i=CIMG[k];if(!i){i=CIMG[k]=new Image();i.src=A(k)}return i.complete&&i.naturalWidth?i:null}
const CSPR=['cr_bleu','cr_rouge','cr_vert','cr_jaune'],COBS=['roue','amphore','pierre','bouclier'];
let C=null,cGen=0;const cKeys={};
function charsNew(){const P=cP(),sk=.84+.14*eloD('char'),names=['Vous'].concat(Object.values(S.players).filter(p=>!p.hum&&!p.dead).sort(()=>Math.random()-.5).slice(0,3).map(p=>p.name));
 const lanes=[2,0,1,3];
 C={t:-3.2,over:false,endT:0,fx:[],msg:null,obs:[],shake:0,
  cs:names.map((n,i)=>({i,n,me:!i,s:CSTART-12-(i%2)*30,l:lanes[i],tl:lanes[i],v:0,st:100,whip:0,skid:0,hitT:0,fin:0,sk:i?sk-rnd(0,.08):1,pref:i?pick([0,.2,.6,1.4]):0,col:CCOL[i]}))};
 for(let k=0;k<4;k++)cObs(k)}
function cObs(k){const s=CSTART+300+((k*CLc/4+rnd(0,CLc/5))%CLc);C.obs.push({s:s%CLc,l:pick([0,.5,1,1.5,2,2.5,3]),k:pick(COBS)})}
function cStep(dt){C.t+=dt;C.shake=Math.max(0,C.shake-dt*20);if(C.t<0)return;
 const racing=C.cs.filter(c=>!c.fin);
 for(const c of C.cs){const cur=cCurve(c.s),vm=cVmax(c.l);let vT=c.st<15?CTIRED:CCRUISE;
  if(c.fin){vT=120}
  else if(c.me){if(cKeys.L)c.l-=2.3*dt;if(cKeys.R)c.l+=2.3*dt;if(cKeys.B)vT=140;if(cKeys.W&&!c.wl&&c.st>=20){c.whip=1.1;c.st-=20;sfx('click')}c.wl=cKeys.W}
  else{const tc=cToCurve(c.s);
   // choix du couloir : préféré, éviter débris et attelage lent devant
   let tl=c.pref;for(const o of C.obs){const d=((o.s-c.s)%CLc+CLc)%CLc;if(d<190&&Math.abs(o.l-tl)<.7)tl=o.l<1.5?o.l+1:o.l-1}
   for(const o of C.cs)if(o!==c&&o.s-c.s>0&&o.s-c.s<90&&Math.abs(o.l-tl)<.7&&o.v<c.v+5)tl=o.l<2?o.l+1:o.l-1;
   c.tl=Math.max(0,Math.min(3,tl));c.l+=Math.sign(c.tl-c.l)*Math.min(Math.abs(c.tl-c.l),1.9*dt);
   const vc=cVmax(c.tl)*(c.sk>.9?.99:c.sk+.08)*(c.err||1);
   if(cur||tc<(c.v-vc)*1.1+30)vT=Math.min(vT,vc);else if(tc>420&&c.st>45&&!c.whip&&Math.random()<dt*2*c.sk){c.whip=1.1;c.st-=20}
   if(!cur&&tc<40&&!c.errSet){c.errSet=1;c.err=Math.random()<(1-c.sk)*1.6?rnd(1.06,1.15):1}if(!cur&&tc>60)c.errSet=0}
  if(c.whip>0){c.whip-=dt;vT=CWHIP}else c.st=Math.min(100,c.st+9*dt);
  c.l=Math.max(0,Math.min(3,c.l));
  c.v+=Math.max(-380*dt,Math.min(165*dt,vT-c.v));
  if(cur&&c.v>cVmax(c.l)+6&&!c.fin){if(!c.skid&&c.me){C.msg=['Dérapage ! Freinez avant les virages.',1.6];sfx('bad')}c.skid=.35;c.v-=270*dt;c.l+=1.3*dt;if(c.l>3){c.l=3;c.v*=.985}}
  if(c.skid>0)c.skid-=dt;
  const ds=c.v*dt*(cur?CRC/crl(c.l):1);c.s+=ds;
  if(c.hitT>0)c.hitT-=dt;
  if(!c.fin&&c.hitT<=0)for(const o of C.obs){const d=((o.s-c.s)%CLc+CLc)%CLc;if((d<18||d>CLc-12)&&Math.abs(o.l-c.l)<.45){c.v*=.35;c.hitT=1;c.whip=0;if(c.me){C.msg=['Choc ! L’attelage heurte '+(o.k=='roue'?'une roue cassée':o.k=='amphore'?'une amphore':'une pierre')+'.',1.6];C.shake=8;sfx('bad')}for(let k=0;k<10;k++)C.fx.push({x:cPos(o.s,o.l).x,y:cPos(o.s,o.l).y,vx:rnd(-90,90),vy:rnd(-90,90),t:.6,c:'#8a6a3e'})}}
  if(c.v>200&&Math.random()<dt*14){const p=cPos(c.s-18,c.l);C.fx.push({x:p.x+rnd(-6,6),y:p.y+rnd(-6,6),vx:rnd(-20,20),vy:rnd(-20,20),t:.7,d:1,c:'rgba(205,180,130,.6)'})}
  if(!c.fin&&c.s>=CSTART+CLAPS*CLc){c.fin=C.t;c.rank=C.cs.filter(o=>o.fin).length;if(c.me)sfx(c.rank==1?'bld':'click');
   if(Math.floor((c.s-CSTART)/CLc)>(c.lap||0))c.lap=CLAPS}
  const lp=Math.floor((c.s-CSTART)/CLc);if(lp>(c.lap||0)){c.lap=lp;if(c===C.cs[0]&&lp>=1&&lp<CLAPS)cObs(lp)}}
 // blocages entre attelages
 for(const a of C.cs)for(const b of C.cs){if(a===b)continue;const d=a.s-b.s;if(d>0&&d<46&&Math.abs(a.l-b.l)<.75){b.v=Math.min(b.v,a.v*.97);b.s=a.s-46}
  else if(Math.abs(d)<30&&Math.abs(a.l-b.l)<.75){const p=a.l<b.l?-1:1;a.l=Math.max(0,Math.min(3,a.l+p*.04));}}
 for(const f of C.fx){f.t-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt}C.fx=C.fx.filter(f=>f.t>0);if(C.msg&&(C.msg[1]-=dt)<=0)C.msg=null;
 const me=C.cs[0];if(!C.over&&(me.fin&&(C.cs.every(c=>c.fin)||C.t-me.fin>6))){C.over=true;cEnd()}}
function cRank(){return C.cs.slice().sort((a,b)=>(a.fin&&b.fin)?a.fin-b.fin:a.fin?-1:b.fin?1:b.s-a.s)}
function cEnd(){const P=cP(),r=cRank().indexOf(C.cs[0])+1,g=[20,10,5,0][r-1],tm=C.cs[0].fin;P.n++;if(r==1)P.w++;if(!P.best||tm<P.best)P.best=tm;C.rk=r;C.delo=eloUpd('char',[1,.62,.3,0][r-1]);C.gain=mgPay('char',g,'course de chars');saveW();cBar()}
let cBg=null;
function cBgReady(){return ['cr_obelisque','cr_cheval','cr_socle','cr_laurier'].every(k=>!A(k)||ci(k))}
function cBgDraw(){const cv=document.createElement('canvas');cv.width=CW;cv.height=CH;const g=cv.getContext('2d');
 g.fillStyle='#6b8f3e';g.fillRect(0,0,CW,CH);
 // gradins
 g.fillStyle='#b9a27a';g.fillRect(20,40,CW-40,CH-80);let sd=7;const rr=()=>(sd=(sd*9301+49297)%233280)/233280;g.strokeStyle='#a08a62';g.lineWidth=2;for(let y=46;y<CH-40;y+=12){g.beginPath();g.moveTo(20,y);g.lineTo(CW-20,y);g.stroke()}
 for(let y=52;y<CH-50;y+=12)for(let x=26;x<CW-26;x+=9){if(x>60&&x<CW-60&&y>100&&y<CH-100)continue;if(rr()<.25)continue;g.fillStyle=['#c0392b','#2f6fd0','#efe3c4','#7d5a3c','#d4a017','#5a7d9a','#e8b796','#8e44ad'][rr()*8|0];g.beginPath();g.arc(x+rr()*3,y+rr()*3,3.4,0,7);g.fill()}
 g.fillStyle='#8c7553';g.fillRect(60,100,CW-120,CH-200);
 // piste
 const track=(r,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(CX-CSL,CY+r);g.lineTo(CX+CSL,CY+r);g.arc(CX+CSL,CY,r,Math.PI/2,-Math.PI/2,true);g.lineTo(CX-CSL,CY-r);g.arc(CX-CSL,CY,r,-Math.PI/2,Math.PI/2,true);g.fill()};
 track(crl(3)+26,'#d8b878');track(crl(0)-22,'#9a8a6a');
 g.strokeStyle='rgba(255,255,255,.35)';g.setLineDash([14,14]);g.lineWidth=2;for(const l of [.5,1.5,2.5]){const r=crl(l);g.beginPath();g.moveTo(CX-CSL,CY+r);g.lineTo(CX+CSL,CY+r);g.arc(CX+CSL,CY,r,Math.PI/2,-Math.PI/2,true);g.lineTo(CX-CSL,CY-r);g.arc(CX-CSL,CY,r,-Math.PI/2,Math.PI/2,true);g.stroke()}g.setLineDash([]);
 // spina
 g.fillStyle='#d9d2c0';g.strokeStyle='#8f8670';g.lineWidth=3;g.beginPath();g.roundRect(CX-CSL-30,CY-34,2*CSL+60,68,30);g.fill();g.stroke();
 g.fillStyle='#4f8fbf';g.fillRect(CX-CSL+40,CY-12,2*CSL-80,24);
 const im=(k,x,y,w)=>{const i=ci(k);if(!i)return false;const h=w*i.naturalHeight/i.naturalWidth;g.drawImage(i,x-w/2,y-h/2,w,h);return true};
 for(const x of [CX-CSL-10,CX+CSL+10])if(!im('cr_obelisque',x,CY-22,44)){g.fillStyle='#c9a24a';g.beginPath();g.moveTo(x-16,CY+20);g.lineTo(x,CY-60);g.lineTo(x+16,CY+20);g.fill();g.strokeStyle='#7a5d1e';g.stroke()}
 if(!im('cr_cheval',CX,CY,40)){g.fillStyle='#e9e2cf';g.strokeStyle='#8f8670';g.fillRect(CX-10,CY-80,20,100);g.strokeRect(CX-10,CY-80,20,100)}
 for(const x of [CX-210,CX-110,CX+110,CX+220])im('cr_socle',x,CY,34);im('cr_laurier',CX+330,CY-4,40);
 // ligne d'arrivée
 for(let i=0;i<8;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#222':'#fff';g.fillRect(CX+j*8,crl(0)+CY-20+i*((crl(3)-crl(0)+40)/8),8,(crl(3)-crl(0)+40)/8)}
 return cv}
function cDrawChar(g,c){const p=cPos(c.s,c.l),sp=ci(CSPR[c.i]);g.save();g.translate(p.x,p.y);g.rotate(p.h+(c.skid>0?.25:0));
 if(sp){const L=104,H=L*sp.naturalHeight/sp.naturalWidth;if(c.me){g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(L*.3,0,L*.62,H*.62,0,0,7);g.fill()}g.drawImage(sp,-L*.2,-H/2,L,H);g.restore()}
 else{g.scale(1.85,1.85);
 g.strokeStyle='#5a3b1e';g.lineWidth=1;g.beginPath();g.moveTo(4,0);g.lineTo(18,-6);g.moveTo(4,0);g.lineTo(18,6);g.stroke();
 for(const y of [-6,6]){g.fillStyle=c.i%2?'#6b4426':'#3b2a1d';g.beginPath();g.ellipse(22,y,10,4,0,0,7);g.fill();g.beginPath();g.ellipse(33,y,4,3,0,0,7);g.fill()}
 g.fillStyle='#333';g.fillRect(-6,-12,10,3);g.fillRect(-6,9,10,3);
 g.fillStyle=c.col;g.beginPath();g.arc(0,0,8,-Math.PI/2,Math.PI/2);g.lineTo(-6,8);g.lineTo(-6,-8);g.fill();g.strokeStyle='#fff';g.lineWidth=1.2;g.stroke();
 g.fillStyle='#e0b48a';g.beginPath();g.arc(-2,0,4.2,0,7);g.fill();g.fillStyle=c.col;g.beginPath();g.arc(-2.6,0,3,Math.PI/2,-Math.PI/2);g.fill();
 g.restore()}if(c.me||c.fin){g.fillStyle=c.me?'#fff':'rgba(255,255,255,.7)';g.font='bold 15px sans-serif';g.textAlign='center';g.fillText(c.me?'Vous':c.n,p.x,p.y-30)}}
function charsDraw(){const cv=$('#ccv');if(!cv)return;const g=cv.getContext('2d');if(!cBg||!cBg.ok&&cBgReady()){cBg=cBgDraw();cBg.ok=cBgReady()}g.save();if(C.shake)g.translate(rnd(-C.shake,C.shake),rnd(-C.shake,C.shake));g.drawImage(cBg,0,0);
 for(const o of C.obs){const p=cPos(o.s,o.l),oi=ci('cr_'+o.k);if(oi){const w=o.k=='bouclier'?36:40,h=w*oi.naturalHeight/oi.naturalWidth;g.drawImage(oi,p.x-w/2,p.y-h/2,w,h);continue}g.fillStyle=o.k=='amphore'?'#b5653a':o.k=='roue'?'#6b4a2a':'#8d8d8d';g.beginPath();if(o.k=='roue'){g.lineWidth=4;g.strokeStyle='#6b4a2a';g.arc(p.x,p.y,11,0,7);g.stroke();g.moveTo(p.x-11,p.y);g.lineTo(p.x+11,p.y);g.stroke()}else{g.ellipse(p.x,p.y,11,8,.5,0,7);g.fill()}}
 const du=ci('cr_poussiere');for(const f of C.fx){g.globalAlpha=Math.min(1,f.t*2)*(du&&f.d?.55:1);if(du&&f.d){const r=10+(.7-f.t)*22;g.drawImage(du,f.x-r,f.y-r,2*r,2*r)}else{g.fillStyle=f.c;g.beginPath();g.arc(f.x,f.y,5,0,7);g.fill()}}g.globalAlpha=1;
 {const dI=ci('cr_dauphins'),lp=Math.min(CLAPS,C.cs[0].lap||0);for(let k=0;k<CLAPS;k++){const x=CX-395+k*38;g.globalAlpha=k<lp?.3:1;if(dI)g.drawImage(dI,x-16,CY-16,32,32);else{g.fillStyle='#b08d3c';g.beginPath();g.arc(x,CY,10,0,7);g.fill()}}g.globalAlpha=1}
 for(const c of C.cs.slice().sort((a,b)=>a.me-b.me))cDrawChar(g,c);
 if(C.t<0){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,0,CW,CH);g.fillStyle='#fff';g.font='bold 140px serif';g.textAlign='center';g.fillText(Math.ceil(-C.t)>3?'':Math.ceil(-C.t)||'Partez !',CX,CY+50)}
 else if(C.t<.8){g.fillStyle='#fff';g.font='bold 110px serif';g.textAlign='center';g.fillText('Partez !',CX,CY+40)}
 if(C.msg){g.fillStyle='rgba(0,0,0,.6)';g.fillRect(CX-330,CY-150,660,46);g.fillStyle='#ffd35a';g.font='bold 22px sans-serif';g.textAlign='center';g.fillText(C.msg[0],CX,CY-120)}
 g.restore()}
function cHud(){const e=$('#chud');if(!e||!C)return;const me=C.cs[0],r=cRank().indexOf(me)+1,cur=cCurve(me.s),warn=!cur&&cToCurve(me.s)<220&&me.v>cVmax(me.l)+6;
 e.innerHTML=`<b>Tour ${Math.min(CLAPS,Math.max(1,(me.lap||0)+1))} / ${CLAPS}</b> · <b>${r}${r==1?'er':'e'}</b> · Vitesse ${Math.round(me.v/3)} · <span class="cst"><i style="width:${me.st}%;background:${me.st<20?"#c0392b":"#5cb85c"}"></i></span> endurance ${warn?'<b class="noc"> · Virage ! Freinez (↓) ou passez à l’extérieur (→)</b>':''}`}
function cBar(){const e=$('#cbar');if(!e)return;if(C&&C.over){const r=C.rk;e.innerHTML=`<p><b>${r==1?'Victoire ! La foule vous porte en triomphe.':r+'e place.'}</b> Temps : ${C.cs[0].fin.toFixed(1)} s. ${C.gain?`Vous gagnez <b class="okc">${C.gain} or</b>.`:mgLeft('char')<=0&&r<4?'<span class="sub">Plus de gain aujourd’hui.</span>':''}</p><div class="acts"><button class="up" data-chr="again">Nouvelle course</button><button class="mini" data-chr="quit">Retour à l’Agora</button></div>`}
 else e.innerHTML=`<p class="sub">← / Q : vers l’intérieur (plus court, mais il faut freiner) · → / D : vers l’extérieur · Espace / ↑ / Z : fouetter (coûte de l’endurance) · ↓ / S : freiner. Évitez les débris.</p><div id="chud" class="bhud"></div>`}
function charsOpen(){closeM();charsNew();['cr_obelisque','cr_cheval','cr_socle','cr_laurier','cr_dauphins','cr_poussiere'].concat(CSPR,COBS.map(k=>'cr_'+k)).forEach(ci);let el=$('#chr');if(!el){el=document.createElement('div');el.id='chr';document.body.appendChild(el)}
 el.innerHTML=`<div class="dhead"><h2>La course de chars</h2><span class="sub">4 tours de l’hippodrome. Coupez à la corde dans les virages, fouettez dans les lignes droites.</span><button class="mini" data-chr="quit">Quitter</button></div><canvas id="ccv" width="${CW}" height="${CH}"></canvas><div class="dbar" id="cbar"></div>`;
 cBar();const g=++cGen;let last=performance.now();const f=now=>{if(g!==cGen||!C||!$('#chr'))return;const dt=Math.min(.05,(now-last)/1000);last=now;if(!document.hidden)cStep(dt);charsDraw();if(!C.over)cHud();if(!C.over||C.t-C.cs[0].fin<10)requestAnimationFrame(f)};requestAnimationFrame(f)}
function charView(){const P=cP();return ['La course de chars',`<div class="dlob"><p>${IMG(A('ic_char')?'ic_char':'u_char','tbprev')}</p><p>Quatre attelages, quatre tours de l’hippodrome. Le couloir intérieur est le plus court, mais il faut y ralentir dans les virages sous peine de déraper. Fouettez vos chevaux dans les lignes droites, sans épuiser leur endurance, et évitez les débris sur la piste.</p><p>${eloTxt('char')} <span class="sub">· les autres auriges s’adaptent à votre niveau</span></p>
 <p>🏆 ${P.w} victoires sur ${P.n} courses${P.best?` · meilleur temps ${P.best.toFixed(1)} s`:''} · 1er : 20 or, 2e : 10, 3e : 5 (parties payées restantes : ${Math.max(0,mgLeft('char'))} / ${MGMAX}). Les adversaires progressent avec vos victoires.</p>
 <div class="acts"><button class="up" data-chr="go">Lancer la course</button><button class="mini" data-mg="menu">Autres jeux</button></div></div>`]}
if(typeof document!='undefined'){
 const km={ArrowLeft:'L',KeyQ:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',Space:'W',ArrowUp:'W',KeyZ:'W',KeyW:'W',ArrowDown:'B',KeyS:'B'};
 const kh=v=>e=>{if(!$('#chr')||!km[e.code])return;e.preventDefault();e.stopImmediatePropagation();cKeys[km[e.code]]=v};
 document.addEventListener('keydown',kh(true),true);document.addEventListener('keyup',kh(false),true);
 document.addEventListener('click',e=>{const x=e.target.closest('[data-chr]');if(!x)return;const k=x.dataset.chr;
  if(k=='go'||k=='again')return charsOpen();if(k=='quit'){cGen++;C=null;const el=$('#chr');if(el)el.remove();mg.k='char';openM('jeux')}})}
