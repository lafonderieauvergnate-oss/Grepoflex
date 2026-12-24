// Interface : HUD, fenêtres, carte, commandes.
import * as T from '../lib/three.module.js';
import {ITEMS,RECIPES,BUILDS,U,BLESS,GOALS,DAY} from './data.js';
import {H,PLACES,SPAWN,slope,inLake} from './world.js';
import {chargeMatieres,itemGeo,buildGeo,makeUnit,pose,VMAT} from './models.js';
import {chargePersos} from './perso.js';
import {PORTRAIT,ICON} from '../assets/liste.js';
import {ACTIONS,canon,nom,tx,apprend,interdit,lie,raz,modifie,nomCode} from './touches.js';
import {fx,sndInit,sndVol,SV} from './snd.js';
import * as g from './game.js';
const {G}=g,$=s=>document.querySelector(s),S=()=>g.S,esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const icons={},faces={};
// icônes : rendues à partir des modèles 3D
export function makeIcons(){const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(96,96);const s=new T.Scene(),c=new T.PerspectiveCamera(28,1,.01,60);s.add(new T.HemisphereLight('#fff','#a08a70',2.2));const l=new T.DirectionalLight('#fff3dd',3);l.position.set(2,4,3);s.add(l);const b=new T.Box3(),v=new T.Vector3();
 const shot=(o,yaw,pit,zoom=1,cy=null)=>{s.add(o);b.setFromObject(o);b.getCenter(v);const R=b.getSize(new T.Vector3()).length()*.5/zoom,d=R/Math.sin(.244);if(cy!=null)v.y=cy;c.position.set(v.x+Math.sin(yaw)*Math.cos(pit)*d,v.y+Math.sin(pit)*d,v.z+Math.cos(yaw)*Math.cos(pit)*d);c.lookAt(v);r.render(s,c);s.remove(o);return r.domElement.toDataURL('image/webp',.9)};
 const long=k=>ITEMS[k].t||k=='fleche'||k=='flechep';
 for(const k in ITEMS)if(ICON[k])icons[k]='./assets/'+ICON[k];else{const m=new T.Mesh(itemGeo(k),VMAT),p=new T.Group();if(long(k))m.rotation.set(0,.9,-.75);p.add(m);icons[k]=shot(p,long(k)?-.35:.5,long(k)?.1:.5,long(k)?1.42:1.12)}
 for(const k in BUILDS)icons[k]=shot(new T.Mesh(buildGeo(k),VMAT),.6,.35,1.12);
 for(const k in U)if(PORTRAIT[k])faces[k]='./assets/'+PORTRAIT[k];else{const m=makeUnit(k);pose(m,.01,0,-1);m.g.updateMatrixWorld(true);const h={h:1.5,q:1.05}[m.k]*(m.rider?1.75:1);faces[k]=shot(m.g,.55,.12,m.rider?2:m.k=='q'?1.35:2.3,h)}
 r.dispose();r.forceContextLoss()}
const ic=k=>`<img src="${icons[k]}" alt="" draggable="false">`,fc=k=>`<img class="face" src="${faces[k]}" alt="" draggable="false">`;

// ---- messages et chiffres
const UI=G.ui={dirty:1,tab:'sac',pan:null,arg:null,
 toast(t,c=''){const b=$('#toasts'),d=document.createElement('div');d.className=c;d.textContent=tx(t);b.append(d);while(b.children.length>5)b.firstChild.remove();setTimeout(()=>d.classList.add('out'),4200);setTimeout(()=>d.remove(),4800)},
 gain(k,n){let d=$(`#gains [data-k="${k}"]`);if(d){d.n+=n;clearTimeout(d.t)}else{d=document.createElement('div');d.dataset.k=k;d.n=n;$('#gains').append(d)}d.innerHTML=`${ic(k)}<b>+${d.n}</b> ${ITEMS[k].n}`;d.t=setTimeout(()=>d.remove(),2600)},
 num(e,n,c){const p=proj(e.x,e.y+e.ht*.9,e.z);if(!p||p.z>45)return;const d=document.createElement('i');d.className='num';d.textContent=n;d.style.cssText=`left:${p.x+(Math.random()-.5)*30}px;top:${p.y}px;color:${c}`;$('#labels').append(d);setTimeout(()=>d.remove(),750)},
 hit(){const h=$('#hurt');h.classList.remove('on');void h.offsetWidth;h.classList.add('on')},
 bar(){this.dirty=1},open(tab,arg){show(tab,arg)},
 death(){close();unlock();$('#death').hidden=false},win(){show('fin')},
 fade(f){$('#fade').classList.add('on');setTimeout(()=>{f();$('#fade').classList.remove('on')},900)}};
const v3=new T.Vector3();function proj(x,y,z){const c=g.camera();v3.set(x,y,z);const d=v3.distanceTo(c.position);v3.project(c);return v3.z>1?null:{x:(v3.x+1)/2*innerWidth,y:(1-v3.y)/2*innerHeight,z:d}}

