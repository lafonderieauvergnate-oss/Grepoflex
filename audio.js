'use strict';
/* Thalassa — musique et effets générés (Web Audio) : lyre en mode dorien, bourdon, ressac. Aucun fichier audio. */
const SND={music:false,fx:false,ctx:null,out:null,mus:null,sea:null,timer:null,next:0,step:0,note:7};
try{Object.assign(SND,JSON.parse(localStorage.getItem('thalassa_snd')||'{}'),{ctx:null})}catch(e){}
const SCALE=[146.83,164.81,174.61,196,220,246.94,261.63,293.66,329.63,349.23,392,440,493.88,523.25];
function sndCtx(){if(!SND.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;SND.ctx=new C();SND.out=SND.ctx.createGain();SND.out.gain.value=.55;SND.out.connect(SND.ctx.destination)}
 if(SND.ctx.state=='suspended')SND.ctx.resume();return SND.ctx}
function pluck(f,t,vol=.22,len=1.6,dest){const c=SND.ctx,o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),lp=c.createBiquadFilter();
 o.type='triangle';o.frequency.value=f;o2.type='sine';o2.frequency.value=f*2.01;lp.type='lowpass';lp.frequency.setValueAtTime(f*8,t);lp.frequency.exponentialRampToValueAtTime(f*1.5,t+len);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0005,t+len);
 o.connect(lp);o2.connect(lp);lp.connect(g);g.connect(dest||SND.out);o.start(t);o2.start(t);o.stop(t+len+.05);o2.stop(t+len+.05)}
function startMusic(){const c=sndCtx();if(!c||SND.mus)return;const bus=c.createGain();bus.gain.value=0;bus.gain.linearRampToValueAtTime(1,c.currentTime+3);bus.connect(SND.out);
 const dr=[73.42,110].map(f=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f;g.gain.value=.05;o.connect(g);g.connect(bus);o.start();return o});
 const len=2*c.sampleRate,buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
 const n=c.createBufferSource();n.buffer=buf;n.loop=true;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=500;const ng=c.createGain();ng.gain.value=.025;
 const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=.09;lg.gain.value=.022;lfo.connect(lg);lg.connect(ng.gain);n.connect(lp);lp.connect(ng);ng.connect(bus);n.start();lfo.start();
 SND.mus={bus,nodes:[...dr,n,lfo]};SND.next=c.currentTime+.3;SND.timer=setInterval(schedMusic,200)}
function schedMusic(){const c=SND.ctx;if(!c||!SND.mus)return;const beat=.42;
 while(SND.next<c.currentTime+.8){const s=SND.step++,bar=s%16;
  if(bar%4==0)pluck(SCALE[[0,4,3,0][Math.floor(s/16)%4]]/2,SND.next,.12,2.6,SND.mus.bus);
  if(Math.random()<(bar%2?.35:.75)){SND.note=Math.max(0,Math.min(SCALE.length-1,SND.note+[-2,-1,-1,0,1,1,2][Math.random()*7|0]));pluck(SCALE[SND.note],SND.next,.16,1.8,SND.mus.bus);
   if(bar==0&&Math.random()<.5)pluck(SCALE[Math.min(SCALE.length-1,SND.note+2)],SND.next+.01,.08,1.8,SND.mus.bus)}
  SND.next+=beat*(s%8==7&&Math.random()<.4?2:1)}}
function stopMusic(){if(!SND.mus)return;const c=SND.ctx,m=SND.mus;m.bus.gain.linearRampToValueAtTime(0,c.currentTime+1);setTimeout(()=>{m.nodes.forEach(n=>{try{n.stop()}catch(e){}});m.bus.disconnect()},1200);SND.mus=null;clearInterval(SND.timer)}
function sfx(k){if(!SND.fx)return;const c=sndCtx();if(!c)return;const t=c.currentTime;
 if(k=='bld'){pluck(392,t,.2,1);pluck(587.33,t+.12,.2,1.2)}
 else if(k=='msg'||k=='sup'){pluck(659.25,t,.15,.8);pluck(880,t+.09,.12,.9)}
 else if(k=='atk'){for(let i=0;i<2;i++){const o=c.createOscillator(),g=c.createGain(),lp=c.createBiquadFilter(),t0=t+i*.55;o.type='sawtooth';o.frequency.setValueAtTime(140,t0);o.frequency.linearRampToValueAtTime(196,t0+.12);
  lp.type='lowpass';lp.frequency.value=900;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.18,t0+.06);g.gain.setValueAtTime(.18,t0+.38);g.gain.linearRampToValueAtTime(0,t0+.5);o.connect(lp);lp.connect(g);g.connect(SND.out);o.start(t0);o.stop(t0+.55)}}
 else if(k=='bad')pluck(196,t,.12,.5);else pluck(523.25,t,.1,.4)}
function sndSave(){try{localStorage.setItem('thalassa_snd',JSON.stringify({music:SND.music,fx:SND.fx}))}catch(e){}}
function sndToggle(k){SND[k]=!SND[k];sndSave();if(k=='music'){SND.music?startMusic():stopMusic()}else if(SND.fx){sndCtx();sfx('bld')}sndUI()}
function sndUI(){const m=document.querySelector('#snd-music'),f=document.querySelector('#snd-fx');if(m){m.setAttribute('aria-pressed',SND.music);m.title=SND.music?'Couper la musique':'Activer la musique'}if(f){f.setAttribute('aria-pressed',SND.fx);f.title=SND.fx?'Couper les effets':'Activer les effets'}}
// navigateur : le son ne démarre qu'après un premier clic
document.addEventListener('pointerdown',()=>{if(SND.music&&!SND.mus)startMusic()},{once:false});
