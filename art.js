const ANIM=typeof matchMedia=='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
const an=t=>ANIM?t:'';
'use strict';
/* Thalassa — illustrations SVG : vue de cité et carte de l'archipel. */
const COL={self:'#f2c14e',ally:'#3bb273',peace:'#7cc3ea',neutral:'#ece6d6',war:'#e0483a'};
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const MAR='#f4efe5',MAR2='#dcd2c0',MAR3='#b8ab95',TER='#c4553b',TER2='#953d29',WOOD='#8a5a32';
function house(x,y,w,h,d,roof=TER,wall=MAR){const rh=w*.32;
 return `<ellipse cx="${x+w/2+d/2}" cy="${y+2}" rx="${w*.62+d/2}" ry="${6+d*.25}" fill="#1d3b1580"/>
<path d="M${x+w} ${y}l${d} ${-d*.5}v${-h}l${-d} ${d*.5}z" fill="${MAR2}"/><rect x="${x}" y="${y-h}" width="${w}" height="${h}" fill="${wall}"/>
<path d="M${x-3} ${y-h}L${x+w/2} ${y-h-rh}l${d} ${-d*.5}L${x+w+d+3} ${y-h-d*.5}L${x+w+3} ${y-h}z" fill="${roof}"/><path d="M${x-3} ${y-h}L${x+w/2} ${y-h-rh}L${x+w+3} ${y-h}z" fill="${wall}" stroke="${roof}" stroke-width="2"/>
<rect x="${x+w*.42}" y="${y-h*.55}" width="${w*.16}" height="${h*.55}" fill="#5b3a26"/>`}
function colonnade(x,y,w,h,n,c=MAR){let s='';const g=w/(n-1);for(let i=0;i<n;i++)s+=`<rect x="${x+i*g-3}" y="${y-h}" width="6" height="${h}" fill="${c}"/><rect x="${x+i*g-1}" y="${y-h}" width="2" height="${h}" fill="#fff" opacity=".5"/>`;return s}
function temple(x,y,s,gold){const w=150*s,h=54*s,d=56*s,x0=x-w/2;
 return `<ellipse cx="${x+d/2}" cy="${y+4}" rx="${w*.7}" ry="${16*s}" fill="#1d3b1580"/>
<path d="M${x0-10} ${y}h${w+20}l${d} ${-d*.5}h${-w-20}z" fill="${MAR3}"/><path d="M${x0-10} ${y}h${w+20}v8h${-w-20}z" fill="${MAR2}"/><path d="M${x0+w+10} ${y}l${d} ${-d*.5}v8l${-d} ${d*.5}z" fill="${MAR3}"/>
<path d="M${x0+w} ${y-4}l${d} ${-d*.5}v${-h}l${-d} ${d*.5}z" fill="${MAR2}"/><rect x="${x0+8}" y="${y-h-4}" width="${w-16}" height="${h}" fill="#cdbfa6"/>${colonnade(x0+4,y-4,w-8,h,7)}
<rect x="${x0-4}" y="${y-h-14}" width="${w+8}" height="11" fill="${MAR}"/><path d="M${x0+w+4} ${y-h-3}l${d} ${-d*.5}v-11l${-d} ${d*.5}z" fill="${MAR2}"/>
<path d="M${x0-8} ${y-h-14}L${x} ${y-h-14-w*.22}l${d} ${-d*.5}L${x0+w+8+d} ${y-h-14-d*.5}L${x0+w+8} ${y-h-14}z" fill="${TER}"/><path d="M${x} ${y-h-14-w*.22}l${d} ${-d*.5}" stroke="${TER2}" stroke-width="2"/>
<path d="M${x0-8} ${y-h-14}L${x} ${y-h-14-w*.22}L${x0+w+8} ${y-h-14}z" fill="${MAR}" stroke="${MAR2}" stroke-width="2"/><circle cx="${x}" cy="${y-h-22}" r="${6*s}" fill="${gold?'#e0a526':MAR2}"/>
${gold?`<circle cx="${x}" cy="${y-h-14-w*.22}" r="4" fill="#e0a526"/>`:''}`}
function senat(x,y,s){const w=170*s,h=50*s,d=70*s,x0=x-w/2;
 return `<ellipse cx="${x+d/2}" cy="${y+6}" rx="${w*.72}" ry="${20*s}" fill="#1d3b1580"/>
<path d="M${x0-14} ${y+6}h${w+28}l${d} ${-d*.5}h${-w-28}z" fill="#cfc3ae"/>${[0,1,2].map(i=>`<path d="M${x0-14+i*5} ${y+6-i*4}h${w+28-i*10}v4h${-w-28+i*10}z" fill="${i%2?MAR:MAR2}"/>`).join('')}
<path d="M${x0+w} ${y-6}l${d} ${-d*.5}v${-h-8}l${-d} ${d*.5}z" fill="${MAR2}"/><rect x="${x0+6}" y="${y-h-6}" width="${w-12}" height="${h}" fill="#c9b99c"/>
<rect x="${x-14}" y="${y-h*.62-6}" width="28" height="${h*.62}" fill="#6b4a2c"/>${colonnade(x0+6,y-6,w-12,h,9)}
<rect x="${x0}" y="${y-h-20}" width="${w}" height="14" fill="${MAR}"/><path d="M${x0+w} ${y-h-6}l${d} ${-d*.5}v-14l${-d} ${d*.5}z" fill="${MAR2}"/>
<path d="M${x0+10} ${y-h-20}h${w-20}l${d} ${-d*.5}h${-w+20}z" fill="${TER}"/>
<ellipse cx="${x+d*.45}" cy="${y-h-20-d*.22}" rx="${46*s}" ry="${12*s}" fill="${MAR2}"/><path d="M${x+d*.45-46*s} ${y-h-20-d*.22}a${46*s} ${40*s} 0 0 1 ${92*s} 0z" fill="#d6c7ab"/><path d="M${x+d*.45-30*s} ${y-h-22-d*.22}a${30*s} ${30*s} 0 0 1 ${30*s} ${-28*s}" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/>
<path d="M${x+d*.45} ${y-h-60*s-d*.22}v-22" stroke="#6b4a2c" stroke-width="2"/><path d="M${x+d*.45} ${y-h-60*s-d*.22-22}h18l-5 6 5 6h-18z" fill="#2a63a8"/>`}
function cypress(x,y,h=34){return `<ellipse cx="${x+3}" cy="${y}" rx="7" ry="3" fill="#1d3b1570"/><path d="M${x} ${y}c-9-10-7-${h*.7} 0-${h}c7 ${h*.3} 9 ${h-10} 0 ${h}z" fill="#2f5a2a"/><path d="M${x} ${y-h}c4 ${h*.3} 5 ${h*.6} 1 ${h*.9}" stroke="#4d7a3a" stroke-width="2" fill="none"/>`}
function olive(x,y,r=12){return `<ellipse cx="${x+4}" cy="${y+2}" rx="${r}" ry="${r*.35}" fill="#1d3b1570"/><rect x="${x-1.5}" y="${y-r}" width="3" height="${r}" fill="#6b4a2c"/><circle cx="${x-r*.4}" cy="${y-r*1.1}" r="${r*.6}" fill="#6f8f4a"/><circle cx="${x+r*.4}" cy="${y-r*1.2}" r="${r*.65}" fill="#829f55"/><circle cx="${x}" cy="${y-r*1.6}" r="${r*.55}" fill="#93b064"/>`}
function plaque(x,y,l){return `<g class="lvl"><path d="M${x-13} ${y-12}h26v14l-13 8-13-8z" fill="#20334a" stroke="#d9a44a" stroke-width="2"/><text x="${x}" y="${y+1}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">${l}</text></g>`}
const SPOT={academie:[420,425,70],temple:[800,215,110],senat:[590,330,120],entrepot:[420,300,70],carriere:[300,212,80],mine:[1010,300,80],bois:[190,370,90],ferme:[290,505,80],marche:[530,470,70],caserne:[800,420,90],grotte:[1060,455,60],port:[930,580,90],muraille:[610,390,0]};
const A=k=>window.ASSETS&&ASSETS[k]?'assets/'+ASSETS[k]:null;
const SPOT_V={senat:[486,387,120],temple:[453,216,110],academie:[774,90,70],caserne:[996,273,90],marche:[660,471,70],entrepot:[264,291,70],carriere:[174,189,80],bois:[339,411,90],ferme:[888,411,80],mine:[1110,369,80],grotte:[180,489,60],port:[1020,540,90],muraille:[640,300,0]};
if(A('ville'))Object.assign(SPOT,SPOT_V);
const BIMG={senat:1.05,temple:1.1,marche:1.1,caserne:1.05,academie:1.25,entrepot:1.15,mine:1.1,grotte:1.3,port:1.05,ferme:1.1,bois:1,carriere:1};
const SPX=[[1015,108,70],[430,540,60]],WALLP=[700,560];
const tier=l=>l<10?1:l<20?2:3;
const img=(h,x,y,w,hh,extra='')=>`<image href="${h}" x="${x}" y="${y}" width="${w}" height="${hh}" preserveAspectRatio="xMidYMax meet" ${extra}/>`;
function bArt(id,c){const tk=c.b[id]&&A(id+'_'+tier(c.b[id]))?tier(c.b[id]):2,im=c.b[id]&&(A(id+'_'+tier(c.b[id]))||A(id));if(im){const[x,y,rr]=SPOT[id],l=c.b[id],w=(rr||60)*2.4*(.82+Math.min(l,30)*.012)*(BIMG[id]||1)*({1:.95,2:1,3:.8}[tk]);return img(im,x-w/2,y-w*.78,w,w)}const l=c.b[id],[x,y]=SPOT[id],s=.85+Math.min(l,30)*.012;
 switch(id){
 case 'temple':return temple(x,y,s,!!c.god);
 case 'academie':return house(x-50*s,y,100*s,34*s,38*s,'#2a63a8')+colonnade(x-46*s,y,92*s,30*s,6)+`<circle cx="${x-20}" cy="${y+16}" r="10" fill="#cdbf9f"/><path d="M${x-26} ${y+16}h12" stroke="#8a7a5a" stroke-width="2"/>`;
 case 'senat':return senat(x,y,s);
 case 'entrepot':return house(x-55*s,y,110*s,34*s,40*s,'#b8683e')+[0,1,2,3].map(i=>`<path d="M${x-50+i*16} ${y+20}q-7-12 0-22q7 10 0 22z" fill="#c07a46"/>`).join('');
 case 'carriere':return `<path d="M${x-80} ${y}l25-70 60-28 70 30 10 68z" fill="#a1958a"/><path d="M${x-40} ${y-10}l10-45 45-16 40 22 0 39z" fill="#d7d0c5"/><path d="M${x-30} ${y-14}h70M${x-24} ${y-34}h56" stroke="#b5ab9f" stroke-width="2"/>`+[0,1,2].map(i=>`<rect x="${x+50+i*16}" y="${y-14-(i%2)*12}" width="15" height="12" fill="#e5ded2" stroke="#b5ab9f"/>`).join('')+`<path d="M${x-70} ${y}v-60l40 10" stroke="${WOOD}" stroke-width="4" fill="none"/>`;
 case 'mine':return `<path d="M${x-100} ${y}q30-110 100-120q80 10 110 120z" fill="#8f8170"/><path d="M${x-60} ${y}q20-80 60-90q40 15 60 90z" fill="#a39684"/><path d="M${x-20} ${y}v-34a20 20 0 0 1 40 0v34z" fill="#1f1812"/><path d="M${x-24} ${y}v-36h48v36M${x-26} ${y-36}h52" stroke="${WOOD}" stroke-width="5" fill="none"/><rect x="${x+34}" y="${y-14}" width="26" height="12" fill="${WOOD}"/><circle cx="${x+38}" cy="${y-1}" r="4" fill="#333"/><circle cx="${x+56}" cy="${y-1}" r="4" fill="#333"/><circle cx="${x+42}" cy="${y-17}" r="4" fill="#dfe6ea"/><circle cx="${x+51}" cy="${y-18}" r="4" fill="#cfd6db"/>`;
 case 'bois':return [[-60,-30],[-30,-50],[10,-40],[-80,10],[40,-10],[-50,30]].map(([a,b])=>cypress(x+a,y+b,40+Math.abs(a)%15)).join('')+house(x-5,y+30,50,24,22,'#8a5a32')+`<g>${[0,1,2].map(i=>`<rect x="${x+50}" y="${y+18-i*7}" width="34" height="7" rx="3.5" fill="#a0662f"/><circle cx="${x+84}" cy="${y+21.5-i*7}" r="3.5" fill="#e3b77a"/>`).join('')}</g>`;
 case 'ferme':return [0,1,2,3].map(i=>`<path d="M${x-120+i*34} ${y+30}l${30} 0 l40 -60 h-30z" fill="${i%2?'#d9b44a':'#9cb85a'}" stroke="#7a8f3a" stroke-width="1"/>`).join('')+house(x+50,y+20,64*s,36*s,30*s,'#b0472f')+`<path d="M${x+40} ${y+24}h90" stroke="${WOOD}" stroke-width="2" stroke-dasharray="4 3"/>`;
 case 'marche':return `<ellipse cx="${x+20}" cy="${y}" rx="100" ry="34" fill="#e3d6b8" stroke="#cbbb98" stroke-width="2"/>`+[[-55,-8,'#c4553b'],[0,-18,'#2a63a8'],[55,-4,'#c4553b'],[20,16,'#e0a526'],[-30,16,'#2a63a8']].map(([a,b,col])=>`<rect x="${x+a-12}" y="${y+b-14}" width="24" height="14" fill="${WOOD}"/><path d="M${x+a-17} ${y+b-14}h34l-5-12h-24z" fill="${col}"/><path d="M${x+a-11} ${y+b-26}l-3 12M${x+a+3} ${y+b-26}v12" stroke="#fff" stroke-width="3"/>`).join('')+`<circle cx="${x+20}" cy="${y-2}" r="5" fill="#9fc0d6"/>`;
 case 'caserne':return `<path d="M${x-110} ${y+20}h150l60-30h-150z" fill="#c9b48b"/><path d="M${x-110} ${y+20}h150l60-30" stroke="${MAR2}" stroke-width="8" fill="none"/>`+house(x-60,y-8,120*s,40*s,46*s,'#7a2f22')+`<path d="M${x+70} ${y-10}v-60" stroke="${WOOD}" stroke-width="3"/><path d="M${x+70} ${y-70}h26l-6 8 6 8h-26z" fill="#c4553b"/><g stroke="${WOOD}" stroke-width="3">${[0,1,2].map(i=>`<path d="M${x-90+i*22} ${y+14}v-16M${x-96+i*22} ${y+4}h12"/>`).join('')}</g>`;
 case 'grotte':return `<path d="M${x-70} ${y+10}q10-80 70-86q60 8 70 86z" fill="#7e7262"/><path d="M${x-28} ${y+10}q2-44 28-46q26 4 28 46z" fill="#120e0b"/><path d="M${x+34} ${y-12}v-20" stroke="${WOOD}" stroke-width="3"/><path d="M${x+34} ${y-38}q-5 6 0 8q5-2 0-8z" fill="#ffb648"/>`;
 case 'port':{let sh='';const n=Math.min(4,Math.ceil(uSum(c.u,x=>x.l?0:1)/5));for(let i=0;i<n;i++)sh+=ship(x+60+i*52,y+40+(i%2)*14,i%3?'#e8dcc5':'#c4553b');
  return `<path d="M${x-80} ${y}h150v10h-150z" fill="${WOOD}"/><path d="M${x+20} ${y+10}v60M${x+60} ${y+10}v60M${x-40} ${y+10}v40" stroke="#5b3a26" stroke-width="5"/><path d="M${x+10} ${y+10}h60v14h-60z" fill="#9a6a3e"/>`+house(x-100,y,46,26,20)+sh}
 }return ''}
