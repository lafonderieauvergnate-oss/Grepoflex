'use strict';
/* Thalassa — interface PC */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ui={view:'cite',vb:{x:0,y:0,w:560},ar:.6,modal:null,rep:null,sig:'',drag:null,auto:false};
const RI={w:'<svg viewBox="0 0 20 20"><rect x="1" y="6" width="17" height="8" rx="4" fill="#9a5f2c"/><rect x="1" y="6" width="17" height="3" rx="1.5" fill="#b8763d"/><circle cx="15" cy="10" r="3.4" fill="#e7bf84"/><circle cx="15" cy="10" r="1.4" fill="none" stroke="#b07a40"/></svg>',
s:'<svg viewBox="0 0 20 20"><path d="M2 16l2-9 7-4 7 5v8z" fill="#8f979c"/><path d="M4 7l7-4 7 5-7 2z" fill="#cfd5d8"/><path d="M11 10v6" stroke="#767e83"/></svg>',
a:'<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="#d5dbe0" stroke="#8b979f" stroke-width="1.4"/><circle cx="10" cy="10" r="4.5" fill="none" stroke="#8b979f"/><path d="M8 8l4 4M12 8l-4 4" stroke="#8b979f"/></svg>',
p:'<svg viewBox="0 0 20 20"><circle cx="10" cy="6" r="3.6" fill="#ead9bd"/><path d="M3 18c0-5 3.5-7.5 7-7.5s7 2.5 7 7.5z" fill="#ead9bd"/></svg>',
f:'<svg viewBox="0 0 20 20"><path d="M10 1c1.5 5 6 6 6 11a6 6 0 0 1-12 0c0-2.5 1.5-4 3-5 0 2.5 1 3.5 2.5 3.5C8.5 7 9 4 10 1z" fill="#f0b43c"/><path d="M10 9c1 2 3 3 3 5a3 3 0 0 1-6 0c0-1.5 1-2.5 3-5z" fill="#fff1c4"/></svg>'};
const NI={cite:'<path d="M3 21h18M5 21V10M9.5 21V10M14.5 21V10M19 21V10M2 10l10-7 10 7z"/>',mer:'<path d="M3 16q3-3 6 0t6 0 6 0M3 20q3-3 6 0t6 0 6 0M12 3v10M12 4l6 7h-6"/>',armee:'<path d="M12 2l8 3v7c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V5z"/><path d="M12 7v9M8.5 10.5h7"/>',
diplo:'<path d="M3 13l4-4 4 3 3-3 7 6M7 9l-4 4 6 6 3-3M17 15l-5 5"/>',rang:'<path d="M5 21V12M12 21V5M19 21v-6M3 21h18"/>',rap:'<path d="M6 3h9l4 4v14H6zM9 10h7M9 14h7M9 18h4"/>',msg:'<path d="M3 5h18v12H8l-5 4z"/>'};
const VIEWS=[['cite','Cité'],['mer','Carte'],['armee','Armée'],['diplo','Diplomatie'],['rang','Classement'],['rap','Rapports'],['msg','Messages']];
const UG={epee:'<path d="M14 4l6 0 0 6-9 9-3-3zM7 14l3 3-3 3-3-3z" fill="#e8e1d2"/>',archer:'<path d="M6 3q12 9 0 18" stroke="#e8e1d2" stroke-width="2.4" fill="none"/><path d="M6 12h14M17 9l3 3-3 3" stroke="#e8e1d2" stroke-width="2" fill="none"/>',frondeur:'<circle cx="16" cy="7" r="3.2" fill="#e8e1d2"/><path d="M5 20q2-9 9-11" stroke="#e8e1d2" stroke-width="2" fill="none"/>',
hoplite:'<path d="M4 20L18 4" stroke="#e8e1d2" stroke-width="2"/><circle cx="10" cy="14" r="6" fill="#e8e1d2"/><circle cx="10" cy="14" r="2.5" fill="#8c5a2b"/>',cavalier:'<path d="M5 20l3-8 4-6 3-2 3 1 2 4-3 1-2-1-2 4v7z" fill="#e8e1d2"/>',char:'<circle cx="12" cy="14" r="6.5" fill="none" stroke="#e8e1d2" stroke-width="2.2"/><path d="M12 7.5v13M5.5 14h13M7.5 9.5l9 9M16.5 9.5l-9 9" stroke="#e8e1d2"/>',catapulte:'<path d="M4 18h16M7 18l4-7M17 18l-4-7M11 11l8-7" stroke="#e8e1d2" stroke-width="2.2"/><circle cx="19" cy="4" r="2" fill="#e8e1d2"/>',
transport:'<path d="M3 15h18l-3 4H6z" fill="#e8e1d2"/><path d="M12 15V4" stroke="#e8e1d2" stroke-width="1.6"/><rect x="7" y="5" width="10" height="8" fill="#e8e1d2"/>',bireme:'<path d="M3 13h18l-3 4H6z" fill="#e8e1d2"/><path d="M6 17l-2 4M10 17l-1 4M14 17l1 4M18 17l2 4" stroke="#e8e1d2" stroke-width="1.4"/><path d="M12 13V4l6 7h-6" fill="#e8e1d2"/>',galere:'<path d="M2 14l3 0h16l-3 4H6z" fill="#e8e1d2"/><path d="M12 14V3" stroke="#e8e1d2" stroke-width="1.6"/><path d="M6 4h12l-1 8H7z" fill="#e0483a"/>',colon:'<path d="M3 15h18l-3 4H6z" fill="#e8e1d2"/><path d="M12 15V3" stroke="#e8e1d2" stroke-width="1.6"/><path d="M5 4h14l-2 9H7z" fill="#f2c14e"/><path d="M9 11V8l3-2 3 2v3z" fill="#8c5a2b"/>'};
const uIco=k=>`<svg class="ui" viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="${UN[k].l?'#7a5230':'#1f5a86'}"/>${UG[k]}</svg>`;
const costH=(c,cost)=>'<span class="cost">'+cost.map((x,i)=>x?`<span class="${c.r[RES[i]]<x?'no':''}">${RI[RES[i]]}${F(x)}</span>`:'').join('')+'</span>';
const chip=st=>`<span class="chip ${st}">${st=='self'?'Vous':ST[st]}</span>`;
function cur(){let c=S.cities[S.cur];if(!c||c.o!=S.pid){const m=citiesOf(S.pid)[0];S.cur=m?m.id:null;c=m}return c}
function toast(t,k=''){const d=document.createElement('div');d.className='toast '+k;d.textContent=t;$('#toasts').prepend(d);setTimeout(()=>d.classList.add('out'),3800);setTimeout(()=>d.remove(),4300);while($('#toasts').children.length>5)$('#toasts').lastChild.remove()}
function done(e,ok){if(e)toast(e,'bad');else if(ok)toast(ok);refresh();save()}
// ---- en-tête
function topBar(){const c=cur();if(!c)return;const k=cap(c);
 $('#res').innerHTML=RES.map(r=>`<div class="rs ${c.r[r]>=k?'full':''}" title="${{w:'Bois',s:'Pierre',a:'Argent'}[r]} : +${F(prodH(c,r))}/h · stockage ${F(k)}">${RI[r]}<b>${F(c.r[r])}</b><i style="width:${Math.min(100,c.r[r]/k*100)}%"></i></div>`).join('')+
 `<div class="rs" title="Population libre">${RI.p}<b>${F(popMax(c)-popUsed(c))}</b></div>`+(c.god?`<div class="rs" title="Faveur de ${GODS[c.god].n}">${RI.f}<b>${F(S.fav[c.god])}</b></div>`:'');
 $('#clock').textContent=clock(S.gt);$('#speed').textContent='Vitesse x'+S.speed+' · '+DIFF[S.diff].n;
 $('#pause').innerHTML=S.paused?'<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>Reprendre':'<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/></svg>Pause';
 document.body.classList.toggle('paused',!!S.paused);
 const inc=S.mv.filter(m=>m.k=='atk'&&m.o!=S.pid&&S.cities[m.t]&&S.cities[m.t].o==S.pid).length;$('#alert').hidden=!inc;$('#alert').textContent=inc+' attaque'+(inc>1?'s':'')+' entrante'+(inc>1?'s':'')}