// ---- HUD permanent
const labs=[];
function hud(){const s=S(),p=s.p;const set=(id,v,m)=>{const e=$('#b-'+id);e.style.setProperty('--v',Math.max(0,Math.min(1,v/m)));e.classList.toggle('low',v/m<.25);e.lastElementChild.textContent=Math.ceil(v)};set('hp',p.hp,g.maxHp());set('st',p.st,g.maxSt());set('f',p.f,100);set('s',p.s,100);
 $('#lvl').textContent=p.l;$('#xpb').style.width=Math.min(100,p.xp/g.need(p.l)*100)+'%';$('#pts').hidden=!p.pts;
 const w=g.weight(),mw=g.maxW();$('#poids').textContent=`${w.toFixed(0)} / ${mw} kg`;$('#poids').classList.toggle('low',w>mw);
 const a=(s.t/DAY*24+6)%24;$('#jour').textContent=`Jour ${s.day}, ${String(a|0).padStart(2,'0')} h ${String((a%1*60|0)/10|0)}0`;
 const o=GOALS[s.goal];if(o){const [x,y]=o.f({st:s.st});$('#goal b').textContent=o.t;$('#goal span').textContent=(o.end?'':y>1?`${Math.min(x,y)} / ${y}. `:'')+tx(o.x)}
 // interaction
 const f=G.foc,pr=$('#prompt');if(G.build){pr.hidden=false;const b=G.bp;pr.innerHTML=`<kbd>${nom('Frappe')}</kbd> Poser : ${BUILDS[G.build].n} <kbd>${nom('KeyR')}</kbd> Tourner <kbd>Échap</kbd> Annuler${b&&!b.ok?`<em>${b.why}</em>`:''}`}else if(f&&!G.pause){pr.hidden=false;pr.innerHTML=(f.k=='st'&&BUILDS[f.s.k].g?'':`<kbd>${esc(nom('KeyE'))}</kbd> `)+esc(f.t)}else pr.hidden=true;
 // boussole
 const yaw=G.cam.yaw,m=[['N',0,-9e3],['E',9e3,0],['S',0,9e3],['O',-9e3,0]].map(a=>({t:a[0],x:p.x+a[1],z:p.z+a[2],c:'card'}));m.push({t:'Lac',x:PLACES.lac.x,z:PLACES.lac.z,c:'eau',d:1});
 for(const k of['ouest','est','nord'])if(!s.camps[k]?.idole)m.push({t:g.seen(PLACES[k].x,PLACES[k].z)?PLACES[k].n:'?',x:PLACES[k].x,z:PLACES[k].z,c:'mal',d:1});if(s.st.got.idole||g.seen(PLACES.sanct.x,PLACES.sanct.z))m.push({t:'Sanctuaire',x:PLACES.sanct.x,z:PLACES.sanct.z,c:'or',d:1});
 const et=G.structs.find(q=>q.k=='etendard')||s.sp;if(et)m.push({t:'Camp',x:et.x,z:et.z,c:'moi',d:1});for(const q of G.sacks)m.push({t:'Sac',x:q.x,z:q.z,c:'or',d:1});if(G.raid)m.push({t:'Pirates',x:G.raid.L.find(e=>!e.dead)?.x??G.raid.x,z:G.raid.L.find(e=>!e.dead)?.z??G.raid.z,c:'mal',d:1});
 $('#comp').innerHTML=m.map(q=>{let d=Math.atan2(q.x-p.x,q.z-p.z)-yaw;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)>1.25)return'';const ds=q.d?Math.round(Math.hypot(q.x-p.x,q.z-p.z)):0;return`<span class="${q.c}" style="left:${50-d/1.25*50}%">${q.t}${q.d&&ds>6?`<small>${ds} m</small>`:''}</span>`}).join('');
 // étiquettes
 const L=[];for(const e of G.ents){if(e.dead||e===G.mount||e.d.boss)continue;const d=Math.hypot(e.x-p.x,e.z-p.z);if(!(d<20||e.hurtT>0&&d<45||e.fac=='ally'&&d<30))continue;const q=proj(e.x,e.y+(e.ko||e.down>0?1.1:e.ht)+.35,e.z);if(q&&q.x>-50&&q.x<innerWidth+50)L.push([d,e,q])}L.sort((a,b)=>a[0]-b[0]);
 for(let i=0;i<16;i++){let d=labs[i];if(!d){d=labs[i]=document.createElement('div');d.className='lab';$('#labels').append(d)}const l=L[i];if(!l){d.hidden=true;continue}const [ds,e,q]=l;d.hidden=false;d.style.transform=`translate(${q.x|0}px,${q.y|0}px) translate(-50%,-100%)`;const cls='lab '+(e.duel?'bandit':e.fac)+(e.ang>0&&e.fac=='wild'?' ang':'');if(d.className!=cls)d.className=cls;
  const tm=e.d.tmax?e.d.tmax*(1+.08*(e.l-1)):0,h=`<b>${e.nm&&e.fac!='wild'&&e.fac!='bandit'&&e.nm!=' '?esc(e.nm)+', ':''}${e.d.n}${e.d.boss?'':' '+e.l}</b>`+(e.down>0?`<u class="mal">À terre, ${Math.ceil(e.down)} s</u>`:e.fac=='neutral'&&!e.duel?'<u>À rallier</u>':`<i style="--v:${e.hp/e.max}"></i>`)+(tm&&e.tor>0?`<i class="tor" style="--v:${Math.min(1,e.tor/tm)}"></i>`:'')+(e.ko?`<u class="or">Assommé, confiance ${Math.round(e.tame||0)} %</u>`:'');if(d.h!=h){d.h=h;d.innerHTML=h}}
 const bo=G.ents.find(e=>e.d.boss&&!e.dead);if($('#boss').hidden==!!bo){$('#boss').hidden=!bo;if(bo)$('#boss span').innerHTML=fc('minotaure')}if(bo)$('#boss i').style.setProperty('--v',bo.hp/bo.max);
 if(UI.dirty){UI.dirty=0;bar();troop();if(UI.pan)render()}else if(performance.now()%1000<120)troop();
 if(UI.pan=='unit'&&UI.arg.ko)live()}
