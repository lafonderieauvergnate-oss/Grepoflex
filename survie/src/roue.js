// La roue des ordres. Tenue : la souris choisit, on relâche. Clic bref : elle reste ouverte, on clique pour donner l'ordre.
// Elle s'adresse à toute la troupe ; la molette, le clic droit ou un chiffre choisissent un seul compagnon.
import {APT} from './data.js';
import {H,inLake} from './world.js';
import {nomDe} from './elevage.js';
import {fx} from './snd.js';
import * as g from './game.js';
const $=q=>document.querySelector(q),esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const D={att:'M5 5l9 9M14 5h5v5M19 5L8 16M5 13l6 6M5 19l3-3',la:'M12 21s6-6.2 6-11a6 6 0 10-12 0c0 4.8 6 11 6 11zM12 12a2 2 0 100-4 2 2 0 000 4z',garder:'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z',suivre:'M9 7a3 3 0 106 0 3 3 0 00-6 0M5 21c0-5 3-8 7-8s7 3 7 8',recolter:'M4 20l9-9M9 5c4-2 8 0 11 4l-3 1-3-3-3 1z',pas:'M8 12V6a2 2 0 014 0v5M12 6a2 2 0 014 0v7c0 5-2 8-5 8s-5-2-7-6c-1-2 1-3 2-2l2 2'};
const RI=62,RE=172,N=6,pt=(r,a)=>[(r*Math.sin(a)).toFixed(1),(-r*Math.cos(a)).toFixed(1)];
let choix=[],vx=0,vy=0,sel=-1,cible=null,seul=null,lieu=null,gens=[],qui=0,t0=0,change=0;
export const R={on:0,fixe:0};const VUS=8;
// l'heure du geste, pas celle de l'image : un clic bref le reste sur une machine lente
const instant=()=>window.event?.timeStamp||performance.now();
const libres=()=>g.allies().filter(a=>!(a.down>0)&&a!==g.G.mount);
const bat=a=>a.d.dmg&&!a.d.prey&&!a.jeune;
function dessine(){const E=$('#roue');let h=`<svg viewBox="-180 -180 360 360"><circle r="58"/>`;for(let i=0;i<N;i++){const a=(i-.5)*Math.PI/3+.025,b=(i+.5)*Math.PI/3-.025,p=[pt(RE,a),pt(RE,b),pt(RI,b),pt(RI,a)];h+=`<path data-i="${i}" class="${choix[i].non?'non':''}" d="M${p[0]}A${RE} ${RE} 0 0 1 ${p[1]}L${p[2]}A${RI} ${RI} 0 0 0 ${p[3]}Z"/>`}
 h+='</svg>'+choix.map((c,i)=>{const [x,y]=pt(119,i*Math.PI/3);return`<div data-i="${i}" class="${c.non?'non':''}" style="left:calc(50% + ${x}px);top:calc(50% + ${y}px)"><svg viewBox="0 0 24 24"><path d="${D[c.k]}"/></svg><b>${esc(c.t)}</b></div>`}).join('')+'<p></p><nav></nav>';E.innerHTML=h;montre()}
