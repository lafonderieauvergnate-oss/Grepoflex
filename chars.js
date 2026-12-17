'use strict';
/* Thalassa — La course de chars : vue derrière l’attelage, sol en perspective (façon jeux de karting rétro),
   3 circuits, 8 attelages, offrandes divines (objets), dérapages qui chargent un élan, drachmes et dalles d’Hermès. */
let cF=600;const CRW=1280,CRH=720,CHY=300,CFOC=600,CCH=100,CCD=230;   // écran, horizon, focale, hauteur et recul de la caméra
const CLAPS=3,CVM=640,CTW=280,CWALL=CTW/2+90,CMS=.5,CNB=8;  // tours, vitesse max (px/s), largeur de piste, murs, échelle de la carte, attelages
const CTRK=[
{k:'olympie',n:'Hippodrome d’Olympie',d:'Rapide et large, une chicane au milieu.',sc:135,tr:'sable',gr:'herbe',bg:[.42,.58,.3],fog:[.8,.87,.93],sky:['#7fb6e6','#e8f1f6'],hill:'#7d9a6a',props:['colonne','statue','etendard','brasero','olivier','foin'],
 p:[[5,20],[5,8],[9,3],[16,3],[20,7],[20,11],[24,13],[30,11],[34,5],[40,4],[44,8],[44,22],[40,27],[30,27],[24,24],[16,27],[9,26]]},
{k:'cap',n:'Route du cap',d:'Des pavés, des virages enchaînés et la mer en toile de fond.',sc:135,tr:'paves',gr:'herbe',bg:[.45,.6,.32],fog:[.78,.88,.95],sky:['#5aa0dc','#e4f0f7'],hill:'#4f86b0',props:['rocher','cypres','olivier','colonne','etendard'],
 p:[[4,6],[14,4],[20,8],[26,4],[36,5],[40,10],[36,15],[28,15],[24,19],[30,23],[38,22],[42,27],[36,32],[22,32],[14,28],[16,22],[10,17],[4,14]]},
{k:'bois',n:'Bois sacré',d:'Technique : épingles serrées, dérapez pour charger l’élan.',sc:135,tr:'sable',gr:'herbe',bg:[.33,.5,.26],fog:[.86,.8,.66],sky:['#e9b46a','#f6e6c4'],hill:'#55704a',props:['olivier','cypres','foin','rocher','statue','brasero'],
 p:[[6,6],[18,4],[24,9],[20,14],[12,14],[10,19],[16,23],[26,20],[32,13],[40,12],[44,18],[40,26],[30,30],[18,31],[8,29],[4,22],[3,12]]}];
const CTEAM=[['bleu','#2f6fd0'],['rouge','#c0392b'],['vert','#2e9a52'],['jaune','#d4a017'],['violet','#8e44ad'],['blanc','#e8e8e8'],['noir','#3a3a3a'],['orange','#e67e22']];
const CIT={ailes:{n:'Ailes d’Hermès',e:'💨',d:'Accélération immédiate.'},javelot:{n:'Javelot',e:'➶',d:'Lancé droit devant : renverse l’attelage touché.'},
 chouette:{n:'Chouette d’Athéna',e:'🦉',d:'Poursuit l’attelage juste devant vous.'},huile:{n:'Amphore d’huile',e:'🏺',d:'Flaque posée derrière vous : fait déraper.'},
 bouclier:{n:'Bouclier d’Athéna',e:'🛡️',d:'Pare le prochain coup pendant 10 s.'},eclair:{n:'Éclair de Zeus',e:'⚡',d:'Foudroie tous les attelages devant vous.'},
 pegase:{n:'Pégase',e:'🐎',d:'Vous emporte à toute allure, intouchable, pendant 3 s.'},trident:{n:'Trident de Poséidon',e:'🔱',d:'Une vague file vers le premier et le renverse.'}};
// chances par place (1er · devant · milieu · fond) : les derniers reçoivent les objets qui font remonter
const CODDS=[{huile:35,javelot:25,bouclier:25,ailes:15},{ailes:25,javelot:25,chouette:15,huile:15,bouclier:15,trident:5},
 {ailes:30,chouette:25,javelot:10,trident:10,eclair:5,pegase:5,bouclier:10,huile:5},{ailes:30,chouette:20,pegase:20,eclair:12,trident:13,javelot:5}];
const CNAMES=['Kléon','Démarète','Lysias','Phaidra','Timon','Agathé','Myrtis','Callias','Eudoros','Néaira'];
const cWrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),cClamp=(x,a,b)=>x<a?a:x>b?b:x;
function cP(){const P=S.chr=S.chr||{w:0,n:0,best:0};P.bt=P.bt||{};P.trk=P.trk||'olympie';if(P.team==null)P.team=0;P.pod=P.pod||0;return P}
// ---- circuit : spline fermée échantillonnée tous les 12 px
const CTB={};
function cTrkB(k){if(CTB[k])return CTB[k];const T=CTRK.find(t=>t.k==k)||CTRK[0],P=T.p.map(([x,y])=>[x*T.sc,y*T.sc]),n=P.length,fx=[],fy=[];
 for(let i=0;i<n;i++){const a=P[(i-1+n)%n],b=P[i],c=P[(i+1)%n],d=P[(i+2)%n],m=Math.max(4,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/4));
  for(let j=0;j<m;j++){const t=j/m,t2=t*t,t3=t2*t,f=q=>.5*(2*b[q]+(-a[q]+c[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(-a[q]+3*b[q]-3*c[q]+d[q])*t3);fx.push(f(0));fy.push(f(1))}}
 const D=12,X=[fx[0]],Y=[fy[0]];let acc=0;for(let i=1;i<=fx.length;i++){const x0=fx[i-1],y0=fy[i-1],x1=fx[i%fx.length],y1=fy[i%fx.length],sl=Math.hypot(x1-x0,y1-y0);let u=0;
  while(acc+sl-u>=D){u+=D-acc;X.push(x0+(x1-x0)*u/sl);Y.push(y0+(y1-y0)*u/sl);acc=0}acc+=sl-u}
 if(Math.hypot(X[X.length-1]-X[0],Y[Y.length-1]-Y[0])<D*.6){X.pop();Y.pop()}
 const N=X.length,TX=[],TY=[],K=[],VM=[];for(let i=0;i<N;i++){const p=(i-1+N)%N,q=(i+1)%N,dx=X[q]-X[p],dy=Y[q]-Y[p],l=Math.hypot(dx,dy);TX.push(dx/l);TY.push(dy/l)}
 for(let i=0;i<N;i++){const p=(i-4+N)%N,q=(i+4)%N;K.push(cWrap(Math.atan2(TY[q],TX[q])-Math.atan2(TY[p],TX[p]))/(8*D))}
 // vitesse de passage d’un virage de rayon R avec la direction de l’attelage
 for(let i=0;i<N;i++){let km=0;for(let j=-3;j<=3;j++)km=Math.max(km,Math.abs(K[(i+j+N)%N]));const R=1/Math.max(km,1e-5);VM.push(Math.min(CVM*1.6,2.6*R/(1+.00122*R)*.96))}
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<N;i++){x0=Math.min(x0,X[i]);y0=Math.min(y0,Y[i]);x1=Math.max(x1,X[i]);y1=Math.max(y1,Y[i])}
 const t={T,X,Y,TX,TY,K,VM,N,D,L:N*D,org:[x0-900,y0-900],wd:x1-x0+1800,ht:y1-y0+1800};
 // dalles d’Hermès sur les lignes droites, rangées d’offrandes, drachmes, décors
 let sd=7+k.length;const rr=()=>(sd=(sd*9301+49297)%233280)/233280;
 const ak=i=>{let s=0;for(let j=-25;j<=25;j++)s+=Math.abs(K[(i+j+N)%N]);return s/51};
 t.pads=[];for(const f of [.12,.45,.72]){let best=-1,bv=1e9;for(let j=0;j<N*.18;j+=3){const i=Math.floor(N*f+j)%N,v=ak(i);if(v<bv){bv=v;best=i}}t.pads.push({i:best,lat:(rr()-.5)*.5*CTW})}
 t.boxes=[];for(const f of [.22,.55,.86]){const i=Math.floor(N*f);for(const l of [-.33,-.11,.11,.33])t.boxes.push({i,lat:l*CTW,t:0})}
 t.coins=[];for(const f of [.07,.3,.4,.63,.78,.94]){const i0=Math.floor(N*f),lat=(rr()-.5)*.6*CTW;for(let j=0;j<4;j++)t.coins.push({i:(i0+j*4)%N,lat,t:0})}
 for(const o of t.pads.concat(t.boxes,t.coins)){const i=o.i;o.x=X[i]-TY[i]*o.lat;o.y=Y[i]+TX[i]*o.lat}
 t.props=[];for(let i=0;i<N;i+=9)for(const sg of [-1,1]){if(rr()<.35)continue;const lat=sg*(CTW/2+110+rr()*420),x=X[i]-TY[i]*lat,y=Y[i]+TX[i]*lat;let ok=true;
  for(let j=0;j<N;j+=3)if(Math.hypot(X[j]-x,Y[j]-y)<CTW/2+90){ok=false;break}if(ok)t.props.push({x,y,k:T.props[Math.floor(rr()*T.props.length)],s:.8+rr()*.5})}
 return CTB[k]=t}