function bar(){const s=S();$('#bar').innerHTML=s.bar.map((k,i)=>{const n=k&&(s.inv[k]||0),t=k&&ITEMS[k].t;let a='';if(t?.shot)a=t.shot.reduce((x,q)=>x+(s.inv[q]||0),0);else if(k&&!t)a=n;return`<button data-bar="${i}" class="${i==s.sel?'on':''}${k&&!n?' vide':''}" title="${k?ITEMS[k].n:'Case vide'}"><small>${i+1}</small>${k?ic(k):''}${a!==''?`<b>${a}</b>`:''}</button>`}).join('')}
function troop(){const l=g.allies();$('#troop').innerHTML=l.length?`<h4>Troupe ${l.length} / ${g.maxTroop()}</h4>`+l.map(e=>`<div class="${e.down>0?'down':''}">${fc(e.k)}<span>${esc(e.nm)} <small>${e.l}</small><i style="--v:${e.hp/e.max}"></i><em>${e.down>0?'À terre':e===G.mount?'Monture':{suivre:'Te suit',garder:'Tient la position',recolter:'Récolte',attaquer:'Attaque'}[e.o.k]}</em></span></div>`).join(''):''}

// ---- fenêtres
const cost=(c,inv=S().inv)=>Object.keys(c).map(k=>`<span class="c ${(inv[k]||0)>=c[k]?'':'ko'}" title="${ITEMS[k].n}">${ic(k)}${inv[k]||0}/${c[k]}</span>`).join('');
const TABS=[['sac','Sac et fabrication'],['bat','Construire'],['troupe','Troupe'],['moi','Personnage'],['carte','Carte'],['aide','Commandes']];
const stN={feu:'feu de camp',etabli:'établi',forge:'forge'};
function rec(r){const s=S(),lk=s.p.l<r.l,nr=!r.st||g.near(r.st),ok=g.canCraft(r);return`<div class="rec ${ok?'':'off'}">${ic(r.o)}<div><b>${ITEMS[r.o].n}${r.q?` ×${r.q}`:''}</b>${lk?`<p>Niveau ${r.l} requis</p>`:`<p>${cost(r.c)}</p>${nr?'':`<p class="ko">Approche-toi d'un${/e$/.test(stN[r.st])?'e':''} ${stN[r.st]}</p>`}`}</div>${lk?'':`<button data-craft="${RECIPES.indexOf(r)}" ${ok?'':'disabled'}>Fabriquer</button>${r.q||r.st=='feu'?`<button data-craft="${RECIPES.indexOf(r)}" data-n="5" ${ok?'':'disabled'}>×5</button>`:''}`}</div>`}
const slot=(k,n,at)=>`<button class="slot" ${at}="${k}" title="${ITEMS[k].n}. ${ITEMS[k].d||''}">${ic(k)}<b>${n}</b><small>${ITEMS[k].n}</small></button>`;
const V={
 sac(){const s=S(),inv=Object.keys(ITEMS).filter(k=>s.inv[k]),k=UI.it&&s.inv[UI.it]?UI.it:null,I=k&&ITEMS[k];return`<div class="two"><section><h3>Sac <small>${g.weight().toFixed(1)} / ${g.maxW()} kg</small></h3><div class="grid">${inv.map(q=>slot(q,s.inv[q],'data-it').replace('class="slot"',`class="slot${q==k?' on':''}${s.arm==q?' eq':''}"`)).join('')||'<p class="mute">Ton sac est vide. Ramasse des pierres, du bois flotté et des herbes avec E.</p>'}</div>
  <div class="det">${k?`<div><b>${I.n}</b><p>${I.d||(I.eat?`Rend ${[I.eat.f&&I.eat.f+' faim',I.eat.s&&I.eat.s+' soif',I.eat.h&&I.eat.h+' vie'].filter(Boolean).join(', ')}.`:I.t?`Dégâts ${I.t.dmg}${I.t.tor?`, étourdissement ${I.t.tor}`:''}.`:I.arm?`Réduit les dégâts de ${I.arm*100} %.`:'Matériau.')}</p></div><p>${I.eat?`<button data-eat="${k}">Utiliser</button>`:''}${I.arm?`<button data-wear="${k}">${s.arm==k?'Retirer':'Porter'}</button>`:''}${I.t||I.eat?[0,1,2,3,4,5,6,7].map(i=>`<button class="mini" data-put="${i}" title="Mettre dans la case ${i+1}">${i+1}</button>`).join(''):''}<button class="ghost" data-drop="${k}">Jeter</button></p>`:'<p class="mute">Clique sur un objet pour l\'utiliser, le porter ou le ranger dans une case de 1 à 8.</p>'}</div></section>
  <section><h3>Fabrication</h3><div class="list">${[...RECIPES].sort((a,b)=>g.canCraft(b)-g.canCraft(a)||(s.p.l<a.l)-(s.p.l<b.l)||a.l-b.l).map(rec).join('')}</div></section></div>`},
 bat(){const s=S();return`<h3>Construire <small>Choisis, vise l'endroit, clique</small></h3><div class="bats">${Object.keys(BUILDS).map(k=>{const b=BUILDS[k],lk=s.p.l<b.l;return`<button data-build="${k}" class="${lk?'off':g.has(b.c)?'':'poor'}" ${lk?'disabled':''}>${ic(k)}<b>${b.n}</b><p>${lk?`Niveau ${b.l} requis`:cost(b.c)}</p>${b.d?`<small>${b.d}</small>`:''}</button>`}).join('')}</div>`},
 troupe(){const l=g.allies();return`<h3>Troupe <small>${l.length} / ${g.maxTroop()}</small></h3><div class="row"><button data-all="suivre">Tous : suivez-moi (${esc(nom('KeyG'))})</button><button data-all="garder">Tenez la position (${esc(nom('KeyH'))})</button><button data-all="recolter">Récoltez ici</button></div><div class="bats uni">${l.map((e,i)=>`<button data-unit="${G.ents.indexOf(e)}">${fc(e.k)}<b>${esc(e.nm)}</b><p>${e.d.n}, niveau ${e.l}</p><small>${Math.ceil(e.hp)} / ${e.max} vie, ${Math.round(g.dmgOf(e.d,e.l))} dégâts</small></button>`).join('')}</div>${l.length?'':'<p class="mute">Personne ne te suit encore. Les soldats errants se rallient par un don, un duel ou une épreuve : parle-leur avec E. Les centaures, griffons et cyclopes doivent d\'abord être assommés, puis nourris.</p>'}<h3>Qui peut te rejoindre</h3><div class="bats uni bes">${Object.keys(U).filter(k=>U[k].m).map(k=>`<div>${fc(k)}<b>${U[k].n}</b><p>${{don:'Par un don',duel:'Par un duel',epreuve:U[k].q?.t,assommer:'À assommer, puis nourrir'}[U[k].m]}</p><small>${U[k].d}</small></div>`).join('')}</div><h3>Ce qui rôde sur l'île</h3><div class="bats uni bes">${Object.keys(U).filter(k=>!U[k].m).map(k=>`<div>${fc(k)}<b>${U[k].n}</b><p>${U[k].hp} vie${U[k].dmg?`, ${U[k].dmg} dégâts`:', inoffensive'} au niveau 1</p><small>Laisse : ${Object.keys(U[k].loot).map(q=>ITEMS[q].n.toLowerCase()).join(', ')}</small></div>`).join('')}</div>`},
 moi(){const p=S().p,A=[['vie','Vie','+15 points de vie',g.maxHp()],['end','Endurance','+15 d\'endurance',g.maxSt()],['force','Force','+8 % de dégâts','+'+p.at.force*8+' %'],['charge','Charge','+20 kg portés',g.maxW()+' kg'],['chef','Commandement','+1 place dans la troupe',g.maxTroop()]],b=Object.keys(BLESS).filter(g.blessed);return`<h3>Niveau ${p.l} <small>${Math.round(p.xp)} / ${g.need(p.l)} d'expérience</small></h3><p>${p.pts?`<b class="or">${p.pts} point${p.pts>1?'s':''} à dépenser</b>`:'Récolte, fabrique et combats pour gagner des niveaux.'}</p><div class="attrs">${A.map(a=>`<div><b>${a[1]}</b><span>${a[3]}</span><small>${a[2]}</small><button data-at="${a[0]}" ${p.pts?'':'disabled'}>+</button></div>`).join('')}</div>${b.length?`<h3>Bénédictions</h3>${b.map(k=>`<p><b>${BLESS[k].n}</b> : ${BLESS[k].d}</p>`).join('')}`:''}`},
 carte(){return`<div class="map"><canvas id="mapc" width="960" height="960"></canvas><div><h3>L'île d'Ophioussa</h3><p class="mute">La carte se dévoile à mesure que tu explores.</p><ul class="leg"><li class="moi">Toi et ton camp</li><li class="ali">Ta troupe</li><li class="eau">Lac d'eau douce</li><li class="mal">Camps de pillards</li><li class="or">Sanctuaire, sacs</li></ul></div></div>`},
 aide(){return`<h3>Commandes</h3><p class="mute">Clique sur une touche pour la changer. Échap ouvre toujours la pause, et la molette change d'objet.</p><div class="tch">${ACTIONS.map(([t,l])=>`<div><h4>${t}</h4>${l.map(([k,n])=>`<p><span>${n}</span><button data-lie="${k}" class="${UI.lie==k?'att':modifie(k)?'mod':''}">${UI.lie==k?'Appuie…':esc(nom(k))}</button></p>`).join('')}</div>`).join('')}</div><p><button class="ghost" data-raz>Remettre les touches d'origine</button></p><h3>Réglages</h3><p class="row"><label>Volume <input id="vol" type="range" min="0" max="1" step=".05" value="${SV.vol}"></label><label>Souris <input id="sens" type="range" min=".3" max="2.5" step=".1" value="${sens}"></label><label>Graphismes <select id="ql">${['basse','moyenne','haute'].map(q=>`<option ${q==ql()?'selected':''}>${q}</option>`).join('')}</select></label></p><p class="mute">Le changement de graphismes recharge la page, ta partie est sauvegardée avant. La souris n'est pas capturée ? Maintiens le clic droit et déplace-la pour tourner la vue.</p><p><button data-save>Sauvegarder</button> <button class="ghost" data-quit>Retour à l'accueil</button></p>`},
 unit(e){const s=S(),d=e.d;if(e.gone||e.dead)return'<p>Trop tard.</p>';let b='';const head=`<div class="uh">${fc(e.k)}<div><h3>${esc(e.nm)} <small>${d.n}, niveau ${e.l}</small></h3><p>${d.d||''}</p><p class="mute">${Math.ceil(e.hp)} / ${e.max} vie, ${Math.round(g.dmgOf(d,e.l))} dégâts${d.rng>6?`, portée ${d.rng} m`:''}${d.heal?`, soigne ${d.heal}`:''}</p></div></div>`;
  if(e.fac=='neutral'){const n=gift(e);if(d.m=='don')b=`<p class="say">« J'ai faim, et rien à défendre. Aide-moi et ma ${e.k=='archer'?'corde':'fronde'} sera à toi. »</p><p>${cost(n)}</p><button data-don ${g.has(n)?'':'disabled'}>Offrir et rallier</button>`;
   if(d.m=='duel')b=`<p class="say">« Je ne suis que quelqu'un qui me bat. Seul à seul, sans ta troupe. »</p><p>Le duel s'arrête avant la mort. Équipe une vraie arme et esquive avec C.</p><button data-duel>Relever le duel</button>`;
   if(d.m=='epreuve'){const k=(s.st.kill[d.q.k]||0)-(e.q0??1e9),ok=e.q0!=null&&k>=d.q.n;b=`<p class="say">« ${e.k=='cavalier'?'Les loups ont pris mon troupeau. Venge-le et je chevauche avec toi.':'Les pillards ont brûlé mon temple. Chasse-les et je veillerai sur les tiens.'} »</p><p>Épreuve : ${d.q.t}${e.q0!=null?` (${Math.min(k,d.q.n)} / ${d.q.n})`:''}</p>${ok?'<button data-epok>Rallier</button>':e.q0!=null?'<p class="mute">Reviens me voir quand ce sera fait.</p>':'<button data-ep>Accepter l\'épreuve</button>'}`}
   b+=g.allies().length>=g.maxTroop()?`<p class="ko">Ta troupe est complète (${g.maxTroop()}).</p>`:''}
  else if(e.ko)b=`<div id="live"></div><div class="row">${Object.keys(d.food).map(k=>`<button data-feed="${k}" ${s.inv[k]?'':'disabled'}>${ic(k)} ${ITEMS[k].n} (${s.inv[k]||0})<small>+${tameV(e,k).toFixed(0)} %</small></button>`).join('')}<button data-feed="pavot" ${s.inv.pavot?'':'disabled'}>${ic('pavot')} Pavot (${s.inv.pavot||0})<small>+25 sommeil</small></button></div><p class="mute">Une offrande toutes les 4 secondes. Ne le laisse pas se réveiller.</p>`;
  else if(e.fac=='ally')b=`<div class="row">${[['suivre','Suis-moi'],['garder','Garde ici'],['recolter','Récolte ici']].map(o=>`<button data-o="${o[0]}" class="${e.o.k==o[0]?'on':''}">${o[1]}</button>`).join('')}<button data-pas>${e.pas?'Passif : ne se bat pas':'Se bat si besoin'}</button>${d.mount?'<button data-ride>Monter</button>':''}</div>
   ${e.o.k=='recolter'?`<p>Ressource : ${[['','Tout'],['bois','Bois'],['pierre','Pierre'],['cuivre','Cuivre'],['etain','Étain'],['baies','Baies'],['fibre','Fibres']].map(w=>`<button class="mini ${(e.o.w||'')==w[0]?'on':''}" data-w="${w[0]}">${w[1]}</button>`).join('')}</p>`:''}
   ${Object.keys(e.bag).length?`<p>Porte : ${Object.keys(e.bag).map(k=>`<span class="c">${ic(k)}${e.bag[k]}</span>`).join('')} <button data-bag>Prendre</button></p>`:''}<p>${e.hp<e.max&&s.inv.viandec?'<button data-heal>Nourrir : +40 % de vie (1 viande grillée)</button>':''} <button class="ghost" data-bye>Renvoyer</button></p>`;
  return head+b},
 st(x){const s=S(),k=x.k;let b='';if(!G.structs.includes(x))return'';if(k=='coffre'){const side=(inv,at)=>`<div class="grid">${Object.keys(ITEMS).filter(q=>inv[q]).map(q=>slot(q,inv[q],at)).join('')||'<p class="mute">Vide</p>'}</div>`;b=`<div class="two"><section><h3>Ton sac</h3>${side(s.inv,'data-in')}</section><section><h3>Coffre</h3>${side(x.inv,'data-out')}</section></div><p><button data-stash>Tout déposer sauf équipement et vivres</button></p>`}
  else if(k=='autel')b=`<div class="bats">${Object.keys(BLESS).map(q=>`<button data-bless="${q}" ${g.has(BLESS[q].c)?'':'disabled'}><b>${BLESS[q].n}</b><p>${BLESS[q].d}</p><p>${cost(BLESS[q].c)}</p>${g.blessed(q)?'<small class="or">Active</small>':''}</button>`).join('')}</div>`;
  else if(stN[k])b=`<div class="list">${RECIPES.filter(r=>r.st==k).map(rec).join('')}</div>`;
  else if(k=='etendard')b=`<p>${S().raidDay?`Prochain débarquement pirate attendu vers le jour ${Math.max(S().raidDay,S().day)}, en fin de journée.`:''}</p>`;
  return`<h3>${BUILDS[k].n} <small>${Math.ceil(x.hp)} / ${BUILDS[k].hp}</small></h3><p class="mute">${BUILDS[k].d||''}</p>${b}<p>${x.hp<BUILDS[k].hp&&s.inv.bois>=5?'<button data-fix>Réparer (5 bois)</button> ':''}<button class="ghost" data-dem>Démolir (rend la moitié)</button></p>`},
 fin(){return`<h3>Le Minotaure est tombé</h3><p>Jour ${S().day}. L'île d'Ophioussa n'a plus de maître, sinon toi et ta troupe de ${g.allies().length}. Tu peux continuer : agrandir le camp, rallier les plus hauts niveaux, repousser des raids de plus en plus durs.</p><button data-close>Continuer</button>`}
};
const gift=e=>{const n={};for(const k in e.d.need)n[k]=Math.ceil(e.d.need[k]*(1+.15*(e.l-1)));return n},tameV=(e,k)=>e.d.food[k]/(1+.07*(e.l-1));
function live(){const e=UI.arg,b=$('#live');if(!b)return;const m=e.d.tmax*(1+.08*(e.l-1));b.innerHTML=`<p>Confiance <i class="big or" style="--v:${(e.tame||0)/100}"></i>${Math.round(e.tame||0)} %</p><p>Sommeil <i class="big tor" style="--v:${e.tor/m}"></i>${Math.ceil(e.tor)} s</p>`;document.querySelectorAll('[data-feed]').forEach(x=>{if(x.dataset.feed!='pavot')x.classList.toggle('wait',e.fcd>0)})}
const live2={unit:1,st:1};
function render(){const b=$('#pbody'),l=b.querySelector('.list')?.scrollTop,t=b.scrollTop,gr=b.querySelector('.grid')?.scrollTop;$('#tabs').innerHTML=TABS.map(a=>`<button data-tab="${a[0]}" class="${UI.pan==a[0]?'on':''}">${a[1]}</button>`).join('')+'<button data-close class="x" title="Fermer">Fermer</button>';b.innerHTML=V[UI.pan](UI.arg);if(l&&b.querySelector('.list'))b.querySelector('.list').scrollTop=l;if(gr&&b.querySelector('.grid'))b.querySelector('.grid').scrollTop=gr;b.scrollTop=t;if(UI.pan=='carte')map();if(UI.pan=='unit')live()}
function show(t,a){if(S().dead)return;UI.pan=t;UI.arg=a;UI.lie=null;G.pause=!live2[t];if(!live2[t])G.keys={};$('#panel').hidden=false;$('#panel').classList.toggle('small',!!live2[t]&&!(a&&a.k=='coffre'));render();unlock();G.mouse=0;fx('ui')}
function close(re){if(!UI.pan)return;UI.pan=null;UI.lie=null;$('#panel').hidden=true;G.pause=false;if(re!==false)lock()}
// ---- carte
let mapImg;function map(){const c=$('#mapc'),x=c.getContext('2d'),s=S();if(!mapImg){mapImg=document.createElement('canvas');mapImg.width=mapImg.height=240;const q=mapImg.getContext('2d'),d=q.createImageData(240,240);for(let j=0;j<240;j++)for(let i=0;i<240;i++){const X=(i+.5)*2-240,Z=(j+.5)*2-240,h=H(X,Z),sh=1+(H(X-2,Z-2)-h)*-.09;let c=h<-6?[24,92,120]:h<0?[52,150,160]:inLake(X,Z)?[70,160,190]:h<2.2?[230,206,152]:h>26||slope(X,Z)>.9?[156,146,132]:[142,160,84];const k=(j*240+i)*4;for(let a=0;a<3;a++)d.data[k+a]=c[a]*(h>0?Math.max(.6,Math.min(1.3,sh)):1);d.data[k+3]=255}q.putImageData(d,0,0)}
 x.imageSmoothingEnabled=true;x.drawImage(mapImg,0,0,960,960);const P=(X,Z)=>[(X+240)*2,(Z+240)*2];x.fillStyle='#12323c';for(let j=0;j<30;j++)for(let i=0;i<30;i++)if((s.seen||'')[j*30+i]!='1')x.fillRect(i*32,j*32,32.5,32.5);
 const dot=(X,Z,c,r,t)=>{const [a,b]=P(X,Z);x.beginPath();x.arc(a,b,r,0,7);x.fillStyle=c;x.fill();x.lineWidth=3;x.strokeStyle='#0c2a33';x.stroke();if(t){x.font='600 24px "Alegreya Sans",sans-serif';x.lineWidth=5;x.textAlign='center';x.strokeText(t,a,b-r-8);x.fillStyle='#fff';x.fillText(t,a,b-r-8)}};
 dot(PLACES.lac.x,PLACES.lac.z,'#6fd0ee',9,'Lac');for(const k of['ouest','est','nord'])if(g.seen(PLACES[k].x,PLACES[k].z)||s.camps[k])dot(PLACES[k].x,PLACES[k].z,s.camps[k]?.idole?'#9aa7a5':'#ff6b57',11,PLACES[k].n);if(g.seen(PLACES.sanct.x,PLACES.sanct.z)||s.st.got.idole)dot(PLACES.sanct.x,PLACES.sanct.z,'#f2b632',12,'Sanctuaire');
 for(const b of G.structs)if(b.k=='etendard'||b.k=='paillasse')dot(b.x,b.z,'#7df0c8',9,b.k=='etendard'?'Étendard':'');for(const q of G.sacks)dot(q.x,q.z,'#f2b632',7,'Sac');for(const e of g.allies())dot(e.x,e.z,'#a7e07a',6);
 const [a,b]=P(s.p.x,s.p.z);x.save();x.translate(a,b);x.rotate(Math.PI-G.cam.yaw);x.beginPath();x.moveTo(0,-18);x.lineTo(12,13);x.lineTo(0,6);x.lineTo(-12,13);x.closePath();x.fillStyle='#fff';x.strokeStyle='#0c2a33';x.lineWidth=4;x.stroke();x.fill();x.restore()}

