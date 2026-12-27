// Touches modifiables. Le jeu raisonne en codes « maison » (ceux d'origine) ; ici on traduit la vraie touche vers eux.
import {NOMS} from './tactile.js';
const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
// disposition : devinée par la langue, puis corrigée dès qu'on tape
const AZ={KeyQ:'A',KeyA:'Q',KeyW:'Z',KeyZ:'W',KeyM:',',Semicolon:'M',Comma:';',Period:':',Slash:'!',Minus:')',Equal:'=',BracketLeft:'^',BracketRight:'$',Quote:'ù',Backslash:'*',IntlBackslash:'<',Backquote:'²'};
let az=/^fr(-FR|-BE)?$/i.test(navigator.language||''),vu={};try{vu=JSON.parse(LS('ophioussa_clavier')||'{}')||{}}catch(e){}
if(vu.KeyQ||vu.KeyW||vu.KeyA||vu.Semicolon)az=vu.KeyQ=='A'||vu.KeyW=='Z'||vu.KeyA=='Q'||vu.Semicolon=='M';
export const ACTIONS=[
 ['Se déplacer',[['KeyW','Avancer'],['KeyS','Reculer'],['KeyA','Aller à gauche'],['KeyD','Aller à droite'],['ShiftLeft','Courir'],['Space','Sauter, monter en vol'],['KeyC','Roulade, descendre en vol']]],
 ['Agir',[['Frappe','Frapper, poser, bander l\'arc'],['Vise','Viser de près'],['KeyE','Interagir'],['KeyF','Boire à l\'outre'],['KeyR','Tourner la construction, ou choisir le cap en mer'],['KeyT','Changer la couleur'],['KeyX','Démolir des objets posés']]],
 ['Troupe',[['Roue','Roue des ordres (tenir, ou un clic)'],['KeyG','Suivez-moi'],['KeyH','Tenez la position'],['KeyV','Attaquez ma cible'],['KeyJ','Au travail, ou avec moi']]],
 ['Fenêtres',[['KeyI','Sac et fabrication'],['KeyB','Construire'],['KeyM','Carte']]],
 ['Objets en main',[1,2,3,4,5,6,7,8].map(i=>['Digit'+i,'Objet '+i])]];
const TOUT=ACTIONS.flatMap(a=>a[1]),AUTRE={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD',Tab:'KeyI',KeyQ:'Roue',ShiftRight:'ShiftLeft'};
const orig=k=>k=='Frappe'?'Mouse0':k=='Vise'?'Mouse2':k=='Roue'?'Mouse1':k=='KeyM'&&az?'Semicolon':k;
let choix={};try{choix=JSON.parse(LS('ophioussa_touches')||'{}')||{}}catch(e){}
export const code=k=>choix[k]||orig(k);
// vraie touche -> code maison (null si elle ne sert à rien)
export function canon(c){if(c=='Escape')return c;for(const [k]of TOUT)if(code(k)==c)return k;if(/^Numpad[1-8]$/.test(c))return'Digit'+c[6];return AUTRE[c]||null}
const FIX={Space:'Espace',ShiftLeft:'Maj',ShiftRight:'Maj droite',ControlLeft:'Ctrl',ControlRight:'Ctrl droite',AltLeft:'Alt',AltRight:'Alt Gr',Tab:'Tab',Enter:'Entrée',Backspace:'Retour',CapsLock:'Verr. maj',Delete:'Suppr',Insert:'Inser',Home:'Début',End:'Fin',PageUp:'Page haut',PageDown:'Page bas',ArrowUp:'Flèche haut',ArrowDown:'Flèche bas',ArrowLeft:'Flèche gauche',ArrowRight:'Flèche droite',Mouse0:'Clic gauche',Mouse1:'Clic molette',Mouse2:'Clic droit',Mouse3:'Souris 4',Mouse4:'Souris 5',NumpadEnter:'Entrée pavé',NumpadAdd:'+ pavé',NumpadSubtract:'- pavé',NumpadMultiply:'* pavé',NumpadDivide:'/ pavé',NumpadDecimal:'. pavé'};
export const nomCode=c=>FIX[c]||(/^Digit/.test(c)?c[5]:/^Numpad\d/.test(c)?c[6]+' pavé':vu[c]||(az&&AZ[c])||(/^Key/.test(c)?c[3]:c));
let tac=false;export const auDoigt=v=>{tac=v};
export const nom=k=>tac&&NOMS[k]?`« ${NOMS[k]} »`:nomCode(code(k));
export const tx=t=>String(t).replace(/\{(\w+)\}/g,(m,k)=>TOUT.some(a=>a[0]==k)?nom(k):m);
// retient ce que chaque touche écrit vraiment
export function apprend(e){if(e.shiftKey||e.ctrlKey||e.altKey||e.metaKey||!e.key||e.key.length!=1||e.key==' '||/^(Digit|Numpad)/.test(e.code)||e.getModifierState?.('CapsLock'))return;const l=e.key.toUpperCase();if(vu[e.code]==l)return;vu[e.code]=l;if(e.code=='KeyQ')az=l=='A';if(e.code=='KeyW')az=l=='Z';if(e.code=='KeyA')az=l=='Q';if(e.code=='Semicolon')az=l=='M';LS('ophioussa_clavier',JSON.stringify(vu))}
export const interdit=c=>c=='Escape'||/^(F\d+|Meta|OS|ContextMenu|PrintScreen)/.test(c)||!c;
// attribue une touche ; si elle servait déjà, les deux actions échangent. Renvoie l'autre action, ou null.
export function lie(k,c){const av=code(k),o=TOUT.find(a=>a[0]!=k&&code(a[0])==c);if(o)choix[o[0]]=av;choix[k]=c;LS('ophioussa_touches',JSON.stringify(choix));return o?o[1]:null}
export function raz(){choix={};LS('ophioussa_touches','{}')}
export const modifie=k=>code(k)!=orig(k);
