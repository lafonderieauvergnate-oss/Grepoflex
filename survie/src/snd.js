// Sons synthétisés : aucun fichier audio.
let A,out,amb={};export const SV={vol:.6};
export function sndInit(){if(A){A.resume();return}try{A=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 out=A.createGain();out.gain.value=SV.vol;out.connect(A.destination);
 const b=A.createBuffer(1,A.sampleRate*3,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;amb.buf=b;
 const loop=(f,q,type)=>{const s=A.createBufferSource(),fl=A.createBiquadFilter(),g=A.createGain();s.buffer=b;s.loop=true;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.value=0;s.connect(fl).connect(g).connect(out);s.start(0,Math.random()*2);return g};
 amb.sea=loop(420,.4,'lowpass');amb.wind=loop(700,.8,'bandpass');amb.fire=loop(2600,.7,'highpass');amb.ecume=loop(3200,.4,'highpass');amb.feuil=loop(3400,.6,'bandpass')}
export function sndVol(v){SV.vol=v;if(out)out.gain.value=v}
let cig=0;
export function ambient(sea,wind,fire,night,t,bois=0,sous=0){if(!A)return;if(sous)sea=0;const k=A.currentTime+.3,v=Math.pow(.5+.5*Math.sin(t*.55),2.5);
 // ressac : la vague monte, casse puis se retire
 amb.sea.gain.linearRampToValueAtTime(sea*(.07+.17*v),k);amb.ecume.gain.linearRampToValueAtTime(sea*sea*.055*Math.pow(.5+.5*Math.sin(t*.55-.9),4),k);
 amb.wind.gain.linearRampToValueAtTime(wind*(.03+.02*Math.sin(t*.31)),k);amb.feuil.gain.linearRampToValueAtTime(bois*(.016+.014*Math.sin(t*.45+1)),k);amb.fire.gain.linearRampToValueAtTime(fire*.02*(.6+Math.random()*.8),k);
 if(fire&&Math.random()<.05)nz(1500+Math.random()*2500,3,.025,.12*Math.random());
 // sous terre : des gouttes, et un souffle au loin
 if(sous){if(Math.random()<.014){const f=1300+Math.random()*900,d=Math.random()*.03+.012;for(let i=0;i<4;i++)tone(f,f*1.5,.05,d/(1+i*1.6),'sine',i*.21)}if(Math.random()<.0012)tone(62,48,2.6,.09);return}
 // cigales le jour sous les arbres, grillons et chouette la nuit, oiseaux et mouettes
 if(night<.35&&bois>.25&&t>cig){cig=t+2.2+Math.random()*1.5;const n=26,b=4700+Math.random()*500;for(let i=0;i<n;i++)nz(b,16,.035,.045*bois*Math.sin(i/n*3.14),'bandpass',i*.066)}
 const r=Math.random();if(night>.5){if(r<.022)for(let i=0;i<3;i++)tone(4200,4200,.03,.011,'sine',i*.07);else if(r<.0232&&bois>.1){tone(410,380,.28,.03);tone(400,360,.5,.035,'sine',.42)}}
 else if(r<.012+.012*bois){const f=2200+Math.random()*1600,n=2+Math.random()*4|0;for(let i=0;i<n;i++)tone(f*(1+Math.random()*.25),f*(.9+Math.random()*.4),.08,.014,'sine',i*.12)}
 else if(r<.0138&&sea>.55){const n=2+Math.random()*3|0;for(let i=0;i<n;i++){tone(1500,980,.26,.02*sea,'triangle',i*.34);tone(2250,1480,.24,.008*sea,'sawtooth',i*.34)}}}
function tone(f,f2,d,v,type='sine',at=0){const o=A.createOscillator(),g=A.createGain(),t=A.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.02)}
function nz(f,q,d,v,type='bandpass',at=0){const s=A.createBufferSource(),fl=A.createBiquadFilter(),g=A.createGain(),t=A.currentTime+at;s.buffer=amb.buf;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(fl).connect(g).connect(out);s.start(t,Math.random()*2,d+.05)}
const FX={chute:()=>{for(let i=0;i<5;i++)nz(700+Math.random()*900,5,.05,.35,'bandpass',i*.13+Math.random()*.06);nz(1800,.6,1.1,.16,'bandpass',.35)},boum:()=>{tone(70,32,.45,.6);nz(240,.8,.4,.7,'lowpass');nz(2600,.6,.5,.22,'bandpass',.03)},pherbe:()=>nz(2600+Math.random()*700,.9,.08,.05),psable:()=>nz(1300+Math.random()*400,.6,.1,.07),proc:()=>{nz(1900+Math.random()*500,3,.035,.13);nz(300,1,.05,.07,'lowpass')},swing:()=>nz(900,.8,.16,.16),bois:()=>{nz(500,2,.12,.5);tone(170,80,.12,.35,'triangle')},pierre:()=>{nz(2600,4,.07,.35);tone(900,500,.06,.14,'square')},pick:()=>{nz(1800,1,.09,.14);tone(520,700,.07,.08)},
 hit:()=>{nz(300,1,.12,.6,'lowpass');tone(150,60,.14,.4)},stun:()=>{tone(110,50,.2,.5);nz(200,1,.12,.5,'lowpass')},hurt:()=>{tone(220,110,.2,.28,'sawtooth');nz(400,1,.12,.35)},shot:()=>{tone(600,140,.12,.2,'triangle');nz(2400,1,.09,.12)},
 step:()=>nz(240+Math.random()*120,1,.07,.09,'lowpass'),craft:()=>{nz(1200,3,.07,.3);tone(640,640,.05,.12,'triangle',.1);tone(860,860,.1,.12,'triangle',.18)},build:()=>{for(let i=0;i<3;i++){nz(600,2,.08,.4,'bandpass',i*.12);tone(180,90,.08,.3,'triangle',i*.12)}},
 level:()=>[392,494,587,784].forEach((f,i)=>tone(f,f,.5,.13,'triangle',i*.1)),join:()=>[294,370,440,587].forEach((f,i)=>tone(f,f,.6,.12,'triangle',i*.13)),eat:()=>{nz(900,2,.06,.25);nz(700,2,.06,.25,'bandpass',.14)},drink:()=>{for(let i=0;i<3;i++)tone(300+i*60,600,.09,.12,'sine',i*.14)},
 horn:()=>{tone(147,147,1.1,.25,'sawtooth');tone(220,220,1.1,.16,'sawtooth',.05)},order:()=>{tone(440,440,.12,.12,'triangle');tone(660,660,.16,.12,'triangle',.09)},no:()=>tone(160,120,.15,.18,'square'),slam:()=>{tone(80,28,.6,.9);nz(160,.7,.5,.9,'lowpass')},grogne:()=>{for(let i=0;i<3;i++)tone(95+i*6,70,.28,.3,'sawtooth',i*.26);nz(220,2,.8,.2,'lowpass')},roar:()=>{tone(140,60,.9,.45,'sawtooth');nz(260,1.5,.8,.5)},die:()=>{tone(200,60,.4,.25,'sawtooth')},ui:()=>tone(700,800,.04,.05),splash:()=>nz(900,.6,.3,.25)};
export function fx(k,dist=0){if(!A||A.state!='running'||dist>45)return;if(dist>8&&Math.random()<dist/70)return;const o=out;if(dist>4){const g=A.createGain();g.gain.value=1/(1+dist*.12);g.connect(o);out=g;try{FX[k]()}finally{out=o}}else FX[k]&&FX[k]()}