function ship(x,y,sail){return `<g>${an(`<animateTransform attributeName="transform" type="translate" values="0 0;0 2.5;0 0" dur="${3+x%3}s" repeatCount="indefinite"/>`)}<ellipse cx="${x}" cy="${y+8}" rx="30" ry="5" fill="#0a2f4b80"/><path d="M${x-28} ${y}h56l-10 10h-40z" fill="#5b3a26"/><path d="M${x} ${y}v-40" stroke="#3a2618" stroke-width="2"/><path d="M${x-14} ${y-36}h28l-4 26h-20z" fill="${sail}"/></g>`}
function wallArt(l){if(!l||A('ville'))return '';const V=A('ville'),cx=V?640:610,cy=V?290:390,rx=V?500:262,ry=V?225:158,sw=6+l*.5;let t='';
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2,x=cx+Math.cos(a)*rx,y=cy+Math.sin(a)*ry;t+=`<rect x="${x-9}" y="${y-26}" width="18" height="28" fill="${MAR2}"/><rect x="${x-9}" y="${y-26}" width="18" height="5" fill="${MAR3}"/>`}
 return `<ellipse cx="${cx}" cy="${cy+4}" rx="${rx}" ry="${ry}" fill="none" stroke="#1d3b1550" stroke-width="${sw+6}"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${MAR2}" stroke-width="${sw}"/><ellipse cx="${cx}" cy="${cy-sw/2}" rx="${rx}" ry="${ry}" fill="none" stroke="${MAR}" stroke-width="2"/>${t}`}
