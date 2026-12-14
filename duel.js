'use strict';
/* Thalassa — Le Duel des Hérauts : combat de cartes en temps réel sur deux couloirs.
   Vous à gauche, l'adversaire à droite. Détruisez son temple (ou plus de tours que lui en 3 minutes). */
const DW=1600,DH=900,DLANE=[283,593],DRIV=[742,858],DY=[150,770],DTIME=180,DMAXA=10,DREG=2.8;
// pv, dégâts, cadence (s), portée, vitesse (px/s), coût, nombre, rayon ; bld = ne vise que les bâtiments ; fly = vole ; spl = dégâts de zone
const DU={
 epee:{n:'Porte-épées',hp:260,dmg:55,rate:1.1,rng:28,spd:75,cost:3,cnt:3,r:16},
 hoplite:{n:'Hoplite',hp:950,dmg:95,rate:1.3,rng:32,spd:55,cost:4,cnt:1,r:22},
 archer:{n:'Archers',hp:200,dmg:45,rate:1.1,rng:220,spd:65,cost:3,cnt:2,r:16},
 frondeur:{n:'Frondeurs',hp:160,dmg:38,rate:.9,rng:180,spd:70,cost:2,cnt:2,r:15},
 cavalier:{n:'Cavalier',hp:720,dmg:140,rate:1.4,rng:30,spd:115,cost:4,cnt:1,r:24},
 catapulte:{n:'Catapulte',hp:600,dmg:230,rate:3,rng:330,spd:40,cost:5,cnt:1,r:24,bld:1},
 cyclope:{n:'Cyclope',hp:2300,dmg:190,rate:1.6,rng:36,spd:45,cost:6,cnt:1,r:30,bld:1,spl:60},
 griffon:{n:'Griffon',hp:560,dmg:95,rate:1,rng:30,spd:100,cost:4,cnt:1,r:22,fly:1},
 foudre:{n:'Foudre de Zeus',spell:1,dmg:280,rad:85,cost:3},
 amphore:{n:'Amphore de feu',spell:1,dmg:400,rad:105,cost:4},
 soin:{n:'Soin d’Asclépios',spell:1,heal:420,rad:115,cost:3},
 bouclier:{n:'Égide d’Athéna',spell:1,shield:300,rad:105,cost:3}};
const DBASE=['epee','hoplite','archer','frondeur','cavalier','catapulte','foudre','amphore','soin','bouclier'];

let D=null;
function duelDeck(){const own={};for(const c of citiesOf(S.pid))for(const k in c.u)if(c.u[k]>0)own[k]=1;
 const extra=['cyclope','griffon'].filter(k=>own[k]);const d=DBASE.slice();for(const k of extra)d.splice(d.indexOf(own.hoplite?'frondeur':'epee'),1,k);return d}
function duelNew(){const deck=duelDeck().sort(()=>Math.random()-.5),ai=Object.keys(DU).filter(k=>!DU[k].heal&&!DU[k].shield).sort(()=>Math.random()-.5).slice(0,8);
 const B=(side,kind,x,y)=>({side,kind,x,y,hp:kind=='king'?2600:1500,max:kind=='king'?2600:1500,dmg:kind=='king'?65:52,rate:.85,rng:kind=='king'?280:260,cd:0,r:kind=='king'?52:38,act:kind!='king',bldg:1,lane:y<450?0:1});
 D={t:DTIME,a:[5,5],hand:deck.slice(0,4),q:deck.slice(4),ai:{hand:ai.slice(0,4),q:ai.slice(4),cd:2},sel:null,u:[],fx:[],over:null,last:0,
  b:[B(0,'tow',360,DLANE[0]),B(0,'tow',360,DLANE[1]),B(0,'king',140,438),B(1,'tow',1240,DLANE[0]),B(1,'tow',1240,DLANE[1]),B(1,'king',1460,438)]}}
const dDist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const dAlive=()=>D.u.filter(u=>u.hp>0).concat(D.b.filter(b=>b.hp>0));
function dSpawn(side,k,x,y){const s=DU[k];if(s.spell){dSpell(side,k,x,y);return}
 for(let i=0;i<s.cnt;i++){const a=i*2*Math.PI/s.cnt,o=s.cnt>1?s.r*1.3:0;D.u.push({side,k,x:x+Math.cos(a)*o,y:y+Math.sin(a)*o,hp:s.hp,max:s.hp,cd:.6,lane:y<450?0:1,dep:.8})}}