// suivi de l’échantillon le plus proche (recherche locale)
function cNear(t,x,y,i0,w=24){let bi=i0,bd=1e18;for(let j=-w;j<=w;j++){const i=(i0+j+t.N)%t.N,d=(t.X[i]-x)**2+(t.Y[i]-y)**2;if(d<bd){bd=d;bi=i}}return bi}
// ---- images
// images regroupées en planches (limite de fichiers de l’artefact) : clé → [planche, x, y, l, h]
const CATL={"ck_bleu_0":["ck_a",0,0,174,280],"ck_bleu_1":["ck_a",178,0,308,280],"ck_bleu_2":["ck_a",490,0,409,280],"ck_bleu_3":["ck_a",903,0,305,280],"ck_rouge_0":["ck_a",1212,0,175,280],"ck_rouge_1":["ck_a",1391,0,306,280],"ck_rouge_2":["ck_a",0,284,406,280],"ck_rouge_3":["ck_a",410,284,315,280],"ck_vert_0":["ck_a",729,284,175,280],"ck_vert_1":["ck_a",908,284,309,280],"ck_vert_2":["ck_a",1221,284,408,280],"ck_vert_3":["ck_a",1633,284,304,280],"ck_jaune_0":["ck_a",0,568,174,280],"ck_jaune_1":["ck_a",178,568,307,280],"ck_jaune_2":["ck_a",489,568,406,280],"ck_jaune_3":["ck_a",899,568,307,280],"ck_violet_0":["ck_b",0,0,165,280],"ck_violet_1":["ck_b",169,0,272,280],"ck_violet_2":["ck_b",445,0,427,280],"ck_violet_3":["ck_b",876,0,281,280],"ck_blanc_0":["ck_b",1161,0,165,280],"ck_blanc_1":["ck_b",1330,0,269,280],"ck_blanc_2":["ck_b",1603,0,422,280],"ck_blanc_3":["ck_b",0,284,280,280],"ck_noir_0":["ck_b",284,284,165,280],"ck_noir_1":["ck_b",453,284,270,280],"ck_noir_2":["ck_b",727,284,423,280],"ck_noir_3":["ck_b",1154,284,277,280],"ck_orange_0":["ck_b",1435,284,169,280],"ck_orange_1":["ck_b",1608,284,271,280],"ck_orange_2":["ck_b",0,568,423,280],"ck_orange_3":["ck_b",427,568,281,280],"cr_olivier":["cr_deco",0,0,400,360],"cr_cypres":["cr_deco",404,0,105,360],"cr_colonne":["cr_deco",513,0,139,360],"cr_brasero":["cr_deco",656,0,233,360],"cr_foin":["cr_deco",893,0,464,360],"cr_rocher":["cr_deco",1361,0,486,360],"cr_statue":["cr_deco",0,364,263,360],"cr_etendard":["cr_deco",267,364,147,360],"cr_drachme":["cr_obj",0,0,213,220],"cr_chouette":["cr_obj",217,0,440,220],"cr_dalle":["cr_obj",661,0,232,220],"cr_huile":["cr_obj",897,0,253,220],"cr_offrande":["cr_obj",1154,0,175,220],"cr_javelot":["cr_obj",1333,0,156,220],"cr_bulle":["cr_obj",1493,0,278,220],"cr_impact":["cr_obj",1775,0,228,220],"cr_ciel_olympie":["cr_ciel",0,0,1920,480],"cr_ciel_cap":["cr_ciel",0,480,1920,480],"cr_ciel_bois":["cr_ciel",0,960,1920,480],"it_ailes":["cr_items",0,0,164,160],"it_javelot":["cr_items",168,0,164,160],"it_chouette":["cr_items",336,0,164,160],"it_huile":["cr_items",504,0,163,160],"it_bouclier":["cr_items",671,0,163,160],"it_eclair":["cr_items",838,0,164,160],"it_pegase":["cr_items",1006,0,164,160],"it_trident":["cr_items",1174,0,163,160],"cr_tex_sable":["cr_tex",0,0,512,512],"cr_tex_paves":["cr_tex",512,0,512,512],"cr_tex_herbe":["cr_tex",1024,0,512,512]};
const cIco=k=>{const a=CATL['it_'+k];if(!a||!A(a[0]))return '';const z=26/a[4];return `<i class="chico" style="background:url('${A(a[0])}') -${a[1]*z}px -${a[2]*z}px/${1341*z}px auto"></i>`};
const cHas=k=>!!(A(k)||CATL[k]&&A(CATL[k][0]));
const CIMG={};function ci(k){const a=CATL[k];if(a){if(CIMG[k])return CIMG[k];const at=ci(a[0]);if(!at)return null;const c=document.createElement('canvas');c.width=a[3];c.height=a[4];c.getContext('2d').drawImage(at,a[1],a[2],a[3],a[4],0,0,a[3],a[4]);c.naturalWidth=a[3];c.naturalHeight=a[4];return CIMG[k]=c}
 if(!A(k))return null;let i=CIMG[k];if(!i){i=CIMG[k]=new Image();i.src=A(k)}return i.complete&&i.naturalWidth?i:null}
function cImgList(t){const L=['cr_offrande','cr_drachme','cr_javelot','cr_chouette','cr_bulle','cr_dalle','cr_huile','cr_impact','cr_tex_'+t.T.tr,'cr_tex_'+t.T.gr,'cr_ciel_'+t.T.k,'da_char'];
 for(const [k] of CTEAM)for(let v=0;v<4;v++)L.push('ck_'+k+'_'+v);for(const k in CIT)L.push('it_'+k);for(const k of t.T.props)L.push('cr_'+k);return L}
// textures de sol : image si fournie, sinon motif peint à la volée
const CTEX={};
function cTex(k){const im=ci('cr_tex_'+k);if(im)return im;if(CTEX[k])return CTEX[k];const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');let sd=k.length*7;const rr=()=>(sd=(sd*9301+49297)%233280)/233280;
 if(k=='sable'){g.fillStyle='#d6b779';g.fillRect(0,0,256,256);for(let i=0;i<2600;i++){g.fillStyle=rr()<.5?'rgba(120,80,30,.13)':'rgba(255,255,255,.16)';g.fillRect(rr()*256,rr()*256,2,2)}
  g.strokeStyle='rgba(120,85,40,.12)';g.lineWidth=2;for(let y=8;y<256;y+=22){g.beginPath();g.moveTo(0,y);for(let x=0;x<=256;x+=16)g.lineTo(x,y+Math.sin(x/40+y)*2);g.stroke()}}
 else if(k=='paves'){g.fillStyle='#8d8470';g.fillRect(0,0,256,256);for(let y=0;y<256;y+=32)for(let x=-(y/32%2)*20;x<256;x+=40){const v=200+rr()*30|0;g.fillStyle=`rgb(${v},${v-8},${v-26})`;g.fillRect(x+2,y+2,36,28);if(x<0){g.fillRect(x+258,y+2,36,28)}}}
 else{g.fillStyle='#6f9a45';g.fillRect(0,0,256,256);for(let i=0;i<3000;i++){g.strokeStyle=rr()<.5?'rgba(40,70,20,.25)':'rgba(190,200,90,.22)';const x=rr()*256,y=rr()*256;g.beginPath();g.moveTo(x,y);g.lineTo(x+rr()*3-1.5,y-4-rr()*4);g.stroke()}}
 return CTEX[k]=cv}
function cPat(g,k,tile){const s=cTex(k),p=g.createPattern(s,'repeat');const w=s.naturalWidth||s.width;if(p.setTransform)p.setTransform(new DOMMatrix().scale(tile/w));return p}
// ---- carte du sol vue de dessus (échelle CMS), utilisée en texture par la perspective
function cMap(t){const W=Math.ceil(t.wd*CMS),H=Math.ceil(t.ht*CMS),cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),m=CMS,ox=t.org[0],oy=t.org[1];
 g.fillStyle=cPat(g,t.T.gr,256);g.fillRect(0,0,W,H);
 const path=new Path2D();for(let i=0;i<=t.N;i++){const j=i%t.N,x=(t.X[j]-ox)*m,y=(t.Y[j]-oy)*m;i?path.lineTo(x,y):path.moveTo(x,y)}
 g.lineJoin=g.lineCap='round';g.strokeStyle='rgba(60,45,20,.28)';g.lineWidth=(CTW+90)*m;g.stroke(path);
 g.strokeStyle='#f3ecdc';g.lineWidth=(CTW+30)*m;g.stroke(path);g.setLineDash([22*m*2,22*m*2]);g.strokeStyle='#b8322a';g.stroke(path);g.setLineDash([]);
 g.strokeStyle=cPat(g,t.T.tr,200);g.lineWidth=CTW*m;g.stroke(path);
 g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;g.setLineDash([30,30]);g.stroke(path);g.setLineDash([]);
 // ligne de départ en damier
 {const i=0,x=(t.X[i]-ox)*m,y=(t.Y[i]-oy)*m,a=Math.atan2(t.TY[i],t.TX[i]);g.save();g.translate(x,y);g.rotate(a);const n=10,sz=CTW*m/n;for(let r=0;r<n;r++)for(let c=0;c<2;c++){g.fillStyle=(r+c)%2?'#222':'#fff';g.fillRect(c*sz,-CTW*m/2+r*sz,sz,sz)}g.restore()}
 const dal=ci('cr_dalle');for(const p of t.pads){const x=(p.x-ox)*m,y=(p.y-oy)*m,a=Math.atan2(t.TY[p.i],t.TX[p.i]);g.save();g.translate(x,y);g.rotate(a+Math.PI/2);const s=110*m;
  if(dal)g.drawImage(dal,-s/2,-s/2,s,s);else{g.fillStyle='#e9e2cf';g.fillRect(-s/2,-s/2,s,s);g.fillStyle='#e8b020';for(const dy of [-s*.25,s*.12]){g.beginPath();g.moveTo(-s*.35,dy+s*.15);g.lineTo(0,dy-s*.15);g.lineTo(s*.35,dy+s*.15);g.lineTo(s*.2,dy+s*.22);g.lineTo(0,dy);g.lineTo(-s*.2,dy+s*.22);g.fill()}}g.restore()}
 return cv}
// ---- sol en perspective : WebGL (une texture = la carte), repli en lignes de balayage 2D
const CGLV='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const CGLF='precision highp float;uniform sampler2D m;uniform vec2 cam,fw,rt,org,msz,res;uniform float H,F,HY,MS;uniform vec3 bg,fog;'+
 'void main(){vec2 sc=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)*vec2(1280./res.x,720./res.y);float dy=sc.y-HY;if(dy<=.5)discard;float z=H*F/dy;float xr=(sc.x-640.)*z/F;'+
 'vec2 w=cam+fw*z+rt*xr;vec2 uv=(w-org)*MS/msz;vec3 c=(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)?bg:texture2D(m,uv).rgb;gl_FragColor=vec4(mix(c,fog,smoothstep(1600.,6500.,z)),1.);}';
let cGL=null;
function cGLInit(cv){const gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:false})||cv.getContext('webgl',{alpha:true,premultipliedAlpha:false});if(!gl)return null;
 const sh=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,CGLV));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,CGLF));gl.linkProgram(pr);gl.useProgram(pr);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const lp=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
 const u={};for(const k of ['m','cam','fw','rt','org','msz','res','H','F','HY','MS','bg','fog'])u[k]=gl.getUniformLocation(pr,k);return {gl,u,tex:gl.createTexture(),v2:typeof WebGL2RenderingContext!='undefined'&&gl instanceof WebGL2RenderingContext,map:null}}
function cGLMap(G,map){const gl=G.gl;gl.bindTexture(gl.TEXTURE_2D,G.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,map);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 if(G.v2){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);G.map=map}
function cGround(cam){const t=C.t3,cv=$('#cgl');if(!cv)return;const fw=[Math.cos(cam.a),Math.sin(cam.a)],rt=[-fw[1],fw[0]];
 if(cGL&&cGL.map!==C.map){try{cGLMap(cGL,C.map)}catch(e){console.warn('sol WebGL indisponible',e);cGL=null;const n=document.createElement('canvas');n.id='cgl';n.width=CRW;n.height=CRH;cv.replaceWith(n);return cGround(cam)}}
 if(cGL){const gl=cGL.gl,u=cGL.u;gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform1i(u.m,0);gl.uniform2f(u.cam,cam.x,cam.y);gl.uniform2f(u.fw,fw[0],fw[1]);gl.uniform2f(u.rt,rt[0],rt[1]);gl.uniform2f(u.org,t.org[0],t.org[1]);gl.uniform2f(u.msz,C.map.width,C.map.height);
  gl.uniform2f(u.res,cv.width,cv.height);gl.uniform1f(u.H,CCH);gl.uniform1f(u.F,cF);gl.uniform1f(u.HY,CHY);gl.uniform1f(u.MS,CMS);gl.uniform3f(u.bg,...t.T.bg);gl.uniform3f(u.fog,...t.T.fog);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);return}
 // repli sans WebGL : une bande de 2 px par ligne, motif transformé
 const g=cv.getContext('2d');g.clearRect(0,0,CRW,CRH);if(!C.pat)C.pat=g.createPattern(C.map,'no-repeat');const T=t.T;g.fillStyle=`rgb(${T.bg.map(v=>v*255|0)})`;g.fillRect(0,CHY,CRW,CRH-CHY);
 for(let y=CHY+1;y<CRH;y+=2){const z=CCH*cF/(y+1-CHY),k=z/cF*CMS,ax=(cam.x+fw[0]*z-rt[0]*640*z/cF-t.org[0])*CMS,ay=(cam.y+fw[1]*z-rt[1]*640*z/CFOC-t.org[1])*CMS;
  const ux=rt[0]*k,uy=rt[1]*k,vx=fw[0]*k*4,vy=fw[1]*k*4,det=ux*vy-uy*vx;if(Math.abs(det)<1e-9)continue;const ia=vy/det,ib=-uy/det,ic=-vx/det,id=ux/det;
  C.pat.setTransform(new DOMMatrix([ia,ib,ic,id,-(ia*ax+ic*ay),-(ib*ax+id*ay)+y]));g.fillStyle=C.pat;g.fillRect(0,y,CRW,2)}}