function cityBox(){const cs=citiesOf(S.pid),c=cur();$('#cbox').innerHTML=`<button class="ib" data-cn="-1" aria-label="Cité précédente">‹</button><select id="csel" aria-label="Cité">${cs.map(x=>`<option value="${x.id}" ${x.id==c.id?'selected':''}>${esc(x.n)}</option>`).join('')}</select><button class="ib" data-cn="1" aria-label="Cité suivante">›</button>`}
function nav(){const un=S.rep.filter(r=>!r.read).length,um=S.msg.filter(m=>m.act&&!m.done).length;
 $('#nav').innerHTML=VIEWS.map(([k,n])=>`<button data-view="${k}" aria-current="${ui.view==k}"><svg viewBox="0 0 24 24">${NI[k]}</svg>${n}${k=='rap'&&un?`<span class="dot">${un}</span>`:''}${k=='msg'&&um?`<span class="dot">${um}</span>`:''}</button>`).join('')}
// ---- panneau latéral : files et mouvements (le timing)
function mvRow(m){const f=tpos(m.f),fc=S.cities[m.f],tc=S.cities[m.t],inc=m.o!=S.pid;
 const lab={atk:'Attaque',sup:'Soutien',ret:'Retour',trade:'Commerce',spy:'Espion',col:'Colonisation'}[m.k];
 const tn=tc?tc.n:'emplacement libre',fn=fc?fc.n:'?',cls=m.k=='atk'?(inc?'in':'out'):m.k;
 const canC=!inc&&m.k!='ret'&&S.gt-m.st<Math.min(600*1000/S.speed,(m.at-m.st)/2);
 return `<div class="mvr ${cls}"><div><b>${lab}${inc?' de '+esc(S.players[m.o].name):''}</b><span>${esc(fn)} → ${esc(tn)}</span>${m.k=='atk'&&inc?'':`<span class="sub">${uCount(m.u)?F(uCount(m.u))+' unités':''}${m.r&&m.r.some(x=>x)?' · '+F(m.r[0]+m.r[1]+m.r[2])+' ress.':''}</span>`}</div>
 <div class="tm"><span class="t" data-at="${m.at}"></span><span class="sub">${clock(m.at).replace('Jour','J')}</span>${canC?`<button class="mini" data-cancel="${m.id}">Annuler</button>`:''}${inc&&m.k=='atk'&&S.cities[m.t].god=='poseidon'?`<button class="mini" data-storm="${m.id}">Tempête</button>`:''}</div></div>`}