function dHit(t,dmg){if(t.sh>0){const x=Math.min(t.sh,dmg);t.sh-=x;dmg-=x}t.hp-=dmg;if(t.bldg){if(t.kind=='king')t.act=true;if(t.hp<=0){t.hp=0;const k=D.b.find(x=>x.side==t.side&&x.kind=='king');if(k)k.act=true;D.fx.push({t:'boom',x:t.x,y:t.y,l:.8});sfx('bad')}}}
function dSpell(side,k,x,y){const s=DU[k];if(s.heal||s.shield){for(const u of D.u)if(u.side==side&&dDist(u,{x,y})<=s.rad+DU[u.k].r){if(s.heal)u.hp=Math.min(u.max,u.hp+s.heal);else u.sh=s.shield}D.fx.push({t:k,x,y,l:.8,rad:s.rad});sfx('bld');return}for(const t of dAlive())if(t.side!=side&&dDist(t,{x,y})<=s.rad+(t.r||DU[t.k].r))dHit(t,t.bldg?s.dmg*.4:s.dmg);D.fx.push({t:k,x,y,l:.6,rad:s.rad});sfx('atk')}
function dTarget(u){const s=DU[u.k],en=dAlive().filter(t=>t.side!=u.side);let best=null,bd=1e9;
 for(const t of en){if(s.bld&&!t.bldg)continue;if(!t.bldg&&DU[t.k].fly&&s.rng<60)continue;const d=dDist(u,t);if(!t.bldg&&d>260)continue;
  if(t.bldg&&!t.act&&t.kind=='king'){const tw=en.find(b=>b.bldg&&b.kind=='tow'&&b.lane==u.lane);if(tw)continue}
  const w=t.bldg&&d>260?d+(t.lane==u.lane||t.kind=='king'?0:600):d;if(w<bd){bd=w;best=t}}return best}
function dStep(dt){if(D.over)return;D.t-=dt;const reg=dt/DREG*(D.t<60?2:1);D.a=D.a.map(x=>Math.min(DMAXA,x+reg));
 for(const u of D.u){if(u.hp<=0)continue;if(u.dep>0){u.dep-=dt;continue}const s=DU[u.k];u.cd-=dt;const t=dTarget(u);if(!t)continue;
  const d=dDist(u,t),reach=s.rng+(t.r||DU[t.k].r)+s.r*.3;
  if(d<=reach){if(u.cd<=0){u.cd=s.rate;if(s.spl){for(const z of dAlive())if(z.side!=u.side&&dDist(z,t)<=s.spl)dHit(z,s.dmg)}else dHit(t,s.dmg);if(s.rng>60)D.fx.push({t:'shot',x:u.x,y:u.y,x2:t.x,y2:t.y,l:.18})}}
  else{let tx=t.x,ty=t.y;const cross=!s.fly&&((u.x<DRIV[0]&&tx>DRIV[0])||(u.x>DRIV[1]&&tx<DRIV[1]));
   if(cross){const ly=DLANE[Math.abs(u.y-DLANE[0])<Math.abs(u.y-DLANE[1])?0:1];tx=800+(u.side?-60:60);ty=ly;if(Math.abs(u.x-800)>70)tx=800+(u.side?60:-60)}
   const dx=tx-u.x,dy=ty-u.y,l=Math.hypot(dx,dy)||1;u.x+=dx/l*s.spd*dt;u.y+=dy/l*s.spd*dt;if(!cross)u.lane=u.y<450?0:1}}
 for(const b of D.b){if(b.hp<=0||!b.act)continue;b.cd-=dt;if(b.cd>0)continue;let t=null,bd=b.rng;for(const u of D.u)if(u.hp>0&&u.side!=b.side&&!(u.dep>0)){const d=dDist(u,b);if(d<=bd){bd=d;t=u}}
  if(t){b.cd=b.rate;dHit(t,b.dmg);D.fx.push({t:'shot',x:b.x,y:b.y-30,x2:t.x,y2:t.y,l:.18})}}
 // écartement des unités
 const L=D.u.filter(u=>u.hp>0);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(!!DU[a.k].fly!=!!DU[b.k].fly)continue;const d=dDist(a,b),m=(DU[a.k].r+DU[b.k].r)*.8;if(d>0&&d<m){const p=(m-d)/2/d;a.x-=(b.x-a.x)*p;a.y-=(b.y-a.y)*p;b.x+=(b.x-a.x)*p;b.y+=(b.y-a.y)*p}}
 D.u=D.u.filter(u=>u.hp>0);D.fx=D.fx.filter(f=>(f.l-=dt)>0);dAI(dt);
 const crowns=s=>D.b.filter(b=>b.side!=s&&b.hp<=0).reduce((n,b)=>n+(b.kind=='king'?3:1),0);D.cr=[Math.min(3,crowns(0)),Math.min(3,crowns(1))];
 if(D.b.some(b=>b.kind=='king'&&b.hp<=0)||D.t<=0){const hp=s=>D.b.filter(b=>b.side==s).reduce((n,b)=>n+b.hp/b.max,0);
  D.over=D.cr[0]>D.cr[1]?'win':D.cr[0]<D.cr[1]?'lose':hp(0)>hp(1)+.05?'win':hp(1)>hp(0)+.05?'lose':'draw';duelEnd()}}