// ---- son de la course : boucles continues (roues, vent, dérapage, foule) + galop rythmé, tous pilotés par la vitesse et le sol
const CA={on:false};
function cAudStart(){cAudStop();if(!SND.fx||typeof sxBus!='function')return;const c=sxBus();if(!c)return;
 const mk=(type,f,q)=>{const s=c.createBufferSource();s.buffer=noise();s.loop=true;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=c.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(SND.fxb);s.start(c.currentTime,Math.random());return {s,fl,g}};
 Object.assign(CA,{on:true,rum:mk('lowpass',550,.7),wind:mk('highpass',1500,.5),skid:mk('bandpass',1400,1.2),crowd:mk('bandpass',800,.8),ht:0,ho:0,pt:0,lv:0,rk:0});CA.crowd.g.gain.setTargetAtTime(.05,c.currentTime,1)}
function cAudStop(){if(!CA.on)return;CA.on=false;const c=SND.ctx;for(const k of ['rum','wind','skid','crowd'])if(CA[k]){try{CA[k].g.gain.setTargetAtTime(0,c.currentTime,.15);const s=CA[k].s;setTimeout(()=>{try{s.stop()}catch(e){}},800)}catch(e){}}}
// son placé dans l’espace : panoramique et volume selon la position par rapport à la caméra
function cSnd(k,x,y,o={}){if(!C)return;const cam=C.cam,dx=x-cam.x,dy=y-cam.y,ca=Math.cos(cam.a),sa=Math.sin(cam.a),z=dx*ca+dy*sa,xr=-dx*sa+dy*ca,d=Math.hypot(dx,dy);if(d>2600)return;
 sx(k,{...o,x:cClamp(xr/Math.max(300,Math.abs(z)+200),-.9,.9),v:(o.v??1)*cClamp(1.25-d/2200,.15,1)})}
function cHoof(t,v,pan,ter){if(!SND.fx)return;const o={pan,vm:v};tn(t,{...o,f:sxR(120,150),f2:65,d:.08,v:.2});nz(t,{...o,type:ter=='paves'?'bandpass':'lowpass',f:ter=='paves'?sxR(1800,2400):ter=='herbe'?500:850,q:ter=='paves'?2:.7,d:ter=='paves'?.05:.07,v:ter=='paves'?.16:.12})}
function cAudUpd(dt){if(!CA.on||!C||!SND.ctx)return;const c=SND.ctx,t=c.currentTime,m=C.me,run=C.t>0&&!document.hidden,sp=run?cClamp(Math.max(0,m.v)/CVM,0,1.7):0,ter=m.off&&m.peg<=0?'herbe':C.t3.T.tr,air=m.peg>0;
 const set=(p,v,tc=.06)=>p.setTargetAtTime(v,t,tc);
 set(CA.rum.g.gain,air?0:(.05+.28*Math.min(1,sp))*(ter=='herbe'?.7:1));set(CA.rum.fl.frequency,(ter=='paves'?950:ter=='herbe'?380:560)*(.8+.4*Math.min(1,sp)));
 set(CA.wind.g.gain,.06*sp*sp*(m.bt>0||air?1.8:1));set(CA.wind.fl.frequency,1200+900*Math.min(1.5,sp));
 const lv=m.dr?(m.dc>=2.1?3:m.dc>=1.2?2:m.dc>=.55?1:0):-1;set(CA.skid.g.gain,lv>=0&&!m.off?.22:0,.04);if(lv>=0)set(CA.skid.fl.frequency,[1100,1500,2000,2700][lv]);
 if(lv>CA.lv&&lv>0)sx('charge',{p:[1,1,1.25,1.55][lv]});CA.lv=Math.max(lv,0);
 if(!run||m.v<30||air)return;
 // galop : trois appuis par foulée (ta-ta-dam), la cadence suit la vitesse
 CA.ht-=dt;if(CA.ht<=0){const r=1.2+2.3*Math.min(1,sp),st=1/r;CA.ht=st;const v=.45+.55*Math.min(1,sp);[0,.2,.38].forEach((f,i)=>cHoof(t+.01+f*st,v*(i==2?1:.7),sxR(-.15,.15),ter))}
 // pavés : cliquetis des roues
 if(ter=='paves'&&Math.random()<dt*14*sp)nz(t+.01,{pan:sxR(-.3,.3),vm:1,f:sxR(2500,3500),q:3,d:.025,v:.05});
 // concurrent le plus proche : son galop à lui, placé dans l’espace
 CA.ho-=dt;if(CA.ho<=0){let best=null,bd=420;for(const o of C.cs)if(!o.me&&!o.fin&&o.peg<=0){const d=Math.hypot(o.x-m.x,o.y-m.y);if(d<bd){bd=d;best=o}}
  CA.ho=best?1/(1.2+2.3*cClamp(best.v/CVM,0,1)):.25;if(best){const cam=C.cam,xr=-(best.x-cam.x)*Math.sin(cam.a)+(best.y-cam.y)*Math.cos(cam.a),v=.55*(1-bd/420);[0,.2,.38].forEach(f=>cHoof(t+.02+f*CA.ho,v,cClamp(xr/500,-.85,.85),ter))}}}
let C=null,cGen=0;const cKeys={};
function charsNew(){const P=cP(),t=cTrkB(P.trk),N=t.N,lv=eloD('char'),bots=Object.values(S.players||{}).filter(p=>!p.hum&&!p.dead).map(p=>p.name).sort(()=>Math.random()-.5);
 const names=bots.concat(CNAMES.slice().sort(()=>Math.random()-.5)).slice(0,CNB-1),teams=CTEAM.map((_,i)=>i).filter(i=>i!=P.team).sort(()=>Math.random()-.5),me=5;
 C={t3:t,trk:P.trk,t:-3.6,over:false,cs:[],pr:[],hz:[],fx:[],msg:null,shake:0,flash:0,lastEcl:-99,map:null,pat:null,cam:null,fz:600};
 let bi=0;for(let g=0;g<CNB;g++){const row=g>>1,side=g%2?1:-1,i=(N-6-row*9+N)%N,lat=side*.22*CTW,isMe=g==me,tm=isMe?P.team:teams[bi];
  const c={me:isMe,n:isMe?'Vous':names[bi++],team:tm,col:CTEAM[tm][1],x:t.X[i]-t.TY[i]*lat,y:t.Y[i]+t.TX[i]*lat,a:Math.atan2(t.TY[i],t.TX[i]),v:0,si:i,lap:0,prog:0,
   coins:0,item:null,roll:0,bt:0,sh:0,peg:0,slow:0,spin:0,spa:0,dr:0,dc:0,yaw:0,st:0,hop:0,wl:0,vv:0,fin:0,sk:isMe?1:cClamp(.9+.08*lv+rnd(-.04,.03),.86,.99),ln:rnd(-.5,.5),iw:0,lat:0,off:false};
  c.prog=-(t.N-i)*t.D;C.cs.push(c)}
 C.me=C.cs[me];C.cam={x:C.me.x-Math.cos(C.me.a)*CCD,y:C.me.y-Math.sin(C.me.a)*CCD,a:C.me.a};for(const o of t.boxes.concat(t.coins))o.t=0}
function cRank(){return C.cs.slice().sort((a,b)=>(a.fin&&b.fin)?a.fin-b.fin:a.fin?-1:b.fin?1:b.prog-a.prog)}
function cRoll(c){const rk=cRank(),r=rk.indexOf(c),f=r/(CNB-1),tb=CODDS[r==0?0:f<=.35?1:f<=.7?2:3],o=Object.assign({},tb);if(C.t-C.lastEcl<15)delete o.eclair;
 const tot=Object.values(o).reduce((a,b)=>a+b,0);let x=Math.random()*tot;for(const k in o){x-=o[k];if(x<=0)return k}return 'ailes'}
function cHit(o,src){if(o.fin||o.peg>0)return false;if(o.sh>0){o.sh=0;cFx(o.x,o.y,'#ffd35a',14,40);if(o.me){C.msg=['Le bouclier d’Athéna vous protège !',1.4];sx('shield')}else cSnd('shield',o.x,o.y,{v:.6});return false}
 if(C.st)C.st['h_'+src]=(C.st['h_'+src]||0)+1;o.spin=src=='eclair'?.8:1.1;o.v*=.25;o.coins=Math.max(0,o.coins-2);o.dr=0;o.dc=0;o.bt=0;cFx(o.x,o.y,'#ffe08a',10,60);
 if(o.me){C.shake=12;C.msg=[{jav:'Touché par un javelot !',owl:'La chouette d’Athéna vous a rattrapé !',tri:'La vague de Poséidon vous renverse !',oil:'Vous glissez sur l’huile !',eclair:'Foudroyé par Zeus !'}[src]||'Choc !',1.6];sx('crash')}else if(src!='eclair')cSnd('crash',o.x,o.y,{v:.7});return true}
function cFx(x,y,c,n,h=30){for(let k=0;k<n;k++)C.fx.push({x,y,h:h*Math.random(),vx:rnd(-120,120),vy:rnd(-120,120),vh:rnd(40,160),t:rnd(.4,.8),c})}
function cUse(c){const k=c.item;if(!k||c.roll>0)return;if(C.st)C.st['u_'+k]=(C.st['u_'+k]||0)+1;c.item=null;const t=C.t3,fw=[Math.cos(c.a),Math.sin(c.a)];
 if(k=='ailes')c.bt=Math.max(c.bt,1.3);
 else if(k=='javelot')C.pr.push({k:'jav',x:c.x+fw[0]*70,y:c.y+fw[1]*70,a:c.a,v:Math.max(1000,c.v+520),t:1.8,own:c,si:c.si});
 else if(k=='chouette'){const rk=cRank().filter(o=>!o.fin),i=rk.indexOf(c);C.pr.push({k:'owl',x:c.x+fw[0]*60,y:c.y+fw[1]*60,a:c.a,v:Math.max(820,c.v+250),t:5,own:c,tg:i>0?rk[i-1]:null,si:c.si})}
 else if(k=='huile')C.hz.push({k:'oil',x:c.x-fw[0]*80,y:c.y-fw[1]*80,t:30,own:c,t0:.4});
 else if(k=='bouclier')c.sh=10;
 else if(k=='eclair'){C.lastEcl=C.t;C.flash=.6;sx('thunder');for(const o of C.cs)if(o!==c&&!o.fin&&o.prog>c.prog&&cHit(o,'eclair'))o.slow=2.6}
 else if(k=='pegase')c.peg=3.2;
 else if(k=='trident'){const ld=cRank().find(o=>!o.fin);if(ld&&ld!==c)C.pr.push({k:'tri',si:c.si,x:c.x,y:c.y,a:c.a,v:1500,t:12,own:c,tg:ld,d:0})}
 {const S2={ailes:'boost',javelot:'throw',chouette:'owl',huile:'splash',bouclier:'shield',pegase:'wings',trident:'wave'}[k];if(S2){if(c.me)sx(S2);else cSnd(S2,c.x,c.y,{v:.7})}}}