// ---- clics dans les fenêtres
const LIFE=k=>ITEMS[k].t||ITEMS[k].eat||ITEMS[k].arm||k=='outre'||k=='harnais'||k=='idole'||ITEMS[k].w<.05;
function act(t){const d=t.dataset,s=S(),e=UI.arg,h=k=>k in d;let r=1;
 if(h('tab'))return show(d.tab);if(h('close'))return close();if(h('it')){UI.it=UI.it==d.it?null:d.it}
 else if(h('eat'))g.eat(d.eat);else if(h('wear'))g.wear(d.wear);else if(h('put')){const i=s.bar.indexOf(UI.it);if(i>=0)s.bar[i]=s.bar[d.put];s.bar[d.put]=UI.it}
 else if(h('drop')){const n=s.inv[d.drop];if(s.arm==d.drop)g.wear(d.drop);g.take({[d.drop]:n});g.sack(s.p.x+1,s.p.z+1,{[d.drop]:n})}
 else if(h('craft')){g.craft(RECIPES[d.craft],+d.n||1)}
 else if(h('build')){if(!g.has(BUILDS[d.build].c)){fx('no');UI.toast('Il te manque des ressources','mal');return}g.setBuild(d.build);return close()}
 else if(h('all')){g.order(d.all)}else if(h('unit'))return show('unit',G.ents[d.unit]);
 else if(h('at')){if(s.p.pts>0){s.p.pts--;s.p.at[d.at]++;if(d.at=='vie')s.p.hp+=15;fx('order')}}
 else if(h('lie')){UI.lie=UI.lie==d.lie?null:d.lie}else if(h('raz')){raz();UI.lie=null;UI.toast('Touches d\'origine remises')}
 else if(h('save')){UI.toast(g.save()?'Partie sauvegardée':'Sauvegarde impossible dans ce navigateur')}else if(h('quit')){g.save();location.reload()}
 else if(h('don')){const n=gift(e);if(g.has(n)&&g.allies().length<g.maxTroop()){g.take(n);g.join(e,'te rejoint');return close()}fx('no')}
 else if(h('duel')){if(g.allies().length>=g.maxTroop()){fx('no');UI.toast('Ta troupe est complète','mal');return}e.duel=1;e.ang=99;e.foe=s.p;e.hp=e.max;fx('horn');UI.toast(`Duel contre ${e.nm} !`);return close()}
 else if(h('ep')){e.q0=s.st.kill[e.d.q.k]||0;UI.toast('Épreuve acceptée');fx('order')}else if(h('epok')){if(g.join(e,'te rejoint'))return close()}
 else if(h('feed')){const k=d.feed;if(!e.ko||!s.inv[k])return;if(k=='pavot'){g.take({pavot:1});e.tor=Math.min(e.d.tmax*(1+.08*(e.l-1)),e.tor+25);fx('eat')}else{if(e.fcd>0){fx('no');return}g.take({[k]:1});e.fcd=4;e.tame=(e.tame||0)+tameV(e,k);fx('eat');if(e.tame>=100){e.tame=99;if(g.join(e,'accepte ton amitié')){e.hp=Math.max(e.hp,e.max*.5);e.tame=0;return close()}}}}
 else if(h('o'))g.order(d.o,e,e.o.w?{w:e.o.w}:{});else if(h('w'))e.o.w=d.w,e.node=null;else if(h('pas'))e.pas=!e.pas;else if(h('ride')){g.mount(e);if(G.mount)return close()}
 else if(h('bag')){for(const k in e.bag)g.give(k,e.bag[k]);e.bag={}}else if(h('heal')){if(s.inv.viandec){g.take({viandec:1});e.hp=Math.min(e.max,e.hp+e.max*.4);fx('eat')}}
 else if(h('bye')){if(t.ok){e.fac=e.d.h?'neutral':'wild';e.hx=e.x;e.hz=e.z;e.foe=null;return close()}t.ok=1;t.textContent='Confirmer le renvoi ?';return}
 else if(h('in')||h('out')){const k=d.in||d.out,a=h('in')?s.inv:e.inv,b=h('in')?e.inv:s.inv;b[k]=(b[k]||0)+a[k];delete a[k];if(s.arm&&!s.inv[s.arm])g.wear(s.arm)}
 else if(h('stash')){for(const k in s.inv)if(!LIFE(k)){e.inv[k]=(e.inv[k]||0)+s.inv[k];delete s.inv[k]}}
 else if(h('bless')){if(g.has(BLESS[d.bless].c)){g.take(BLESS[d.bless].c);s.bless[d.bless]=g.now()+DAY;fx('level');UI.toast(`${BLESS[d.bless].n} : ${BLESS[d.bless].d}`,'or')}}
 else if(h('fix')){g.take({bois:5});e.hp=Math.min(BUILDS[e.k].hp,e.hp+150);fx('build')}
 else if(h('dem')){if(t.ok){close();G.foc={k:'st',s:e};g.demolish();return}t.ok=1;t.textContent='Confirmer la démolition ?';return}
 else r=0;if(r){UI.dirty=0;bar();troop();if(UI.pan)render()}}

