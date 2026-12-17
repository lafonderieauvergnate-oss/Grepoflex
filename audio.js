'use strict';
/* Thalassa — musique et effets générés (Web Audio), sans fichier audio.
   Lyre (kithara) par synthèse de corde pincée Karplus-Strong, aulos (double hautbois : un tuyau en bourdon, l'autre en mélodie),
   tympanon (tambour sur cadre) en rythmes impairs 7/8 et 5/8, mode dorien grec (mi-fa-sol-la-si-do-ré-mi), réverbération d'amphithéâtre, ressac. */
const SND={music:false,fx:false,ctx:null,out:null,rev:null,mus:null,timer:null,next:0,sec:null,secLeft:0,bar:0,motif:null,ks:{}};
try{Object.assign(SND,JSON.parse(localStorage.getItem('thalassa_snd')||'{}'),{ctx:null,ks:{}})}catch(e){}
// mode dorien grec sur mi (descendant mi-ré-do-si / la-sol-fa-mi : deux tétracordes)
const MODE=[82.41,87.31,98,110,123.47,130.81,146.83,164.81,174.61,196,220,246.94,261.63,293.66,329.63,349.23,392,440,493.88,523.25,587.33,659.25];
function sndCtx(){if(!SND.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;const c=SND.ctx=new C();
  SND.out=c.createGain();SND.out.gain.value=.7;const comp=c.createDynamicsCompressor();SND.out.connect(comp);comp.connect(c.destination);
  // réverbération : réponse impulsionnelle synthétique (pierre, ~2,8 s)
  const len=Math.floor(c.sampleRate*2.8),ir=c.createBuffer(2,len,c.sampleRate);
  for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++){const t=i/len;d[i]=(Math.random()*2-1)*Math.pow(1-t,3.2)*(i<c.sampleRate*.012?.2:1)}}
  const cv=c.createConvolver();cv.buffer=ir;SND.rev=c.createGain();SND.rev.gain.value=.38;SND.rev.connect(cv);cv.connect(SND.out)}
 if(SND.ctx.state=='suspended')SND.ctx.resume();return SND.ctx}
// corde pincée Karplus-Strong, mise en cache par hauteur
function ksBuf(f,bright){const c=SND.ctx,key=f.toFixed(2)+'_'+bright;if(SND.ks[key])return SND.ks[key];
 const sr=c.sampleRate,len=Math.floor(sr*(f<150?4:2.8)),N=Math.max(2,Math.round(sr/f)),b=c.createBuffer(1,len,sr),d=b.getChannelData(0),loss=f<150?.9985:.9965;
 const ring=new Float32Array(N);let lp=0;for(let i=0;i<N;i++){const r=Math.random()*2-1;lp+=(r-lp)*bright;ring[i]=lp}
 let p=0,prev=0;for(let i=0;i<len;i++){const x=ring[p];const y=loss*.5*(x+prev);prev=x;ring[p]=y;d[i]=x;p=(p+1)%N}
 let m=0;for(let i=0;i<Math.min(len,4000);i++)m=Math.max(m,Math.abs(d[i]));if(m>0)for(let i=0;i<len;i++)d[i]/=m;
 return SND.ks[key]=b}
function lyre(f,t,vol=.3,dest,pan=0,bright=.55){const c=SND.ctx,s=c.createBufferSource(),g=c.createGain(),hp=c.createBiquadFilter(),body=c.createBiquadFilter();
 s.buffer=ksBuf(f,bright);hp.type='highpass';hp.frequency.value=70;body.type='peaking';body.frequency.value=420;body.Q.value=1.2;body.gain.value=5;
 g.gain.setValueAtTime(vol,t);s.connect(hp);hp.connect(body);body.connect(g);
 const pn=c.createStereoPanner?c.createStereoPanner():null;if(pn){pn.pan.value=pan;g.connect(pn);pn.connect(dest||SND.out);pn.connect(SND.rev)}else{g.connect(dest||SND.out);g.connect(SND.rev)}
 s.start(t);return s}