function dPlay(side,i,x,y){const H=side?D.ai:D,k=(side?D.ai.hand:D.hand)[i],c=DU[k].cost;if(D.a[side]<c)return false;D.a[side]-=c;dSpawn(side,k,x,y);
 const hand=side?D.ai.hand:D.hand,q=side?D.ai.q:D.q;q.push(k);hand[i]=q.shift();return true}
function dAI(dt){const A2=D.ai;A2.cd-=dt;if(A2.cd>0)return;A2.cd=rnd(.6,1.4);const mine=D.u.filter(u=>u.side==0&&u.x>620);
 const opts=A2.hand.map((k,i)=>({k,i})).filter(o=>DU[o.k].cost<=D.a[1]);if(!opts.length)return;
 const grp=mine.find(u=>mine.filter(v=>dDist(u,v)<110).length>=3),sp=opts.find(o=>DU[o.k].spell);
 if(grp&&sp){dPlay(1,sp.i,grp.x,grp.y);return}
 const un=opts.filter(o=>!DU[o.k].spell);if(!un.length)return;
 if(mine.length){const t=mine.sort((a,b)=>a.x-b.x)[mine.length-1],o=pick(un);dPlay(1,o.i,Math.max(880,Math.min(1500,t.x+140)),t.y);return}
 if(D.a[1]>=8||Math.random()<.15){const o=pick(un),ly=DLANE[Math.random()<.5?0:1];dPlay(1,o.i,DU[o.k].spd>90?900:1380,ly+rnd(-30,30))}}
function duelEnd(){const cr=D.cr[0],g=D.over=='win'?25+(cr>=3?10:0):D.over=='draw'?8:cr?5:0;D.gain=mgPay('duel',g,'Duel des Hérauts');sfx(D.over=='win'?'bld':'bad');duelBar()}
// ---- affichage (canevas)
function duelOpen(){closeM();duelNew();let el=$('#duel');if(!el){el=document.createElement('div');el.id='duel';document.body.appendChild(el)}
 el.innerHTML=`<div class="dhead"><h2>Le Duel des Hérauts</h2><span id="dtime"></span><span id="dcr"></span><button class="mini" data-duel="quit">Quitter</button></div><canvas id="dcv" width="${DW}" height="${DH}"></canvas><div class="dbar" id="dbar"></div>`;
 D.last=performance.now();duelBar();requestAnimationFrame(duelFrame)}
function duelFrame(now){if(!D||!$('#duel'))return;const dt=Math.min(.05,(now-D.last)/1000);D.last=now;dStep(dt);duelDraw();const tm=$('#dtime');if(tm)tm.textContent=(D.t<60?'⏱ Ardeur ×2 · ':'⏱ ')+Math.floor(Math.max(0,D.t)/60)+':'+String(Math.floor(Math.max(0,D.t)%60)).padStart(2,'0');
 const cr=$('#dcr');if(cr)cr.innerHTML=`<b class="blue">${'♛'.repeat(D.cr?D.cr[0]:0)||'–'}</b> · <b class="red">${'♛'.repeat(D.cr?D.cr[1]:0)||'–'}</b>`;
 if(Math.floor(D.a[0])!==D.la){D.la=Math.floor(D.a[0]);duelBar()}const af=$('#dafill');if(af)af.style.width=(D.a[0]/DMAXA*100)+'%';if(!D.over)requestAnimationFrame(duelFrame)}