// ---- commandes
let sens=+(LS('ophioussa_sens')||1),locked=false,drag=false;const cv=$('#cv'),ql=()=>LS('ophioussa_q')||'moyenne';
function lock(){try{const p=cv.requestPointerLock?.();p?.catch?.(()=>{})}catch(e){}}
function unlock(){if(document.pointerLockElement)document.exitPointerLock()}
document.addEventListener('pointerlockchange',()=>{const was=locked;locked=document.pointerLockElement==cv;document.body.classList.toggle('locked',locked);if(was&&!locked&&G.on&&!UI.pan&&!S().dead){if(G.build)g.setBuild(null);else show('aide')}G.mouse=0});
const look=(x,y)=>{const c=G.cam,k=.0024*sens*(G.zoom?.55:1);c.yaw-=x*k;c.p=Math.max(-.75,Math.min(1.25,c.p+y*k))};
document.addEventListener('mousemove',e=>{if(!G.on||UI.pan)return;if(locked||drag)look(e.movementX,e.movementY)});
// réglage d'une touche en cours : la prochaine touche ou le prochain clic est pour elle
function capte(c){const k=UI.lie;UI.lie=null;if(c!='Escape'){if(interdit(c)){fx('no');UI.toast('Cette touche est réservée, choisis-en une autre','mal')}else{const o=lie(k,c);G.keys={};fx('order');UI.toast(o?`${nomCode(c)} servait à « ${o} » : les deux touches sont échangées`:`Touche enregistrée : ${nomCode(c)}`)}}render()}
addEventListener('mousedown',e=>{if(!UI.lie)return;const c='Mouse'+e.button;if(e.button==0&&!['Frappe','Vise'].includes(UI.lie)){if(!e.target.closest?.('[data-lie],[data-raz],[data-tab],[data-close]')){UI.lie=null;render()}return}
 e.preventDefault();e.stopPropagation();capte(c);const no=v=>{v.preventDefault();v.stopPropagation()};addEventListener('click',no,{capture:true,once:true});addEventListener('contextmenu',no,{capture:true,once:true});setTimeout(()=>{removeEventListener('click',no,true);removeEventListener('contextmenu',no,true)},400)},true);