// les portraits : « Tous » reste en tête, les compagnons défilent derrière quand ils sont plus de sept
const debut=()=>Math.max(0,Math.min(qui-4,gens.length-VUS+1));
function rangee(){const n=gens.length,d=debut(),c=(i,k,h,t)=>`<span class="${i==qui?'on':''}"><kbd>${k}</kbd>${h}<em>${esc(t)}</em></span>`;return n<2?'':c(0,1,'<b>Tous</b>','')+gens.slice(d,d+VUS-1).map((e,i)=>c(d+i+1,i+2,R.face(e.k),e.nm)).join('')+`<small>${n>=VUS?`${n} compagnons. `:''}Molette ou clic droit : choisir à qui</small>`}
function montre(){const E=$('#roue');for(const e of E.querySelectorAll('[data-i]'))e.classList.toggle('on',+e.dataset.i==sel);const n=libres().length,c=choix[sel];E.querySelector('p').innerHTML=c?.non?`<small>${esc(c.non)}</small>`:`<b>${esc(seul?seul.nm:n>1?'Toute la troupe':libres()[0]?.nm||'')}</b><small>${c?R.fixe?'Clique':'Relâche':'Choisis'}</small>`;E.querySelector('nav').innerHTML=rangee()}
// à qui l'on s'adresse : 0 pour tous
export function vise(i){if(!R.on||i<0||i>gens.length||gens.length<2)return;qui=i;seul=i?gens[i-1]:null;g.G.elu=seul;change=1;compose();dessine();fx('ui')}
export const tourne=d=>vise((qui+d+gens.length+1)%(gens.length+1));
export const chiffre=n=>vise(n==1?0:debut()+n-1);
export function ouvre(){if(R.on)return;if(!libres().length){fx('no');g.G.ui.toast('Tu n\'as personne à qui donner des ordres');return}
 const t=g.regarde(75),e=t.e;seul=null;qui=0;change=0;t0=instant();R.fixe=0;gens=libres();
 // celui qu'on regarde passe en tête : un cran de molette suffit
 if(gens.includes(e))gens=[e,...gens.filter(a=>a!==e)];cible=e&&(e.fac=='wild'||e.fac=='bandit')&&!e.ko?e:null;
 lieu=(cible||t.sol)&&!g.G.sous&&H(t.x,t.z)>.3&&!inLake(t.x,t.z)?{x:t.x,z:t.z}:null;compose();
 vx=vy=0;sel=-1;R.on=1;g.detend();g.G.mouse=0;g.G.ordre=cible;$('#roue').hidden=false;document.body.classList.add('roue');dessine();fx('ui')}
function compose(){const L=seul?[seul]:libres(),forts=L.filter(bat),paix=forts.length&&forts.every(a=>a.pas);
 choix=[{k:'att',t:cible?'Attaquer '+nomDe(cible).toLowerCase():'Attaquer',non:!forts.length?'Personne ici ne sait se battre':cible?'':'Regarde un ennemi ou une bête, puis rouvre la roue'},
  {k:'la',t:'Aller là-bas',non:lieu?'':'Regarde un endroit au sol, puis rouvre la roue'},{k:'garder',t:'Rester ici'},{k:'suivre',t:seul?'Me suivre':'Tous avec moi'},
  {k:'recolter',t:'Travailler',non:L.some(a=>APT[a.k]&&!a.jeune)?'':'Personne ici n\'a de métier'},{k:'pas',t:paix?'Se battre':'Rester passif',non:forts.length?'':'Personne ici ne sait se battre'}]}
// touche relâchée : un clic bref, ou un compagnon choisi sans ordre, laisse la roue ouverte
export function relache(){if(!R.on||R.fixe)return;if(sel<0&&(change||instant()-t0<300)){R.fixe=1;montre();return}ferme(1)}
export function bouge(x,y){vx+=x;vy+=y;const l=Math.hypot(vx,vy);if(l>95){vx*=95/l;vy*=95/l}const n=l<26?-1:Math.round(Math.atan2(vx,-vy)/(Math.PI/3)+N)%N;if(n!=sel){sel=n;if(n>=0)fx('ui');montre()}}
export function ferme(valide){if(!R.on)return;R.on=R.fixe=0;g.G.elu=null;$('#roue').hidden=true;document.body.classList.remove('roue');const c=valide&&choix[sel];if(!c||c.non){g.G.ordre=null;if(c){fx('no');g.G.ui.toast(c.non)}return}
 if(c.k!='att')g.G.ordre=null;if(seul&&(seul.dead||seul.gone||seul.down>0)){fx('no');g.G.ui.toast(`${seul.nm} ne peut plus obéir`);return}const dit=t=>g.G.ui.toast(`${seul.nm} ${t}`);
 if(c.k=='att')g.orderAttack(cible,seul);
 else if(c.k=='la'){g.ordreLa(lieu,seul);if(seul)dit('y va')}
 else if(c.k=='pas'){const L=(seul?[seul]:libres()).filter(bat),v=L.every(a=>a.pas)?0:1;for(const a of L){a.pas=v;if(v)a.foe=null}fx('order');g.G.ui.dirty=1;g.G.ui.toast(`${seul?seul.nm:'Ta troupe'} ${v?'ne se bat plus':'se bat de nouveau'}`)}
 else{g.order(c.k,seul||undefined);if(seul)dit({garder:'reste ici',suivre:'te suit',recolter:'se met au travail'}[c.k])}}