// aulos : anche double, timbre nasal (formants), vibrato, petite attaque de souffle
function aulos(f,t,len,vol,dest,orn){const c=SND.ctx,o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),f1=c.createBiquadFilter(),f2=c.createBiquadFilter(),mix=c.createGain(),vib=c.createOscillator(),vg=c.createGain();
 o.type='sawtooth';o2.type='square';o.frequency.value=f;o2.frequency.value=f*1.003;
 if(orn){o.frequency.setValueAtTime(f*1.06,t);o.frequency.exponentialRampToValueAtTime(f,t+.07);o2.frequency.setValueAtTime(f*1.063,t);o2.frequency.exponentialRampToValueAtTime(f*1.003,t+.07)}
 vib.frequency.value=5.2;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(f*.012,t+Math.min(len*.6,.5));vib.connect(vg);vg.connect(o.frequency);vg.connect(o2.frequency);
 f1.type='bandpass';f1.frequency.value=1150;f1.Q.value=2.2;f2.type='lowpass';f2.frequency.value=2600;mix.gain.value=.55;
 o.connect(f1);o2.connect(mix);mix.connect(f1);f1.connect(f2);f2.connect(g);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.05);g.gain.setValueAtTime(vol,t+len*.75);g.gain.linearRampToValueAtTime(0,t+len);
 g.connect(dest||SND.out);g.connect(SND.rev);[o,o2,vib].forEach(x=>{x.start(t);x.stop(t+len+.05)})}
// tympanon : membrane grave + claquement de la main
let NB=null;function noise(){if(!NB){const c=SND.ctx,l=c.sampleRate;NB=c.createBuffer(1,l,c.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<l;i++)d[i]=Math.random()*2-1}return NB}
function drum(t,acc,dest){const c=SND.ctx,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(acc?115:150,t);o.frequency.exponentialRampToValueAtTime(acc?55:80,t+.18);
 g.gain.setValueAtTime(acc?.42:.16,t);g.gain.exponentialRampToValueAtTime(.001,t+(acc?.45:.2));o.connect(g);g.connect(dest);g.connect(SND.rev);o.start(t);o.stop(t+.5);
 const n=c.createBufferSource(),bp=c.createBiquadFilter(),ng=c.createGain();n.buffer=noise();bp.type='bandpass';bp.frequency.value=acc?900:2400;bp.Q.value=1.4;
 ng.gain.setValueAtTime(acc?.12:.08,t);ng.gain.exponentialRampToValueAtTime(.001,t+.09);n.connect(bp);bp.connect(ng);ng.connect(dest);n.start(t,Math.random()*.5,.12)}
function startMusic(){const c=sndCtx();if(!c||SND.mus)return;const bus=c.createGain();bus.gain.value=0;bus.gain.linearRampToValueAtTime(.9,c.currentTime+4);bus.connect(SND.out);
 // ressac
 const n=c.createBufferSource();n.buffer=noise();n.loop=true;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;const ng=c.createGain();ng.gain.value=.03;
 const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=.08;lg.gain.value=.026;lfo.connect(lg);lg.connect(ng.gain);n.connect(lp);lp.connect(ng);ng.connect(bus);n.start();lfo.start();
 SND.mus={bus,nodes:[n,lfo]};SND.next=c.currentTime+.4;SND.sec=null;SND.secLeft=0;SND.timer=setInterval(schedMusic,150)}
// motif mélodique : descend par tétracordes, comme les fragments de musique grecque antique
function newMotif(){const top=pick([14,13,11,10]),m=[];let x=top;for(let i=0;i<6;i++){m.push(x);x+=pick([-1,-1,-2,1,0,-1,2,-3])}return m.map(v=>Math.max(7,Math.min(20,v)))}
const SECS=[
 {n:'prelude',bars:6,meter:[3,3,2],beat:.26},   // lyre seule, arpèges libres
 {n:'danse',bars:12,meter:[2,2,3],beat:.17},    // 7/8 : tympanon + aulos + lyre
 {n:'chant',bars:10,meter:[3,2],beat:.24},      // 5/8 : aulos lent sur bourdon
 {n:'mer',bars:6,meter:[2,2,2,2],beat:.3}];     // lyre calme