const FAIT={KeyE:g.interact,KeyI:()=>show('sac'),KeyB:()=>show('bat'),KeyM:()=>show('carte'),KeyG:()=>g.order('suivre'),KeyH:()=>g.order('garder'),KeyV:g.orderAttack,KeyC:g.roll,KeyF:g.gorgee,KeyX:g.demolish,KeyR:()=>{G.brot=(G.brot||0)+Math.PI/4},Escape:()=>G.build?g.setBuild(null):show('aide'),Frappe:()=>{if(G.build)g.click();else{g.click();G.mouse=1}},Vise:()=>{if(locked)G.zoom=1;else drag=true}};
const appui=c=>{if(!c)return;G.keys[c]=1;const n=/^Digit([1-8])$/.exec(c);if(n)return g.select(n[1]-1);FAIT[c]?.()},relache=c=>{if(!c)return;G.keys[c]=0;if(c=='Vise'){G.zoom=0;drag=false}if(c=='Frappe')G.mouse=0};
cv.addEventListener('mousedown',e=>{if(!G.on||UI.pan||S().dead)return;e.preventDefault();if(!locked)lock();appui(canon('Mouse'+e.button))});
addEventListener('mouseup',e=>{if(e.button>2&&G.on)e.preventDefault();relache(canon('Mouse'+e.button))});cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{if(!G.on||UI.pan||S().dead)return;if(e.shiftKey||G.mount){G.cam.d=Math.max(2.5,Math.min(8,G.cam.d+Math.sign(e.deltaY)*.5));return}let i=S().sel;for(let n=0;n<8;n++){i=(i+Math.sign(e.deltaY)+8)%8;const k=S().bar[i];if(!k||!ITEMS[k].eat)break}g.select(i)},{passive:true});
addEventListener('keydown',e=>{apprend(e);if(!G.on||S().dead)return;if(UI.lie){e.preventDefault();if(!e.repeat)capte(e.code);return}if(/INPUT|SELECT/.test(e.target.tagName)&&e.code!='Escape')return;const c=canon(e.code);if(c&&c!='Escape'&&!e.ctrlKey&&!e.metaKey||['Space','Tab'].includes(e.code))e.preventDefault();
 if(UI.pan){const o={KeyI:'sac',KeyB:'bat',KeyM:'carte'}[c];if(c=='Escape'||c=='KeyE'&&!e.repeat||o&&o==UI.pan)close();else if(o)show(o);else if(c&&live2[UI.pan])G.keys[c]=1;return}
 if(!e.repeat)appui(c)});
