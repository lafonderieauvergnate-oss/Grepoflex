// Commandes tactiles : un manche à gauche, la vue à droite, des boutons sous le pouce.
import {fx} from './snd.js';
const $=s=>document.querySelector(s);
const I={Space:'M12 20V5M5 12l7-7 7 7',KeyC:'M20 12a8 8 0 1 1-3-6.2M20 3v5h-5',KeyE:'M8 12V6a1.6 1.6 0 0 1 3.2 0v5V4.6a1.6 1.6 0 0 1 3.2 0V11V6.4a1.6 1.6 0 0 1 3.2 0V14c0 4-2.4 6.6-6 6.6-3 0-4.4-1.4-6.4-5L4 13.2a1.5 1.5 0 0 1 2.5-1.5z',KeyF:'M12 3.5s6 6.7 6 11a6 6 0 0 1-12 0c0-4.3 6-11 6-11z',KeyI:'M5 9h14l1 11H4zM8.5 9a3.5 3.5 0 0 1 7 0',KeyB:'M4 20l9-9M11 5l8 8 2-2-8-8zM11 5L9.5 8.5',KeyM:'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',troupe:'M6 21V3M6 4h12l-3 4 3 4H6',Escape:'M4 7h16M4 12h16M4 17h16',KeyR:'M4 12a8 8 0 0 1 14-5.3M18 3v4h-4M20 12a8 8 0 0 1-14 5.3M6 21v-4h4',KeyT:'M12 3a9 9 0 1 0 0 18c1.6 0 2-1 1.5-2.2-.6-1.5.3-2.8 2-2.8H18a3 3 0 0 0 3-3c0-5.5-4-10-9-10zM7.5 11v.1M11 7v.1M15.5 8v.1',KeyX:'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',annule:'M5 5l14 14M19 5L5 19',Frappe:'M14 4h6v6L9 21l-6 0 0-6zM12 6l6 6'};
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>`,bt=(k,n,c='')=>`<button data-k="${k}" class="${c}">${svg(k=='Escape'&&/ann/.test(c)?'annule':k)}<span>${n}</span></button>`;
export const NOMS={KeyE:'Agir',Frappe:'Frapper',KeyJ:'Troupe, Au travail',KeyG:'Troupe, Suivez-moi',KeyH:'Troupe, Tenez',KeyV:'Troupe, À l\'attaque',KeyC:'Roulade',KeyF:'Boire',KeyR:'Tourner',KeyT:'Couleur',KeyX:'Démolir',Space:'Saut',KeyI:'Sac',KeyB:'Bâtir',KeyM:'Carte',Vise:'Viser'};
// api : {G,appui,relache,regarde,icone,libre}
// petites secousses : coups, dégâts, boutons
let vib=true;export const vibreOk=()=>typeof navigator.vibrate=='function',vibreRegle=v=>{vib=v},vibre=ms=>{if(vib&&document.body.classList.contains('tac'))try{navigator.vibrate?.(ms)}catch(e){}};
// api : voir plus bas
export function tactile(api){const {G}=api,t=$('#tac');
 t.innerHTML=`<div id="zj"><div id="man"><i></i><b></b></div></div><div id="zv"></div><p id="gm" class="gui" hidden>Pose ton pouce ici pour marcher</p><p id="gv" class="gui" hidden>Glisse ici pour regarder autour</p><div id="th">${bt('KeyI','Sac')}${bt('KeyB','Bâtir')}${bt('KeyM','Carte')}${bt('troupe','Troupe')}${bt('Escape','Pause')}</div><div id="tt" hidden>${bt('KeyG','Suivez-moi')}${bt('KeyH','Tenez')}${bt('KeyV','À l\'attaque')}${bt('KeyJ','Au travail')}</div>
 <div id="tb">${bt('Frappe','Frapper','gros')}${bt('KeyE','Agir','moy agir')}${bt('Space','Saut','moy saut')}${bt('KeyC','Roulade','pet roul')}${bt('KeyF','Boire','pet boire')}${bt('KeyR','Tourner','pet tour')}${bt('KeyT','Couleur','pet coul')}${bt('KeyX','Retirer','pet reti')}${bt('Escape','Terminer','moy ann')}</div>`;
 for(const [k,p]of[['KeyG','M12 5a3 3 0 1 0 0 .1M6 21c0-5 2.5-8 6-8s6 3 6 8'],['KeyH','M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'],['KeyV','M4 20L17 7M13 4h7v7M4 15l5 5'],['KeyJ','M4 20l9-9M11 5l8 8 2-2-8-8z']])t.querySelector(`#tt [data-k=${k}] path`).setAttribute('d',p);
 // manche : il se pose là où le pouce touche ; poussé au bout, on court
 const zj=$('#zj'),man=$('#man'),st=man.firstElementChild;let jp=null,jx=0,jy=0,sy=0,ver=false;const libre=()=>{ver=false;man.classList.remove('ver','pret')};
 const manche=e=>{const R=52;let x=e.clientX-jx,y=e.clientY-jy;const d=Math.hypot(x,y),m=Math.min(1,d/R);if(d>R*1.7){jx=e.clientX-x/d*R*1.7;jy=e.clientY-y/d*R*1.7}const a=d?x/d*m:0,b=d?y/d*m:0;st.style.transform=`translate(${a*R}px,${b*R}px)`;const mort=m<.18,c=d>R*1.25;G.joy=mort?null:{x:a,y:-b,m};if(!!G.keys.ShiftLeft!=c)G.keys.ShiftLeft=c?1:0;man.classList.toggle('court',c);
  // pouce poussé très haut : la course se verrouille quand on lâche
  const pr=c&&sy-e.clientY>Math.min(150,innerHeight*.3)&&Math.abs(a)<.6;if(pr&&!man.classList.contains('pret'))vibre(18);man.classList.toggle('pret',pr);if(m>.5)vu('gm')};
 zj.addEventListener('pointerdown',e=>{if(jp!=null)return;e.preventDefault();libre();jp=e.pointerId;zj.setPointerCapture(jp);jx=e.clientX;jy=sy=e.clientY;man.style.left=jx+'px';man.style.top=jy+'px';man.classList.add('on');manche(e)});
 zj.addEventListener('pointermove',e=>{if(e.pointerId==jp)manche(e)});const lj=e=>{if(e&&(jp==null||e.pointerId!=jp))return;const v=e?.type=='pointerup'&&man.classList.contains('pret');libre();jp=null;G.joy=v?{x:0,y:1,m:1}:null;G.keys.ShiftLeft=v?1:0;ver=v;man.classList.remove('on','court');man.classList.toggle('ver',v);man.style.left=man.style.top='';st.style.transform=''};for(const n of['pointerup','pointercancel','lostpointercapture'])zj.addEventListener(n,lj);
 // toucher bref, sans glisser : on désigne quelqu'un, ou l'endroit où bâtir
 const bref=z=>{let o=null;z.addEventListener('pointerdown',e=>{o=o?{non:1}:{id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()};if(o.non)setTimeout(()=>o=null,400)});z.addEventListener('pointerup',e=>{const q=o;if(!q||q.non||q.id!=e.pointerId)return;o=null;if(performance.now()-q.t<320&&Math.hypot(e.clientX-q.x,e.clientY-q.y)<14)api.touche(q.x,q.y)});z.addEventListener('pointercancel',()=>o=null)};bref(zj);
 // vue : un doigt tourne, deux doigts rapprochent
 const zv=$('#zv'),D=new Map();let ec=0,dep=0;const vue=(e,o)=>{const x=e.clientX-o.x,y=e.clientY-o.y;o.x=e.clientX;o.y=e.clientY;G.vueT=performance.now();dep+=Math.abs(x);if(dep>120)vu('gv');api.regarde(x*2.7,y*2.1)};
 zv.addEventListener('pointerdown',e=>{e.preventDefault();zv.setPointerCapture(e.pointerId);D.set(e.pointerId,{x:e.clientX,y:e.clientY});ec=0});
 zv.addEventListener('pointermove',e=>{const o=D.get(e.pointerId);if(!o)return;if(D.size==2){o.x=e.clientX;o.y=e.clientY;const [a,b]=[...D.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(ec)G.cam.d=Math.max(2.5,Math.min(8,G.cam.d*ec/d));ec=d}else vue(e,o)});for(const n of['pointerup','pointercancel','lostpointercapture'])zv.addEventListener(n,e=>{D.delete(e.pointerId);ec=0});bref(zv);
 // boutons ; glisser depuis « Frapper » tourne aussi la vue
 const ordres=v=>{$('#tt').hidden=!v;document.body.classList.toggle('t-ordres',v)};
 const B=new Map(),fin=e=>{const o=B.get(e.pointerId);if(!o)return;B.delete(e.pointerId);o.b.classList.remove('ap');clearInterval(o.rep);clearTimeout(o.zo);if(o.tir){G.tend=0;setTimeout(()=>{if(!G.tend)G.zoom=0},700)}api.relache(o.k)};
 t.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();const k=b.dataset.k;if(k=='troupe'){ordres($('#tt').hidden);fx('ui');return}
  vibre(8);if(b.closest('#tt'))ordres(false);if(ver&&k=='Frappe')lj();b.setPointerCapture(e.pointerId);const o={b,k,x:e.clientX,y:e.clientY};B.set(e.pointerId,o);b.classList.add('ap');
  // arc et fronde : tenir vise, lâcher tire. « Agir » tenu ramasse à la suite
  if(k=='Frappe'&&document.body.classList.contains('t-arc')){o.tir=1;G.tend=1;o.zo=setTimeout(()=>{if(G.tend)G.zoom=1},160)}if(k=='KeyE')o.rep=setInterval(()=>api.encore(),380);api.appui(k)});
 t.addEventListener('pointermove',e=>{const o=B.get(e.pointerId);if(o&&o.k=='Frappe')vue(e,o)});for(const n of['pointerup','pointercancel','lostpointercapture'])t.addEventListener(n,fin);
 // un toucher qui ouvre une fenêtre ne doit pas cliquer aussi sur ce qui vient d'apparaître dessous
 let ici=false;addEventListener('pointerdown',e=>{ici=!!e.target.closest?.('#tac,#prompt,#troop')},true);addEventListener('click',e=>{if(ici&&e.isTrusted&&!e.target.closest('#tac,#prompt')){e.stopPropagation();e.preventDefault()}ici=false},true);
 t.addEventListener('contextmenu',e=>e.preventDefault());$('#prompt').addEventListener('pointerdown',e=>{if(!document.body.classList.contains('tac')||G.build)return;e.preventDefault();api.appui('KeyE');api.relache('KeyE')});
 // premiers pas : deux repères, qui disparaissent dès qu'on a compris
 let G1={};try{G1=JSON.parse(localStorage.getItem('ophioussa_guide'))||{}}catch(e){}for(const k of['gm','gv'])$('#'+k).hidden=!!G1[k];function vu(k){if(G1[k])return;G1[k]=1;$('#'+k).classList.add('ok');setTimeout(()=>$('#'+k).hidden=true,500);try{localStorage.setItem('ophioussa_guide',JSON.stringify(G1))}catch(e){}}
 return{lache(){lj();for(const o of B.values()){o.b.classList.remove('ap');clearInterval(o.rep);clearTimeout(o.zo)}B.clear();D.clear();G.zoom=0;G.tend=0;ordres(false)},
  // à chaque image d'interface : ne montrer que ce qui sert
  maj(e){const c=document.body.classList;for(const k in e)c.toggle('t-'+k,!!e[k]);const f=t.querySelector('.gros'),i=e.batit?'':api.icone()||'';if(f.i!==i){f.i=i;f.firstElementChild.outerHTML=i?`<img src="${i}" alt="" draggable="false">`:svg('Frappe')}const n=e.batit?'Poser':e.arc?'Tirer':'Frapper';if(f.n!=n){f.n=n;f.lastElementChild.textContent=n}if(!e.arc&&G.zoom){G.zoom=0;G.tend=0}}}}