function schedMusic(){const c=SND.ctx,M=SND.mus;if(!c||!M)return;
 while(SND.next<c.currentTime+1){
  if(SND.secLeft<=0){const prev=SND.sec;SND.sec=prev==null?SECS[0]:pick(SECS.filter(s=>s!==prev));SND.secLeft=SND.sec.bars;SND.motif=newMotif();SND.bar=0;
   if(SND.sec.n=='chant'||SND.sec.n=='danse'){const bl=SND.sec.meter.reduce((a,b)=>a+b,0)*SND.sec.beat*SND.sec.bars;aulos(MODE[7]/2,SND.next,bl,.035,M.bus,false)}}
  const S_=SND.sec,mt=S_.meter,b=S_.beat,tot=mt.reduce((a,x)=>a+x,0),t0=SND.next,bar=SND.bar,mo=SND.motif;
  const root=[7,10,7,3][Math.floor(bar/2)%4],sw=()=>(Math.random()-.5)*.012;
  // lyre : basse sur les temps forts, arpèges dans le mode
  let k=0;mt.forEach((g,gi)=>{const tt=t0+k*b;lyre(MODE[root-7>=0?root-7:root],tt+sw(),gi?.16:.24,M.bus,-.3,.45);
   if(S_.n!='chant'){for(let j=1;j<g;j++)if(Math.random()<(S_.n=='danse'?.55:.8))lyre(MODE[Math.min(20,root+pick([2,4,7,9]))],tt+j*b+sw(),.12,M.bus,.25,.6)}k+=g});
  if(S_.n=='danse'){k=0;mt.forEach((g,gi)=>{drum(t0+k*b,true,M.bus);for(let j=1;j<g;j++)if(Math.random()<.6)drum(t0+(k+j)*b,false,M.bus);k+=g})}
  // mélodie
  if(S_.n=='danse'||S_.n=='chant'){const vary=bar%4==3?SND.motif.map(x=>x+pick([0,0,-1,1])):mo;let pos=0;const notes=S_.n=='danse'?[2,2,1,2,2,0]:[2,1,2,0,0,0];
   vary.forEach((v,i)=>{const d=notes[i];if(!d||pos>=tot)return;aulos(MODE[v],t0+pos*b,d*b*.95,S_.n=='chant'?.07:.06,M.bus,Math.random()<.35);pos+=d})}
  else if(S_.n=='mer'||S_.n=='prelude'){if(bar%2==0)mo.slice(0,3).forEach((v,i)=>lyre(MODE[v],t0+(i*2+1)*b+sw(),.18,M.bus,.1,.7))}
  SND.next+=tot*b;SND.bar++;SND.secLeft--;
  if(SND.secLeft==0&&S_.n!='danse')SND.next+=b*2}}
function stopMusic(){if(!SND.mus)return;const c=SND.ctx,m=SND.mus;m.bus.gain.cancelScheduledValues(c.currentTime);m.bus.gain.setValueAtTime(m.bus.gain.value,c.currentTime);m.bus.gain.linearRampToValueAtTime(0,c.currentTime+1);
 setTimeout(()=>{m.nodes.forEach(n=>{try{n.stop()}catch(e){}});m.bus.disconnect()},1300);SND.mus=null;clearInterval(SND.timer)}
// salpinx : trompette de guerre en bronze
function salpinx(t,f,len){const c=SND.ctx,o=c.createOscillator(),g=c.createGain(),lp=c.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(f*.94,t);o.frequency.linearRampToValueAtTime(f,t+.08);
 lp.type='lowpass';lp.frequency.setValueAtTime(500,t);lp.frequency.linearRampToValueAtTime(2200,t+.12);lp.frequency.linearRampToValueAtTime(1200,t+len);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.05);g.gain.setValueAtTime(.16,t+len-.08);g.gain.linearRampToValueAtTime(0,t+len);o.connect(lp);lp.connect(g);g.connect(SND.out);g.connect(SND.rev);o.start(t);o.stop(t+len+.05)}