function aside(){const c=cur(),mine=S.mv.filter(m=>m.o==S.pid||(S.cities[m.t]&&S.cities[m.t].o==S.pid)).sort((a,b)=>a.at-b.at);
 const inc=mine.filter(m=>m.o!=S.pid),out=mine.filter(m=>m.o==S.pid);
 const q=(arr,f)=>arr.map(f).join('')||'<p class="sub">Vide</p>';
 $('#side').innerHTML=`<section><h3>Chantier · ${esc(c.n)}</h3>${q(c.bq,(x,i)=>`<div class="qr"><span>${BLD[x.b].n} <b>${c.b[x.b]+c.bq.slice(0,i+1).filter(y=>y.b==x.b).length}</b></span><span class="t" data-at="${x.end}"></span>${i==c.bq.length-1?`<button class="mini" data-cb="${i}" aria-label="Annuler">×</button>`:''}</div>`)}</section>
<section><h3>Formation</h3>${q(c.uq.concat(c.nq),x=>`<div class="qr"><span>${uIco(x.k)} ${x.n} ${UN[x.k].n}</span>${x.next?`<span class="t" data-at="${x.next}"></span>`:'<span class="sub">en attente</span>'}</div>`)}</section>
<section><h3>Mouvements entrants</h3>${q(inc,mvRow)}</section><section><h3>Vos mouvements</h3>${q(out,mvRow)}</section>`}
// ---- vues
function vCite(){const c=cur(),def=uSum(c.u,x=>x.l?(x.d[0]+x.d[1]+x.d[2])/3:0)+c.sup.reduce((s,p)=>s+uSum(p.u,x=>x.l?(x.d[0]+x.d[1]+x.d[2])/3:0),0);
 return `<div class="scenebox">${scene(c)}<div class="sname"><h1>${esc(c.n)}</h1><span>${F(pts(c))} points · île ${c.isl+1}${c.god?' · protégée par '+GODS[c.god].n:''}${c.egide>S.gt?' · Égide active':''}</span></div></div>
<div class="cards3"><div class="card"><h2>Production / heure</h2><div class="big">${RES.map(r=>`<span>${RI[r]}${F(prodH(c,r))}</span>`).join('')}</div><p class="sub">Stockage ${F(cap(c))} · Population ${F(popUsed(c))} / ${F(popMax(c))}</p></div>
<div class="card"><h2>Garnison</h2><div class="units">${Object.keys(UN).filter(k=>c.u[k]).map(k=>`<span title="${UN[k].n}">${uIco(k)}${F(c.u[k])}</span>`).join('')||'<span class="sub">Aucune troupe</span>'}</div><p class="sub">Défense moyenne ${F(def*(1+.04*c.b.muraille))}${c.sup.length?' · '+c.sup.length+' soutien(s) stationné(s)':''}</p></div>
<div class="card"><h2>Villages de l’île</h2>${S.islands[c.isl].vil.map((v,i)=>{const cd=(c.vil[c.isl+'_'+i]||0);return `<div class="qr"><span>${esc(v.n)} <span class="sub">niv. ${v.lv}</span></span>${S.gt<cd?`<span class="t" data-at="${cd}"></span>`:`<button class="mini" data-farm="${c.isl}_${i}">Exiger</button>`}</div>`}).join('')}</div></div>
<div class="card"><h2>Bâtiments <span class="sub">— cliquez sur la cité ou ici</span></h2><div class="bgrid">${Object.keys(BLD).map(b=>bCard(c,b)).join('')}</div></div>`}
function bCard(c,b){const d=BLD[b],ok=rqOk(c,d.rq),mx=lvq(c,b)>=d.mx;
 return `<div class="bc ${ok?'':'lock'}"><button class="bname" data-open="${b}">${esc(d.n)} <b>${c.b[b]}</b></button>${ok?mx?'<span class="sub">Niveau max</span>':`${costH(c,bcost(c,b))}<span class="sub">${dur(btime(c,b))}</span><button class="up" data-build="${b}">${c.b[b]?'Niveau '+(lvq(c,b)+1):'Construire'}</button>`:`<span class="sub">Requiert ${Object.entries(d.rq).map(([x,l])=>BLD[x].n+' '+l).join(', ')}</span>`}</div>`}
