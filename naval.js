'use strict';
/* Thalassa — bataille navale animée (vue de dessus).
   Montre le résultat déjà calculé par le moteur : elle ne change rien aux pertes.
   nvPlay({a,d,la,ld,win,title},done) : a/d = navires engagés {clé:nombre}, la/ld = pertes. */
const NVW=1280,NVH=720;
const NVS={transport:'transport',rapide:'rapide',bireme:'bireme',galere:'brulot',brulot:'brulot',colon:'colon',leger:'trireme',hippocampe:'leger',serpent:'trireme'};
const nvIm={};function nvImg(k){if(!A(k))return null;let i=nvIm[k];if(!i){i=nvIm[k]=new Image();i.src=A(k)}return i.complete&&i.naturalWidth?i:null}
const nvShips=u=>Object.keys(u||{}).filter(k=>UN[k]&&!UN[k].l&&u[k]>0);
// répartit au plus 12 icônes par camp, proportionnellement à la population de chaque type
function nvFleet(u,loss,side){const ks=nvShips(u),pop=ks.map(k=>u[k]*(UN[k].p||1)),tot=pop.reduce((a,b)=>a+b,0)||1,N=Math.min(12,Math.max(ks.length,Math.round(Math.sqrt(tot)/1.6)));
 const L=[];ks.forEach((k,i)=>{const n=Math.max(1,Math.round(N*pop[i]/tot)),lost=Math.round(n*Math.min(1,(loss&&loss[k]||0)/u[k]));for(let j=0;j<n;j++)L.push({k,side,sink:j<lost,cnt:u[k]})});
 const cols=Math.min(6,L.length),rows=Math.ceil(L.length/cols);
 L.forEach((s,i)=>{const r=Math.floor(i/cols),c=i%cols,n=Math.min(cols,L.length-r*cols);s.x=NVW/2+(c-(n-1)/2)*150+(r%2?40:0);s.y0=side=='a'?NVH+80+r*110:-80-r*110;s.y1=side=='a'?470+r*90:250-r*90;s.y=s.y0;s.x0=s.x;s.ph=Math.random()*6;s.hit=0;s.st=0});
 return L}
const nv={};
function nvPlay(o,done){const a=nvFleet(o.a,o.la,'a'),d=nvFleet(o.d,o.ld,'d');if(!a.length||!d.length){done&&done();return}
 const el=document.createElement('div');el.id='nvb';el.innerHTML=`<div class="nvhead"><b>${esc(o.title||'Bataille navale')}</b><span class="sub">${F(Object.values(o.a).reduce((x,y)=>x+y,0))} navires contre ${F(Object.values(o.d).reduce((x,y)=>x+y,0))}</span><button class="mini" data-nvskip>Passer ▸</button></div><canvas width="${NVW}" height="${NVH}"></canvas><p class="nvcap" aria-live="polite">Les flottes se rapprochent…</p>`;
 document.body.appendChild(el);const cv=el.querySelector('canvas'),x=cv.getContext('2d');
 const sinkT=s=>4+Math.random()*5;[...a,...d].forEach(s=>{if(s.sink)s.st=sinkT(s)});
 Object.assign(nv,{el,x,a,d,o,t:0,fx:[],pr:[],done,end:o.win==null?13:13.5,last:performance.now(),cap:''});
 ['champ_mer','nf_sillage','nf_sillage_court','nf_plouf_fleche','nf_gerbe','nf_remous','nf_epave','nf_tonneaux','nf_huile_feu','nf_eperon','nf_fleches_feu','nf_fumee','nf_naufrage','nf_recif','nf_bouee','nf_laurier','nf_tourbillon'].forEach(nvImg);
 [...a,...d].forEach(s=>{nvImg(nvSpr(s));nvImg(nvSpr(s,'coule'));nvImg(nvSpr(s,'epave'))});
 sx('atk');sx('wave',{dl:.8,v:.6});cancelAnimationFrame(nv.raf);nv.raf=requestAnimationFrame(nvLoop)}
