// La barre rapide dans le sac : glisser-déposer à la souris ; au doigt, un objet puis une case (ou deux cases pour échanger).
import {ITEMS} from './data.js';
import {fx} from './snd.js';
import * as g from './game.js';
export const tenable=k=>!!k&&!!(ITEMS[k].t||ITEMS[k].eat);
let de=null; // case choisie, en attente d'un objet ou d'une autre case
export const oublie=()=>{de=null};
const non=k=>{fx('no');g.G.ui.toast(`${ITEMS[k].n} ne se tient pas en main`,'mal')};
// après un changement, la main suit la case en cours
const suite=()=>{const s=g.S,k=s.bar[s.sel];g.tiens(k&&s.inv[k]?k:null);de=null;fx('ui');g.G.ui.dirty=1};
export function mets(k,i){const b=g.S.bar;if(!tenable(k))return non(k);const j=b.indexOf(k);if(j==i){de=null;return}if(j>=0)b[j]=b[i];b[i]=k;suite()}
export function echange(i,j){const b=g.S.bar;[b[i],b[j]]=[b[j],b[i]];suite()}
export function vide(i){if(!g.S.bar[i]){de=null;return}g.S.bar[i]=null;suite()}
// clic ou toucher sur une case ; rend vrai si l'objet choisi a été rangé
export function touche(i,k){if(k&&tenable(k)){mets(k,i);return true}if(de==null)de=i;else if(de==i)de=null;else echange(de,i);fx('ui');return false}
// clic sur un objet alors qu'une case attend
export function recoit(k){if(de==null||!tenable(k))return false;mets(k,de);return true}
export function rangee(ic,k){const s=g.S,p=tenable(k);return`<div class="rapide${p?' att':''}"><h4>Barre rapide <small>${p?`choisis une case pour ${ITEMS[k].n.toLowerCase()}`:de!=null?s.bar[de]?'choisis une autre case pour échanger':'choisis un objet du sac':g.G.tac?'touche un objet, puis une case':'glisse un objet, ou survole-le et tape 1 à 8'}</small>${de!=null&&s.bar[de]?`<button class="ghost" data-videc="${de}">Vider</button>`:''}</h4><div>${s.bar.map((q,i)=>`<button data-case="${i}" class="${de==i?'on':''}${q&&!s.inv[q]?' vide':''}" title="${q?ITEMS[q].n:'Case vide'}"><small>${i+1}</small>${q?ic(q):''}</button>`).join('')}</div></div>`}
// souris : on prend un objet du sac ou une case, on le lâche sur une case ; une case lâchée ailleurs se vide
export function glisse(zone,ic){let d=null;const cible=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest?.('[data-case]'),fin=()=>{d?.f?.remove();document.querySelector('.rapide .sur')?.classList.remove('sur');d=null};
 zone.addEventListener('dragstart',e=>e.preventDefault());
 zone.addEventListener('contextmenu',e=>{const c=e.target.closest('[data-case]');if(c){e.preventDefault();if(!g.G.tac)vide(+c.dataset.case)}});
 zone.addEventListener('pointerdown',e=>{if(e.pointerType=='touch'||e.button)return;const c=e.target.closest('.rapide [data-case]'),o=!c&&document.querySelector('.rapide')&&e.target.closest('[data-it]'),k=c?g.S.bar[c.dataset.case]:o?.dataset.it;if(k)d={k,i:c?+c.dataset.case:null,x:e.clientX,y:e.clientY}});
 addEventListener('pointermove',e=>{if(!d)return;if(!d.f){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<7)return;d.f=document.createElement('div');d.f.className='gliss';d.f.innerHTML=ic(d.k);document.body.append(d.f)}d.f.style.transform=`translate(${e.clientX-28}px,${e.clientY-28}px)`;const c=cible(e),s=document.querySelector('.rapide .sur');if(s!=c){s?.classList.remove('sur');c?.classList.add('sur')}});
 addEventListener('pointerup',e=>{if(!d)return;const o=d,c=o.f&&cible(e);fin();if(!o.f)return;const bloque=v=>{v.stopPropagation();v.preventDefault()};addEventListener('click',bloque,{capture:true,once:true});setTimeout(()=>removeEventListener('click',bloque,true),0);
  if(c){const i=+c.dataset.case;if(o.i==null)mets(o.k,i);else if(o.i!=i)echange(o.i,i)}else if(o.i!=null)vide(o.i)});
 addEventListener('pointercancel',fin);addEventListener('blur',fin)}