function vMer(){return `<div class="mapbox">${mapSVG()}<div class="mapui"><button class="ib" data-zoom="-1" aria-label="Zoom avant">+</button><button class="ib" data-zoom="1" aria-label="Zoom arrière">−</button><button class="ib wide" data-center>Ma cité</button></div>
<div class="legend">${['self','ally','peace','neutral','war'].map(k=>`<span><i style="background:${COL[k]}"></i>${k=='self'?'Vous':ST[k]}</span>`).join('')}<span><i class="v"></i>Village</span><span><i class="e"></i>Libre</span></div></div>`}
function vArmee(){const cs=citiesOf(S.pid);const ks=Object.keys(UN);
 const away=[];Object.values(S.cities).forEach(x=>x.sup.forEach((s,i)=>{if(s.o==S.pid)away.push([x,s,i])}));
 const recv=[];cs.forEach(x=>x.sup.forEach((s,i)=>recv.push([x,s,i])));
 return `<div class="card"><h2>Troupes dans vos cités</h2><div class="scroll"><table class="tbl"><thead><tr><th>Cité</th>${ks.map(k=>`<th title="${UN[k].n}">${uIco(k)}</th>`).join('')}</tr></thead><tbody>${cs.map(x=>`<tr><td><button class="lnk" data-sel="${x.id}">${esc(x.n)}</button></td>${ks.map(k=>`<td>${x.u[k]||''}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
<div class="card"><h2>Vos soutiens à l’extérieur</h2>${away.map(([x,s,i])=>`<div class="qr"><span>${esc(x.n)} <span class="sub">(${esc(S.players[x.o].name)}) · ${F(uCount(s.u))} unités depuis ${esc(S.cities[s.f]?.n||'?')}</span></span><button class="mini" data-recall="${x.id}:${i}">Rappeler</button></div>`).join('')||'<p class="sub">Aucun.</p>'}</div>
<div class="card"><h2>Soutiens reçus</h2>${recv.map(([x,s,i])=>`<div class="qr"><span>${esc(x.n)} <span class="sub">· ${esc(S.players[s.o].name)} · ${F(uCount(s.u))} unités</span></span><button class="mini" data-recall="${x.id}:${i}">Renvoyer</button></div>`).join('')||'<p class="sub">Aucun.</p>'}</div>
<div class="card"><h2>Unités</h2><div class="scroll"><table class="tbl"><thead><tr><th>Unité</th><th>Attaque</th><th>Déf. cont.</th><th>Déf. tranch.</th><th>Déf. jet</th><th>Vitesse</th><th>Butin</th><th>Pop.</th></tr></thead><tbody>${ks.map(k=>{const u=UN[k];return `<tr><td>${uIco(k)} ${u.n}</td><td>${u.a}${u.l?' '+ATN[u.at]:''}</td>${u.l?u.d.map(x=>`<td>${x}</td>`).join(''):`<td colspan="3">${u.d} (naval)</td>`}<td>${u.v}</td><td>${u.cap||u.hold?(u.hold?u.hold+' places':u.cap):'—'}</td><td>${u.p}</td></tr>`}).join('')}</tbody></table></div></div>`}
function relBar(sc){return `<span class="relb"><i style="left:${(sc+100)/2}%"></i></span>`}
function vDiplo(){const bots=Object.values(S.players).filter(p=>!p.hum&&!p.dead).sort((a,b)=>ppts(b.id)-ppts(a.id));
 return `<div class="card"><h2>Diplomatie</h2><p class="sub">Les bots se souviennent de vos actes : attaques, cadeaux et échanges changent leur opinion. Un allié envoie des renforts quand vous êtes attaqué, si ses troupes peuvent arriver à temps.</p>
<div class="scroll"><table class="tbl"><thead><tr><th>Joueur</th><th>Tempérament</th><th>Points</th><th>Cités</th><th>Statut</th><th>Opinion</th><th></th></tr></thead><tbody>${bots.map(p=>`<tr><td><button class="lnk" data-player="${p.id}">${esc(p.name)}</button></td><td>${PERS[p.ai].n}</td><td>${F(ppts(p.id))}</td><td>${citiesOf(p.id).length}</td><td>${chip(p.st)}</td><td>${relBar(p.sc)}</td><td class="acts">${dActs(p)}</td></tr>`).join('')}</tbody></table></div></div>`}
function dActs(p){const b=[];if(p.st=='war')b.push(['peace','Proposer la paix']);if(p.st=='neutral')b.push(['peace','Pacte de paix'],['war','Déclarer la guerre']);
 if(p.st=='peace')b.push(['ally','Proposer une alliance'],['war','Déclarer la guerre']);if(p.st=='ally')b.push(['break','Rompre']);
 return b.map(([a,n])=>`<button class="mini ${a=='war'||a=='break'?'red':''}" data-dip="${p.id}:${a}">${n}</button>`).join('')+(p.st!='war'?`<button class="mini" data-trade="${p.id}">Commercer</button>`:'')}
function vRang(){const ps=Object.values(S.players).filter(p=>!p.dead).sort((a,b)=>ppts(b.id)-ppts(a.id));
 return `<div class="cards2"><div class="card"><h2>Classement</h2><table class="tbl"><thead><tr><th>#</th><th>Joueur</th><th>Points</th><th>Cités</th><th>Statut</th></tr></thead><tbody>${ps.map((p,i)=>`<tr class="${p.hum?'me':''}"><td>${i+1}</td><td>${p.hum?esc(p.name):`<button class="lnk" data-player="${p.id}">${esc(p.name)}</button>`}</td><td>${F(ppts(p.id))}</td><td>${citiesOf(p.id).length}</td><td>${p.hum?chip('self'):chip(p.st)}</td></tr>`).join('')}</tbody></table></div>
<div class="card"><h2>Chronique de l’Égée</h2>${S.news.map(n=>`<div class="news"><span class="sub">${clock(n.at).replace('Jour','J')}</span> ${esc(n.t)}</div>`).join('')||'<p class="sub">Rien à signaler.</p>'}</div></div>`}
function vRap(){const r=S.rep.find(x=>x.id==ui.rep)||S.rep[0];if(r)r.read=1;
 return `<div class="split"><div class="card list"><h2>Rapports <button class="mini" data-readall>Tout marquer lu</button></h2>${S.rep.map(x=>`<button class="ritem ${x.win?'w':'l'} ${x.read?'':'unread'} ${r&&x.id==r.id?'on':''}" data-rep="${x.id}"><b>${esc(x.title)}</b><span class="sub">${clock(x.at)}</span></button>`).join('')||'<p class="sub">Aucun rapport.</p>'}</div>
<div class="card">${r?repDetail(r):'<p class="sub">Sélectionnez un rapport.</p>'}</div></div>`}
function repDetail(r){let h=`<h2 class="${r.win?'okc':'noc'}">${esc(r.title)}</h2><p class="sub">${clock(r.at)}${r.who?' · '+esc(r.who):''}</p>${r.lines.map(l=>`<p>${esc(l)}</p>`).join('')}`;
 if(r.before){const ks=Object.keys(UN).filter(k=>r.before.a[k]||r.before.d[k]);h+=`<table class="tbl"><thead><tr><th>Unité</th><th>Attaquant</th><th>Pertes</th><th>Défenseur</th><th>Pertes</th></tr></thead><tbody>${ks.map(k=>`<tr><td>${uIco(k)} ${UN[k].n}</td><td>${r.before.a[k]||''}</td><td class="noc">${r.lossA[k]||''}</td><td>${r.before.d[k]||''}</td><td class="noc">${r.lossD[k]||''}</td></tr>`).join('')}</tbody></table>`;
  if(r.loot&&r.loot.some(x=>x))h+=`<p>Butin : ${fmtR(r.loot)}</p>`}
 if(r.spy){const s=r.spy;h+=`<h3>Troupes</h3><div class="units">${Object.keys(UN).filter(k=>s.units[k]).map(k=>`<span title="${UN[k].n}">${uIco(k)}${F(s.units[k])}</span>`).join('')||'<span class="sub">Aucune</span>'}</div><h3>Bâtiments</h3><p>${Object.keys(BLD).filter(b=>s.b[b]).map(b=>BLD[b].n+' '+s.b[b]).join(' · ')}</p><h3>Ressources</h3><p>${fmtR([s.r.w,s.r.s,s.r.a])}</p>`}
 return h}
function vMsg(){return `<div class="card"><h2>Messages</h2>${S.msg.map(m=>`<div class="msg ${m.act&&!m.done?'act':''}"><span class="sub">${m.at?clock(m.at):'Début'}${m.from?' · '+esc(S.players[m.from].name):''}</span><p>${esc(m.t)}</p>${m.act?m.done?`<span class="sub">${m.done}</span>`:`<div class="acts"><button class="mini" data-ans="${m.id}:1">Accepter</button><button class="mini red" data-ans="${m.id}:0">Refuser</button></div>`:''}</div>`).join('')}</div>`}
// ---- fenêtres
function openM(kind,arg){ui.modal={kind,arg};renderM()}
function closeM(){ui.modal=null;$('#modal').hidden=true;$('#modal').innerHTML=''}
function renderM(){const m=ui.modal;if(!m)return;const el=$('#modal');el.hidden=false;let t='',b='';
 if(m.kind=='b'){[t,b]=bModal(m.arg)}else if(m.kind=='t'){[t,b]=tModal(m.arg)}else if(m.kind=='player'){[t,b]=pModal(m.arg)}else if(m.kind=='trade'){[t,b]=trModal(m.arg)}else if(m.kind=='new'){[t,b]=newModal()}else if(m.kind=='over'){t='Votre empire est tombé';b='<p>Votre dernière cité a été conquise. Le monde continue sans vous…</p><button class="up" data-newgame>Nouvelle partie</button>'}else if(m.kind=='menu'){t='Partie';b=`<p class="sub">Partie enregistrée automatiquement dans ce navigateur. Elle ne progresse que lorsque le jeu est ouvert et non en pause.</p><div class="acts"><button class="up" data-savenow>Enregistrer maintenant</button><button class="mini red" data-newgame>Nouvelle partie</button></div>`}
 el.innerHTML=`<div class="mod" role="dialog" aria-modal="true" aria-label="${esc(t)}"><header><h2>${t}</h2>${m.kind=='new'&&!S?'':'<button class="ib" data-close aria-label="Fermer">×</button>'}</header><div class="mb">${b}</div></div>`;
 const f=el.querySelector('input,select');if(f&&m.kind!='b')f.focus();updCmd()}
function bModal(id){const c=cur(),d=BLD[id],ok=rqOk(c,d.rq),mx=lvq(c,id)>=d.mx;let b=`<p>${d.d}</p>`;
 b+=ok?(mx?'<p class="sub">Niveau maximum.</p>':`<div class="upg">${costH(c,bcost(c,id))}<span class="sub">${dur(btime(c,id))}${d.pop?' · '+d.pop+' pop.':''}</span><button class="up" data-build="${id}">${c.b[id]?'Améliorer au niveau '+(lvq(c,id)+1):'Construire'}</button></div>`):`<p class="noc">Requiert ${Object.entries(d.rq).map(([x,l])=>BLD[x].n+' '+l).join(', ')}</p>`;
 if(id=='senat')b+=`<h3>Tous les bâtiments</h3><div class="bgrid">${Object.keys(BLD).map(x=>bCard(c,x)).join('')}</div>`;
 if(['bois','carriere','mine'].includes(id)){const r={bois:'w',carriere:'s',mine:'a'}[id];b+=`<p>Production : <b>${F(prodH(c,r))}</b> / heure.</p>`}
 if(id=='ferme')b+=`<p>Population : ${F(popUsed(c))} / ${F(popMax(c))}</p>`;
 if(id=='entrepot')b+=`<p>Capacité : ${F(cap(c))} par ressource.</p>`;
 if(id=='muraille')b+=`<p>Bonus actuel : +${c.b.muraille*4} % de défense terrestre. Chaque paire de catapultes ennemies ignore un niveau.</p>`;
 if(id=='caserne'||id=='port')b+=`<h3>Recrutement</h3>`+Object.keys(UN).filter(k=>(UN[k].l?1:0)==(id=='caserne'?1:0)).map(k=>recRow(c,k)).join('');
 if(id=='temple'&&c.b.temple){if(!c.god)b+=`<h3>Choisissez le dieu protecteur</h3><div class="gods">${Object.entries(GODS).map(([g,G])=>`<button class="god" data-god="${g}"><b>${G.n}</b>${Object.values(G.pw).map(p=>`<span>${p.n} : ${p.d}</span>`).join('')}</button>`).join('')}</div>`;
  else b+=`<h3>${GODS[c.god].n} · faveur ${F(S.fav[c.god])} / 500</h3>${Object.entries(GODS[c.god].pw).map(([k,p])=>`<div class="qr"><span><b>${p.n}</b> <span class="sub">(${p.c} faveur) ${p.d}</span></span>${p.tg=='self'?`<button class="mini" data-cast="${k}">Invoquer</button>`:`<span class="sub">${p.tg=='city'?'depuis la carte':'depuis les mouvements'}</span>`}</div>`).join('')}<p class="sub">La faveur s’accumule par dieu, pour toutes les cités qui le vénèrent.</p>`}
 if(id=='marche')b+=`<p>Capacité marchande : ${F(c.b.marche*500)} par envoi. Échangez avec les autres joueurs depuis la Diplomatie ou la carte.</p><button class="mini" data-view="diplo">Ouvrir la diplomatie</button>`;
 if(id=='grotte')b+=`<p>Pour espionner, envoyez de l’argent depuis la carte. L’espion réussit s’il emporte plus de ${F(c.b.grotte*900+200)} argent contre une cité de votre niveau de grotte.</p>`;
 return [esc(d.n)+' — niveau '+c.b[id],b]}
function recRow(c,k){const u=UN[k],ok=uOk(c,k),m=maxTrain(c,k);
 return `<div class="rec ${ok?'':'lock'}">${uIco(k)}<div><b>${u.n}</b> <span class="sub">${u.l?'Att. '+u.a+' '+ATN[u.at]+' · Déf. '+u.d.join('/'):u.hold?'Transporte '+u.hold+' pop.':'Att. '+u.a+' · Déf. '+u.d}${u.cap?' · butin '+u.cap:''} · vit. ${u.v} · pop. ${u.p}</span><div>${ok?costH(c,u.c)+' <span class="sub">'+dur(u.t/S.speed/(1+.06*(u.l?c.b.caserne:c.b.port)))+'</span>':`<span class="noc">Requiert ${BLD[u.rq[0]].n} ${u.rq[1]}${u.rq2?', '+BLD[u.rq2[0]].n+' '+u.rq2[1]:''}</span>`}</div></div>
 ${ok?`<div class="rin"><input type="number" min="0" max="${m}" value="" placeholder="0" id="n-${k}" aria-label="Nombre de ${u.n}"><button class="mini" data-max="${k}">max ${m}</button><button class="up" data-train="${k}">Former</button></div>`:''}</div>`}
function tModal(id){const c=cur(),isSlot=id[0]=='S',isV=id[0]=='V';
 if(isV){const[i,v]=id.slice(1).split('_').map(Number),vil=S.islands[i].vil[v],own=citiesOf(S.pid).filter(x=>x.isl==i);
  return ['Village '+esc(vil.n),`<p>Village paysan de niveau ${vil.lv}. Les cités situées sur la même île peuvent exiger des ressources régulièrement.</p>${own.length?own.map(x=>{const cd=x.vil[i+'_'+v]||0;return `<div class="qr"><span>${esc(x.n)}</span>${S.gt<cd?`<span class="t" data-at="${cd}"></span>`:`<button class="mini" data-farm="${i}_${v}" data-fc="${x.id}">Exiger</button>`}</div>`}).join(''):'<p class="sub">Vous n’avez aucune cité sur cette île.</p>'}`]}
 const t=tpos(id),tc=S.cities[id],d=Math.hypot(t.x-c.x,t.y-c.y);
 const tabs=isSlot?[['col','Coloniser']]:tc.o==S.pid?[['sup','Déplacer / soutenir']]:[['atk','Attaquer'],['sup','Soutenir'],['spy','Espionner']].concat(S.players[tc.o].st!='war'?[['trade','Commercer']]:[]);
 const tab=tabs.some(x=>x[0]==ui.mtab)?ui.mtab:tabs[0][0];ui.mtab=tab;
 let h=isSlot?`<p>Emplacement libre sur l’île ${t.isl+1}. Envoyez un navire colonisateur pour fonder une nouvelle cité.</p>`:`<p>${chip(tc.o==S.pid?'self':rel(S.pid,tc.o))} Cité de <button class="lnk" data-player="${tc.o}">${esc(S.players[tc.o].name)}</button> · ${F(pts(tc))} points · île ${tc.isl+1}</p>`;
 h+=`<p class="sub">Depuis ${esc(c.n)} · distance ${F(d)}${!isSlot&&tc.isl==c.isl?' · même île : pas besoin de transports':''}</p><div class="tabs">${tabs.map(([k,n])=>`<button data-mtab="${k}" aria-current="${k==tab}">${n}</button>`).join('')}${!isSlot&&tc.o!=S.pid?`<button data-foudre="${id}" class="gtab">Pouvoirs divins</button>`:''}</div>`;
 if(tab=='spy')h+=c.b.grotte?`<div class="frm"><label>Argent envoyé <input type="number" id="spyamt" min="0" value="1000"></label><button class="up" data-go="spy">Envoyer l’espion</button></div><p class="sub">Arrivée : <b data-dur="${travelSec(c,t,{},'spy')}"></b></p>`:'<p class="noc">Construisez une Grotte pour espionner.</p>';
 else if(tab=='trade')h+=trForm(c,tc);
 else{const ks=Object.keys(UN).filter(k=>c.u[k]>0&&(tab!='col'||!UN[k].l||true));
  h+=ks.length?`<div class="cmd">${ks.map(k=>`<label class="cu">${uIco(k)}<span>${UN[k].n}<button class="lnk" data-all="${k}">${c.u[k]}</button></span><input type="number" min="0" max="${c.u[k]}" id="u-${k}" placeholder="0"></label>`).join('')}</div><div class="acts"><button class="mini" data-allland>Toutes les troupes</button><button class="mini" data-none>Aucune</button></div><div id="sum" class="sum"></div><button class="up" data-go="${tab}">${{atk:'Lancer l’attaque',sup:'Envoyer le soutien',col:'Coloniser'}[tab]}</button>`:'<p class="sub">Aucune troupe dans cette cité.</p>'}
 return [isSlot?'Emplacement libre':esc(tc.n),h]}
function selU(){const u={};for(const k in UN){const e=$('#u-'+k);if(e)u[k]=Math.max(0,Math.min(+e.value||0,cur().u[k]))}return u}
function updCmd(){const s=$('#sum');if(!s||!ui.modal||ui.modal.kind!='t')return;const c=cur(),u=selU(),t=tpos(ui.modal.arg),at={c:0,t:0,j:0};
 for(const k in u)if(u[k]&&UN[k].l)at[UN[k].at]+=u[k]*UN[k].a;const na=uSum(u,x=>x.l?0:x.a),lp=landPop(u),h=hold(u),nt=needTr(c,t,u);
 const sec=uCount(u)?travelSec(c,t,u,ui.mtab):0;
 s.innerHTML=`<span>Attaque : ${F(at.c)} cont. · ${F(at.t)} tranch. · ${F(at.j)} jet · ${F(na)} navale</span><span class="${nt&&lp>h?'noc':''}">Places : ${lp} / ${nt?h:'—'}</span><span>Butin : ${F(uSum(u,x=>x.cap||0))}</span>${sec?`<span>Trajet <b>${dur(sec)}</b> · arrivée <b data-dur="${sec}">${clock(S.gt+sec*1000)}</b></span>`:''}`}
function trForm(c,tc){return c.b.marche?`<p class="sub">Capacité marchande : ${F(c.b.marche*500)}. Laissez « demander » à zéro pour un cadeau, qui améliore l’opinion.</p><div class="trf"><b>Vous envoyez</b>${RES.map(r=>`<label>${RI[r]}<input type="number" min="0" id="tg-${r}" placeholder="0"></label>`).join('')}<b>Vous demandez</b>${RES.map(r=>`<label>${RI[r]}<input type="number" min="0" id="tr-${r}" placeholder="0"></label>`).join('')}</div><button class="up" data-offer="${tc.id}">Proposer</button>`:'<p class="noc">Construisez une Agora pour commercer.</p>'}
function trModal(pid){const p=S.players[pid],cs=citiesOf(pid),c=cur();const tc=cs.sort((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y))[0];
 return ['Commerce avec '+esc(p.name),tc?`<p class="sub">Cité la plus proche : ${esc(tc.n)} · ${chip(p.st)}</p>`+trForm(c,tc):'<p>Aucune cité.</p>']}
function pModal(pid){const p=S.players[pid];return [esc(p.name),`<p>${chip(p.st)} ${PERS[p.ai].n} · ${F(ppts(pid))} points ${relBar(p.sc)}</p><div class="acts">${dActs(p)}</div><h3>Cités</h3>${citiesOf(pid).map(c=>`<div class="qr"><button class="lnk" data-goto="${c.id}">${esc(c.n)}</button><span class="sub">${F(pts(c))} pts · île ${c.isl+1}</span></div>`).join('')}`]}
function newModal(){return ['Nouvelle partie',`<p>Fondez votre cité dans un archipel peuplé de 30 dirigeants rivaux qui bâtissent, commercent, s’allient et se font la guerre en temps réel. Le temps ne s’écoule que lorsque le jeu est ouvert et non en pause.</p>
<div class="frm col"><label>Votre nom <input id="ng-name" value="Archonte" maxlength="20"></label><label>Nom de votre cité <input id="ng-city" value="Thalassa" maxlength="20"></label>
<label>Difficulté <select id="ng-diff"><option value="easy">Facile — bots plus lents et pacifiques</option><option value="normal" selected>Normal</option><option value="hard">Difficile — bots rapides, agressifs, précis</option></select></label>
<label>Vitesse du monde <select id="ng-speed">${[1,2,3,5,10].map(v=>`<option value="${v}" ${v==3?'selected':''}>x${v}${v==1?' — lent, façon MMO':v==10?' — très rapide':''}</option>`).join('')}</select></label></div><button class="up" data-start>Fonder la cité</button>`]}
// ---- rendu global
function view(){const c=cur();if(!c){if(S.over&&(!ui.modal||ui.modal.kind!='over'))openM('over');return}
 $('#main').innerHTML={cite:vCite,mer:vMer,armee:vArmee,diplo:vDiplo,rang:vRang,rap:vRap,msg:vMsg}[ui.view]();
 if(ui.view=='mer')fitMap();nav();aside();cityBox();timers()}
function refresh(){ui.sig=sig();view();if(ui.modal&&['b'].includes(ui.modal.kind))renderM()}
function sig(){return JSON.stringify([S.cur,citiesOf(S.pid).map(c=>[c.id,c.b,c.bq.length,c.uq.length?c.uq[0].n:0,c.nq.length?c.nq[0].n:0,uCount(c.u),c.sup.length,c.god]),S.mv.filter(m=>m.o==S.pid||(S.cities[m.t]&&S.cities[m.t].o==S.pid)).map(m=>m.id),S.rep.length,S.msg.length,ui.view=='rang'||ui.view=='mer'||ui.view=='diplo'?S.news.length:0,Object.values(S.players).map(p=>p.st).join('')])}
function timers(){const g=S.gt;$$('[data-at]').forEach(e=>e.textContent=dur((+e.dataset.at-g)/1000));$$('[data-dur]').forEach(e=>e.textContent=clock(g+(+e.dataset.dur)*1000));
 $$('[data-mvd]').forEach(e=>{const m=S.mv.find(x=>x.id==e.dataset.mvd);if(!m)return;const a=tpos(m.f),b=tpos(m.t);if(!a||!b)return;const p=Math.min(1,Math.max(0,(g-m.st)/(m.at-m.st)));e.setAttribute('cx',a.x+(b.x-a.x)*p);e.setAttribute('cy',a.y+(b.y-a.y)*p)})}
function fitMap(){const m=$('#map');if(!m)return;ui.ar=m.clientHeight/Math.max(1,m.clientWidth);m.setAttribute('viewBox',`${ui.vb.x} ${ui.vb.y} ${ui.vb.w} ${ui.vb.w*ui.ar}`)}
function centerOn(c){ui.vb.x=c.x-ui.vb.w/2;ui.vb.y=c.y-ui.vb.w*ui.ar/2;fitMap()}
// ---- boucle
let last=performance.now(),saveT=0;
function loop(){const now=performance.now();let dt=(now-last)/1000;last=now;if(!S)return;
 if(!S.paused&&!S.over){dt=Math.min(dt,2);while(dt>1e-6){const d=Math.min(dt,5);step(d);dt-=d}}
 while(notes.length){const n=notes.shift();if(n.kind!='bld'||ui.view!='cite')toast(n.t,n.kind)}
 if(S.over&&(!ui.modal||ui.modal.kind!='over')){openM('over')}
 topBar();timers();const s=sig();if(s!==ui.sig&&!ui.drag&&!(document.activeElement&&document.activeElement.matches('#main input'))){ui.sig=s;view()}
 if((saveT+=1)>=60){saveT=0;save()}}
// ---- événements
document.addEventListener('click',e=>{const q=a=>e.target.closest('['+a+']');let x;if(!S&&!q('data-start'))return;
 if(x=q('data-view')){ui.view=x.dataset.view;closeM();view();if(ui.view=='mer')centerOn(cur());$('#main').scrollTop=0;return}
 if(q('data-close')||e.target.id=='modal'){if(S)closeM();return}
 if(x=q('data-start')){const o={name:$('#ng-name').value.trim()||'Archonte',city:$('#ng-city').value.trim()||'Thalassa',diff:$('#ng-diff').value,speed:+$('#ng-speed').value};newGame(o);save();closeM();ui.view='cite';view();toast('Bienvenue, '+o.name+' !');return}
 if(q('data-newgame')){if(confirmTwice(e.target))openM('new');return}
 if(q('data-savenow')){done('',save()?'Partie enregistrée':'');return}
 if(x=q('data-build'))return done(build(cur(),x.dataset.build),BLD[x.dataset.build].n+' en construction');
 if(x=q('data-cb'))return (cancelBuild(cur(),+x.dataset.cb),done('','Construction annulée'));
 if(x=q('data-open'))return openM('b',x.dataset.open);
 if(x=e.target.closest('.scene .bd'))return openM('b',x.dataset.b);
 if(x=q('data-train')){const n=+($('#n-'+x.dataset.train).value||0);return done(n?train(cur(),x.dataset.train,n):'Indiquez un nombre',n+' × '+UN[x.dataset.train].n+' en formation')}
 if(x=q('data-max')){$('#n-'+x.dataset.max).value=maxTrain(cur(),x.dataset.max);return}
 if(x=q('data-god')){cur().god=x.dataset.god;return done('',GODS[x.dataset.god].n+' protège désormais '+cur().n)}
 if(x=q('data-cast'))return done(cast(cur(),x.dataset.cast),'Pouvoir invoqué');
 if(x=q('data-farm')){const[i,v]=x.dataset.farm.split('_').map(Number),c=x.dataset.fc?S.cities[x.dataset.fc]:cur();return done(farm(c,i,v),'Le village vous livre des ressources')}
 if(x=q('data-cn')){const cs=citiesOf(S.pid),i=cs.findIndex(c=>c.id==S.cur);S.cur=cs[(i+ +x.dataset.cn+cs.length)%cs.length].id;closeM();return view()}
 if(x=q('data-sel')){S.cur=x.dataset.sel;ui.view='cite';return view()}
 if(x=q('data-goto')){const c=S.cities[x.dataset.goto];closeM();ui.view='mer';view();centerOn(c);return openM('t',c.id)}
 if(x=q('data-zoom')){const k=+x.dataset.zoom>0?1.25:.8,cx=ui.vb.x+ui.vb.w/2,cy=ui.vb.y+ui.vb.w*ui.ar/2;ui.vb.w=Math.max(160,Math.min(1400,ui.vb.w*k));centerOn({x:cx,y:cy});return}
 if(q('data-center'))return centerOn(cur());
 if(x=q('data-mtab')){ui.mtab=x.dataset.mtab;return renderM()}
 if(x=q('data-all')){$('#u-'+x.dataset.all).value=cur().u[x.dataset.all];return updCmd()}
 if(q('data-allland')){for(const k in UN){const el=$('#u-'+k);if(el)el.value=cur().u[k]}return updCmd()}
 if(q('data-none')){$$('.cmd input').forEach(i=>i.value='');return updCmd()}
 if(x=q('data-go')){const c=cur(),k=x.dataset.go,id=ui.modal.arg;let e2;
  if(k=='spy')e2=send('spy',c,id,{},{r:[0,0,Math.max(0,+$('#spyamt').value||0)]});else e2=send(k,c,id,selU());
  if(!e2)closeM();return done(e2,{atk:'Attaque lancée',sup:'Soutien en route',spy:'Espion en route',col:'Colons en route'}[k])}
 if(x=q('data-offer')){const g=RES.map(r=>Math.max(0,+$('#tg-'+r).value||0)),w=RES.map(r=>Math.max(0,+$('#tr-'+r).value||0));if(!g.some(v=>v))return toast('Indiquez ce que vous envoyez','bad');
  const r=tradeOffer(cur(),S.cities[x.dataset.offer],g,w);if(r.ok)closeM();return done(r.ok?'':r.t,r.t)}
 if(x=q('data-dip')){const[id,a]=x.dataset.dip.split(':');if(a=='war'&&!confirmTwice(x))return;const t=diplo(id,a);const p=S.players[id];closeM();return done('',t||ST[p.st])}
 if(x=q('data-trade'))return openM('trade',x.dataset.trade);
 if(x=q('data-player'))return openM('player',x.dataset.player);
 if(x=q('data-ans')){const[id,y]=x.dataset.ans.split(':');return done(answer(+id,y=='1'),y=='1'?'Accepté':'Refusé')}
 if(x=q('data-cancel')){const m=S.mv.find(v=>v.id==x.dataset.cancel);return done(m?cancelMove(m):'', 'Mouvement annulé : les troupes font demi-tour')}
 if(x=q('data-storm')){const c=S.cities[S.mv.find(v=>v.id==x.dataset.storm)?.t];return done(c?cast(c,'tempete',+x.dataset.storm):'Introuvable','La tempête frappe la flotte ennemie')}
 if(x=q('data-foudre')){const c=cur();if(!c.god)return toast('Choisissez un dieu au temple','bad');const pw=c.god=='zeus'?'foudre':c.god=='athena'?'sagesse':null;if(!pw)return toast(GODS[c.god].n+' n’a pas de pouvoir ciblant une cité','bad');return done(cast(c,pw,x.dataset.foudre),GODS[c.god].pw[pw].n+' invoquée')}
 if(x=q('data-recall')){const[cid,i]=x.dataset.recall.split(':'),c=S.cities[cid],s=c.sup.splice(+i,1)[0];if(s)goBack({o:s.o,f:s.f,t:c.id,u:s.u});return done('','Les troupes rentrent')}
 if(x=q('data-rep')){ui.rep=+x.dataset.rep;return view()}
 if(q('data-readall')){S.rep.forEach(r=>r.read=1);return view()}
 if(q('data-menu'))return openM('menu');
 if(q('data-pause')){S.paused=!S.paused;ui.auto=false;save();return topBar()}});
function confirmTwice(el){if(el.dataset.sure)return true;el.dataset.sure=1;const t=el.textContent;el.textContent='Confirmer ?';setTimeout(()=>{if(el.isConnected){delete el.dataset.sure;el.textContent=t}},3000);return false}
document.addEventListener('change',e=>{if(e.target.id=='csel'){S.cur=e.target.value;closeM();view()}});
document.addEventListener('input',e=>{if(e.target.closest('.cmd'))updCmd()});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&ui.modal&&S)closeM();if(e.key=='Enter'&&e.target.matches('.bd'))openM('b',e.target.dataset.b);
 if(e.code=='Space'&&S&&!e.target.matches('input,select,textarea,button')){e.preventDefault();S.paused=!S.paused;topBar()}});