function cAI(c,dt){const t=C.t3,N=t.N,cs=C.cs;
 const la=Math.round((70+Math.max(0,c.v)*.38)/t.D),j=(c.si+la)%N;let kA=0;for(let q=la;q<la+40;q+=4)kA+=t.K[(c.si+q)%N];
 if(Math.random()<dt*.4)c.ln=cClamp(c.ln+rnd(-.4,.4),-.6,.6);let lat=c.ln*.32*CTW+Math.sign(kA)*Math.min(1,Math.abs(kA)*60)*.28*CTW;
 if(!c.item){let bd=1e9;for(const b of t.boxes){if(b.t>0)continue;const d=((b.i-c.si+N)%N)*t.D;if(d>60&&d<700&&d<bd){bd=d;lat=b.lat}}}
 for(const h of C.hz){const d=(h.x-c.x)*Math.cos(c.a)+(h.y-c.y)*Math.sin(c.a);if(d>0&&d<420){const hl=(h.x-t.X[c.si])*-t.TY[c.si]+(h.y-t.Y[c.si])*t.TX[c.si];if(Math.abs(hl-lat)<60)lat=hl+(hl>0?-110:110)}}
 lat=cClamp(lat,-.42*CTW,.42*CTW);const tx=t.X[j]-t.TY[j]*lat,ty=t.Y[j]+t.TX[j]*lat,da=cWrap(Math.atan2(ty-c.y,tx-c.x)-c.a);
 let vt=CVM*1.6;for(let q=0;q<72;q+=2){const i=(c.si+q)%N;vt=Math.min(vt,Math.sqrt((t.VM[i]*c.sk)**2+2*650*q*t.D))}
 const inp={steer:cClamp(da*3,-1,1),brk:c.v>vt+70,thr:c.v<vt,drift:false,ai:1};
 // petits élans de sortie de virage, comme un pilote qui dérape bien
 if(Math.abs(kA)>.0025&&c.v>300&&Math.random()<dt*.35*c.sk)c.bt=Math.max(c.bt,.45);
 // objets
 if(c.item&&c.roll<=0){c.iw+=dt;const k=c.item,fw=[Math.cos(c.a),Math.sin(c.a)];let use=false;
  if(k=='ailes')use=Math.abs(kA)<.0015;
  else if(k=='javelot')use=cs.some(o=>o!==c&&!o.fin&&(()=>{const dx=o.x-c.x,dy=o.y-c.y,z=dx*fw[0]+dy*fw[1];return z>80&&z<900&&Math.abs(-dx*fw[1]+dy*fw[0])<45})())||c.iw>8;
  else if(k=='huile'||k=='bouclier')use=cs.some(o=>o!==c&&o.prog<c.prog&&c.prog-o.prog<450)||c.iw>7;
  else use=c.iw>rnd(.5,2.5);if(use){cUse(c);c.iw=0}}
 return inp}
function cPhys(c,inp,dt){const t=C.t3;
 if(c.spin>0){c.spin-=dt;c.spa+=13*dt;c.v*=Math.pow(.12,dt);inp={steer:0,thr:false,brk:false,drift:false}}else c.spa=0;
 if(c.peg>0){const j=(c.si+9)%t.N;inp={steer:cClamp(cWrap(Math.atan2(t.Y[j]-c.y,t.X[j]-c.x)-c.a)*3,-1,1),thr:true,brk:false,drift:false}}
 if(c.me&&!C.auto){const tg=inp.steer,r=tg==0||tg*c.st<0?11:6;c.st+=cClamp(tg-c.st,-r*dt,r*dt);inp=Object.assign({},inp,{steer:c.st})}
 const off=c.off&&c.peg<=0;let top=CVM*(1+.012*c.coins)*(c.me?1:c.sk*(c.rb||1))*(c.slow>0?.7:1);if(c.bt>0)top*=1.38;if(c.peg>0)top=CVM*1.65;if(off)top*=c.bt>0?.82:.6;
 if(inp.thr||c.bt>0||c.peg>0){if(c.v<top)c.v+=(top-c.v)*(c.bt>0||c.peg>0?3.2:1.15)*dt}else c.v-=240*dt;
 if(inp.brk){c.v-=c.v>0?900*dt:300*dt;c.v=Math.max(c.v,-160)}else if(!inp.thr&&c.v<0)c.v=Math.min(0,c.v+300*dt);
 if(c.v>top)c.v-=(c.v-top)*2.4*dt;if(!inp.thr&&!inp.brk&&c.v>0)c.v=Math.max(0,c.v);
 // dérapage : direction verrouillée, l’élan se charge (bleu → orange → pourpre)
 // l’intensité du dérapage (c.di) monte et redescend en douceur : pas de coup de volant à l’entrée ni à la sortie
 let turn;if(inp.drift&&!c.dr&&Math.abs(inp.steer)>.2&&c.v>CVM*.42&&!off){c.dr=Math.sign(inp.steer);c.drl=c.dr;c.dc=0;c.hop=.2;if(c.me)sx('bump',{v:.35})}
 if(c.dr){if(!inp.drift||c.v<CVM*.3||c.spin>0){const lv=c.dc>=2.1?3:c.dc>=1.2?2:c.dc>=.55?1:0;if(lv&&c.spin<=0){c.bt=Math.max(c.bt,[0,.5,.85,1.25][lv]);if(c.me)sx('boost',{v:[0,.6,.8,1][lv],p:[1,.9,1,1.12][lv]})}c.dr=0;c.dc=0}
  else{c.dc+=dt*(.65+.55*Math.abs(inp.steer));c.v-=22*dt}}
 c.di=(c.di||0)+((c.dr?1:0)-(c.di||0))*Math.min(1,dt*(c.dr?5:3.5));
 const tN=inp.steer*2.6*(1-.3*Math.min(1,Math.abs(c.v)/CVM));
 if(c.di>.003&&c.drl){const tD=c.drl*(.62+.42*inp.steer*c.drl)*2.85;turn=tN+(tD-tN)*c.di}else turn=tN;
 c.a+=turn*dt*cClamp(Math.abs(c.v)/170,0,1)*(c.v<0?-1:1);c.yaw+=(((c.drl||0)*.38*(c.di||0))-c.yaw)*Math.min(1,6*dt);
 c.x+=Math.cos(c.a)*c.v*dt;c.y+=Math.sin(c.a)*c.v*dt;c.wr=(c.wr||0)+Math.sign(c.v)*Math.min(Math.abs(c.v)/26,9)*dt;if(c.v>30)c.gp=(c.gp||0)+dt*6.283*(1.2+2.3*Math.min(1,c.v/CVM));
 for(const k of ['bt','sh','peg','slow','hop'])if(c[k]>0)c[k]=Math.max(0,c[k]-dt);if(c.roll>0){c.roll-=dt;if(c.me){const n=C.t*14|0;if(n!==CA.rk){CA.rk=n;sx('tick',{p:1.5,v:.5})}if(c.roll<=0)sx('ok')}}
 // position sur la piste, tours, murs
 const p=c.si,si=cNear(t,c.x,c.y,c.si);c.si=si;if(p>t.N*.75&&si<t.N*.25){c.lap++;if(c.me&&c.lap>1&&c.lap<=CLAPS){if(c.lap==CLAPS){sx('fanfare',{v:.6});C.msg=['Dernier tour !',1.6]}else sx('bell')}}else if(p<t.N*.25&&si>t.N*.75)c.lap--;
 c.prog=(c.lap-1)*t.L+si*t.D;const nx=-t.TY[si],ny=t.TX[si],lat=(c.x-t.X[si])*nx+(c.y-t.Y[si])*ny;c.lat=lat;c.off=Math.abs(lat)>CTW/2+6;
 if(Math.abs(lat)>CWALL){const e=lat-Math.sign(lat)*CWALL;c.x-=nx*e;c.y-=ny*e;const ta=Math.atan2(t.TY[si],t.TX[si]),da=cWrap(ta-c.a),sn=Math.abs(Math.sin(da));
  if(!c.wl&&c.v>200&&sn>.12){c.v*=1-Math.min(.38,sn*.65);if(c.me){C.shake=Math.max(C.shake,2+6*sn);sx('bump',{v:.5+sn})}else cSnd('bump',c.x,c.y,{v:.5});cFx(c.x,c.y,'#e8d9b0',6,26)}
  if(Math.abs(da)<1.6){c.a+=cClamp(da,-3.5*dt,3.5*dt);c.v-=c.v*.35*dt}c.wl=1}else c.wl=0;
 if(!c.fin&&c.lap>CLAPS){c.fin=C.t;c.rank=C.cs.filter(o=>o.fin).length;if(c.me){sx(c.rank<=3?'fanfare':'bell');sx('cheer',{v:c.rank<=3?1:.5})}else cSnd('bell',c.x,c.y,{v:.4})}}