const HOUSES=(()=>{const r=rng(7),o=[];let k=0;while(o.length<46&&k++<3000){const a=r()*Math.PI*2,d=Math.sqrt(r()),x=610+Math.cos(a)*238*d,y=390+Math.sin(a)*140*d;
 if(Object.entries(SPOT).some(([b,[sx,sy,rr]])=>b!='muraille'&&Math.hypot(sx-x,(sy-y)*1.4)<rr+18)||o.some(([ox,oy])=>Math.hypot(ox-x,(oy-y)*1.5)<34))continue;o.push([x,y,r()])}return o.sort((a,b)=>a[1]-b[1])})();
function scene(c){const items=[],ptop=id=>{const y=SPOT[id][1];return id=='temple'?y-150:id=='senat'?y-170:id=='mine'?y-125:id=='carriere'?y-110:id=='bois'?y-110:id=='port'?y-48:y-90},pl=Object.keys(SPOT).filter(k=>k!='muraille'&&c.b[k]).map(k=>[SPOT[k][0],ptop(k)]);
 for(const id in SPOT){if(id=='muraille')continue;const l=c.b[id],[x,y0,rr]=SPOT[id],y=y0,gy=y+5+(pl.some(([px,py])=>Math.abs(px-x)<70&&Math.abs(py-(y+5))<24)?30:0);
  const inner=l?bArt(id,c):`<ellipse cx="${x}" cy="${y}" rx="${rr*.7}" ry="${rr*.28}" fill="#ffffff22" stroke="#fff" stroke-width="2" stroke-dasharray="7 6"/><text class="ghost" x="${x}" y="${gy}" text-anchor="middle">${BLD[id].n}</text>`;
  const top=id=='temple'?y-150:id=='senat'?y-170:id=='mine'?y-125:id=='carriere'?y-110:id=='bois'?y-110:id=='port'?y-48:y-90;
  items.push([y,`<g class="bd${l?'':' empty'}" data-b="${id}" tabindex="0" role="button" aria-label="${BLD[id].n} niveau ${l}"><title>${BLD[id].n} — niveau ${l}</title>${inner}${l?plaque(x,top,l):''}</g>`])}
 const nh=Math.min(HOUSES.length,4+Math.floor(Object.values(c.b).reduce((a,b)=>a+b,0)/3));
 if(!A('ville'))HOUSES.slice(0,nh).forEach(([x,y,r])=>items.push([y,house(x-14,y,28,18+r*8,14,r>.7?'#b0472f':TER)]));
 const tr=rng(11);if(!A('ville'))for(let i=0;i<26;i++){const x=150+tr()*900,y=150+tr()*400;if(Math.hypot((x-610)/262,(y-390)/158)<1.08||Object.values(SPOT).some(([sx,sy,rr])=>Math.hypot(sx-x,sy-y)<rr+10))continue;items.push([y,tr()>.5?olive(x,y,10+tr()*6):cypress(x,y,28+tr()*14)])}
 items.sort((a,b)=>a[0]-b[0]);
 const isl='M110 380C88 250 220 118 420 100C560 70 720 80 870 118C1020 160 1125 250 1112 385C1100 505 1010 590 870 603C700 640 480 632 330 602C190 575 122 492 110 380Z';
 return `<svg class="scene" viewBox="0 0 1200 660" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Vue de ${esc(c.n)}">
<defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c7aa8"/><stop offset="1" stop-color="#0a3c63"/></linearGradient>
<radialGradient id="grs" cx=".45" cy=".35" r=".75"><stop offset="0" stop-color="#b3cd73"/><stop offset=".7" stop-color="#87a64e"/><stop offset="1" stop-color="#6c8c3d"/></radialGradient>
<linearGradient id="mtn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9d1c2"/><stop offset=".35" stop-color="#a99c88"/><stop offset="1" stop-color="#7f9a52"/></linearGradient>
<pattern id="wv" width="90" height="36" patternUnits="userSpaceOnUse"><path d="M6 20q10-8 20 0t20 0M52 6q8-6 16 0" stroke="#fff" stroke-opacity=".13" fill="none" stroke-width="2"/>${an('<animateTransform attributeName="patternTransform" type="translate" from="0 0" to="90 0" dur="16s" repeatCount="indefinite"/>')}</pattern>
<filter id="bl"><feGaussianBlur stdDeviation="14"/></filter><filter id="ds" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="2" flood-color="#0b1f10" flood-opacity=".35"/></filter></defs>
<rect width="1200" height="660" fill="url(#sea)"/><rect width="1200" height="660" fill="url(#wv)"/>
${A('ville')?img(A('ville'),0,0,1200,660,'preserveAspectRatio="xMidYMid slice"'):''}<path d="${isl}" fill="#58c3d6" opacity="${A('ville')?0:.55}" filter="url(#bl)" transform="translate(600 360) scale(1.07) translate(-600 -360)"/>
${A('ville')?'':`<path d="${isl}" fill="#ead8a6"/><path d="${isl}" fill="url(#grs)" transform="translate(605 350) scale(.94) translate(-605 -350)"/>
<path d="M200 230L300 120L360 160L440 95L540 175L600 140L680 215Z" fill="url(#mtn)"/><path d="M300 120L330 150L360 160M440 95L470 140L540 175" stroke="#fff" stroke-width="5" opacity=".5" fill="none"/>
<ellipse cx="800" cy="215" rx="150" ry="55" fill="#9cb85f"/><path d="M650 215q150-70 300 0" fill="#a9c46a"/>
<path d="M590 345Q500 420 530 470M590 345Q700 380 800 420M590 345Q480 300 420 300M590 345Q700 260 800 215M800 420Q880 500 930 580M530 470Q400 500 290 505" stroke="#dccb9f" stroke-width="12" fill="none" stroke-linecap="round" opacity=".85"/>`}
${wallArt(c.b.muraille)}<g filter="url(#ds)">${items.map(i=>i[1]).join('')}${A('ville')?spArt(c):''}</g>${sceneFx(c,nh)}</svg>`}
// ---- carte
function smooth(p){const n=p.length;let d=`M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;for(let i=0;i<n;i++){const a=p[(i-1+n)%n],b=p[i],c=p[(i+1)%n],e=p[(i+2)%n];
 d+=`C${(b[0]+(c[0]-a[0])/6).toFixed(1)} ${(b[1]+(c[1]-a[1])/6).toFixed(1)} ${(c[0]-(e[0]-b[0])/6).toFixed(1)} ${(c[1]-(e[1]-b[1])/6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`}return d+'Z'}
function islPath(i,k){const n=i.pts.length;return smooth(i.pts.map((r,j)=>{const a=j/n*Math.PI*2;return[i.x+Math.cos(a)*r*k,i.y+Math.sin(a)*r*k*.85]}))}
function islandArt(i){const r=rng(i.tree);let deco='';const ims=[1,2,3,4].map(n=>A('ile_'+n)).filter(x=>x);
 if(ims.length){const w=i.r*2.5;return `<g class="isl" data-i="${i.id}">${img(ims[i.tree%ims.length],i.x-w/2,i.y-w*.45,w,w*.9,'preserveAspectRatio="xMidYMid meet"')}</g>`}
 if(i.r>58){const mx=i.x+(r()-.5)*i.r*.3,my=i.y-i.r*.15;deco+=`<path d="M${mx-26} ${my+10}l18-30 10 10 12-18 18 38z" fill="#a89a85"/><path d="M${mx-8} ${my-20}l10 10 12-18" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/>`}
 for(let k=0;k<Math.round(i.r/3.5);k++){const a=r()*Math.PI*2,d=Math.sqrt(r())*i.r*.62,x=i.x+Math.cos(a)*d,y=i.y+Math.sin(a)*d*.85;
  if(i.slots.some(s=>Math.hypot(s.x-x,s.y-y)<16)||i.vil.some(s=>Math.hypot(s.x-x,s.y-y)<12))continue;deco+=r()>.4?`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(3+r()*2.5).toFixed(1)}" fill="${r()>.5?'#4f7a35':'#5f8a3e'}"/>`:`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="2" ry="5" fill="#2f5a2a"/>`}
 return `<g class="isl" data-i="${i.id}"><path d="${islPath(i,1.28)}" fill="#4cb5cf" opacity=".45" filter="url(#mbl)"/><path d="${islPath(i,1)}" fill="#e9d6a3"/><path d="${islPath(i,.88)}" fill="url(#mgr)"/>${deco}</g>`}
let mlHide=null;
function cityMark(c,cur){const st=c.o==S.pid?'self':rel(S.pid,c.o),col=COL[st],p=pts(c),n=p>1500?4:p>600?3:2;let h='';const pc=A('petite_cite');
 if(pc){const w=24+n*5;h=img(pc,c.x-w/2,c.y-w*.62,w,w*.62*1.0,'preserveAspectRatio="xMidYMax meet"')}else for(let k=0;k<n;k++){const x=c.x-10+k*7-(n-2)*3,y=c.y+(k%2?2:-2);h+=`<rect x="${x}" y="${y-5}" width="7" height="6" fill="${MAR}"/><path d="M${x-1} ${y-5}l4.5-4 4.5 4z" fill="${TER}"/>`}
 return `<g class="mc" data-c="${c.id}" role="button" tabindex="0"><title>${esc(c.n)} — ${esc(S.players[c.o].name)} (${F(p)} pts)</title>${cur?`<circle cx="${c.x}" cy="${c.y}" r="17" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 3"/>`:''}${c.siege?`<circle cx="${c.x}" cy="${c.y}" r="21" fill="none" stroke="#ff5a45" stroke-width="2.5" stroke-dasharray="6 4">${an(`<animateTransform attributeName="transform" type="rotate" from="0 ${c.x} ${c.y}" to="360 ${c.x} ${c.y}" dur="8s" repeatCount="indefinite"/>`)}</circle>`:''}
<ellipse cx="${c.x}" cy="${c.y+3}" rx="14" ry="5" fill="#0003"/>${h}<path d="M${c.x+8} ${c.y-2}v-18" stroke="#3a2618" stroke-width="1.6"/><path d="M${c.x+8} ${c.y-20}h11l-3 4 3 4h-11z" fill="${col}" stroke="#0005" stroke-width=".6"/>
<text x="${c.x}" y="${c.y+16}" class="ml${mlHide&&mlHide.has(c.id)?' hid':''}">${esc(c.n)}</text><circle cx="${c.x}" cy="${c.y}" r="18" fill="transparent"/></g>`}
function mapSVG(){const cur=S.cities[S.cur],W=S.W||1000;let s=`<svg id="map" viewBox="${ui.vb.x} ${ui.vb.y} ${ui.vb.w} ${ui.vb.w*ui.ar}" role="img" aria-label="Carte de l'archipel"><defs>
<radialGradient id="msea" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="#1d7fb0"/><stop offset="1" stop-color="#08385c"/></radialGradient>
<radialGradient id="mgr" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#a9c76c"/><stop offset="1" stop-color="#6f9142"/></radialGradient>
<pattern id="mwv" width="40" height="22" patternUnits="userSpaceOnUse"><path d="M3 12q5-4 10 0t10 0" stroke="#fff" stroke-opacity=".12" fill="none" stroke-width="1.2"/>${an('<animateTransform attributeName="patternTransform" type="translate" from="0 0" to="40 0" dur="14s" repeatCount="indefinite"/>')}</pattern>
<filter id="mbl"><feGaussianBlur stdDeviation="9"/></filter></defs>
<rect x="-1500" y="-1500" width="${W+3000}" height="${W+3000}" fill="#08385c"/>${A('mer')?`<pattern id="msi" width="840" height="476" patternUnits="userSpaceOnUse"><image href="${A('mer')}" width="420" height="238"/><image href="${A('mer')}" width="420" height="238" transform="matrix(-1 0 0 1 840 0)"/><image href="${A('mer')}" width="420" height="238" transform="matrix(1 0 0 -1 0 476)"/><image href="${A('mer')}" width="420" height="238" transform="matrix(-1 0 0 -1 840 476)"/></pattern><rect width="${W}" height="${W}" fill="#0a6390"/><rect width="${W}" height="${W}" fill="url(#msi)"/><rect width="${W}" height="${W}" fill="url(#msea)" opacity=".25"/>`:`<rect width="${W}" height="${W}" fill="url(#msea)"/><rect width="${W}" height="${W}" fill="url(#mwv)"/>`}
<rect width="${W}" height="${W}" fill="none" stroke="#ffffff30" stroke-width="2" stroke-dasharray="10 8"/>`;
 for(let g=100;g<W;g+=100)s+=`<path d="M${g} 0V${W}M0 ${g}H${W}" stroke="#ffffff${A('mer')?'07':'0d'}"/>`;
 const vw=ui.vb.w,vh=vw*ui.ar,x0=ui.vb.x-vw,x1=ui.vb.x+2*vw,y0=ui.vb.y-vh,y1=ui.vb.y+2*vh,inV=(x,y,m=0)=>x>x0-m&&x<x1+m&&y>y0-m&&y<y1+m,lod=vw<1700;ui.rb={x0,x1,y0,y1,lod};
 const IS=S.islands.filter(i=>inV(i.x,i.y,i.r));IS.forEach(i=>s+=islandArt(i));
 if(lod)IS.forEach(i=>{const ii=i.id;i.vil.forEach((v,vi)=>{s+=`<g class="mv" data-v="${ii}_${vi}" role="button"><title>Village ${esc(v.n)} (niv. ${v.lv})</title>${A('village')?img(A('village'),v.x-11,v.y-12,22,14):`<path d="M${v.x-6} ${v.y}h12v-5l-6-5-6 5z" fill="#c9a068" stroke="#5b3a26" stroke-width=".8"/>`}<circle cx="${v.x}" cy="${v.y-3}" r="11" fill="transparent"/></g>`});
  i.slots.forEach((sl,si)=>{if(!sl.city)s+=`<g class="mf" data-s="S${ii}_${si}" role="button"><title>Emplacement libre</title><circle cx="${sl.x}" cy="${sl.y}" r="5" fill="#ffffff55" stroke="#fff" stroke-width="1.2" stroke-dasharray="2 2"/><circle cx="${sl.x}" cy="${sl.y}" r="12" fill="transparent"/></g>`})});
 for(const m of S.mv){if(!watched(m))continue;const a=tpos(m.f),b=tpos(m.t);if(!a||!b)continue;
  const col=m.k=='atk'?(m.o==S.pid?'#f2c14e':'#ff5a45'):m.k=='sup'?'#3bb273':m.k=='trade'?'#ffffff':'#9fc0d6';
  const mate=m.o!=S.pid&&me().al&&S.players[m.o]&&S.players[m.o].al==me().al,shp=m.k=='ret'||m.k=='qst'?'sh_gold':mate&&(m.k=='atk'||m.k=='sup')?'sh_ally':m.k=='atk'||m.k=='vatk'?(m.o==S.pid?'sh_atk':'sh_enn'):{sup:'sh_sup',trade:'sh_trade',spy:'sh_spy',col:'sh_col'}[m.k];
  const sc=Math.max(1,vw/1100),L=Math.hypot(b.x-a.x,b.y-a.y)||1,ux=(b.x-a.x)/L,uy=(b.y-a.y)/L,hx=b.x-ux*14*sc,hy=b.y-uy*14*sc,ah=5*sc;
  const ic={atk:'M-4 4L4-4M-1-4h5v5M4 4L-4-4M1-4h-5v5',sup:'M0-5l5 2v3c0 3-2 5-5 6c-3-1-5-3-5-6v-3z',ret:'M4 0h-8M-1-4l-4 4 4 4',trade:'M-4-2h8v6h-8zM-2-2v-2h4v2',spy:'M-5 0c3-4 7-4 10 0c-3 4-7 4-10 0z',col:'M0 4v-8M0-4l4 2-4 2',vatk:'M-4 4L4-4M4 4L-4-4',qst:'M0-5l1.5 3.5 3.5.5-2.6 2.4.7 3.6-3.1-1.8-3.1 1.8.7-3.6-2.6-2.4 3.5-.5z'}[m.k]||'M-3 0h6';
  s+=`<g class="mvl" pointer-events="none"><path d="M${a.x} ${a.y}L${hx} ${hy}" stroke="#0009" stroke-width="${4.2*sc}" stroke-linecap="round"/><path d="M${a.x} ${a.y}L${hx} ${hy}" stroke="${col}" stroke-width="${2.4*sc}" stroke-dasharray="${8*sc} ${5*sc}" stroke-linecap="round"/><path d="M${hx+ux*ah*1.6} ${hy+uy*ah*1.6}L${hx-uy*ah} ${hy+ux*ah}L${hx+uy*ah} ${hy-ux*ah}z" fill="${col}" stroke="#0009" stroke-width="${sc}"/></g><g data-mvd="${m.id}" data-sc="${sc.toFixed(2)}"><title>${{atk:'Attaque',sup:'Soutien',ret:'Retour',trade:'Commerce',spy:'Espion',col:'Colonisation',vatk:'Attaque de village',qst:'Quête'}[m.k]||''} · arrivée ${clock(m.at)}</title>${shp&&A(shp)?`<ellipse rx="24" ry="7" cy="13" fill="#0005"/><g transform="scale(${ux<0?-1:1} 1)">${img(A(shp),-32,-28,64,46)}</g><circle r="5" cx="${ux<0?22:-22}" cy="-20" fill="${col}" stroke="#1a1208" stroke-width="1.2"/>`:`<circle r="10" fill="${col}" stroke="#1a1208" stroke-width="2"/><path d="${ic}" fill="${m.k=='sup'||m.k=='qst'||m.k=='spy'?'#1a1208':'none'}" stroke="#1a1208" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`}</g>`}
 {const vis=Object.values(S.cities).filter(c=>inV(c.x,c.y)||c.id==S.cur),box=[];mlHide=new Set();
  vis.slice().sort((a,b)=>(b.o==S.pid)-(a.o==S.pid)||(b.id==S.cur)-(a.id==S.cur)||pts(b)-pts(a)).forEach(c=>{const w=c.n.length*3.2+3,r=[c.x-w,c.y+6,c.x+w,c.y+19];if(box.some(b=>r[0]<b[2]&&r[2]>b[0]&&r[1]<b[3]&&r[3]>b[1]))mlHide.add(c.id);else box.push(r)});
  vis.forEach(c=>{s+=cityMark(c,c.id==S.cur)});mlHide=null}
 return s+'</svg>'}

function sceneFx(c,nh){if(A('ville')){const q=c.bq[0];if(!q||q.b=='sp'||!SPOT[q.b]||!A('echafaudage'))return '';const[x,y,r]=SPOT[q.b];const w=Math.max(70,(r||60)*1.1);return `<g pointer-events="none">${img(A('echafaudage'),x+(r||60)*.55-w/2,y-w*.85,w,w)}</g>`}
 if(!ANIM)return '';let f='';
 HOUSES.slice(0,nh).filter((h,i)=>i%7==2).slice(0,5).forEach(([x,y],i)=>{for(let k=0;k<3;k++)f+=`<circle cx="${x+4}" cy="${y-30}" r="4" fill="#fff" opacity="0"><animate attributeName="cy" values="${y-30};${y-70}" dur="4s" begin="${i*.7+k*1.3}s" repeatCount="indefinite"/><animate attributeName="r" values="3;9" dur="4s" begin="${i*.7+k*1.3}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".55;0" dur="4s" begin="${i*.7+k*1.3}s" repeatCount="indefinite"/></circle>`});
 const q=c.bq[0];if(q&&q.b!='sp'&&SPOT[q.b]){const[x,y]=SPOT[q.b];f+=`<g transform="translate(${x+40} ${y-10})"><path d="M0 0v-70" stroke="#6b4a2c" stroke-width="4"/><g><path d="M-30 -70h70" stroke="#6b4a2c" stroke-width="3"/><path d="M30 -70v24" stroke="#333" stroke-width="1"/><rect x="25" y="-46" width="10" height="8" fill="#d9d1c3"/><animateTransform attributeName="transform" type="rotate" values="-12 0 -70;12 0 -70;-12 0 -70" dur="6s" repeatCount="indefinite"/></g></g>`}
 return f}
// ---- portraits d'unités
const SK='#e2b48a';
function hum(x,tun,helm,crest){return `<path d="M${x-7} 56l2-11h10l2 11z" fill="#6b4a2c"/><path d="M${x-9} 47l2-17h14l2 17z" fill="${tun}"/><circle cx="${x}" cy="23" r="6" fill="${SK}"/>`+(helm?`<path d="M${x-7} 23a7 7 0 0 1 14 0v3h-3v-2h-8v2h-3z" fill="${helm}"/>`+(crest?`<path d="M${x-8} 16q8-8 16 0q-8-3-16 0z" fill="${crest}"/>`:''):`<path d="M${x-6} 20q6-6 12 0z" fill="#5b3a26"/>`)}
function boat(sail,extra=''){return `<path d="M6 44h52l-7 10H13z" fill="#6b4a2c"/><path d="M6 44h52" stroke="#3a2618" stroke-width="2"/><path d="M32 44V12" stroke="#3a2618" stroke-width="2"/><path d="M18 14h28l-3 24H21z" fill="${sail}"/>${extra}`}
const PORT={
epee:hum(30,'#b23a2a','#c8963e','#b23a2a')+'<path d="M38 36l14-20" stroke="#dfe6ea" stroke-width="3"/><path d="M36 37l5 3" stroke="#6b4a2c" stroke-width="3"/><rect x="16" y="30" width="9" height="16" rx="2" fill="#8c5a2b" stroke="#c8963e"/>',
archer:hum(28,'#4f7a35')+'<path d="M42 12q14 20 0 40" stroke="#6b4a2c" stroke-width="2.5" fill="none"/><path d="M42 12v40" stroke="#ddd" stroke-width=".8"/><path d="M26 32h20M44 29l4 3-4 3" stroke="#e8e1d2" stroke-width="1.8" fill="none"/>',
frondeur:hum(30,'#b58a4e')+'<path d="M34 30q8-12 2-20" stroke="#6b4a2c" stroke-width="1.6" fill="none"/><circle cx="36" cy="9" r="3.5" fill="#9aa3a8"/><path d="M24 4q12-6 22 6" stroke="#fff" stroke-width="1" stroke-dasharray="2 2" fill="none"/>',
hoplite:hum(30,'#2a4f7a','#c8963e','#e0483a')+'<path d="M44 6v52" stroke="#6b4a2c" stroke-width="2.4"/><path d="M42 6l2-5 2 5z" fill="#dfe6ea"/><circle cx="26" cy="40" r="13" fill="#c8963e" stroke="#8c5a2b" stroke-width="2"/><path d="M20 44l6-10 6 10" stroke="#8c5a2b" stroke-width="3" fill="none"/>',
cavalier:'<path d="M12 46q2-14 16-14h16l8-10 6 2-2 8-6 4-2 12z" fill="#8a5a32"/><path d="M16 46v10M22 46v10M42 46v10M48 46v10" stroke="#6b4a2c" stroke-width="3"/><path d="M52 22l4-6" stroke="#3a2618" stroke-width="2"/>'+'<path d="M26 34l2-12h10l2 12z" fill="#b23a2a"/><circle cx="33" cy="16" r="5" fill="'+SK+'"/><path d="M27 16a6 6 0 0 1 12 0v2h-12z" fill="#c8963e"/><path d="M40 30l14-24" stroke="#6b4a2c" stroke-width="2"/>',
char:'<circle cx="22" cy="44" r="11" fill="none" stroke="#6b4a2c" stroke-width="3"/><path d="M22 33v22M11 44h22M14 36l16 16M30 36l-16 16" stroke="#8a5a32" stroke-width="1.5"/><path d="M14 30h22l-2 12H16z" fill="#b23a2a"/><path d="M36 36h10l8-12 5 2-3 8-4 2v18" stroke="#8a5a32" stroke-width="4" fill="none"/><circle cx="24" cy="18" r="5" fill="'+SK+'"/><path d="M19 30l2-7h7l2 7z" fill="#2a4f7a"/>',
catapulte:'<path d="M8 50h48" stroke="#6b4a2c" stroke-width="4"/><path d="M14 50l14-22 14 22" stroke="#8a5a32" stroke-width="4" fill="none"/><path d="M28 30l22-20" stroke="#6b4a2c" stroke-width="3.5"/><circle cx="52" cy="9" r="5" fill="#9aa3a8"/><circle cx="14" cy="52" r="5" fill="#3a2618"/><circle cx="42" cy="52" r="5" fill="#3a2618"/>',
transport:boat('#efe3c8','<rect x="14" y="38" width="8" height="6" fill="#c07a46"/><rect x="40" y="38" width="8" height="6" fill="#c07a46"/>'),
bireme:boat('#efe3c8','<path d="M12 54l-4 6M20 54l-3 6M28 54l-2 6M36 54l2 6M44 54l3 6M52 54l4 6" stroke="#3a2618" stroke-width="1.5"/><circle cx="52" cy="47" r="2" fill="#fff"/>'),
galere:boat('#c8443a','<path d="M58 48l6 3-6 3z" fill="#c8963e"/><circle cx="32" cy="26" r="5" fill="#f2c14e"/><circle cx="50" cy="47" r="2" fill="#fff"/>'),
colon:boat('#f2c14e','<path d="M26 26l6-5 6 5v6H26z" fill="#8c5a2b"/><path d="M12 38l3-5 3 5zM46 38l3-5 3 5z" fill="#c07a46"/>')};
function portrait(k,cls='ui'){const im=A('u_'+k);if(im)return `<svg class="${cls}" viewBox="0 0 64 64" role="img" aria-label="${UN[k].n}"><clipPath id="pc-${k}"><rect width="64" height="64" rx="12"/></clipPath><image href="${im}" width="64" height="64" preserveAspectRatio="xMidYMid slice" clip-path="url(#pc-${k})"/></svg>`;const l=UN[k].l;return `<svg class="${cls}" viewBox="0 0 64 64" role="img" aria-label="${UN[k].n}"><rect width="64" height="64" rx="12" fill="${l?'#c9a66b':'#2f7fae'}"/><circle cx="44" cy="14" r="20" fill="#fff" opacity=".18"/><path d="M0 52h64v12H0z" fill="${l?'#8f7448':'#1c5c87'}"/>${PORT[k]}</svg>`}
// ---- vue d'île
const ICL=[[310,255],[1150,110],[1760,490],[300,700],[1160,960]],IHM=[[610,500],[1455,690]];
function ileSVG(i){if(A('vue_ile'))return ilePaint(i);const vb=[i.x-i.r*1.7,i.y-i.r*1.3,i.r*3.4,i.r*2.6];let s=`<svg id="ile" viewBox="${vb.join(' ')}" role="img" aria-label="Île ${i.id+1}"><defs>
<radialGradient id="mgr" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#a9c76c"/><stop offset="1" stop-color="#6f9142"/></radialGradient><filter id="mbl"><feGaussianBlur stdDeviation="9"/></filter>
<pattern id="iwv" width="24" height="14" patternUnits="userSpaceOnUse"><path d="M2 8q3-3 6 0t6 0" stroke="#fff" stroke-opacity=".15" fill="none" stroke-width=".8"/>${an('<animateTransform attributeName="patternTransform" type="translate" from="0 0" to="24 0" dur="10s" repeatCount="indefinite"/>')}</pattern></defs>
<rect x="${vb[0]-50}" y="${vb[1]-50}" width="${vb[2]+100}" height="${vb[3]+100}" fill="#0e5a8a"/><rect x="${vb[0]-50}" y="${vb[1]-50}" width="${vb[2]+100}" height="${vb[3]+100}" fill="url(#iwv)"/>${islandArt(i)}`;
 i.vil.forEach((v,vi)=>{const st=S.vs[vkey(i.id,vi)],own=st&&st.own;s+=`<g class="mv" data-v="${i.id}_${vi}" role="button"><ellipse cx="${v.x}" cy="${v.y+1}" rx="9" ry="3" fill="#0003"/><path d="M${v.x-8} ${v.y}h7v-6l-3.5-3-3.5 3zM${v.x+1} ${v.y}h7v-5l-3.5-3-3.5 3z" fill="#e8d2a6" stroke="#8a5a32" stroke-width=".7"/><path d="M${v.x+6} ${v.y-6}v-9" stroke="#3a2618" stroke-width=".6"/><path d="M${v.x+6} ${v.y-15}h6l-1.5 2 1.5 2h-6z" fill="${own?COL.self:'#c9a068'}"/><text x="${v.x}" y="${v.y+8}" class="ml sm">${esc(v.n)} · ${st?st.lv:v.lv}</text></g>`});
 i.slots.forEach((sl,si)=>{if(!sl.city)s+=`<g class="mf" data-s="S${i.id}_${si}" role="button"><circle cx="${sl.x}" cy="${sl.y}" r="5" fill="#ffffff55" stroke="#fff" stroke-width="1" stroke-dasharray="2 2"/><text x="${sl.x}" y="${sl.y+11}" class="ml sm">libre</text></g>`;else s+=cityMark(S.cities[sl.city],sl.city==S.cur)});
 return s+'</svg>'}

function ilePaint(i){let s=`<svg id="ile" class="paint" viewBox="0 0 2000 1125" role="img" aria-label="Île ${i.id+1}">${img(A('vue_ile'),0,0,2000,1125,'preserveAspectRatio="xMidYMid slice"')}`;
 i.vil.forEach((v,vi)=>{const st=S.vs[vkey(i.id,vi)],own=st&&st.own,[x,y]=IHM[vi%2];
  s+=`<g class="mv" data-v="${i.id}_${vi}" role="button"><title>Village ${esc(v.n)}</title><ellipse cx="${x}" cy="${y}" rx="120" ry="70" fill="${own?'#3bb27333':'#ffffff22'}" stroke="${own?'#3bb273':'#fff'}" stroke-width="5" stroke-dasharray="${own?'0':'18 12'}"/><path d="M${x+40} ${y-60}v-80" stroke="#3a2618" stroke-width="7"/><path d="M${x+40} ${y-140}h60l-14 18 14 18h-60z" fill="${own?COL.self:'#c9a068'}"/><text x="${x}" y="${y+110}" class="pl">${esc(v.n)} · niv. ${st?st.lv:v.lv}${own?' · à vous':''}</text></g>`});
 i.slots.forEach((sl,si)=>{const[x,y]=ICL[si%5];
  if(!sl.city){s+=`<g class="mf" data-s="S${i.id}_${si}" role="button"><title>Emplacement libre</title><ellipse cx="${x}" cy="${y}" rx="190" ry="105" fill="#ffffff18" stroke="#fff" stroke-width="5" stroke-dasharray="20 14"/><text x="${x}" y="${y+14}" class="pl">Libre · coloniser</text></g>`;return}
  const c=S.cities[sl.city],st=c.o==S.pid?'self':rel(S.pid,c.o),p=pts(c),w=p>1500?400:p>600?350:300;
  s+=`<g class="mc" data-c="${c.id}" role="button" tabindex="0"><title>${esc(c.n)} — ${esc(S.players[c.o].name)} (${F(p)} pts)</title>${c.id==S.cur?`<ellipse cx="${x}" cy="${y+20}" rx="${w*.62}" ry="${w*.34}" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="16 10"/>`:''}${c.siege?`<ellipse cx="${x}" cy="${y+20}" rx="${w*.7}" ry="${w*.4}" fill="none" stroke="#ff5a45" stroke-width="9" stroke-dasharray="22 12"/>`:''}
${img(A('petite_cite')||'',x-w/2,y-w*.45,w,w*.62)}<path d="M${x+w*.32} ${y-w*.25}v-110" stroke="#3a2618" stroke-width="7"/><path d="M${x+w*.32} ${y-w*.25-110}h70l-16 20 16 20h-70z" fill="${COL[st]}" stroke="#0006" stroke-width="3"/>
<text x="${x}" y="${y+w*.38}" class="pl">${esc(c.n)}</text><text x="${x}" y="${y+w*.38+44}" class="pl sm">${esc(S.players[c.o].name)} · ${F(p)} pts</text></g>`});
 return s+'</svg>'}

function spArt(c){let h='';c.sp.forEach((k,i)=>{if(!k||!A('sp_'+k))return;const[x,y,r]=SPX[i],w=r*2.6;h+=`<g class="bd" data-b="senat" role="button"><title>${SPB[k].n}</title>${img(A('sp_'+k),x-w/2,y-w*.78,w,w)}</g>`});
 if(c.b.muraille&&A('muraille')){const[x,y]=WALLP,w=150+Math.min(c.b.muraille,25)*2;h+=`<g class="bd" data-b="muraille" role="button"><title>Muraille — niveau ${c.b.muraille}</title>${img(A('muraille'),x-w/2,y-w*.75,w,w)}${plaque(x,y-w*.6,c.b.muraille)}</g>`}
 return h}