addEventListener('keyup',e=>relache(canon(e.code)));addEventListener('blur',()=>{G.keys={};G.mouse=0});
document.addEventListener('click',e=>{const b=e.target.closest('#bar [data-bar]');if(b)return g.select(+b.dataset.bar);const t=e.target.closest('#panel button');if(t&&!t.disabled)act(t)});
document.addEventListener('input',e=>{if(e.target.id=='vol'){sndVol(+e.target.value);LS('ophioussa_vol',e.target.value)}if(e.target.id=='sens'){sens=+e.target.value;LS('ophioussa_sens',sens)}if(e.target.id=='ql'){LS('ophioussa_q',e.target.value);g.save();location.reload()}});
$('#revive').onclick=()=>{$('#death').hidden=true;g.respawn();lock()};
addEventListener('pagehide',()=>g.save());document.addEventListener('visibilitychange',()=>{if(document.hidden){g.save();if(G.on&&!UI.pan&&!S().dead)show('aide')}});

// ---- démarrage
const start=c=>{sndInit();const v=LS('ophioussa_vol');if(v!=null)sndVol(+v);$('#home').hidden=true;$('#hud').hidden=false;g.begin(c);G.pause=false;UI.dirty=1;lock();if(!c)UI.toast('Ton navire s\'est brisé cette nuit. Tu es seul, vivant, sur une plage inconnue.')};
async function init(){const st=$('#load');const wait=()=>new Promise(r=>setTimeout(r,30));try{await wait();await Promise.all([chargePersos(),chargeMatieres()]);g.boot(cv,ql());st.textContent='Taille des outils…';await wait();makeIcons()}catch(e){st.textContent='Ton navigateur ne peut pas afficher la 3D (WebGL). Active l\'accélération matérielle, puis recharge la page.';console.error(e);return}
 st.hidden=true;$('#menu').hidden=false;$('#cont').hidden=!g.hasSave();$('#cont').onclick=()=>start(true);const nb=$('#neuf');nb.onclick=()=>{if(g.hasSave()&&!nb.ok){nb.ok=1;nb.textContent='Effacer l\'ancienne partie ?';return}start(false)};
 let last=performance.now(),t=0,fps=60,slow=0;G.home=1;const loop=n=>{requestAnimationFrame(loop);const dt=Math.min(.1,(n-last)/1000);g.fluide(n-last);last=n;if(!G.on){G.cam.yaw+=dt*.04;G.cam.p=.16}g.frame(dt);if(G.on){t+=dt;if(t>.05){t=0;hud()}fps+=(1/Math.max(dt,.001)-fps)*.02;slow=fps<24?slow+dt:0;if(slow>12&&!UI.told&&ql()!='basse'){UI.told=1;UI.toast('Le jeu rame ? Échap, puis Graphismes : basse')}}};requestAnimationFrame(loop)}
window.OPH={G,g,UI,show,close};init();