function cStep(dt){C.t+=dt;if(C.t>0){const m=C.me;C.cam.a+=cWrap(m.a+m.yaw*.26-C.cam.a)*Math.min(1,(m.spin>0?2:5.5)*dt);const sp=cClamp(m.v/CVM,0,1.6);C.fz+=(600*(1-.1*sp-(m.bt>0||m.peg>0?.07:0))-C.fz)*Math.min(1,3*dt)}C.shake=Math.max(0,C.shake-dt*24);C.flash=Math.max(0,C.flash-dt);if(C.msg&&(C.msg[1]-=dt)<=0)C.msg=null;const t=C.t3,cs=C.cs,me=C.me;
 {const a=Math.ceil(C.t-dt),b=Math.ceil(C.t);if(b>a&&b<=0&&b>=-2)sx('beat');if(C.t-dt<0&&C.t>=0){sx('go');sx('cheer',{v:.6})}}
 if(C.t<0){// départ canon : appuyez sur le dérapage juste avant « Partez ! »
  if(cKeys.D&&!me.rs){me.rs=1;me.rok=C.t>-.7&&C.t<-.05}return}
 if(!C.go){C.go=1;if(me.rok){me.bt=1.1;C.msg=['Départ canon !',1.2];sx('boost')}for(const c of cs)if(!c.me&&Math.random()<c.sk-.55)c.bt=.8}
 const rk=cRank();for(const c of cs){if(!c.me){const d=c.prog-me.prog;c.rb=d>1400?.95:d<-1400?1.06:1}
  let inp;if(c.me&&!c.fin&&!C.auto)inp={steer:(cKeys.R?1:0)-(cKeys.L?1:0),thr:!cKeys.B,brk:!!cKeys.B,drift:!!cKeys.D};else inp=cAI(c,dt);
  if(c.me&&!c.fin&&cKeys.I&&!c.iwas)cUse(c);if(c.me)c.iwas=cKeys.I;cPhys(c,inp,dt);
  // offrandes, drachmes, dalles, flaques
  if(!c.item&&!c.fin)for(const b of t.boxes)if(b.t<=0&&(b.x-c.x)**2+(b.y-c.y)**2<46*46){b.t=1.6;c.item=cRoll(c);c.roll=c.me?1:0;cFx(b.x,b.y,'#ffd35a',8,50);if(c.me)sx('pickup');break}
  for(const o of t.coins)if(o.t<=0&&(o.x-c.x)**2+(o.y-c.y)**2<40*40){o.t=12;if(c.coins<10){c.coins++;if(c.me)sx('coin')}}
  for(const p of t.pads)if((p.x-c.x)**2+(p.y-c.y)**2<58*58){if(c.me&&c.bt<.5)sx('boost',{v:.8});c.bt=Math.max(c.bt,.9)}
  for(const h of C.hz)if(h.t0<=0&&(h.x-c.x)**2+(h.y-c.y)**2<40*40){if(c.peg<=0){h.t=0;cSnd('splash',h.x,h.y);cHit(c,'oil')}}
  if(c.bt>0&&Math.random()<dt*40)C.fx.push({x:c.x-Math.cos(c.a)*40+rnd(-14,14),y:c.y-Math.sin(c.a)*40+rnd(-14,14),h:rnd(8,22),vx:-Math.cos(c.a)*80,vy:-Math.sin(c.a)*80,vh:30,t:.3,c:pick(['#ffb347','#ff7a1a','#ffd35a']),fl:1});
  if(c.v>110&&c.peg<=0){const k=Math.min(1,c.v/CVM),ter=c.off?t.T.gr:t.T.tr,dc=CDUST[ter]||CDUST.sable,ca=Math.cos(c.a),sa=Math.sin(c.a),rt=(ter=='paves'?9:26)*k*k*(c.dr?1.8:1)*(c.me?1:.5);
   if(Math.random()<dt*rt){const sd=Math.random()<.5?-1:1;C.fx.push({x:c.x-ca*14-sa*sd*26,y:c.y-sa*14+ca*sd*26,h:2,vx:ca*c.v*.55+rnd(-30,30)-sa*sd*50,vy:sa*c.v*.55+rnd(-30,30)+ca*sd*50,vh:rnd(25,60),t:rnd(.4,.6),c:dc,dust:1})}
   if(Math.random()<dt*rt*.6)C.fx.push({x:c.x+ca*58+rnd(-16,16),y:c.y+sa*58+rnd(-16,16),h:2,vx:ca*c.v*.6+rnd(-20,20),vy:sa*c.v*.6+rnd(-20,20),vh:rnd(30,70),t:rnd(.35,.5),c:dc,dust:1})}}
 for(const o of t.boxes.concat(t.coins))if(o.t>0)o.t-=dt;
 // projectiles
 for(const p of C.pr){p.t-=dt;if(p.k=='tri'){if(!p.tg||p.tg.fin){p.t=0;continue}p.d+=p.v*dt;const tg=p.tg,dd=Math.hypot(tg.x-p.x,tg.y-p.y);
   if(dd<400){const a=Math.atan2(tg.y-p.y,tg.x-p.x);p.x+=Math.cos(a)*p.v*dt;p.y+=Math.sin(a)*p.v*dt}else{p.si=(p.si+Math.round(p.v*dt/t.D))%t.N;p.x=t.X[p.si];p.y=t.Y[p.si]}
   if(dd<60){p.t=0;cSnd('wave',tg.x,tg.y);for(const o of cs)if(Math.hypot(o.x-tg.x,o.y-tg.y)<110)cHit(o,'tri');cFx(tg.x,tg.y,'#5fc4e8',22,90)}continue}
  if(p.k=='owl'&&p.tg&&!p.tg.fin){const a=Math.atan2(p.tg.y-p.y,p.tg.x-p.x);p.a+=cClamp(cWrap(a-p.a),-4*dt,4*dt)}
  else if(p.k=='owl'){const j=(cNear(t,p.x,p.y,p.si)+8)%t.N;p.a+=cClamp(cWrap(Math.atan2(t.Y[j]-p.y,t.X[j]-p.x)-p.a),-3*dt,3*dt)}
  p.x+=Math.cos(p.a)*p.v*dt;p.y+=Math.sin(p.a)*p.v*dt;p.si=cNear(t,p.x,p.y,p.si);const lat=(p.x-t.X[p.si])*-t.TY[p.si]+(p.y-t.Y[p.si])*t.TX[p.si];
  if(Math.abs(lat)>CWALL+10){p.t=0;cFx(p.x,p.y,'#c9b48c',5,20);cSnd('hit',p.x,p.y,{v:.6});continue}
  for(const o of cs){if(o===p.own&&p.t>(p.k=='owl'?4.7:1.5))continue;if((o.x-p.x)**2+(o.y-p.y)**2<42*42){p.t=0;cHit(o,p.k);break}}}
 C.pr=C.pr.filter(p=>p.t>0);for(const h of C.hz){h.t-=dt;h.t0-=dt}C.hz=C.hz.filter(h=>h.t>0);
 // chocs entre attelages
 for(let i=0;i<cs.length;i++)for(let j=i+1;j<cs.length;j++){const a=cs[i],b=cs[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>0&&d<46){const e=(46-d)/2,ux=dx/d,uy=dy/d;
  if(a.peg>0&&b.peg<=0){b.x+=ux*e*2;b.y+=uy*e*2;b.v*=.9;continue}if(b.peg>0&&a.peg<=0){a.x-=ux*e*2;a.y-=uy*e*2;a.v*=.9;continue}a.x-=ux*e;a.y-=uy*e;b.x+=ux*e;b.y+=uy*e;a.v*=.985;b.v*=.985}}
 for(const f of C.fx){f.t-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.h=Math.max(0,f.h+f.vh*dt);f.vh-=300*dt}C.fx=C.fx.filter(f=>f.t>0);
 // fin : 7 s après votre arrivée, les autres sont classés sur leur avance
 if(!C.over&&me.fin&&(cs.every(c=>c.fin)||C.t-me.fin>7)){for(const c of cRank())if(!c.fin){c.fin=C.t+Math.max(0,(CLAPS*t.L-c.prog))/Math.max(300,CVM*c.sk*.8);c.est=1}C.over=true;cEnd()}}
function cEnd(){const P=cP(),r=cRank().indexOf(C.me)+1,tm=C.me.fin;P.n++;if(r==1)P.w++;if(r<=3)P.pod++;if(!P.bt[C.trk]||tm<P.bt[C.trk])P.bt[C.trk]=tm;C.rk=r;
 C.delo=eloUpd('char',(CNB-r)/(CNB-1));C.gain=mgPay('char',mgG('char',[1,.65,.45,.3,.2,.12,.06,0][r-1]),'course de chars',r==1?'win':r<=3?'draw':'lose');saveW();cBar()}
// ---- dessin
function cProj(x,y,cam){const dx=x-cam.x,dy=y-cam.y,ca=Math.cos(cam.a),sa=Math.sin(cam.a),z=dx*ca+dy*sa,xr=-dx*sa+dy*ca;if(z<40)return null;const s=cF/z;return {sx:CRW/2+xr*s,sy:CHY+CCH*s,s,z}}
function cSky(cam){const cv=$('#csky');if(!cv)return;const g=cv.getContext('2d'),T=C.t3.T,im=ci('cr_ciel_'+T.k);const gr=g.createLinearGradient(0,0,0,CHY);gr.addColorStop(0,T.sky[0]);gr.addColorStop(1,T.sky[1]);g.fillStyle=gr;g.fillRect(0,0,CRW,CHY+4);
 const fov=2*Math.atan(CRW/2/cF),P=CRW*Math.PI/fov,off=-((cam.a/(2*Math.PI))%1+1)%1*2*P;
 if(im){const h=P/(im.naturalWidth/im.naturalHeight);let i=0;for(let x=off;x<CRW;x+=P,i++)if(x+P>0){if(i%2){g.save();g.translate(x+P,0);g.scale(-1,1);g.drawImage(im,0,CHY+2-h,P,h);g.restore()}else g.drawImage(im,x,CHY+2-h,P,h)}}
 else{g.fillStyle=T.hill;for(const [amp,fr,y0,al] of [[38,3,CHY-30,.55],[24,7,CHY-8,1]]){g.globalAlpha=al;g.beginPath();g.moveTo(0,CHY+4);for(let x=0;x<=CRW;x+=8){const u=(x-off)/P*2*Math.PI;g.lineTo(x,y0-amp*(.6+.4*Math.sin(u*fr)*Math.cos(u*fr*.37+1)))}g.lineTo(CRW,CHY+4);g.fill()}g.globalAlpha=1;
  g.fillStyle='#fff';for(let k=0;k<4;k++){const x=((off*.5+k*420)%(CRW+300)+CRW+300)%(CRW+300)-150,y=60+k*37%90;g.globalAlpha=.75;g.beginPath();g.ellipse(x,y,70,18,0,0,7);g.ellipse(x+40,y-10,45,16,0,0,7);g.fill()}g.globalAlpha=1}}
// attelage : image selon l’angle de vue (de dos, trois-quarts, profil, face), sinon dessin de repli
// attelage vivant : roues à rayons qui tournent (flou de vitesse), chevaux qui rebondissent au galop, caisse qui vibre
const CDUST={sable:'rgba(250,238,212,.8)',paves:'rgba(225,218,205,.7)',herbe:'rgba(196,178,130,.7)'};
const CWH={a:{0:[[.035,.8,.02,.19],[.965,.8,.02,.19]],1:[[.475,.81,.116,.18]],2:[[.174,.8,.187,.187]],3:[[.097,.755,.095,.17]]},b:{0:[[.045,.79,.02,.2],[.955,.79,.02,.2]],1:[[.508,.826,.09,.125]],2:[[.175,.83,.175,.162]],3:[[.116,.777,.07,.134]]}};
const CPF={};function cPuff(col){if(CPF[col])return CPF[col];const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d'),gr=x.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,col);gr.addColorStop(.5,col.replace(/[\d.]+\)$/,'.35)'));gr.addColorStop(1,col.replace(/[\d.]+\)$/,'0)'));x.fillStyle=gr;x.fillRect(0,0,64,64);return CPF[col]=cv}
const CSPL={1:[.6,.76],2:[.38,.5],3:[.3,.42]},CWC={};
function cWCol(k,im,wl){if(CWC[k])return CWC[k];let r=['#b8923f','#5a4630'];
 try{const W=im.width,H=im.height,cx=wl[0]*W,cy=wl[1]*H,RX=wl[2]*H,RY=wl[3]*H,x0=Math.max(0,cx-RX|0),y0=Math.max(0,cy-RY|0),ww=Math.min(W-x0,Math.ceil(RX*2)+1),hh=Math.min(H-y0,Math.ceil(RY*2)+1),d=im.getContext('2d').getImageData(x0,y0,ww,hh).data,A=[0,0,0,0],B=[0,0,0,0];
  for(let y=0;y<hh;y++)for(let x=0;x<ww;x++){const i=(y*ww+x)*4;if(d[i+3]<150)continue;const n=((x0+x-cx)/RX)**2+((y0+y-cy)/RY)**2,T=n<.55?B:n>.72&&n<1?A:null;if(T){T[0]+=d[i];T[1]+=d[i+1];T[2]+=d[i+2];T[3]++}}
  const f=(T,m)=>T[3]?`rgb(${T[0]/T[3]*m|0},${T[1]/T[3]*m|0},${T[2]/T[3]*m|0})`:null;r=[f(A,1.05)||r[0],f(B,.78)||r[1]]}catch(e){}
 return CWC[k]=r}
function cWheel(g,X,Y,rx,ry,ang,k,col,n){const a=Math.min(1,k*2.4);if(a<.05)return;
 g.globalAlpha=.82*a;g.fillStyle=col[1];g.beginPath();g.ellipse(X,Y,rx*.8,ry*.8,0,0,7);g.fill();
 g.strokeStyle=col[0];g.lineCap='round';const lw=Math.max(1,ry*.075),bl=Math.min(.24,k*.3);
 for(let q=2;q>=0;q--){g.globalAlpha=a*(q?.22/q:.9-.45*k);g.lineWidth=lw*(q?1.4:1);g.beginPath();
  for(let j=0;j<n;j++){const th=ang-q*bl+j*6.2832/n,c=Math.cos(th),s=Math.sin(th);g.moveTo(X+c*rx*.16,Y+s*ry*.16);g.lineTo(X+c*rx*.8,Y+s*ry*.8)}g.stroke()}
 g.globalAlpha=a;g.fillStyle=col[0];g.beginPath();g.ellipse(X,Y,rx*.17,ry*.17,0,0,7);g.fill();g.fillStyle='rgba(255,240,200,.55)';g.beginPath();g.ellipse(X-rx*.05,Y-ry*.05,rx*.07,ry*.07,0,0,7);g.fill();g.globalAlpha=1}
