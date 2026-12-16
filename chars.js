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
function cEnd(){const P=cP(),r=cRank().indexOf(C.cs[0])+1,g=[mgG('char',1),mgG('char',.5),mgG('char',.2),0][r-1],tm=C.cs[0].fin;P.n++;if(r==1)P.w++;if(!P.best||tm<P.best)P.best=tm;C.rk=r;C.delo=eloUpd('char',[1,.62,.3,0][r-1]);C.gain=mgPay('char',g,'course de chars');saveW();cBar()}
let cBg=null;
function cBgReady(){return ['cr_obelisque','cr_cheval','cr_socle','cr_laurier'].every(k=>!A(k)||ci(k))}
function cBgDraw(){const cv=document.createElement('canvas');cv.width=CW;cv.height=CH;const g=cv.getContext('2d');let sd=7;const rr=()=>(sd=(sd*9301+49297)%233280)/233280;
 const path=r=>{g.beginPath();g.moveTo(CX-CSL,CY+r);g.lineTo(CX+CSL,CY+r);g.arc(CX+CSL,CY,r,Math.PI/2,-Math.PI/2,true);g.lineTo(CX-CSL,CY-r);g.arc(CX-CSL,CY,r,-Math.PI/2,Math.PI/2,true);g.closePath()};
 // enceinte de pierre
 let gr=g.createLinearGradient(0,0,0,CH);gr.addColorStop(0,'#8a7a62');gr.addColorStop(1,'#6e604c');g.fillStyle=gr;g.fillRect(0,0,CW,CH);
 // gradins : rangées de pierre ombrées et spectateurs
 const stands=(x0,y0,w,h,dir)=>{const rows=Math.floor(h/13);for(let k=0;k<rows;k++){const y=y0+k*13;g.fillStyle=k%2?'#c9b48c':'#bba679';g.fillRect(x0,y,w,13);g.fillStyle='#0000001c';g.fillRect(x0,y+(dir>0?11:0),w,2)}
  for(let k=0;k<rows;k++){const y=y0+k*13+6;for(let x=x0+6;x<x0+w-6;x+=10+rr()*3){if(rr()<.18)continue;const col=['#b8432f','#2f5fae','#efe3c4','#8a5a36','#d4a017','#4f7a35','#e8d6b0','#7d3c98','#c26d3a'][rr()*9|0];
   g.fillStyle=col;g.beginPath();g.ellipse(x,y+3,4,3,0,0,7);g.fill();g.fillStyle=['#e2b48a','#c8956a','#a8754e','#f0c9a0'][rr()*4|0];g.beginPath();g.arc(x,y-1.5,2.4,0,7);g.fill()}}};
 stands(14,10,CW-28,72,1);stands(14,CH-82,CW-28,72,-1);
 // velum rayé au-dessus des gradins
 for(const y of [4,CH-12])for(let x=14;x<CW-14;x+=36){g.fillStyle=(x/36|0)%2?'#a8322a':'#efe3c4';g.fillRect(x,y,36,8)}
 // parapet
 for(const y of [82,CH-92]){gr=g.createLinearGradient(0,y,0,y+10);gr.addColorStop(0,'#efe6d0');gr.addColorStop(1,'#b9ab8c');g.fillStyle=gr;g.fillRect(14,y,CW-28,10)}
 // sol de l'arène : sable texturé
 g.fillStyle='#c9a86a';g.fillRect(14,92,CW-28,CH-184);for(let k=0;k<5000;k++){g.fillStyle=rr()<.5?'#00000010':'#ffffff14';g.fillRect(14+rr()*(CW-28),92+rr()*(CH-184),2,2)}
 // piste : ombre, sable clair, bordures
 g.save();g.shadowColor='#0005';g.shadowBlur=18;path(crl(3)+28);g.fillStyle='#d9bd82';g.fill();g.restore();
 path(crl(3)+28);gr=g.createRadialGradient(CX,CY,crl(0),CX,CY,crl(3)+40);gr.addColorStop(0,'#cfae6f');gr.addColorStop(1,'#e3c98f');g.fillStyle=gr;g.fill();
 g.save();path(crl(3)+28);g.clip();for(let k=0;k<7000;k++){g.fillStyle=rr()<.55?'#6b4a2214':'#ffffff1c';g.fillRect(CX-CSL-crl(3)-40+rr()*(2*CSL+2*crl(3)+80),CY-crl(3)-40+rr()*(2*crl(3)+80),2,2)}
 g.strokeStyle='#7a5a3022';g.lineWidth=3;for(const l of [.2,.8,1.2,1.8,2.2,2.8,3.2]){path(crl(l));g.stroke()}g.restore();
 g.lineWidth=5;g.strokeStyle='#f1e8d2';path(crl(3)+28);g.stroke();g.lineWidth=1.5;g.strokeStyle='#8f7f5e';path(crl(3)+31);g.stroke();
 // pelouse intérieure
 path(crl(0)-22);gr=g.createRadialGradient(CX,CY,20,CX,CY,crl(0));gr.addColorStop(0,'#8fa95a');gr.addColorStop(1,'#6f8a43');g.fillStyle=gr;g.fill();g.lineWidth=5;g.strokeStyle='#f1e8d2';g.stroke();
 g.strokeStyle='rgba(255,255,255,.32)';g.setLineDash([16,14]);g.lineWidth=2;for(const l of [.5,1.5,2.5]){path(crl(l));g.stroke()}g.setLineDash([]);
 // spina
 g.save();g.shadowColor='#0006';g.shadowBlur=12;g.shadowOffsetY=4;g.fillStyle='#e6dfcc';g.beginPath();g.roundRect(CX-CSL-30,CY-34,2*CSL+60,68,30);g.fill();g.restore();{const sg=g.createLinearGradient(0,CY-34,0,CY+34);sg.addColorStop(0,'#f4efe2');sg.addColorStop(1,'#c9bfa6');g.fillStyle=sg;g.beginPath();g.roundRect(CX-CSL-30,CY-34,2*CSL+60,68,30);g.fill();g.strokeStyle='#9a8f74';g.lineWidth=2;g.stroke()}
 {const wg=g.createLinearGradient(0,CY-12,0,CY+12);wg.addColorStop(0,'#2f7fb4');wg.addColorStop(.5,'#5fb2dc');wg.addColorStop(1,'#2a6f9e');g.fillStyle=wg;g.beginPath();g.roundRect(CX-CSL+40,CY-12,2*CSL-80,24,10);g.fill();g.strokeStyle='#ffffff55';g.lineWidth=1;for(let x=CX-CSL+60;x<CX+CSL-60;x+=46){g.beginPath();g.moveTo(x,CY-3);g.quadraticCurveTo(x+8,CY-7,x+16,CY-3);g.stroke()}}
 const im=(k,x,y,w)=>{const i=ci(k);if(!i)return false;const h=w*i.naturalHeight/i.naturalWidth;g.drawImage(i,x-w/2,y-h/2,w,h);return true};
 for(const x of [CX-CSL-10,CX+CSL+10])if(!im('cr_obelisque',x,CY-22,44)){g.fillStyle='#c9a24a';g.beginPath();g.moveTo(x-16,CY+20);g.lineTo(x,CY-60);g.lineTo(x+16,CY+20);g.fill();g.strokeStyle='#7a5d1e';g.stroke()}
 if(!im('cr_cheval',CX,CY,40)){g.fillStyle='#e9e2cf';g.strokeStyle='#8f8670';g.fillRect(CX-10,CY-80,20,100);g.strokeRect(CX-10,CY-80,20,100)}
 for(const x of [CX-210,CX-110,CX+110,CX+220])im('cr_socle',x,CY,34);im('cr_laurier',CX+330,CY-4,40);
 // ligne d'arrivée
 for(let i=0;i<8;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#222':'#fff';g.fillRect(CX+j*8,crl(0)+CY-20+i*((crl(3)-crl(0)+40)/8),8,(crl(3)-crl(0)+40)/8)}
 return cv}
function cDrawChar(g,c){const p=cPos(c.s,c.l),sp=ci(CSPR[c.i]);g.save();g.translate(p.x,p.y);g.rotate(p.h+(c.skid>0?.25:0));
 if(sp){const L=118,H=L*sp.naturalHeight/sp.naturalWidth;if(c.me){g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(L*.3,0,L*.62,H*.62,0,0,7);g.fill()}g.drawImage(sp,-L*.2,-H/2,L,H);g.restore()}
 else{g.scale(1.85,1.85);
 g.strokeStyle='#5a3b1e';g.lineWidth=1;g.beginPath();g.moveTo(4,0);g.lineTo(18,-6);g.moveTo(4,0);g.lineTo(18,6);g.stroke();
 for(const y of [-6,6]){g.fillStyle=c.i%2?'#6b4426':'#3b2a1d';g.beginPath();g.ellipse(22,y,10,4,0,0,7);g.fill();g.beginPath();g.ellipse(33,y,4,3,0,0,7);g.fill()}
 g.fillStyle='#333';g.fillRect(-6,-12,10,3);g.fillRect(-6,9,10,3);
 g.fillStyle=c.col;g.beginPath();g.arc(0,0,8,-Math.PI/2,Math.PI/2);g.lineTo(-6,8);g.lineTo(-6,-8);g.fill();g.strokeStyle='#fff';g.lineWidth=1.2;g.stroke();
 g.fillStyle='#e0b48a';g.beginPath();g.arc(-2,0,4.2,0,7);g.fill();g.fillStyle=c.col;g.beginPath();g.arc(-2.6,0,3,Math.PI/2,-Math.PI/2);g.fill();
 g.restore()}if(c.me||c.fin){g.font='bold 15px sans-serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#000a';g.strokeText(c.me?'Vous':c.n,p.x,p.y-32);g.fillStyle=c.me?'#ffd35a':'rgba(255,255,255,.85)';g.fillText(c.me?'Vous':c.n,p.x,p.y-32)}}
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
 const rk=cRank();e.innerHTML=`<div class="chb"><span class="chk">Tour</span><b>${Math.min(CLAPS,Math.max(1,(me.lap||0)+1))} / ${CLAPS}</b></div><div class="chb"><span class="chk">Place</span><b class="${r==1?'okc':''}">${r}${r==1?'er':'e'}</b></div><div class="chb"><span class="chk">Vitesse</span><b>${Math.round(me.v/3)}</b></div><div class="chb wide"><span class="chk">Endurance ${Math.round(me.st)} %</span><span class="cst big"><i style="width:${me.st}%;background:${me.st<20?'#c0392b':me.st<45?'#e0a030':'#5cb85c'}"></i></span></div><div class="chord">${rk.map((x,i)=>`<span class="${x.me?'me':''}" style="--c:${x.col}">${i+1}. ${x.me?'Vous':esc(x.n)}</span>`).join('')}</div>${warn?'<div class="chwarn">Virage ! Freinez (↓) ou passez à l’extérieur (→)</div>':''}`}
