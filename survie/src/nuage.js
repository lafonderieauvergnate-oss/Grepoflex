// La même partie sur tous les appareils : une copie privée, rangée dans l'espace du joueur connecté à l'artefact.
// Chaque envoi porte un numéro de révision : si un autre appareil a joué depuis, on demande quoi garder au lieu d'écraser.
const lis=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},ecris=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const hasard=()=>Math.random().toString(36).slice(2,10);
let app=lis('ophioussa_app',null);if(!app)ecris('ophioussa_app',app=hasard());
let su=lis('ophioussa_sync',{r:0,sale:0,tj:0,pid:null}); // r : dernière révision connue ; sale : progrès pas encore envoyés
let doc=null,vu=null,att=null,occ=false,dernier=0,verif=true,minuteur=0,repond;
export const nuage={etat:'attente',quand:0,bloque:false,erreur:'',change(){},autre(){},pret:new Promise(r=>repond=r)};
const fini=e=>{nuage.etat=e;repond(e);nuage.change()},garde=()=>ecris('ophioussa_sync',su);
const appareil=()=>matchMedia('(hover:none) and (pointer:coarse)').matches?'ton téléphone':'ton ordinateur';

// ---- mise en boîte : du texte, compressé dès qu'il devient gros
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
const passe=async(o,f)=>new Uint8Array(await new Response(new Blob([o]).stream().pipeThrough(f)).arrayBuffer());
export async function emballe(j){if(j.length<40000||typeof CompressionStream=='undefined')return{z:0,d:j};return{z:1,d:b64(await passe(j,new CompressionStream('gzip')))}}
export async function deballe(o){if(!o.z)return o.d;return new TextDecoder().decode(await passe(Uint8Array.from(atob(o.d),c=>c.charCodeAt(0)),new DecompressionStream('gzip')))}

// un code à copier d'un appareil à l'autre quand ils ne partagent pas de compte (l'appli Android)
export async function enCode(j){return typeof CompressionStream=='undefined'?'OPH0.'+b64(new TextEncoder().encode(j)):'OPH1.'+b64(await passe(j,new CompressionStream('gzip')))}
export async function duCode(c){const m=/OPH([01])\.([A-Za-z0-9+/=\s]+)/.exec(c||'');if(!m)return null;try{const o=m[2].replace(/\s+/g,''),j=m[1]=='1'?await deballe({z:1,d:o}):new TextDecoder().decode(Uint8Array.from(atob(o),x=>x.charCodeAt(0))),s=JSON.parse(j);return s&&s.v>0&&s.p?.at&&s.day>0&&Array.isArray(s.allies)?{j,s}:null}catch(e){return null}}

const resume=s=>({j:s.day,l:s.p.l,h:(s.allies||[]).length}),temps=s=>s.t+s.day*720;
export const enAvance=()=>!!vu&&vu.app!=app&&vu.r>su.r;
export const autrePartie=()=>vu&&{...vu.info,nom:vu.nom,maj:vu.maj};
// a-t-on ici plus d'une minute de jeu qui n'est nulle part ailleurs ?
export const progres=j=>{if(!j||!su.sale)return!!j&&!su.r;try{const s=JSON.parse(j);return s.pid!=su.pid?temps(s)-720>60:Math.abs(temps(s)-su.tj)>60}catch(e){return false}};
function voit(sn){if(sn.metadata.fromCache||sn.metadata.hasPendingWrites)return;const d=sn.exists?sn.data():null;verif=false;vu=d&&typeof d.d=='string'&&d.r>0?d:null;
 if(vu&&vu.app==app&&vu.r>su.r){su.r=vu.r;garde()}
 if(nuage.etat!='pret')fini('pret');if(enAvance()&&!nuage.bloque){nuage.bloque=true;nuage.autre()}else if(enAvance())nuage.change();else pousse()}
export async function ouvre(){if(!window.claude?.use){fini('absent');return}
 try{const [user,db]=await Promise.all([claude.use('user'),claude.use('db')]),id=user&&db?await user.id():null;if(!id){fini('absent');return}
  doc=db.doc(`data/users/${id}/ophioussa`);doc.onSnapshot(voit,e=>{doc=null;nuage.erreur=e.code;fini('absent')})}catch(e){nuage.erreur=String(e?.code||e);fini('absent')}}
// ---- envoyer
export function envoie(j,vite){att=j;if(!su.sale){su.sale=1;garde()}if(vite)return pousse(true);if(!minuteur)minuteur=setTimeout(()=>{minuteur=0;pousse()},Math.max(0,30000-(Date.now()-dernier)))}
async function pousse(force){if(occ||!doc||!att||nuage.etat!='pret'||nuage.bloque)return false;if(!force&&Date.now()-dernier<25000)return false;occ=true;const j=att;att=null;let ok=false;
 try{if(verif){voitVite(await doc.get());if(nuage.bloque){att=j;return false}}
  const s=JSON.parse(j),o=await emballe(j),r=Math.max(su.r,vu?.r||0)+1;dernier=Date.now();await doc.set({r,app,nom:appareil(),maj:Date.now(),info:resume(s),...o});
  su={r,sale:att?1:0,tj:temps(s),pid:s.pid};garde();nuage.quand=Date.now();nuage.erreur='';ok=true}
 catch(e){att=att||j;nuage.erreur=String(e?.code||e);if(e?.code!='quota_exceeded'&&e?.code!='invalid_argument'&&!minuteur)minuteur=setTimeout(()=>{minuteur=0;pousse()},20000+Math.random()*9000)}
 finally{occ=false;nuage.change()}return ok}
const voitVite=sn=>{if(sn.metadata.fromCache)return;verif=false;const d=sn.exists?sn.data():null;if(d&&d.app!=app&&d.r>su.r){vu=d;nuage.bloque=true;nuage.autre()}};
export const doute=()=>{verif=true};
// ---- choisir entre les deux parties
export async function prendsAutre(){const v=vu,j=await deballe(v),s=JSON.parse(j);su={r:v.r,sale:0,tj:temps(s),pid:s.pid};garde();att=null;nuage.bloque=false;nuage.quand=v.maj;return j}
export function gardeIci(j){su.r=vu?.r||su.r;su.sale=1;garde();nuage.bloque=false;if(j)att=j;return pousse(true)}
// au menu : une partie d'avant, ou jamais envoyée, rejoint le compte
export const aEnvoyer=j=>{if(nuage.etat=='pret'&&!nuage.bloque&&(su.sale||!vu))envoie(j,true)};