const nvSpr=(s,st)=>'nv_'+(s.side=='a'?'b':'r')+'_'+(st||NVS[s.k]||'trireme');
function nvEnd(){cancelAnimationFrame(nv.raf);if(nv.el)nv.el.remove();nv.el=null;const f=nv.done;nv.done=null;if(f)f()}
function nvLoop(now){if(!nv.el)return;const dt=Math.min(.05,(now-nv.last)/1000);nv.last=now;nv.t+=dt;nvStep(dt);nvDraw();if(nv.t>=nv.end)return nvEnd();nv.raf=requestAnimationFrame(nvLoop)}
function nvStep(dt){const t=nv.t,all=[...nv.a,...nv.d];
 for(const s of all){const k=Math.min(1,t/3.2),e=1-(1-k)**3;if(!s.dead)s.y=s.y0+(s.y1-s.y0)*e+Math.sin(t*1.3+s.ph)*3;s.x=s.x0+Math.sin(t*.7+s.ph)*6;
  if(s.sink&&!s.dead&&t>=s.st){s.dead=t;nv.fx.push({k:'nf_eperon',x:s.x,y:s.y,t:0,d:.7,sz:120},{k:'nf_remous',x:s.x,y:s.y,t:0,d:3,sz:150},{k:'nf_fumee',x:s.x+10,y:s.y-20,t:0,d:3,sz:130,up:1});if(Math.random()<.5)nv.fx.push({k:'nf_huile_feu',x:s.x+30,y:s.y+20,t:0,d:4,sz:110});sx('crash',{v:.7});sx('creak',{dl:.2});sx('splash',{dl:.5})}}
 // tirs entre les flottes pendant l'échange
 if(t>2.8&&t<10){nv.cd=(nv.cd||0)-dt;if(nv.cd<=0){nv.cd=.28;const sh=all.filter(s=>!s.dead),fa=sh.filter(s=>s.side=='a'),fd=sh.filter(s=>s.side=='d');
  if(fa.length&&fd.length){const from=pick(Math.random()<.5?fa:fd),to=pick(from.side=='a'?fd:fa),miss=Math.random()<.45;nv.pr.push({x0:from.x,y0:from.y,x1:to.x+(miss?(Math.random()-.5)*160:0),y1:to.y+(miss?(Math.random()-.5)*90:0),t:0,d:.9,miss,fire:Math.random()<.35})}}}
 for(const p of nv.pr){p.t+=dt;if(p.t>=p.d&&!p.hit){p.hit=1;nv.fx.push({k:p.miss?(Math.random()<.3?'nf_gerbe':'nf_plouf_fleche'):'nf_eperon',x:p.x1,y:p.y1,t:0,d:.8,sz:p.miss?90:70})}}
 nv.pr=nv.pr.filter(p=>!p.hit);for(const f of nv.fx)f.t+=dt;nv.fx=nv.fx.filter(f=>f.t<f.d);
 const cap=t<2.8?'Les flottes se rapprochent…':t<10?'Volées de flèches enflammées et coups d’éperon !':nv.o.win?'Victoire en mer : la route est libre.':'Votre flotte est vaincue.';
 if(cap!==nv.cap){nv.cap=cap;const c=nv.el.querySelector('.nvcap');if(c)c.textContent=cap}}
function nvDI(k,cx,cy,w,al,rot){const i=nvImg(k);if(!i)return false;const h=w*i.naturalHeight/i.naturalWidth,x=nv.x;x.save();x.globalAlpha=al==null?1:al;x.translate(cx,cy);if(rot)x.rotate(rot);x.drawImage(i,-w/2,-h/2,w,h);x.restore();return true}
function nvDraw(){const x=nv.x,t=nv.t;const bg=nvImg('champ_mer');if(bg){const s=Math.max(NVW/bg.naturalWidth,NVH/bg.naturalHeight);x.drawImage(bg,(NVW-bg.naturalWidth*s)/2,(NVH-bg.naturalHeight*s)/2+60,bg.naturalWidth*s,bg.naturalHeight*s)}else{x.fillStyle='#0a5c8a';x.fillRect(0,0,NVW,NVH)}
 nvDI('nf_recif',90,400,150,.95);nvDI('nf_recif',1190,330,130,.95,1.2);nvDI('nf_tourbillon',1150,600,140,.8,t*.6);
 const all=[...nv.a,...nv.d].sort((p,q)=>p.y-q.y);
 for(const s of all){if(s.dead)continue;const up=s.side=='a';const mv=t<3.4;nvDI(mv?'nf_sillage':'nf_sillage_court',s.x,s.y+(up?70:-70),mv?110:80,.75,up?0:Math.PI)}
 for(const s of all){const up=s.side=='a',w=s.k=='transport'||s.k=='colon'?100:s.k=='rapide'?84:s.k=='hippocampe'?80:92;
  if(s.dead){const dt=t-s.dead;if(dt<1.6){nvDI(nvSpr(s,'coule'),s.x,s.y,w*1.05,1-dt/3,up?0:Math.PI)}else{nvDI(nvSpr(s,'epave'),s.x,s.y,w,.9,up?.2:Math.PI+.2);if(s.k=='transport'||s.k=='colon')nvDI('nf_tonneaux',s.x+40,s.y+30,60,.9);if(s.side=='a'&&s===nv.a.find(q=>q.dead))nvDI('nf_naufrage',s.x-60,s.y+20,70,.95)}continue}
  if(!nvDI(nvSpr(s),s.x,s.y,w,1,up?0:Math.PI)){x.fillStyle=up?'#2f6fd6':'#d0453a';x.beginPath();x.ellipse(s.x,s.y,18,40,0,0,7);x.fill()}}
 for(const p of nv.pr){const k=p.t/p.d,px=p.x0+(p.x1-p.x0)*k,py=p.y0+(p.y1-p.y0)*k-Math.sin(k*Math.PI)*60;nvDI(p.fire?'nf_fleches_feu':'br_fleche',px,py,p.fire?70:34,1,Math.atan2(p.y1-p.y0,p.x1-p.x0)+(p.fire?-.6:0))}
 for(const f of nv.fx){const k=f.t/f.d;nvDI(f.k,f.x,f.y-(f.up?k*50:0),f.sz*(.6+.4*Math.min(1,k*3)),k>.7?(1-k)/.3:1)}
 if(t>10.5){const k=Math.min(1,(t-10.5)/1);if(nv.o.win){nvDI('nf_bouee',NVW/2+220,250,70,k);nvDI('nf_laurier',NVW/2,NVH/2-20,200*(0.7+.3*k),k)}else nvDI('nf_epave',NVW/2,NVH/2+120,160,k)}}
if(typeof document!='undefined'){
 document.addEventListener('click',e=>{if(e.target.closest('[data-nvskip]'))nvEnd()},true);
 document.addEventListener('keydown',e=>{if(nv.el&&(e.key=='Escape'||e.key==' ')){e.preventDefault();nvEnd()}},true)}
