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
function sfx(k){if(!SND.fx)return;const c=sndCtx();if(!c)return;const t=c.currentTime+.02;
 if(k=='bld'){lyre(MODE[11],t,.3);lyre(MODE[14],t+.11,.3);lyre(MODE[18],t+.22,.25)}
 else if(k=='msg'||k=='sup'){lyre(MODE[16],t,.25);lyre(MODE[19],t+.09,.22)}
 else if(k=='atk'){salpinx(t,196,.35);salpinx(t+.42,196,.2);salpinx(t+.66,261.63,.6)}
 else if(k=='bad')lyre(MODE[8],t,.25,null,0,.35);else lyre(MODE[14],t,.18,null,0,.7)}
function sndSave(){try{localStorage.setItem('thalassa_snd',JSON.stringify({music:SND.music,fx:SND.fx}))}catch(e){}}
function sndToggle(k){SND[k]=!SND[k];sndSave();if(k=='music'){SND.music?startMusic():stopMusic()}else if(SND.fx){sndCtx();sfx('bld')}sndUI()}
function sndUI(){const m=document.querySelector('#snd-music'),f=document.querySelector('#snd-fx');if(m){m.setAttribute('aria-pressed',SND.music);m.title=SND.music?'Couper la musique':'Activer la musique'}if(f){f.setAttribute('aria-pressed',SND.fx);f.title=SND.fx?'Couper les effets':'Activer les effets'}}
// navigateur : le son ne démarre qu'après un premier clic
document.addEventListener('pointerdown',()=>{if(SND.music&&!SND.mus)startMusic()});