function cTread(g,X,Y,rx,ry,ang,k){const a=Math.min(1,k*2.4);if(a<.05)return;g.fillStyle='#2a1c0e';
 for(let j=0;j<8;j++){const th=ang+j*.785,c=Math.cos(th);if(c<.15)continue;g.globalAlpha=a*.55*c;g.fillRect(X-rx,Y+Math.sin(th)*ry-ry*.025,rx*2,ry*.05)}g.globalAlpha=1}
function cCkDraw(g,c,im,h,v,ik){const nw=im.naturalWidth,nh=im.naturalHeight,w=h*nw/nh,k=cClamp(Math.abs(c.v)/CVM,0,1.2),gp=c.gp||0,A=h*.034*Math.min(1,k*1.5),air=c.hop>0||c.spin>0,
  hb=air?0:-A*Math.pow(.5+.5*Math.sin(gp),2),cb=air?0:-A*.28*Math.abs(Math.sin(gp*2+.7))+A*.12*Math.sin(C.t*47+c.team*3),grp=CATL[ik]&&CATL[ik][0]=='ck_b'?'b':'a';
 if(v==0||!CSPL[v]){g.save();g.translate(0,cb);g.scale(1,1+.026*Math.min(1,k*1.5)*Math.sin(gp));g.drawImage(im,-w/2,-h,w,h);g.restore()}
 else{const N=12,sp=CSPL[v];for(let i=0;i<N;i++){const um=(i+.5)/N,t=cClamp((um-sp[0])/(sp[1]-sp[0]),0,1),oy=cb+(hb-cb)*t*t*(3-2*t);g.drawImage(im,i*nw/N,0,nw/N+1,nh,-w/2+i*w/N,-h+oy,w/N+h/nh,h)}}
 const WL=(CWH[grp]||{})[v];if(!WL)return;
 if(k>.18&&!air){const dc=CDUST[c.off?C.t3.T.gr:C.t3.T.tr]||CDUST.sable,ka=Math.min(1,(k-.18)*1.6)*(c.peg>0?0:1),pts=v==0?WL.map(wl=>[-w/2+wl[0]*w,-h+(wl[1]+wl[3])*h,wl[0]<.5?-1:1,0]):[[-w/2+WL[0][0]*w,-h+(WL[0][1]+WL[0][3])*h,-1,1],[w*(v==2?.3:.25),-h*.02,-1,1]];
  const pf=cPuff(dc);for(const [px,py,dx,pr] of pts)for(let j=0;j<6;j++){const ph=((C.t*(2.2+k)+j/6+c.team*.37+px*.01)%1+1)%1,r=h*(.05+.13*ph);g.globalAlpha=ka*.75*(1-ph)*Math.min(1,ph*6);g.drawImage(pf,px+dx*h*(pr?.32:.1)*ph-r*1.3,py+cb-h*(pr?.08:.02)*ph+h*.04*ph*(1-pr)-r*.85,r*2.6,r*1.7)}g.globalAlpha=1}
 for(const wl of WL){const X=-w/2+wl[0]*w,Y=-h+wl[1]*h+cb,rx=wl[2]*h,ry=wl[3]*h;if(v==0)cTread(g,X,Y,rx,ry,c.wr||0,k);else cWheel(g,X,Y,rx,ry,c.wr||0,k,cWCol(ik,im,wl),grp=='b'?8:10)}}
function cDrawRacer(g,c,p,cam){const va=c.me&&c.spin<=0?cClamp(cWrap(c.a-cam.a)*.6+c.yaw,-1,1):cWrap(c.a-Math.atan2(c.y-cam.y,c.x-cam.x)+c.spa),av=Math.abs(va),v=c.me&&c.spin<=0?(c.vv=av>(c.vv?.27:.38)?1:0):av<.35?0:av<1.1?1:av<2.1?2:3,mir=va<0,s=p.s*(c.slow>0?.75:1);
 const hop=c.hop>0?Math.sin((1-c.hop/.2)*Math.PI)*9*s:0;
 g.globalAlpha=.3;g.fillStyle='#000';g.beginPath();g.ellipse(p.sx,p.sy,46*s,11*s,0,0,7);g.fill();g.globalAlpha=1;
 let ik='ck_'+CTEAM[c.team][0]+'_'+v,im=ci(ik),flt='';const h=90*s;if(!im&&c.team>3){const fb=[['bleu','hue-rotate(45deg) saturate(1.2)'],['jaune','saturate(0) brightness(1.15)'],['bleu','saturate(.15) brightness(.5)'],['rouge','hue-rotate(22deg) saturate(1.3)']][c.team-4];ik='ck_'+fb[0]+'_'+v;im=ci(ik);if(im)flt=fb[1]}
 g.save();g.translate(p.sx,p.sy-hop);if(c.me)g.rotate((c.st||0)*.045);if(mir)g.scale(-1,1);if(flt||c.slow>0)g.filter=(flt+(c.slow>0?' saturate(.4) brightness(1.2)':'')).trim();
 if(im)cCkDraw(g,c,im,h,v,ik)
 else if(v>=2&&ci('da_char')){const d=ci('da_char'),fw=d.naturalWidth/4,nh=d.naturalHeight,H1=h*1.25,W1=H1*fw/nh;g.filter=`hue-rotate(${[0,155,95,40,250,0,0,15][c.team]}deg)`+(c.team==5?' saturate(.2) brightness(1.5)':c.team==6?' brightness(.45)':'');g.drawImage(d,((C.t*8|0)%2+1)*fw,0,fw,nh,-W1/2,-H1*.97,W1,H1)}
 else cBack(g,c,s,v);g.restore();
 if(c.sh>0&&ci('cr_bulle')){const b=ci('cr_bulle'),w=150*s,hh=w*b.naturalHeight/b.naturalWidth;g.globalAlpha=.55+.15*Math.sin(C.t*8);g.drawImage(b,p.sx-w/2,p.sy-hh+12*s,w,hh);g.globalAlpha=1}
 else if(c.sh>0){g.globalAlpha=.35+.1*Math.sin(C.t*12);g.strokeStyle='#ffd35a';g.lineWidth=4*s;g.fillStyle='rgba(255,211,90,.15)';g.beginPath();g.ellipse(p.sx,p.sy-40*s,70*s,55*s,0,0,7);g.fill();g.stroke();g.globalAlpha=1}
 if(c.peg>0){g.globalAlpha=.4;g.fillStyle='#fff8dc';for(const sg of [-1,1])for(let f=0;f<4;f++){g.beginPath();g.ellipse(p.sx+sg*(30+f*12)*s,p.sy-(80-f*6+Math.sin(C.t*10)*6)*s,18*s,5*s,sg*(.3+f*.12),0,7);g.fill()}g.globalAlpha=1}
 if(c.dr&&c.dc>.55){const col=c.dc>=2.1?'#c77dff':c.dc>=1.2?'#ffa53a':'#6fc3ff';g.fillStyle=col;for(let k=0;k<3;k++){g.beginPath();g.arc(p.sx+(k%2?-1:1)*36*s+rnd(-6,6)*s,p.sy-rnd(0,10)*s,rnd(3,7)*s,0,7);g.fill()}}
 if(!c.me&&p.z<1500){g.font=`bold ${Math.max(11,Math.min(18,16*s*3))}px sans-serif`;g.textAlign='center';g.lineWidth=3;g.strokeStyle='#000a';const ty=p.sy-h-8;g.strokeText(c.n,p.sx,ty);g.fillStyle=c.col;g.fillText(c.n,p.sx,ty)}}
function cBack(g,c,s,v){// repli : attelage vu de dos
 const col=c.col,u=s;const hz=v?14:0;
 for(const sg of [-1,1]){g.fillStyle='#7a5434';g.beginPath();g.ellipse(sg*17*u+hz*u,-62*u,13*u,20*u,0,0,7);g.fill();g.fillStyle='#4a321e';g.fillRect(sg*17*u+hz*u-2*u,-50*u,4*u,16*u);g.fillStyle=col;g.fillRect(sg*17*u+hz*u-12*u,-70*u,24*u,8*u)}
 g.fillStyle='#2b2016';for(const sg of [-1,1]){g.beginPath();g.ellipse(sg*40*u,-14*u,6*u,15*u,0,0,7);g.fill()}
 g.fillStyle=col;g.beginPath();g.roundRect(-34*u,-46*u,68*u,34*u,8*u);g.fill();g.strokeStyle='#d8b04a';g.lineWidth=3*u;g.stroke();
 g.fillStyle='#c98f63';g.beginPath();g.arc(0,-60*u,10*u,0,7);g.fill();g.fillStyle='#b08d3c';g.beginPath();g.arc(0,-63*u,10*u,Math.PI,0);g.fill();g.fillStyle=col;g.fillRect(-3*u,-84*u,6*u,16*u)}
function cProp(g,o,p){const im=ci('cr_'+o.k),h={olivier:230,cypres:300,colonne:240,brasero:110,foin:80,rocher:110,statue:220,etendard:260}[o.k]*o.s*p.s;
 if(im){const w=h*im.naturalWidth/im.naturalHeight;g.drawImage(im,p.sx-w/2,p.sy-h,w,h);return}
 const x=p.sx,y=p.sy;if(o.k=='olivier'){g.fillStyle='#6b4a2a';g.fillRect(x-h*.05,y-h*.45,h*.1,h*.45);g.fillStyle='#8aa36a';g.beginPath();g.ellipse(x,y-h*.62,h*.34,h*.3,0,0,7);g.fill();g.fillStyle='#6f8a52';g.beginPath();g.ellipse(x+h*.08,y-h*.55,h*.22,h*.18,0,0,7);g.fill()}
 else if(o.k=='cypres'){g.fillStyle='#2f4f2a';g.beginPath();g.ellipse(x,y-h*.5,h*.12,h*.5,0,0,7);g.fill()}
 else if(o.k=='colonne'||o.k=='statue'){g.fillStyle='#eee6d6';g.fillRect(x-h*.08,y-h,h*.16,h);g.fillStyle='#cfc4ae';g.fillRect(x-h*.12,y-h,h*.24,h*.06);g.fillRect(x-h*.12,y-h*.06,h*.24,h*.06)}
 else if(o.k=='brasero'){g.fillStyle='#7a5a2a';g.fillRect(x-h*.25,y-h*.55,h*.5,h*.18);g.fillRect(x-h*.04,y-h*.4,h*.08,h*.4);g.fillStyle='#ff9a2a';g.beginPath();g.ellipse(x,y-h*.7,h*.18,h*.2+Math.sin(C.t*14)*h*.03,0,0,7);g.fill()}
 else if(o.k=='foin'){g.fillStyle='#d9b44a';for(const d of [-.3,0,.3]){g.beginPath();g.arc(x+d*h,y-h*.3,h*.3,0,7);g.fill()}}
 else if(o.k=='rocher'){g.fillStyle='#9a958a';g.beginPath();g.ellipse(x,y-h*.4,h*.55,h*.42,0,0,7);g.fill()}
 else{g.fillStyle='#6b4a2a';g.fillRect(x-h*.02,y-h,h*.04,h);g.fillStyle='#b8322a';g.beginPath();g.moveTo(x,y-h);g.lineTo(x+h*.3,y-h*.9);g.lineTo(x,y-h*.8);g.fill()}}
// bordures : muret de pierre blanc et rouge le long des murs invisibles
function cWalls(g,cam,L){const t=C.t3,st=3,R2=5200*5200,WH=34;
 for(let i=0;i<t.N;i+=st){const dx=t.X[i]-cam.x,dy=t.Y[i]-cam.y;if(dx*dx+dy*dy>R2)continue;const j=(i+st)%t.N;
  for(const sd of [-1,1]){const w=sd*CWALL,pa=cProj(t.X[i]-t.TY[i]*w,t.Y[i]+t.TX[i]*w,cam),pb=cProj(t.X[j]-t.TY[j]*w,t.Y[j]+t.TX[j]*w,cam);if(!pa||!pb)continue;
   if(pa.sx<-50&&pb.sx<-50||pa.sx>CRW+50&&pb.sx>CRW+50)continue;const red=(i/st|0)%4<2,fog=Math.min(.8,Math.max(0,(pa.z-2200)/3500));
   L.push([{z:(pa.z+pb.z)/2+1},()=>cWallSeg(g,pa,pb,WH,red,fog,sd,(i/st|0)%2==0)])}}}