const dImgs={};function dI(src){if(!src)return null;let i=dImgs[src];if(!i){i=new Image();i.src=src;dImgs[src]=i}return i.complete&&i.naturalWidth?i:null}
function duelDraw(){const cv=$('#dcv');if(!cv)return;const x=cv.getContext('2d'),bg=dI(A('duel_arena'));
 if(bg)x.drawImage(bg,0,0,DW,DH);else{x.fillStyle='#8fae5a';x.fillRect(0,0,DW,DH);x.fillStyle='#d9c79a';for(const y of DLANE)x.fillRect(60,y-45,DW-120,90);x.fillStyle='#3aa6b9';x.fillRect(DRIV[0],0,DRIV[1]-DRIV[0],DH);x.fillStyle='#b9a37a';for(const y of DLANE)x.fillRect(DRIV[0]-10,y-50,DRIV[1]-DRIV[0]+20,100)}
 if(D.sel!=null&&!D.over){x.fillStyle='rgba(61,123,217,.16)';x.fillRect(40,DY[0],DRIV[0]-60,DY[1]-DY[0]);x.strokeStyle='rgba(61,123,217,.7)';x.setLineDash([10,8]);x.lineWidth=3;x.strokeRect(40,DY[0],DRIV[0]-60,DY[1]-DY[0]);x.setLineDash([])}
 for(const b of D.b){const col=b.side?'#c8412f':'#3d7bd9',im=dI(A('dt_'+b.kind+'_'+(b.side?'r':'b')));
  if(b.hp<=0){x.globalAlpha=.35;if(im){const w=b.r*(b.kind=='king'?3.2:2.9);x.drawImage(im,b.x-w/2,b.y-w*.72,w,w)}x.globalAlpha=1;x.fillStyle='#0005';x.beginPath();x.ellipse(b.x,b.y+10,b.r,b.r*.5,0,0,7);x.fill();continue}
  if(im){const w=b.r*(b.kind=='king'?3.2:2.9);x.drawImage(im,b.x-w/2,b.y-w*.72,w,w)}else{x.fillStyle='#efe6d2';x.strokeStyle=col;x.lineWidth=6;x.beginPath();x.arc(b.x,b.y,b.r,0,7);x.fill();x.stroke();x.fillStyle=col;x.font='bold 30px serif';x.textAlign='center';x.fillText(b.kind=='king'?'♛':'♜',b.x,b.y+11)}
  dBarHp(x,b.x,b.y-b.r-26,b.r*1.8,b.hp/b.max,col)}
 const us=D.u.slice().sort((a,b)=>(DU[a.k].fly?1:0)-(DU[b.k].fly?1:0)||a.y-b.y);
 for(const u of us){const s=DU[u.k],col=u.side?'#c8412f':'#3d7bd9',sp=dI(A('du_'+u.k)),tk=sp?null:dI(A('t_'+u.k)),r=s.r;x.globalAlpha=u.dep>0?.55:1;
  x.fillStyle=col;x.beginPath();x.ellipse(u.x,u.y+r*.7,r*1.05,r*.45,0,0,7);x.fill();
  if(sp){const w=r*4.2;x.save();if(u.side){x.translate(u.x,0);x.scale(-1,1);x.translate(-u.x,0)}x.drawImage(sp,u.x-w/2,u.y-w*.8-(s.fly?18:0),w,w);x.restore()}
  else if(tk){x.save();x.beginPath();x.arc(u.x,u.y-(s.fly?18:0),r,0,7);x.closePath();x.clip();x.drawImage(tk,u.x-r,u.y-r-(s.fly?18:0),r*2,r*2);x.restore();x.strokeStyle=col;x.lineWidth=3;x.beginPath();x.arc(u.x,u.y-(s.fly?18:0),r,0,7);x.stroke()}
  else{x.fillStyle=col;x.beginPath();x.arc(u.x,u.y,r,0,7);x.fill()}
  if(u.sh>0){const sh=dI(A('du_bouclier'));if(sh){const w=r*2.6;x.globalAlpha=.55;x.drawImage(sh,u.x-w/2,u.y-w*.75-(s.fly?18:0),w,w*.8)}}
  x.globalAlpha=1;if(u.hp<u.max)dBarHp(x,u.x,u.y-r-(s.fly?30:12),r*1.6,u.hp/u.max,col)}
 for(const f of D.fx){if(f.t=='shot'){x.strokeStyle='#fff8';x.lineWidth=3;x.beginPath();x.moveTo(f.x,f.y);x.lineTo(f.x2,f.y2);x.stroke()}
  else if(f.t=='boom'){x.fillStyle=`rgba(255,140,40,${f.l})`;x.beginPath();x.arc(f.x,f.y,70*(1.2-f.l),0,7);x.fill()}
  else{const im=dI(A('du_'+f.t));if(im){const w=f.rad*2.4;x.globalAlpha=Math.min(1,f.l*2);x.drawImage(im,f.x-w/2,f.y-w/2,w,w);x.globalAlpha=1}else{x.fillStyle=f.t=='foudre'?`rgba(170,210,255,${f.l})`:`rgba(255,110,30,${f.l})`;x.beginPath();x.arc(f.x,f.y,f.rad,0,7);x.fill()}}}}