function cBar(){const e=$('#cbar');if(!e)return;if(C&&C.over){const r=C.rk;e.innerHTML=`<p><b>${r==1?'Victoire ! La foule vous porte en triomphe.':r+'e place.'}</b> Temps : ${C.cs[0].fin.toFixed(1)} s. ${C.gain?`Vous gagnez <b class="okc">${C.gain} or</b>.`:mgLeft('char')<=0&&r<4?'<span class="sub">Plus de gain aujourd’hui.</span>':''}</p><div class="acts"><button class="up" data-chr="again">Nouvelle course</button><button class="mini" data-chr="quit">Retour à l’Agora</button></div>`}
 else e.innerHTML=`<p class="sub">← / Q : vers l’intérieur (plus court, mais il faut freiner) · → / D : vers l’extérieur · Espace / ↑ / Z : fouetter (coûte de l’endurance) · ↓ / S : freiner. Évitez les débris.</p><div id="chud" class="bhud"></div>`}
function charsOpen(){closeM();charsNew();['cr_obelisque','cr_cheval','cr_socle','cr_laurier','cr_dauphins','cr_poussiere'].concat(CSPR,COBS.map(k=>'cr_'+k)).forEach(ci);let el=$('#chr');if(!el){el=document.createElement('div');el.id='chr';document.body.appendChild(el)}
 el.innerHTML=`<div class="dhead"><h2>La course de chars</h2><span class="sub">4 tours de l’hippodrome. Coupez à la corde dans les virages, fouettez dans les lignes droites.</span><button class="mini" data-chr="quit">Quitter</button></div><canvas id="ccv" width="${CW}" height="${CH}"></canvas><div class="dbar" id="cbar"></div>`;
 cBar();const g=++cGen;let last=performance.now();const f=now=>{if(g!==cGen||!C||!$('#chr'))return;const dt=Math.min(.05,(now-last)/1000);last=now;if(!document.hidden)cStep(dt);charsDraw();if(!C.over)cHud();if(!C.over||C.t-C.cs[0].fin<10)requestAnimationFrame(f)};requestAnimationFrame(f)}