// compatibilité : anciennes clés
function sfx(k){sx(k)}
function sndSave(){try{localStorage.setItem('thalassa_snd',JSON.stringify({music:SND.music,fx:SND.fx}))}catch(e){}}
function sndToggle(k){SND[k]=!SND[k];sndSave();if(k=='music'){SND.music?startMusic():stopMusic()}else if(SND.fx){sndCtx();sfx('bld')}sndUI()}
function sndUI(){const m=document.querySelector('#snd-music'),f=document.querySelector('#snd-fx');if(m){m.setAttribute('aria-pressed',SND.music);m.title=SND.music?'Couper la musique':'Activer la musique'}if(f){f.setAttribute('aria-pressed',SND.fx);f.title=SND.fx?'Couper les effets':'Activer les effets'}}
// navigateur : le son ne démarre qu'après un premier clic
document.addEventListener('pointerdown',()=>{if(SND.music&&!SND.mus)startMusic()});
// ===================== bruitages =====================
// Tout est synthétisé : bruit filtré, oscillateurs, partiels métalliques, cordes pincées.
// sx(clé,{x:panoramique -1..1, v:volume, p:hauteur}) ; chaque son a de petites variations pour ne jamais se répéter à l’identique,
// un délai minimal entre deux déclenchements et un nombre maximal d’occurrences simultanées.
function sxBus(){const c=sndCtx();if(!c)return null;if(!SND.fxb){SND.fxb=c.createGain();SND.fxb.gain.value=.85;SND.fxb.connect(SND.out)}return c}
function sxOut(t,o){const c=SND.ctx,g=c.createGain();g.gain.value=1;let n=g;if(o.pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,o.pan));g.connect(p);n=p}
 n.connect(SND.fxb);if(o.rev){const r=c.createGain();r.gain.value=o.rev;n.connect(r);r.connect(SND.rev)}return g}
const sxR=(a,b)=>a+Math.random()*(b-a);
// bruit filtré : f → f2 sur la durée, attaque a, décroissance exponentielle
function nz(t,o){const c=SND.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),d=o.d||.1,v=(o.v||.2)*(o.vm||1);s.buffer=noise();
 f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f||1000,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+d);f.Q.value=o.q??1;
 const a=o.a||.003;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);if(o.hold)g.gain.setValueAtTime(v,t+a+o.hold);g.gain.exponentialRampToValueAtTime(.0005,t+d);
 s.loop=true;s.connect(f);f.connect(g);g.connect(sxOut(t,o));s.start(t,Math.random()*.9);s.stop(t+d+.05)}
// oscillateur : f → f2, enveloppe, filtre passe-bas optionnel
function tn(t,o){const c=SND.ctx,os=c.createOscillator(),g=c.createGain(),d=o.d||.1,v=(o.v||.2)*(o.vm||1);os.type=o.w||'sine';os.frequency.setValueAtTime(o.f,t);if(o.f2)os.frequency.exponentialRampToValueAtTime(o.f2,t+d*(o.fr||1));if(o.det)os.detune.value=o.det;
 let last=os;if(o.lp){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;os.connect(f);last=f}
 if(o.vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=o.vib;lg.gain.value=o.f*(o.vd||.02);l.connect(lg);lg.connect(os.frequency);l.start(t);l.stop(t+d+.05)}
 const a=o.a||.004;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);if(o.hold)g.gain.setValueAtTime(v,t+a+o.hold);g.gain.exponentialRampToValueAtTime(.0005,t+d);
 last.connect(g);g.connect(sxOut(t,o));os.start(t);os.stop(t+d+.05)}