function dBarHp(x,cx,y,w,p,col){x.fillStyle='#000a';x.fillRect(cx-w/2,y,w,8);x.fillStyle=col;x.fillRect(cx-w/2,y,w*Math.max(0,p),8)}
function duelBar(){const el=$('#dbar');if(!el||!D)return;
 if(D.over){el.innerHTML=`<div class="dover ${D.over}"><h3>${D.over=='win'?'Victoire !':D.over=='draw'?'Égalité':'Défaite'}</h3><p>Couronnes ${D.cr[0]} – ${D.cr[1]}. ${D.gain?`Vous gagnez <b>${D.gain} or</b>.`:mgLeft('duel')<=0?'Plus de gain aujourd’hui.':''}</p><button class="up" data-duel="again">Rejouer</button><button class="mini" data-duel="quit">Retour à la cité</button></div>`;return}
 const card=(k,i)=>{const s=DU[k],im=A('du_'+k)||A('u_'+k)||A('t_'+k);return `<button class="dcard ${D.sel===i?'sel':''} ${D.a[0]<s.cost?'off':''}" data-dcard="${i}" title="${s.n}">${im?`<img src="${im}" alt="">`:`<span class="dsp">✦</span>`}<b>${s.cost}</b><span>${s.n}</span></button>`};
 el.innerHTML=`<div class="dcards">${D.hand.map(card).join('')}<div class="dnext"><span class="sub">Suivante</span>${(()=>{const k=D.q[0],s=DU[k],im=A('du_'+k)||A('u_'+k)||A('t_'+k);return im?`<img src="${im}" alt="">`:s.n})()}</div></div>
 <div class="dard"><div class="dafill" id="dafill"></div>${Array.from({length:DMAXA},(_,i)=>`<i style="left:${(i+1)*10}%"></i>`).join('')}<b>${Math.floor(D.a[0])}</b></div><p class="sub">Choisissez une carte (touches 1 à 4), puis cliquez dans votre moitié d’arène (zone bleue).</p>`}
if(typeof document!='undefined'){
 document.addEventListener('click',e=>{const q=a=>e.target.closest('['+a+']');let x;
  if(x=q('data-duel')){const k=x.dataset.duel;if(k=='quit'){D=null;const el=$('#duel');if(el)el.remove();refresh();return}if(k=='again'){duelNew();D.last=performance.now();duelBar();requestAnimationFrame(duelFrame)}return}
  if(x=q('data-dcard')){if(!D||D.over)return;const i=+x.dataset.dcard;D.sel=D.sel===i?null:i;duelBar();return}
  if(e.target.id=='dcv'&&D&&D.sel!=null&&!D.over){const r=e.target.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*DW,py=(e.clientY-r.top)/r.height*DH;
   const sp=DU[D.hand[D.sel]].spell;if(!sp&&(px<40||px>DRIV[0]-20||py<DY[0]||py>DY[1])){toast('Déployez dans votre moitié d’arène','bad');return}
   if(dPlay(0,D.sel,px,py)){D.sel=null;sfx('click');duelBar()}else toast('Pas assez d’ardeur','bad')}});
 document.addEventListener('keydown',e=>{if(!D||D.over||!$('#duel'))return;const n=+e.key;if(n>=1&&n<=4){D.sel=D.sel===n-1?null:n-1;duelBar()}if(e.key=='Escape'){D.sel=null;duelBar()}})}