function charView(){const P=cP(),win=P.n?Math.round(P.w/P.n*100):0;return ['La course de chars',`<div class="dlob"><div class="dtier" style="--tc:#ffd35a"><div class="chmed">${IMG(A('ic_char')?'ic_char':'u_char','')}</div>
 <div><p>🏆 <b>${P.w}</b> victoire${P.w>1?'s':''} sur ${P.n} course${P.n>1?'s':''}${P.n?` (${win} %)`:''}${P.best?` · meilleur temps <b>${P.best.toFixed(1)} s</b>`:''} · ${eloTxt('char')}</p><p class="sub">Gains : 1er 20 or · 2e 10 · 3e 5 — parties payées restantes aujourd’hui : <b>${Math.max(0,mgLeft('char'))} / ${MGMAX}</b>. Les autres auriges s’adaptent à votre niveau.</p></div>
 <button class="up dbtn g" data-chr="go">Lancer la course</button></div>
 <h3>Comment gagner</h3><div class="chtips"><div><b>Corde</b><span>Le couloir intérieur est le plus court… mais ralentissez dans les virages, sinon vous dérapez.</span></div><div><b>Fouet</b><span>Fouettez dans les lignes droites : gros gain de vitesse, mais l’endurance s’épuise.</span></div><div><b>Débris</b><span>Roues, amphores et rochers ralentissent : changez de couloir à temps.</span></div></div>
 <p class="sub">Commandes : ← / Q intérieur · → / D extérieur · Espace / ↑ / Z fouet · ↓ / S frein.</p>
 <div class="acts"><button class="mini" data-mg="menu">Autres jeux</button></div></div>`]}
if(typeof document!='undefined'){
 const km={ArrowLeft:'L',KeyQ:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',Space:'W',ArrowUp:'W',KeyZ:'W',KeyW:'W',ArrowDown:'B',KeyS:'B'};
 const kh=v=>e=>{if(!$('#chr')||!km[e.code])return;e.preventDefault();e.stopImmediatePropagation();cKeys[km[e.code]]=v};
 document.addEventListener('keydown',kh(true),true);document.addEventListener('keyup',kh(false),true);
 document.addEventListener('click',e=>{const x=e.target.closest('[data-chr]');if(!x)return;const k=x.dataset.chr;
  if(k=='go'||k=='again')return charsOpen();if(k=='quit'){cGen++;C=null;const el=$('#chr');if(el)el.remove();mg.k='char';openM('jeux')}})}