// métal : partiels inharmoniques (cloche, lame, bouclier)
function clang(t,f,d,v,o={}){for(const [r,a,k] of (o.bell?[[1,1,1],[2,.5,.8],[3,.35,.6],[4.2,.25,.45],[5.4,.15,.35]]:[[1,1,1],[2.76,.6,.6],[5.4,.4,.35],[8.93,.25,.2]]))if(f*r<18000)tn(t,{f:f*r,d:d*k,v:v*a,a:.002,pan:o.pan,rev:o.rev,vm:o.vm})}
function pl(f,t,v,o={}){lyre(f,t,v*(o.vm||1),sxOut(t,o),0,o.br??.6)}
const SX={
 // ---- interface
 click:(t,o)=>{nz(t,{...o,f:sxR(2200,2800),q:3,d:.035,v:.16});tn(t,{...o,f:sxR(700,800),f2:420,d:.04,v:.05})},
 open:(t,o)=>{nz(t,{...o,f:900,f2:3200,q:.8,d:.2,a:.06,v:.07})},
 close:(t,o)=>{nz(t,{...o,f:3000,f2:800,q:.8,d:.16,a:.03,v:.05})},
 coin:(t,o)=>{const n=o.n||1;for(let i=0;i<n;i++){const tt=t+i*sxR(.05,.08);clang(tt,sxR(2300,3200),.25,.045,o)}},
 bad:(t,o)=>{tn(t,{...o,f:190,f2:95,d:.22,v:.22});pl(MODE[7],t+.01,.16,{...o,br:.3});pl(MODE[8],t+.03,.13,{...o,br:.3})},
 ok:(t,o)=>{pl(MODE[14],t,.2,o);pl(MODE[18],t+.08,.18,o)},
 bld:(t,o)=>{for(let i=0;i<2;i++){clang(t+i*.16,sxR(480,560),.12,.06,o);nz(t+i*.16,{...o,type:'lowpass',f:600,d:.08,v:.12})}pl(MODE[11],t+.34,.22,o);pl(MODE[14],t+.44,.22,o);pl(MODE[18],t+.54,.2,{...o,rev:.4})},
 hammer:(t,o)=>{clang(t,sxR(480,560),.12,.06,o);nz(t,{...o,type:'lowpass',f:600,d:.08,v:.12})},
 msg:(t,o)=>{nz(t,{...o,f:1400,f2:3500,q:.7,d:.18,a:.05,v:.05});pl(MODE[16],t+.12,.2,o);pl(MODE[19],t+.21,.18,o)},
 sup:(t,o)=>{SX.horn(t,{...o,f:261.63,len:.5,v:.09});pl(MODE[14],t+.1,.14,o)},
 horn:(t,o)=>{const c=SND.ctx,f=o.f||196,len=o.len||.5,os=c.createOscillator(),o2=c.createOscillator(),lp=c.createBiquadFilter(),g=c.createGain(),v=(o.v||.14)*(o.vm||1);
  os.type='sawtooth';o2.type='sawtooth';os.frequency.setValueAtTime(f*.93,t);os.frequency.linearRampToValueAtTime(f,t+.07);o2.frequency.setValueAtTime(f*1.004,t);
  lp.type='lowpass';lp.frequency.setValueAtTime(400,t);lp.frequency.linearRampToValueAtTime(2000,t+.1);lp.frequency.linearRampToValueAtTime(1100,t+len);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.05);g.gain.setValueAtTime(v,t+len-.08);g.gain.linearRampToValueAtTime(0,t+len);os.connect(lp);o2.connect(lp);lp.connect(g);g.connect(sxOut(t,{...o,rev:.35}));
  for(const x of [os,o2]){x.start(t);x.stop(t+len+.05)}},
 atk:(t,o)=>{SX.horn(t,{...o,f:196,len:.35});SX.horn(t+.42,{...o,f:196,len:.2});SX.horn(t+.66,{...o,f:261.63,len:.65})},
 alarm:(t,o)=>{for(let i=0;i<3;i++){SX.horn(t+i*.36,{...o,f:233.08,len:.16,v:.12});SX.horn(t+i*.36+.17,{...o,f:174.61,len:.16,v:.12})}},
 fanfare:(t,o)=>{SX.horn(t,{...o,f:196,len:.18});SX.horn(t+.2,{...o,f:261.63,len:.18});SX.horn(t+.4,{...o,f:329.63,len:.18});SX.horn(t+.6,{...o,f:392,len:.8});pl(MODE[14],t+.6,.2,o);pl(MODE[17],t+.66,.2,o);pl(MODE[21],t+.72,.2,{...o,rev:.5})},
 lose:(t,o)=>{pl(MODE[14],t,.2,{...o,br:.4});pl(MODE[12],t+.22,.2,{...o,br:.4});pl(MODE[11],t+.44,.2,{...o,br:.35});pl(MODE[7],t+.7,.24,{...o,br:.3,rev:.5})},
 divine:(t,o)=>{for(const [f,dl] of [[523.25,0],[659.25,.06],[783.99,.12],[1046.5,.2]])tn(t+dl,{...o,f,w:'triangle',d:1.1,a:.15,v:.05,vib:5,vd:.006,rev:.6});nz(t,{...o,type:'highpass',f:5000,d:.9,a:.3,v:.03,rev:.6})},
 wisdom:(t,o)=>{[1318.5,1568,2093,2637].forEach((f,i)=>tn(t+i*.07,{...o,f,d:.6,v:.04,rev:.5}))},
 recruit:(t,o)=>{for(let i=0;i<3;i++)drumX(t+i*.14,i==2,o);SX.horn(t+.42,{...o,f:261.63,len:.3,v:.08})},
 // ---- combat (duel, arène, batailles)
 card:(t,o)=>{nz(t,{...o,type:'highpass',f:sxR(3500,4500),d:.05,v:.09})},
 deploy:(t,o)=>{nz(t,{...o,f:700,f2:180,q:.9,d:.18,v:.12});tn(t+.06,{...o,f:130,f2:55,d:.18,v:.22})},
 cast:(t,o)=>{nz(t,{...o,f:500,f2:4000,q:1.5,d:.35,a:.1,v:.08,rev:.3});tn(t,{...o,w:'triangle',f:300,f2:1000,d:.35,a:.1,v:.05})},
 sword:(t,o)=>{clang(t,sxR(1700,2600)*(o.p||1),.14,.05,o);nz(t,{...o,type:'highpass',f:3000,d:.05,v:.08})},
 blunt:(t,o)=>{tn(t,{...o,f:sxR(85,105)*(o.p||1),f2:45,d:.2,v:.24});nz(t,{...o,type:'lowpass',f:500,d:.1,v:.14})},
 bow:(t,o)=>{tn(t,{...o,w:'triangle',f:sxR(230,260),f2:170,d:.09,v:.08});nz(t+.02,{...o,f:2600,f2:1200,q:1.2,d:.14,v:.05})},
 thwip:(t,o)=>{nz(t,{...o,f:3200,f2:900,q:2,d:.1,v:.05})},
 hit:(t,o)=>{nz(t,{...o,f:sxR(1200,1700),q:1.5,d:.05,v:.1});tn(t,{...o,f:300,f2:150,d:.05,v:.06})},
 boom:(t,o)=>{nz(t,{...o,type:'lowpass',f:1400,f2:90,d:.8,v:.32,rev:.3});tn(t,{...o,f:75,f2:30,d:.55,v:.32})},
 thunder:(t,o)=>{for(let i=0;i<4;i++)nz(t+i*sxR(.02,.05),{...o,type:'highpass',f:2500,d:.05,v:.14});nz(t+.05,{...o,type:'lowpass',f:900,f2:60,d:1.4,a:.04,v:.3,rev:.5});tn(t+.05,{...o,f:60,f2:28,d:1,v:.25})},
 heal:(t,o)=>{[523.25,659.25,783.99].forEach((f,i)=>tn(t+i*.07,{...o,w:'triangle',f,d:.45,v:.05,rev:.4}))},
 shield:(t,o)=>{clang(t,1100,.9,.04,{...o,bell:1,rev:.4});tn(t,{...o,w:'triangle',f:440,f2:880,d:.4,v:.04})},
 stone:(t,o)=>{nz(t,{...o,type:'lowpass',f:900,d:.14,v:.18});tn(t,{...o,f:150,f2:80,d:.12,v:.16})},
 crumble:(t,o)=>{nz(t,{...o,type:'lowpass',f:1000,f2:120,d:1.5,a:.05,v:.3,rev:.4});for(let i=0;i<7;i++)SX.stone(t+sxR(0,1.1),{...o,vm:sxR(.5,1)});tn(t,{...o,f:60,f2:30,d:1,v:.3})},
 crown:(t,o)=>{clang(t,880,1.4,.05,{...o,bell:1,rev:.5});clang(t+.12,1318.5,1.2,.04,{...o,bell:1,rev:.5})},
 tick:(t,o)=>{tn(t,{...o,f:1250*(o.p||1),d:.06,v:.1});nz(t,{...o,f:3000,q:4,d:.02,v:.08})},
 beat:(t,o)=>{drumX(t,true,o)},
 go:(t,o)=>{SX.horn(t,{...o,f:392,len:.6,v:.14});drumX(t,true,o)},
 win:(t,o)=>SX.fanfare(t,o),
 ko:(t,o)=>{tn(t,{...o,w:'triangle',f:600,f2:120,d:.45,v:.1});SX.blunt(t,o)},
 hurt:(t,o)=>{tn(t,{...o,f:220,f2:110,d:.12,v:.12});nz(t,{...o,type:'lowpass',f:800,d:.08,v:.1})},
 ready:(t,o)=>{tn(t,{...o,w:'triangle',f:660,d:.15,v:.07});tn(t+.09,{...o,w:'triangle',f:990,d:.3,v:.07,rev:.3})},
 superx:(t,o)=>{nz(t,{...o,f:300,f2:2500,q:1,d:.35,a:.15,v:.14});SX.boom(t+.3,{...o,vm:(o.vm||1)*.7})},
 pickup:(t,o)=>{[1046.5,1318.5,1568,2093].forEach((f,i)=>tn(t+i*.045,{...o,w:'triangle',f,d:.22,v:.05,rev:.3}))},
 pot:(t,o)=>{nz(t,{...o,f:1900,q:2,d:.09,v:.16});for(let i=0;i<4;i++)nz(t+sxR(.02,.15),{...o,f:sxR(2500,4000),q:3,d:.03,v:.07});tn(t,{...o,f:180,f2:90,d:.1,v:.1})},
 mist:(t,o)=>{tn(t,{...o,w:'sawtooth',f:55,d:1.6,a:.5,v:.06,lp:300});nz(t,{...o,type:'lowpass',f:400,d:1.6,a:.5,v:.06})},
 splash:(t,o)=>{nz(t,{...o,type:'lowpass',f:1800,f2:300,d:.4,v:.2});for(let i=0;i<5;i++)tn(t+sxR(.03,.3),{...o,f:sxR(500,1100),f2:sxR(1200,2000),d:.05,v:.04})},
 wave:(t,o)=>{nz(t,{...o,type:'lowpass',f:300,f2:1800,d:.5,a:.3,v:.2,rev:.3});nz(t+.5,{...o,type:'lowpass',f:1800,f2:250,d:.9,a:.02,v:.25,rev:.3})},
 creak:(t,o)=>{tn(t,{...o,w:'sawtooth',f:sxR(90,130),f2:sxR(140,190),d:.35,a:.1,v:.04,lp:900,vib:23,vd:.05})},
 // ---- course
 boost:(t,o)=>{nz(t,{...o,f:300,f2:2600,q:.9,d:.55,a:.04,v:.16});tn(t,{...o,w:'sawtooth',f:90,f2:180,d:.45,v:.05,lp:600})},
 charge:(t,o)=>{const p=o.p||1;tn(t,{...o,w:'square',f:520*p,d:.08,v:.035,lp:2500});tn(t+.06,{...o,w:'square',f:780*p,d:.1,v:.035,lp:2500})},
 crash:(t,o)=>{nz(t,{...o,f:1500,q:.8,d:.12,v:.22});SX.blunt(t,o);for(let i=0;i<3;i++)nz(t+sxR(.03,.2),{...o,f:sxR(800,2400),q:2,d:.05,v:.08})},
 bump:(t,o)=>{nz(t,{...o,type:'lowpass',f:700,d:.1,v:.15});tn(t,{...o,f:120,f2:70,d:.1,v:.14})},
 throw:(t,o)=>{nz(t,{...o,f:600,f2:2400,q:1.3,d:.22,a:.05,v:.1})},
 owl:(t,o)=>{for(const [dl,f] of [[0,430],[.32,400]])tn(t+dl,{...o,f,f2:f*.92,d:.26,a:.05,v:.09,vib:7,vd:.01,lp:900,rev:.4})},
 wings:(t,o)=>{for(let i=0;i<4;i++)nz(t+i*.17,{...o,f:500,f2:250,q:.8,d:.12,a:.03,v:.14})},
 bell:(t,o)=>clang(t,1046.5,1.4,.05,{...o,bell:1,rev:.4}),
 cheer:(t,o)=>{const d=o.d||2.2;for(let i=0;i<6;i++)nz(t+sxR(0,.25),{...o,f:sxR(500,1600),q:sxR(1.5,4),d:d*sxR(.7,1),a:sxR(.1,.3),hold:d*.3,v:.045,pan:sxR(-.6,.6),rev:.3})}};