// un tronçon de muret : ombre au sol, base en pierre (joints), bande peinte en relief, chaperon éclairé, poteau
function cWallSeg(g,pa,pb,WH,red,fog,sd,post){const ya=pa.sy,yb=pb.sy,ha=WH*pa.s,hb=WH*pb.s,q=(f0,f1)=>{g.beginPath();g.moveTo(pa.sx,ya-ha*f0);g.lineTo(pb.sx,yb-hb*f0);g.lineTo(pb.sx,yb-hb*f1);g.lineTo(pa.sx,ya-ha*f1);g.closePath()};
 // ombre portée sur le sol, côté piste
 g.fillStyle='rgba(40,28,10,.22)';g.beginPath();g.moveTo(pa.sx,ya);g.lineTo(pb.sx,yb);g.lineTo(pb.sx-sd*hb*.5,yb+hb*.12);g.lineTo(pa.sx-sd*ha*.5,ya+ha*.12);g.closePath();g.fill();
 // base en pierre, plus sombre en bas
 const top=Math.min(ya-ha,yb-hb),bot=Math.max(ya,yb),gr=g.createLinearGradient(0,top,0,bot);gr.addColorStop(0,'#d9ccad');gr.addColorStop(1,'#8f8064');g.fillStyle=gr;q(0,.42);g.fill();
 g.strokeStyle='rgba(70,55,30,.35)';g.lineWidth=Math.max(.6,pa.s*1.2);g.beginPath();g.moveTo(pa.sx,ya-ha*.21);g.lineTo(pb.sx,yb-hb*.21);g.stroke();
 g.beginPath();const mx=(pa.sx+pb.sx)/2,my=(ya+yb)/2,mh=(ha+hb)/2;g.moveTo(mx,my-mh*.21);g.lineTo(mx,my-mh*.42);g.moveTo(pa.sx+(pb.sx-pa.sx)*.25,ya+(yb-ya)*.25);g.lineTo(pa.sx+(pb.sx-pa.sx)*.25,ya+(yb-ya)*.25-((ha+hb)/2)*.21);g.stroke();
 // bande peinte : rouge ou blanc, ombrée en bas pour le relief
 const g2=g.createLinearGradient(0,top,0,bot);if(red){g2.addColorStop(0,'#d0493a');g2.addColorStop(1,'#7d2219')}else{g2.addColorStop(0,'#fffaf0');g2.addColorStop(1,'#bfb39a')}g.fillStyle=g2;q(.42,.9);g.fill();
 g.fillStyle='rgba(0,0,0,.18)';q(.42,.5);g.fill();
 // chaperon (dessus) éclairé
 g.fillStyle=red?'#f08a7c':'#ffffff';q(.9,1.04);g.fill();g.fillStyle='rgba(60,40,20,.3)';q(.88,.9);g.fill();
 // poteau de bois avec une pointe de bronze
 if(post&&pa.s>.06){const w=Math.max(1.5,pa.s*4.5);g.fillStyle='#6b4a2b';g.fillRect(pa.sx-w/2,ya-ha*1.22,w,ha*1.22);g.fillStyle='#d6a84a';g.beginPath();g.arc(pa.sx,ya-ha*1.24,w*.75,0,7);g.fill()}
 // contour bas
 g.strokeStyle='rgba(40,28,12,.55)';g.lineWidth=Math.max(.7,pa.s*1.5);g.beginPath();g.moveTo(pa.sx,ya);g.lineTo(pb.sx,yb);g.stroke();
 if(fog>0){g.globalAlpha=fog;g.fillStyle=`rgb(${C.t3.T.fog.map(v=>v*255|0)})`;q(-.02,1.25);g.fill();g.globalAlpha=1}}
function charsDraw(){const cv=$('#ccv');if(!cv||!C)return;const g=cv.getContext('2d'),t=C.t3,me=C.me;
 if(!C.map||!C.mapOk&&cImgList(t).filter(k=>/^cr_(tex|dalle)/.test(k)).every(k=>!cHas(k)||ci(k))){C.map=cMap(t);C.mapOk=cImgList(t).filter(k=>/^cr_(tex|dalle)/.test(k)).every(k=>!cHas(k)||ci(k));C.pat=null}
 // caméra derrière l’attelage, qui suit son cap avec un léger retard
 cF=C.fz||600;const cam=C.cam;cam.x=me.x-Math.cos(cam.a)*CCD;cam.y=me.y-Math.sin(cam.a)*CCD;
 const sh=C.shake?{x:rnd(-C.shake,C.shake),y:rnd(-C.shake,C.shake)}:{x:0,y:0};cSky(cam);cGround({x:cam.x,y:cam.y,a:cam.a});
 g.clearRect(0,0,CRW,CRH);g.save();g.translate(sh.x,sh.y);const L=[];
 const add=(x,y,f,me)=>{const p=cProj(x,y,cam);if(p&&(me||p.z>150)&&p.z<6500&&p.sx>-400&&p.sx<CRW+400)L.push([p,f])};
 cWalls(g,cam,L);for(const o of t.props)add(o.x,o.y,p=>cProp(g,o,p));
 for(const b of t.boxes)if(b.t<=0)add(b.x,b.y,p=>{const im=ci('cr_offrande'),s=p.s,bob=Math.sin(C.t*3+b.i)*6*s,h=62*s;if(im){const w=h*im.naturalWidth/im.naturalHeight;g.drawImage(im,p.sx-w/2,p.sy-h-14*s+bob,w,h)}
  else{g.save();g.translate(p.sx,p.sy-h/2-14*s+bob);g.rotate(Math.sin(C.t*2+b.i)*.3);g.fillStyle='rgba(255,215,90,.9)';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.roundRect(-h/2,-h/2,h,h,8*s);g.fill();g.stroke();g.fillStyle='#7a4a00';g.font=`bold ${h*.7}px serif`;g.textAlign='center';g.fillText('?',0,h*.25);g.restore()}});
 for(const o of t.coins)if(o.t<=0)add(o.x,o.y,p=>{const im=ci('cr_drachme'),s=p.s,h=30*s,w=h*Math.abs(Math.cos(C.t*4+o.i));if(im)g.drawImage(im,p.sx-w/2,p.sy-h-18*s,w,h);else{g.fillStyle='#f2c43a';g.strokeStyle='#a87a10';g.lineWidth=2;g.beginPath();g.ellipse(p.sx,p.sy-h/2-18*s,w/2+1,h/2,0,0,7);g.fill();g.stroke()}});
 for(const h of C.hz)add(h.x,h.y,p=>{const im=ci('cr_huile'),w=90*p.s,hh=w*Math.min(1,CCH/p.z*1.6);if(im)g.drawImage(im,p.sx-w/2,p.sy-hh/2,w,hh);else{g.fillStyle='rgba(20,15,10,.85)';g.beginPath();g.ellipse(p.sx,p.sy,w/2,hh/2,0,0,7);g.fill()}});
 for(const q of C.pr)add(q.x,q.y,p=>{const s=p.s;if(q.k=='tri'){g.fillStyle='rgba(80,170,230,.8)';g.beginPath();g.ellipse(p.sx,p.sy-30*s,60*s,40*s,0,Math.PI,0);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(p.sx,p.sy-60*s,40*s,10*s,0,0,7);g.fill();return}
  const im=ci(q.k=='jav'?'cr_javelot':'cr_chouette'),h=(q.k=='jav'?40:48)*s,y=p.sy-50*s;if(im){const w=h*im.naturalWidth/im.naturalHeight;g.drawImage(im,p.sx-w/2,y-h/2,w,h)}
  else if(q.k=='jav'){g.strokeStyle='#8a5a2a';g.lineWidth=5*s;g.beginPath();g.moveTo(p.sx,y+12*s);g.lineTo(p.sx,y-12*s);g.stroke();g.fillStyle='#c98f3a';g.beginPath();g.arc(p.sx,y-14*s,6*s,0,7);g.fill()}
  else{g.fillStyle='#8a7a66';g.beginPath();g.ellipse(p.sx,y,26*s,10*s,0,0,7);g.fill();g.fillStyle='#ffd35a';g.beginPath();g.arc(p.sx,y-6*s,6*s,0,7);g.fill()}});
 for(const c of C.cs)add(c.x,c.y,p=>cDrawRacer(g,c,p,cam),c.me);
 for(const f of C.fx)add(f.x,f.y,p=>{g.globalAlpha=Math.min(1,f.t*2)*(f.dust?.5:f.fl?.8:1);if(f.dust){const r=(10+(.6-f.t)*26)*p.s;g.drawImage(cPuff(f.c),p.sx-r*1.3,p.sy-f.h*p.s-r*.8,r*2.6,r*1.6)}else{g.fillStyle=f.c;g.beginPath();g.arc(p.sx,p.sy-f.h*p.s,(f.fl?4+f.t*14:5)*p.s,0,7);g.fill()}g.globalAlpha=1});
 L.sort((a,b)=>b[0].z-a[0].z);for(const [p,f] of L)f(p);g.restore();
 if(me.bt>0||me.peg>0){const k=Math.min(1,(me.bt||me.peg)*2);g.strokeStyle=`rgba(255,255,255,${.35*k})`;g.lineWidth=3;g.beginPath();for(let i=0;i<16;i++){const a=rnd(0,2*Math.PI),r0=rnd(380,460),r1=r0+rnd(140,260),cx=CRW/2,cy=CHY+60;g.moveTo(cx+Math.cos(a)*r0*1.5,cy+Math.sin(a)*r0);g.lineTo(cx+Math.cos(a)*r1*1.5,cy+Math.sin(a)*r1)}g.stroke()}
 if(C.flash>0){g.fillStyle=`rgba(220,235,255,${C.flash*.55})`;g.fillRect(0,0,CRW,CRH)}
 cHUD(g)}