// carte : glisser et zoomer
document.addEventListener('pointerdown',e=>{const m=e.target.closest('#map');if(!m)return;ui.drag={x:e.clientX,y:e.clientY,vx:ui.vb.x,vy:ui.vb.y,mv:false,t:e.target.closest('[data-c],[data-s],[data-v]'),k:ui.vb.w/m.clientWidth};m.setPointerCapture(e.pointerId)});
document.addEventListener('pointermove',e=>{const d=ui.drag;if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(Math.abs(dx)+Math.abs(dy)>4)d.mv=true;if(d.mv){ui.vb.x=d.vx-dx*d.k;ui.vb.y=d.vy-dy*d.k;fitMap()}});
document.addEventListener('pointerup',()=>{const d=ui.drag;ui.drag=null;if(!d||d.mv||!d.t)return;const t=d.t;
 if(t.dataset.c){const c=S.cities[t.dataset.c];if(c.o==S.pid&&c.id==S.cur){ui.view='cite';return view()}openM('t',c.id)}else if(t.dataset.s)openM('t',t.dataset.s);else if(t.dataset.v)openM('t','V'+t.dataset.v)});
document.addEventListener('wheel',e=>{const m=e.target.closest('#map');if(!m)return;e.preventDefault();const r=m.getBoundingClientRect(),k=e.deltaY>0?1.15:.87,px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
 const nw=Math.max(160,Math.min(1400,ui.vb.w*k)),wx=ui.vb.x+px*ui.vb.w,wy=ui.vb.y+py*ui.vb.w*ui.ar;ui.vb.w=nw;ui.vb.x=wx-px*nw;ui.vb.y=wy-py*nw*ui.ar;fitMap()},{passive:false});
addEventListener('resize',()=>{if(ui.view=='mer')fitMap()});
document.addEventListener('visibilitychange',()=>{if(!S)return;if(document.hidden){if(!S.paused){S.paused=true;ui.auto=true}save()}else if(ui.auto){S.paused=false;ui.auto=false;last=performance.now()}});
addEventListener('pagehide',()=>{if(S)save()});
// démarrage
if(load()){view();topBar()}else openM('new');
setInterval(loop,250);
window.__adv=sec=>{for(let i=0;i<sec;i+=10)step(10);loop()};