function drumX(t,acc,o={}){tn(t,{...o,f:acc?115:150,f2:acc?55:80,d:acc?.45:.2,v:acc?.3:.13});nz(t,{...o,f:acc?900:2400,q:1.4,d:.09,v:acc?.09:.06})}
// gains d’équilibrage, mesurés par rendu hors ligne (volume perçu ramené à une cible par catégorie : interface discrète, action, grands événements)
const SXG={"click":1.97,"open":1.71,"close":1.79,"coin":1.86,"bad":0.67,"ok":0.86,"bld":0.98,"hammer":1.76,"msg":1.14,"sup":0.66,"horn":0.72,"atk":0.74,"alarm":1.69,"fanfare":0.92,"lose":1.11,"divine":1.22,"wisdom":1.44,"recruit":0.86,"card":1.59,"deploy":1.04,"cast":2.45,"sword":1.63,"blunt":0.82,"bow":1.91,"thwip":6.24,"hit":2.05,"boom":0.81,"thunder":0.88,"heal":1.64,"shield":1.57,"stone":1.06,"crumble":0.75,"crown":1.42,"tick":1.4,"beat":0.64,"go":0.76,"win":0.9,"ko":0.99,"hurt":1.58,"ready":2.07,"superx":1.14,"pickup":2.0,"pot":1.88,"mist":1.34,"splash":2.08,"wave":1.64,"creak":1.47,"boost":3.41,"charge":1.99,"crash":1.12,"bump":1.43,"throw":5.55,"owl":1.31,"wings":3.77,"bell":1.52,"cheer":5.62};
const SXGAP={click:.04,hit:.035,sword:.045,blunt:.06,bow:.05,thwip:.04,stone:.06,coin:.05,tick:.03,card:.03,hurt:.08,bump:.12,charge:.05};
const SXMAX={hit:4,sword:4,blunt:3,bow:4,thwip:3,stone:3,boom:3,crumble:2,coin:4,cheer:2,hurt:2};
function sx(k,o={}){if(!SND.fx)return;const f=SX[k];if(!f)return;const c=sxBus();if(!c)return;const now=c.currentTime,L=SND.sxl=SND.sxl||{};
 const lt=L[k]||{t:-9,n:[]};L[k]=lt;if(now-lt.t<(SXGAP[k]??.02))return;lt.n=lt.n.filter(e=>e>now);if(lt.n.length>=(SXMAX[k]||6))return;lt.t=now;lt.n.push(now+(o.life||1));
 const oo={...o,pan:o.x||0,vm:(o.v??1)*(SXG[k]||1)*sxR(.88,1.05),p:(o.p||1)*sxR(.97,1.03)};delete oo.v;delete oo.x;try{f(now+.012+(o.dl||0),oo)}catch(e){console.warn('son',k,e)}}