function cHUD(g){const me=C.me,rk=cRank(),r=rk.indexOf(me)+1,t=C.t3;g.textAlign='left';
 // objet
 g.fillStyle='rgba(10,20,40,.88)';g.strokeStyle='#d8b04a';g.lineWidth=3;g.beginPath();g.roundRect(24,20,104,104,14);g.fill();g.stroke();
 const ik=me.roll>0?Object.keys(CIT)[(C.t*14|0)%8]:me.item;if(ik){const im=ci('it_'+ik);if(im)g.drawImage(im,30,26,92,92);else{g.font='58px serif';g.textAlign='center';g.fillStyle='#fff';g.fillText(CIT[ik].e,76,95);g.textAlign='left'}
  if(!me.roll&&me.item){g.font='bold 15px sans-serif';g.fillStyle='#ffd35a';g.fillText(CIT[ik].n+' · ↑ ou E',138,52)}}
 // place, tour, temps
 g.textAlign='right';g.font='bold 76px serif';g.lineWidth=6;g.strokeStyle='#000a';const pl=r+(r==1?'er':'e');g.strokeText(pl,CRW-110,92);g.fillStyle=r==1?'#ffd35a':'#fff';g.fillText(pl,CRW-110,92);
 g.font='bold 26px sans-serif';g.strokeText('/ '+CNB,CRW-30,92);g.fillStyle='#fff';g.fillText('/ '+CNB,CRW-30,92);
 g.font='bold 22px sans-serif';const lt=`Tour ${cClamp(me.lap,1,CLAPS)} / ${CLAPS}`,tt=Math.max(0,me.fin||C.t).toFixed(1)+' s';g.strokeText(lt,CRW-30,128);g.fillText(lt,CRW-30,128);g.strokeText(tt,CRW-30,156);g.fillText(tt,CRW-30,156);
 // classement
 g.textAlign='left';g.font='bold 15px sans-serif';rk.forEach((c,i)=>{const y=170+i*24;g.fillStyle=c.me?'rgba(255,211,90,.85)':'rgba(10,20,40,.55)';g.fillRect(24,y-17,170,22);g.fillStyle=c.col;g.fillRect(24,y-17,6,22);g.fillStyle=c.me?'#1b1b1b':'#fff';g.fillText((i+1)+'. '+c.n.slice(0,16),36,y)});
 // drachmes et élan
 g.font='bold 24px sans-serif';g.fillStyle='#ffd35a';g.strokeStyle='#000a';g.lineWidth=5;const dt=`🪙 ${me.coins} / 10`;g.strokeText(dt,CRW-200,CRH-30);g.fillText(dt,CRW-200,CRH-30);
 if(me.dr){const f=Math.min(1,me.dc/2.1);g.fillStyle='rgba(0,0,0,.5)';g.fillRect(CRW/2-120,CRH-40,240,14);g.fillStyle=me.dc>=2.1?'#c77dff':me.dc>=1.2?'#ffa53a':me.dc>=.55?'#6fc3ff':'#ccc';g.fillRect(CRW/2-120,CRH-40,240*f,14);g.font='bold 14px sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText('Élan',CRW/2,CRH-46)}
 // mini-carte
 {const W=210,H=150,x0=20,y0=CRH-H-20,sc=Math.min((W-20)/(t.wd-1800),(H-20)/(t.ht-1800)),ox=t.org[0]+900,oy=t.org[1]+900,mx=x=>x0+10+(x-ox)*sc,my=y=>y0+10+(y-oy)*sc;
  g.fillStyle='rgba(10,20,40,.55)';g.beginPath();g.roundRect(x0,y0,W,H,10);g.fill();g.strokeStyle='#e9dcc0';g.lineWidth=4;g.beginPath();for(let i=0;i<=t.N;i+=4){const j=i%t.N;i?g.lineTo(mx(t.X[j]),my(t.Y[j])):g.moveTo(mx(t.X[j]),my(t.Y[j]))}g.closePath();g.stroke();
  for(const c of C.cs.slice().sort((a,b)=>a.me-b.me)){g.fillStyle=c.col;g.strokeStyle=c.me?'#ffd35a':'#000';g.lineWidth=c.me?3:1;g.beginPath();g.arc(mx(c.x),my(c.y),c.me?6:4.5,0,7);g.fill();g.stroke()}}
 // départ
 g.textAlign='center';if(C.t<0){const n=Math.ceil(-C.t);if(n<=3){g.font='bold 150px serif';g.lineWidth=10;g.strokeStyle='#000a';g.strokeText(n,CRW/2,CHY+40);g.fillStyle='#ffd35a';g.fillText(n,CRW/2,CHY+40)}}
 else if(C.t<.9){g.font='bold 120px serif';g.lineWidth=10;g.strokeStyle='#000a';g.strokeText('Partez !',CRW/2,CHY+30);g.fillStyle='#fff';g.fillText('Partez !',CRW/2,CHY+30)}
 if(me.lap>1&&me.lap<=CLAPS&&me.lapT!==me.lap){me.lapT=me.lap;me.lapS=C.t}if(me.lapS&&C.t-me.lapS<1.6&&!me.fin){g.font='bold 54px serif';g.lineWidth=8;g.strokeStyle='#000a';const s=me.lap==CLAPS?'Dernier tour !':'Tour '+me.lap;g.strokeText(s,CRW/2,200);g.fillStyle='#ffd35a';g.fillText(s,CRW/2,200)}
 if(me.fin&&!C.over){g.font='bold 64px serif';g.lineWidth=8;g.strokeStyle='#000a';const s='Arrivée ! '+me.rank+(me.rank==1?'er':'e');g.strokeText(s,CRW/2,220);g.fillStyle='#ffd35a';g.fillText(s,CRW/2,220)}
 if(C.msg){g.font='bold 24px sans-serif';const w=g.measureText(C.msg[0]).width+40;g.fillStyle='rgba(0,0,0,.6)';g.fillRect(CRW/2-w/2,CHY-110,w,42);g.fillStyle='#ffd35a';g.fillText(C.msg[0],CRW/2,CHY-81)}}
function cBar(){const e=$('#cbar');if(!e)return;if(C&&C.over){const r=C.rk,rk=cRank();e.innerHTML=`<p><b>${r==1?'Victoire ! La foule vous porte en triomphe.':r+'<sup>e</sup> place sur '+CNB+'.'}</b> Temps : ${C.me.fin.toFixed(1)} s · ${C.me.coins} drachme${C.me.coins>1?'s':''}. ${eloTxt('char')} ${mgGainTxt('char',C.gain)}</p>
 <p class="sub">${rk.slice(0,3).map((c,i)=>`${['🥇','🥈','🥉'][i]} ${esc(c.n)}`).join(' · ')}</p><div class="acts"><button class="up" data-chr="again">Nouvelle course</button><button class="mini" data-chr="quit">Retour à l’Agora</button></div>`}
 else e.innerHTML=`<p class="sub">← → / Q D : diriger · ↓ / S : freiner · Espace / Maj : déraper (tenez-le dans les virages, relâchez pour l’élan) · ↑ / E : utiliser l’objet. L’attelage accélère tout seul.</p>`}
function charsOpen(){closeM();charsNew();cImgList(C.t3).forEach(ci);let el=$('#chr');if(!el){el=document.createElement('div');el.id='chr';document.body.appendChild(el)}
 el.innerHTML=`<div class="dhead"><h2>La course de chars</h2><span class="sub">${esc(C.t3.T.n)} · ${CLAPS} tours · ${CNB} attelages</span><button class="mini" data-chr="quit">Quitter</button></div>
 <div class="crv"><canvas id="csky" width="${CRW}" height="${CRH}"></canvas><canvas id="cgl" width="${CRW}" height="${CRH}"></canvas><canvas id="ccv" width="${CRW}" height="${CRH}"></canvas></div><div class="dbar" id="cbar"></div>`;
 try{cGL=cGLInit($('#cgl'))}catch(e){console.warn(e);cGL=null}
 cBar();const g=++cGen;let last=performance.now(),acc=0;const f=now=>{if(g!==cGen||!C||!$('#chr'))return;const dt=Math.min(.05,(now-last)/1000);last=now;if(!document.hidden){acc+=dt;while(acc>=1/240){cStep(1/240);acc-=1/240}cAudUpd(dt)}charsDraw();if(!C.over||C.t-C.me.fin<12)requestAnimationFrame(f);else cAudStop()};cAudStart();requestAnimationFrame(f)}
function cMini(k){const t=cTrkB(k),ox=t.org[0]+900,oy=t.org[1]+900,sc=Math.min(150/(t.wd-1800),100/(t.ht-1800));let d='';for(let i=0;i<t.N;i+=6)d+=(i?'L':'M')+((t.X[i]-ox)*sc+5).toFixed(1)+' '+((t.Y[i]-oy)*sc+5).toFixed(1);
 return `<svg viewBox="0 0 160 110" class="chmini"><path d="${d}Z" fill="none" stroke="#e9dcc0" stroke-width="6" stroke-linejoin="round"/><path d="${d}Z" fill="none" stroke="#b8322a" stroke-width="1.5" stroke-dasharray="4 4"/></svg>`}
function charView(){const P=cP(),win=P.n?Math.round(P.w/P.n*100):0;return ['La course de chars',`<div class="dlob"><div class="dtier" style="--tc:#ffd35a"><div class="chmed">${IMG(A('ic_char')?'ic_char':'u_char','')}</div>
 <div><p>🏆 <b>${P.w}</b> victoire${P.w>1?'s':''} sur ${P.n} course${P.n>1?'s':''}${P.n?` (${win} %)`:''} · ${P.pod} podium${P.pod>1?'s':''} · ${eloTxt('char')} ${mgRankTxt('char')}</p><p>${mgNextTxt('char')}</p><p class="sub">Gains de base : 1er ${mgG('char',1)} or · 2e ${mgG('char',.65)} · 3e ${mgG('char',.45)} · 4e ${mgG('char',.3)}… Les autres auriges s’adaptent à votre Elo.</p></div>
 <button class="up dbtn g" data-chr="go">Lancer la course</button></div>
 <h3>Circuit</h3><div class="chtrk">${CTRK.map(T=>`<button class="${P.trk==T.k?'sel':''}" data-chtrk="${T.k}">${cMini(T.k)}<b>${T.n}</b><span class="sub">${T.d}</span><span>${P.bt[T.k]?'Record : <b>'+P.bt[T.k].toFixed(1)+' s</b>':'Pas encore couru'}</span></button>`).join('')}</div>
 <h3>Vos couleurs</h3><div class="chteam">${CTEAM.map(([k,c],i)=>`<button class="${P.team==i?'sel':''}" data-chteam="${i}" title="${k}" style="--c:${c}"></button>`).join('')}</div>
 <h3>Comment gagner</h3><div class="chtips"><div><b>Dérapage</b><span>Tenez Espace dans un virage : l’élan se charge (bleu, orange, pourpre). Relâchez pour une accélération.</span></div><div><b>Offrandes</b><span>Passez sur les urnes dorées pour recevoir un objet. Plus vous êtes loin, plus les dieux vous aident.</span></div><div><b>Drachmes</b><span>Chaque pièce donne +1,2 % de vitesse (10 au plus). Un choc en fait perdre 2.</span></div><div><b>Dalles d’Hermès</b><span>Les dalles dorées sur la piste donnent un élan. Évitez l’herbe : elle freine.</span></div></div>
 <div class="chits">${Object.entries(CIT).map(([k,o])=>`<span title="${esc(o.d)}">${cIco(k)||o.e} ${o.n}</span>`).join('')}</div>
 <p class="sub">Commandes : ← → / Q D diriger · ↓ / S freiner · Espace / Maj déraper · ↑ / E objet. L’attelage accélère tout seul.</p>
 <div class="acts"><button class="mini" data-mg="menu">Autres jeux</button></div></div>`]}
if(typeof document!='undefined'){
 const km={ArrowLeft:'L',KeyQ:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',ArrowDown:'B',KeyS:'B',Space:'D',ShiftLeft:'D',ShiftRight:'D',ArrowUp:'I',KeyE:'I',KeyZ:'I',KeyW:'I',KeyX:'I',Enter:'I'};
 const kh=v=>e=>{if(!$('#chr')||!km[e.code])return;e.preventDefault();e.stopImmediatePropagation();cKeys[km[e.code]]=v};
 document.addEventListener('keydown',kh(true),true);document.addEventListener('keyup',kh(false),true);window.addEventListener('blur',()=>{for(const k in cKeys)cKeys[k]=false});
 document.addEventListener('click',e=>{const x=e.target.closest('[data-chr],[data-chtrk],[data-chteam]');if(!x)return;
  if(x.dataset.chtrk){cP().trk=x.dataset.chtrk;saveW();return renderM()}if(x.dataset.chteam){cP().team=+x.dataset.chteam;saveW();return renderM()}
  const k=x.dataset.chr;if(k=='go'||k=='again')return charsOpen();if(k=='quit'){cAudStop();cGen++;C=null;const el=$('#chr');if(el)el.remove();mg.k='char';openM('jeux')}})}
