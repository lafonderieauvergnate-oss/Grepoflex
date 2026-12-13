'use strict';
/* Thalassa — interface PC */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ui={view:'cite',vb:{x:0,y:0,w:560},ar:.6,modal:null,rep:null,sig:'',drag:null,auto:false,isl:null,mtab:'atk',sim:null};
const RI={w:'<svg viewBox="0 0 20 20"><rect x="1" y="6" width="17" height="8" rx="4" fill="#9a5f2c"/><rect x="1" y="6" width="17" height="3" rx="1.5" fill="#b8763d"/><circle cx="15" cy="10" r="3.4" fill="#e7bf84"/><circle cx="15" cy="10" r="1.4" fill="none" stroke="#b07a40"/></svg>',
s:'<svg viewBox="0 0 20 20"><path d="M2 16l2-9 7-4 7 5v8z" fill="#8f979c"/><path d="M4 7l7-4 7 5-7 2z" fill="#cfd5d8"/><path d="M11 10v6" stroke="#767e83"/></svg>',
a:'<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="#d5dbe0" stroke="#8b979f" stroke-width="1.4"/><circle cx="10" cy="10" r="4.5" fill="none" stroke="#8b979f"/><path d="M8 8l4 4M12 8l-4 4" stroke="#8b979f"/></svg>',
p:'<svg viewBox="0 0 20 20"><circle cx="10" cy="6" r="3.6" fill="#ead9bd"/><path d="M3 18c0-5 3.5-7.5 7-7.5s7 2.5 7 7.5z" fill="#ead9bd"/></svg>',
f:'<svg viewBox="0 0 20 20"><path d="M10 1c1.5 5 6 6 6 11a6 6 0 0 1-12 0c0-2.5 1.5-4 3-5 0 2.5 1 3.5 2.5 3.5C8.5 7 9 4 10 1z" fill="#f0b43c"/><path d="M10 9c1 2 3 3 3 5a3 3 0 0 1-6 0c0-1.5 1-2.5 3-5z" fill="#fff1c4"/></svg>'};
const NI={cite:'<path d="M3 21h18M5 21V10M9.5 21V10M14.5 21V10M19 21V10M2 10l10-7 10 7z"/>',ile:'<path d="M3 17c3-6 15-6 18 0M7 15c1-4 9-5 10 0M12 11V4l4 3-4 2"/>',mer:'<path d="M3 16q3-3 6 0t6 0 6 0M3 20q3-3 6 0t6 0 6 0M12 3v10M12 4l6 7h-6"/>',armee:'<path d="M12 2l8 3v7c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V5z"/><path d="M12 7v9M8.5 10.5h7"/>',
diplo:'<path d="M3 13l4-4 4 3 3-3 7 6M7 9l-4 4 6 6 3-3M17 15l-5 5"/>',rang:'<path d="M5 21V12M12 21V5M19 21v-6M3 21h18"/>',rap:'<path d="M6 3h9l4 4v14H6zM9 10h7M9 14h7M9 18h4"/>',msg:'<path d="M3 5h18v12H8l-5 4z"/>'};
const VIEWS=[['cite','Cité'],['ile','Île'],['mer','Carte'],['armee','Armée'],['diplo','Diplomatie'],['rang','Classement'],['rap','Rapports'],['msg','Messages']];
const uIco=k=>portrait(k,'ui');
// illustrations peintes (assets/) à la place des icônes vectorielles quand elles existent
const IMG=(k,c)=>A(k)?`<img class="${c}" src="${A(k)}" alt="">`:'';
for(const[k,a]of[['w','ic_w'],['s','ic_s'],['a','ic_a'],['p','ic_pop'],['f','ic_fav']])if(A(a))RI[k]=IMG(a,'ri');
const costH=(c,cost)=>'<span class="cost">'+cost.map((x,i)=>x?`<span class="${c.r[RES[i]]<x?'no':''}">${RI[RES[i]]}${F(x)}</span>`:'').join('')+'</span>';
const chip=st=>`<span class="chip ${st}">${st=='self'?'Vous':ST[st]}</span>`;
const unitsH=u=>Object.keys(UN).filter(k=>u[k]).map(k=>`<span title="${UN[k].n}">${uIco(k)}${F(u[k])}</span>`).join('')||'<span class="sub">Aucune</span>';
function cur(){let c=S.cities[S.cur];if(!c||c.o!=S.pid){const m=citiesOf(S.pid)[0];S.cur=m?m.id:null;c=m}return c}
function toast(t,k=''){const d=document.createElement('div');d.className='toast '+k;d.textContent=t;$('#toasts').prepend(d);setTimeout(()=>d.classList.add('out'),3800);setTimeout(()=>d.remove(),4300);while($('#toasts').children.length>3)$('#toasts').lastChild.remove()}
function done(e,ok){if(e){toast(e,'bad');sfx('bad')}else if(ok){toast(ok);sfx('click')}refresh();saveW()}
function saveW(){if(save()){ui.sf=0;return true}if(!ui.sf){ui.sf=1;toast('Espace de sauvegarde plein : supprimez un ancien monde (menu Mondes)','bad')}return false}
// ---- en-tête
function topBar(){const c=cur();if(!c)return;const k=cap(c);
 $('#res').innerHTML=RES.map(r=>`<div class="rs ${c.r[r]>=k?'full':''}" title="${{w:'Bois',s:'Pierre',a:'Argent'}[r]} : +${F(prodH(c,r))}/h · stockage ${F(k)}">${RI[r]}<b>${F(c.r[r])}</b><i style="width:${Math.min(100,c.r[r]/k*100)}%"></i></div>`).join('')+
 `<div class="rs" title="Population libre">${RI.p}<b>${F(popMax(c)-popUsed(c))}</b></div>`+(c.god?`<div class="rs" title="Faveur de ${GODS[c.god].n}">${RI.f}<b>${F(S.fav[c.god])}</b></div>`:'');
 $('#clock').textContent=clock(S.gt);$('#speed').textContent='Vitesse x'+S.speed+' · '+DIFF[S.diff].n+' · v'+VER;
 $('#pause').innerHTML=S.paused?'<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>Reprendre':'<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/></svg>Pause';
 document.body.classList.toggle('paused',!!S.paused);
 const inc=S.mv.filter(m=>m.k=='atk'&&m.o!=S.pid&&watched(m)).length,sg=citiesOf(S.pid).filter(c=>c.siege).length;
 $('#alert').hidden=!inc&&!sg;$('#alert').textContent=(sg?sg+' siège'+(sg>1?'s':'')+' · ':'')+(inc?inc+' attaque'+(inc>1?'s':'')+' entrante'+(inc>1?'s':''):'')}
function cityBox(){const cs=citiesOf(S.pid),c=cur();$('#cbox').innerHTML=`<button class="ib" data-cn="-1" aria-label="Cité précédente">‹</button><select id="csel" aria-label="Cité">${cs.map(x=>`<option value="${x.id}" ${x.id==c.id?'selected':''}>${esc(x.n)}${x.siege?' (assiégée)':''}</option>`).join('')}</select><button class="ib" data-cn="1" aria-label="Cité suivante">›</button>`}
function nav(){const un=S.rep.filter(r=>!r.read).length,um=S.msg.filter(m=>m.act&&!m.done).length;
 $('#nav').innerHTML=VIEWS.map(([k,n])=>`<button data-view="${k}" aria-current="${ui.view==k}">${IMG('nav_'+k,'ni')||`<svg viewBox="0 0 24 24">${NI[k]}</svg>`}${n}${k=='rap'&&un?`<span class="dot">${un}</span>`:''}${k=='msg'&&um?`<span class="dot">${um}</span>`:''}</button>`).join('')}
// ---- panneau latéral
function mvRow(m){const fc=S.cities[m.f],tc=S.cities[m.t],inc=m.o!=S.pid;
 const lab={atk:'Attaque',sup:'Soutien',ret:'Retour',trade:'Commerce',spy:'Espion',col:'Colonisation',vatk:'Attaque de village',qst:'Quête d’île'}[m.k];
 const tn=tc?tc.n:m.t[0]=='V'?'village':m.t[0]=='Q'?'quête':'emplacement libre',fn=m.mk&&inc?'Marché':fc?fc.n:'?',cls=m.k=='atk'?(inc?'in':'out'):m.k;
 const canC=!inc&&m.k!='ret'&&S.gt-m.st<Math.min(600*1000/S.speed,(m.at-m.st)/2),orc=inc&&m.k=='atk'&&tc&&tc.sp[1]=='oracle';
 const vsSiege=inc&&tc&&tc.o!=S.pid&&tc.siege&&tc.siege.o==S.pid;
 return `<div class="mvr ${cls}"><div><b>${m.mk?'Livraison du marché':lab+(inc?' de '+esc(S.players[m.o].name):'')}${vsSiege?' <span class="noc">contre votre siège</span>':''}</b><span>${esc(fn)} → ${esc(tn)}</span>${m.k=='atk'&&inc?(orc?`<span class="units sm">${unitsH(m.u)}</span>`:''):`<span class="sub">${uCount(m.u)?F(uCount(m.u))+' unités':''}${m.r&&m.r.some(x=>x)?' · '+F(m.r[0]+m.r[1]+m.r[2])+' ress.':''}</span>`}</div>
 <div class="tm"><span class="t" data-at="${m.at}"></span><span class="sub">${clock(m.at).replace('Jour','J')}</span>${canC?`<button class="mini" data-cancel="${m.id}">Annuler</button>`:''}${inc&&m.k=='atk'&&tc&&tc.god=='poseidon'?`<button class="mini" data-storm="${m.id}">Tempête</button>`:''}</div></div>`}
function questBox(){const q=QUESTS[S.q];if(!q)return '';const ok=questDone(),r=qReward(S.q);
 return `<section class="quest ${ok?'ok':''}"><h3>Quête ${S.q+1}/${QUESTS.length} · ${esc(q[0])}</h3><p>${esc(q[1])}</p><div class="qr"><span class="cost">${r.map((x,i)=>`<span>${RI[RES[i]]}${F(x)}</span>`).join('')}</span><button class="mini" data-claim ${ok?'':'disabled'}>${ok?'Réclamer':'En cours'}</button></div></section>`}
function aside(){const c=cur(),mine=S.mv.filter(watched).sort((a,b)=>a.at-b.at);
 const inc=mine.filter(m=>m.o!=S.pid),out=mine.filter(m=>m.o==S.pid),sch=S.sched.filter(s=>s.o==S.pid);
 const sieges=Object.values(S.cities).filter(x=>x.siege&&(x.o==S.pid||x.siege.o==S.pid));
 const q=(arr,f)=>arr.map(f).join('')||'<p class="sub">Vide</p>';
 $('#side').innerHTML=questBox()+(sieges.length?`<section><h3>Sièges</h3>${sieges.map(x=>{const ia=S.mv.filter(m=>m.t==x.id&&m.k=='atk'&&(x.siege.o==S.pid?m.o!=S.pid:m.o!=S.pid&&m.o!=x.siege.o)).sort((a,b)=>a.at-b.at),hs=S.mv.filter(m=>m.t==x.id&&m.k=='sup'&&m.o!=S.pid&&x.siege.o==S.pid);return `<div class="mvr in"><div><b>${x.siege.o==S.pid?'Vous assiégez':'Assiégée par '+esc(S.players[x.siege.o].name)}</b><span>${esc(x.n)}</span>${x.siege.o==S.pid?(ia.length?`<span class="noc"><b>${ia.length} attaque(s) en approche</b> · prochaine à ${clock(ia[0].at).replace('Jour','J')} (<span class="t" data-at="${ia[0].at}"></span>)</span>`:'<span class="okc">Aucune attaque en approche</span>'):''}</div><div class="tm"><span class="t" data-at="${x.siege.end}"></span><span class="sub">${clock(x.siege.end).replace('Jour','J')}</span></div></div>`}).join('')}</section>`:'')+
 `<section><h3>Chantier · ${esc(c.n)}</h3>${q(c.bq,(x,i)=>`<div class="qr"><span>${x.b=='sp'?SPB[x.sp].n:BLD[x.b].n+' <b>'+(c.b[x.b]+c.bq.slice(0,i+1).filter(y=>y.b==x.b).length)+'</b>'}</span><span class="t" data-at="${x.end}"></span>${i==c.bq.length-1?`<button class="mini" data-cb="${i}" aria-label="Annuler">×</button>`:''}</div>`)}${c.rq.map(x=>`<div class="qr"><span>Recherche : ${RS[x.k].n}</span><span class="t" data-at="${x.end}"></span></div>`).join('')}</section>
<section><h3>Formation</h3>${q(c.uq.concat(c.nq),x=>`<div class="qr"><span>${uIco(x.k)} ${x.n} ${UN[x.k].n}</span>${x.next?`<span class="t" data-at="${x.next}"></span>`:'<span class="sub">en attente</span>'}</div>`)}</section>
<section><h3>Mouvements entrants</h3>${q(inc,mvRow)}</section><section><h3>Vos mouvements</h3>${q(out,mvRow)}</section>
${sch.length?`<section><h3>Envois programmés</h3>${sch.map(s=>`<div class="qr"><span>${{atk:'Attaque',sup:'Soutien'}[s.k]} ${esc(S.cities[s.f]?.n||'?')} → ${esc(S.cities[s.t]?.n||'?')}</span><span class="t" data-at="${s.at}"></span><button class="mini" data-unsched="${s.id}" aria-label="Annuler">×</button></div>`).join('')}</section>`:''}`}
// ---- vues
function vCite(){const c=cur(),all=addTo(Object.assign({},c.u),c.sup.reduce((s,p)=>addTo(s,p.u),{})),D=calcBattle({hoplite:1,frondeur:1,epee:1},Object.fromEntries(Object.entries(all).filter(([k])=>UN[k].l)),defOpts(c));
 return `${c.siege?`<div class="siegebar">Cité assiégée par ${esc(S.players[c.siege.o].name)} : elle tombera à <b>${clock(c.siege.end)}</b> (<span data-at="${c.siege.end}"></span>) si personne ne brise le siège. Attaquez les assiégeants depuis vos autres cités ou demandez l’aide de vos alliés.</div>`:''}
<div class="scenebox">${scene(c)}<div class="sname"><h1>${esc(c.n)}</h1><span>${F(pts(c))} points · île ${c.isl+1}${c.god?' · protégée par '+GODS[c.god].n:''}${c.egide>S.gt?' · Égide active':''}${c.sp.filter(x=>x).map(x=>' · '+SPB[x].n).join('')}</span></div></div>
<div class="cards3"><div class="card"><h2>Production / heure</h2><div class="big">${RES.map(r=>`<span>${RI[r]}${F(prodH(c,r))}</span>`).join('')}</div><p class="sub">Stockage ${F(cap(c))} · Population ${F(popUsed(c))} / ${F(popMax(c))}</p></div>
<div class="card"><h2>Garnison</h2><div class="units">${unitsH(c.u)}</div>${(()=>{const h=hold(c.u),lp=landPop(c.u),ok=h>=lp;return `<p class="trcap ${ok?'okc':'noc'}">${uIco('transport')} Transports : <b>${F(h)}</b> places pour <b>${F(lp)}</b> de troupes terrestres${ok?' — tout passe':' — il manque '+F(lp-h)+' places ('+Math.ceil((lp-h)/UN.transport.hold)+' transport(s))'}</p>`})()}<p class="sub">Défense terrestre ≈ ${F(D.lD||0)}${c.sup.length?' · '+c.sup.length+' soutien(s)':''}</p></div>
<div class="card"><h2>Villages de l’île <button class="mini" data-view="ile">Vue d’île</button></h2>${S.islands[c.isl].vil.map((v,i)=>vRow(c,c.isl,i)).join('')}</div></div>
<div class="card"><h2>Bâtiments <span class="sub">— cliquez sur la cité ou ici</span></h2><div class="bgrid">${Object.keys(BLD).map(b=>bCard(c,b)).join('')}</div></div>`}
function vRow(c,i,vi){const v=S.islands[i].vil[vi],st=S.vs[vkey(i,vi)]||{own:0,lv:v.lv,mood:80,cd:0};
 return `<div class="qr"><span><b>${esc(v.n)}</b> <span class="sub">niv. ${st.lv}${st.own?' · humeur '+R(st.mood)+' %':' · milice '+F(vDef(st.lv))}</span></span>${!st.own?`<button class="mini" data-vtarget="${i}_${vi}">Attaquer</button>`:S.gt<st.cd?`<span class="t" data-at="${st.cd}"></span>`:`<span class="acts"><button class="mini" data-vact="${i}_${vi}:demand" title="${F(vYield(st.lv))} de chaque">Exiger</button><button class="mini red" data-vact="${i}_${vi}:loot" title="Double butin, humeur −25">Piller</button></span>`}</div>`}
function bCard(c,b){const d=BLD[b],ok=rqOk(c,d.rq),mx=lvq(c,b)>=d.mx;
 return `<div class="bc ${ok?'':'lock'}"><button class="bname" data-open="${b}">${esc(d.n)} <b>${c.b[b]}</b></button>${ok?mx?'<span class="sub">Niveau max</span>':`${costH(c,bcost(c,b))}<span class="sub">${dur(btime(c,b))}</span><button class="up" data-build="${b}">${c.b[b]?'Niveau '+(lvq(c,b)+1):'Construire'}</button>`:`<span class="sub">Requiert ${Object.entries(d.rq).map(([x,l])=>BLD[x].n+' '+l).join(', ')}</span>`}</div>`}
function vIle(){const c=cur(),i=S.islands[ui.isl??c.isl],own=citiesOf(S.pid).filter(x=>x.isl==i.id);
 return `<div class="ilewrap"><div class="ilebox">${ileSVG(i)}<div class="sname"><h1>Île ${i.id+1}</h1><span>${i.slots.length} emplacements · ${i.vil.length} villages</span></div></div>
<div><div class="card"><h2>Cités</h2>${i.slots.map((sl,si)=>{const x=S.cities[sl.city];return x?`<div class="qr"><button class="lnk" data-tgt="${x.id}">${esc(x.n)}</button><span class="sub">${esc(S.players[x.o].name)} · ${F(pts(x))} pts</span>${chip(x.o==S.pid?'self':rel(S.pid,x.o))}</div>`:`<div class="qr"><span class="sub">Emplacement libre</span><button class="mini" data-tgt="S${i.id}_${si}">Coloniser</button></div>`}).join('')}</div>
${iqCards(i,own)}<div class="card"><h2>Villages paysans</h2>${own.length?i.vil.map((v,vi)=>{const st=S.vs[vkey(i.id,vi)];return vRow(own.find(x=>x.id==S.cur)||own[0],i.id,vi)+(st&&st.own?`<div class="vtools"><span class="sub">Échanger</span><select id="vg-${vi}">${RES.map(r=>`<option value="${r}">${RN[r]}</option>`).join('')}</select><input type="number" id="va-${vi}" min="0" placeholder="0"><span class="sub">contre</span><select id="vr-${vi}">${RES.map((r,j)=>`<option value="${r}" ${j==1?'selected':''}>${RN[r]}</option>`).join('')}</select><button class="mini" data-vtrade="${i.id}_${vi}">Échanger</button>${st.lv<6?`<button class="mini" data-vact="${i.id}_${vi}:up">Niveau ${st.lv+1} (${F(1200*st.lv)} ch.)</button>`:''}</div>`:'')}).join(''):'<p class="sub">Vous n’avez aucune cité sur cette île : les villages ne vous répondront pas.</p>'}
<p class="sub">Contrôlez un village en battant sa milice. Exiger : ressources sans grande perte d’humeur. Piller : double butin, mais l’humeur chute et le village peut se révolter. Échanger : taux selon l’humeur.</p></div></div></div>`}
function iqCards(i,own){const qs=(S.iq||[]).filter(q=>q.i==i.id);if(!qs.length)return '';const c=own.find(x=>x.id==S.cur)||own[0];
 return qs.map(q=>{const Q=IQ[q.k];let act='';
  if(!c)act='<p class="sub">Il faut une cité sur cette île.</p>';
  else if(q.k=='pirates'||q.k=='sanglier')act=`<p class="sub">Adversaires : ${unitsH(q.u)} · récompense ${fmtR(q.rw)}${q.fav?' et '+q.fav+' faveur':''}</p><button class="up" data-iqsend="${q.id}">Envoyer des troupes</button>`;
  else if(q.k=='epave')act=`<p class="sub">Il faut au moins ${q.n} navires · cargaison ${fmtR(q.rw)}</p><button class="up" data-iqsend="${q.id}">Envoyer des navires</button>`;
  else if(q.k=='oracle')act=`<p class="sub">Offrande : ${RI.a}${F(q.c)}</p><button class="up" data-iqact="${q.id}">Consulter l’oracle</button>`;
  else if(q.k=='marchand')act=`<p class="sub">Il prend ${RI[q.give]}${F(q.x)} et donne ${RI[q.get]}${F(R(q.x*1.6))}</p><button class="up" data-iqact="${q.id}">Échanger</button>`;
  else if(q.k=='fete')act=`<p class="sub">Coût : ${costH(c,[q.c,q.c,q.c])} · +1 point de culture</p><button class="up" data-iqact="${q.id}">Financer la fête</button>`;
  return `<div class="card iq">${IMG(Q.img,'iqimg')}<h2>${IMG(Q.ic,'ri')} ${Q.n} <span class="sub">expire dans <span class="t" data-at="${q.end}"></span></span></h2><p>${Q.d}</p>${act}</div>`}).join('')}
function qModal(id){const q=(S.iq||[]).find(x=>x.id==id),c=cur();if(!q)return ['Quête terminée','<p class="sub">Cette quête n’est plus disponible.</p>'];
 const sea=q.k=='epave',ks=UK().filter(k=>c.u[k]>0&&(sea?!UN[k].l&&k!='colon':UN[k].l));
 return [IQ[q.k].n,`${IMG(IQ[q.k].img,'rapimg')}<p>${IQ[q.k].d}</p>${c.isl!=q.i?'<p class="noc">Choisissez en haut une de vos cités de cette île.</p>':ks.length?`<div class="cmd">${ks.map(k=>`<label class="cu">${uIco(k)}<span>${UN[k].n}<button class="lnk" data-all="${k}">${c.u[k]}</button></span><input type="number" min="0" max="${c.u[k]}" id="u-${k}" placeholder="0"></label>`).join('')}</div>${sea?'':`<p class="sub">Adversaires : ${unitsH(q.u)}</p>`}<button class="up" data-iqgo="${q.id}">Envoyer</button>`:`<p class="noc">Aucune unité adaptée dans ${esc(c.n)}.</p>`}`]}
function vMer(){return `<div class="mapbox">${mapSVG()}<div class="mapui"><button class="ib" data-zoom="-1" aria-label="Zoom avant">+</button><button class="ib" data-zoom="1" aria-label="Zoom arrière">−</button><button class="ib wide" data-center>Ma cité</button></div>
<div class="legend">${['self','ally','peace','neutral','war'].map(k=>`<span><i style="background:${COL[k]}"></i>${k=='self'?'Vous':ST[k]}</span>`).join('')}<span><i class="v"></i>Village</span><span><i class="e"></i>Libre</span><span class="sub2">Cliquez une île pour la vue d’île</span></div></div>`}
function vArmee(){const cs=citiesOf(S.pid);const ks=UK();
 const away=[];Object.values(S.cities).forEach(x=>x.sup.forEach((s,i)=>{if(s.o==S.pid)away.push([x,s,i])}));
 const recv=[];cs.forEach(x=>x.sup.forEach((s,i)=>recv.push([x,s,i])));
 return `<div class="card"><h2>Troupes dans vos cités <button class="mini" data-sim>Simulateur de combat</button></h2><div class="scroll"><table class="tbl"><thead><tr><th>Cité</th>${ks.map(k=>`<th title="${UN[k].n}">${uIco(k)}</th>`).join('')}</tr></thead><tbody>${cs.map(x=>`<tr><td><button class="lnk" data-sel="${x.id}">${esc(x.n)}</button></td>${ks.map(k=>`<td>${x.u[k]||''}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
<div class="cards2"><div class="card"><h2>Vos soutiens à l’extérieur</h2>${away.map(([x,s,i])=>`<div class="qr"><span>${esc(x.n)} <span class="sub">(${esc(S.players[x.o].name)}) · ${F(uCount(s.u))} unités</span></span><button class="mini" data-recall="${x.id}:${i}">Rappeler</button></div>`).join('')||'<p class="sub">Aucun.</p>'}</div>
<div class="card"><h2>Soutiens reçus</h2>${recv.map(([x,s,i])=>`<div class="qr"><span>${esc(x.n)} <span class="sub">· ${esc(S.players[s.o].name)} · ${F(uCount(s.u))} unités</span></span><button class="mini" data-recall="${x.id}:${i}">Renvoyer</button></div>`).join('')||'<p class="sub">Aucun.</p>'}</div></div>
<div class="card"><h2>Unités</h2><div class="ugrid">${ks.map(k=>{const u=UN[k];return `<div class="ucard">${portrait(k,'big')}<div><b>${u.n}</b><span class="sub">${u.l?'Att. '+u.a+' '+ATN[u.at]+'<br>Déf. '+u.d.join(' / ')+' (cont./tranch./jet)':u.hold?'Transporte '+u.hold+' pop.':'Att. '+u.a+' · Déf. '+u.d+' (naval)'}<br>Vitesse ${u.v}${u.cap?' · butin '+u.cap:''} · pop. ${u.p}${u.rs?'<br>Recherche : '+RS[u.rs].n:''}</span></div></div>`}).join('')}</div></div>`}
function relBar(sc){return `<span class="relb" title="Opinion ${R(sc)}"><i style="left:${(sc+100)/2}%"></i></span>`}
function vDiplo(){const PP={};for(const c of Object.values(S.cities))PP[c.o]=(PP[c.o]||0)+pts(c);const ppts=id=>PP[id]||0,my=me().al,lead=my&&S.al[my].m[0]==S.pid,mc=citiesOf(S.pid);
 const allB=Object.values(S.players).filter(p=>!p.hum&&!p.dead).sort((a,b)=>ppts(b.id)-ppts(a.id)),near=p=>citiesOf(p.id).some(c=>mc.some(m=>Math.hypot(c.x-m.x,c.y-m.y)<350));
 const bots=allB.length<=60?allB:allB.filter((p,i)=>i<25||rel(S.pid,p.id)!='neutral'||(my&&p.al==my)||near(p)||Math.abs(p.sc)>40),hid=allB.length-bots.length;
 const als=Object.values(S.al).sort((a,b)=>b.m.reduce((s,x)=>s+ppts(x),0)-a.m.reduce((s,x)=>s+ppts(x),0));
 return `<div class="card"><h2>Alliances</h2>${my?`<p>Vous êtes membre de <b>${esc(S.al[my].n)}</b>${lead?' (fondateur)':''} · ${S.al[my].m.length} membres. Ses membres vous soutiennent quand vous êtes attaqué. <button class="mini red" data-leaveal>Quitter</button></p>`:`<div class="frm"><label>Fonder une alliance <input id="alname" maxlength="30" placeholder="Nom de l’alliance"></label><button class="up" data-foundal>Fonder</button></div>`}
<div class="scroll"><table class="tbl"><thead><tr><th>Alliance</th><th>Membres</th><th>Points</th><th>Relation</th><th></th></tr></thead><tbody>${als.map(a=>{const r=my==a.id?'self':my?(S.alr[bbKey(my,a.id)]||'neutral'):'neutral';return `<tr class="${my==a.id?'me':''}"><td><b>${esc(a.n)}</b></td><td>${a.m.map(x=>esc(S.players[x].name)).join(', ')}</td><td>${F(a.m.reduce((s,x)=>s+ppts(x),0))}</td><td>${my==a.id?chip('self'):chip(r=='war'?'war':r=='peace'?'peace':'neutral')}</td><td class="acts">${!my?`<button class="mini" data-joinal="${a.id}">Demander à rejoindre</button>`:lead&&my!=a.id?(r=='war'?`<button class="mini" data-alwar="${a.id}:peace">Paix</button>`:`<button class="mini red" data-alwar="${a.id}:war">Guerre</button>`):''}</td></tr>`}).join('')}</tbody></table></div></div>
<div class="card"><h2>Dirigeants${hid?` <span class="sub">voisins, puissants et relations · ${hid} autres via la carte ou le classement</span>`:''}</h2><p class="sub">Les bots se souviennent de vos actes : attaques, cadeaux et échanges changent leur opinion. Un allié envoie des renforts si ses troupes peuvent arriver avant l’attaque.</p>
<div class="scroll"><table class="tbl"><thead><tr><th>Joueur</th><th>Alliance</th><th>Tempérament</th><th>Points</th><th>Cités</th><th>Statut</th><th>Opinion</th><th></th></tr></thead><tbody>${bots.map(p=>`<tr><td><button class="lnk" data-player="${p.id}">${esc(p.name)}</button></td><td class="sub">${p.al&&S.al[p.al]?esc(S.al[p.al].n):'—'}</td><td>${PERS[p.ai].n}</td><td>${F(ppts(p.id))}</td><td>${citiesOf(p.id).length}</td><td>${chip(rel(S.pid,p.id))}</td><td>${relBar(p.sc)}</td><td class="acts">${dActs(p)}</td></tr>`).join('')}</tbody></table></div></div>`}
function dActs(p){const b=[],st=p.st,my=me().al;if(rel(S.pid,p.id)=='ally'&&my&&p.al==my)return '<span class="sub">Membre de votre alliance</span>'+(rel(S.pid,p.id)!='war'?`<button class="mini" data-trade="${p.id}">Commercer</button>`:'');
 if(st=='war')b.push(['peace','Proposer la paix']);if(st=='neutral')b.push(['peace','Pacte de paix'],['war','Déclarer la guerre']);
 if(st=='peace')b.push(['ally','Pacte d’assistance'],['war','Déclarer la guerre']);if(st=='ally')b.push(['break','Rompre']);
 if(my&&S.al[my].m[0]==S.pid&&p.al!=my)b.push(['invite','Inviter']);
 return b.map(([a,n])=>`<button class="mini ${a=='war'||a=='break'?'red':''}" data-dip="${p.id}:${a}">${n}</button>`).join('')+(rel(S.pid,p.id)!='war'?`<button class="mini" data-trade="${p.id}">Commercer</button>`:'')}
function vRang(){const PP={};for(const c of Object.values(S.cities))PP[c.o]=(PP[c.o]||0)+pts(c);const all=Object.values(S.players).filter(p=>!p.dead).sort((a,b)=>(PP[b.id]||0)-(PP[a.id]||0)),mi=all.findIndex(p=>p.hum);
 const ps=all.slice(0,100).concat(mi>=100?[all[mi]]:[]),rk=p=>all.indexOf(p),ppts=id=>PP[id]||0,g=goalInfo();
 return `${g?`<div class="card goal"><h2>Objectif du monde · ${g.t}</h2>${S.cfg.goal=='dom'?`<p>Il faut contrôler <b>${S.cfg.gv} %</b> des cités avec son alliance. En tête : <b>${esc(g.lead.n)}</b> avec ${g.leadPct.toFixed(1)} %. Votre camp (${esc(g.mine.n)}) : ${g.minePct.toFixed(1)} %.</p><div class="gbar"><i style="width:${Math.min(100,g.minePct/S.cfg.gv*100)}%"></i><b style="left:${Math.min(100,g.leadPct/S.cfg.gv*100)}%"></b></div>`:`<p>Le monde s’achève dans <b data-at="${S.cfg.gv*60000}"></b>. En tête : <b>${esc(g.lead.n)}</b> (${F(g.lead.p)} pts). Votre camp : ${F(g.mine.p)} pts.</p>`}</div>`:''}
<div class="cards2"><div class="card"><h2>Classement <span class="sub">${all.length} joueurs${all.length>100?' · 100 premiers':''}</span></h2><table class="tbl"><thead><tr><th>#</th><th>Joueur</th><th>Alliance</th><th>Points</th><th>Cités</th><th>Statut</th></tr></thead><tbody>${ps.map(p=>`<tr class="${p.hum?'me':''}"><td>${rk(p)+1}</td><td>${p.hum?esc(p.name):`<button class="lnk" data-player="${p.id}">${esc(p.name)}</button>`}</td><td class="sub">${p.al&&S.al[p.al]?esc(S.al[p.al].n):''}</td><td>${F(ppts(p.id))}</td><td>${citiesOf(p.id).length}</td><td>${p.hum?chip('self'):chip(rel(S.pid,p.id))}</td></tr>`).join('')}</tbody></table></div>
<div class="card"><h2>Chronique de l’Égée</h2>${S.news.map(n=>`<div class="news"><span class="sub">${clock(n.at).replace('Jour','J')}</span> ${esc(n.t)}</div>`).join('')||'<p class="sub">Rien à signaler.</p>'}</div></div>`}
function vRap(){const r=S.rep.find(x=>x.id==ui.rep)||S.rep[0];if(r)r.read=1;
 return `<div class="split"><div class="card list"><h2>Rapports <button class="mini" data-readall>Tout marquer lu</button></h2>${S.rep.map(x=>`<button class="ritem ${x.win?'w':'l'} ${x.read?'':'unread'} ${r&&x.id==r.id?'on':''}" data-rep="${x.id}"><b>${esc(x.title)}</b><span class="sub">${clock(x.at)}</span></button>`).join('')||'<p class="sub">Aucun rapport.</p>'}</div>
<div class="card">${r?repDetail(r):'<p class="sub">Sélectionnez un rapport.</p>'}</div></div>`}
function repDetail(r){const qi=Object.keys(IQ).find(k=>r.title.includes(IQ[k].n)),ri=r.kind=='spy'?'espion':/change|commerce|cadeau|livr|march/i.test(r.title)?'commerce':r.win?'victoire':'defaite';let h=(qi&&A(IQ[qi].img)?IMG(IQ[qi].img,'rapimg'):IMG('rap_'+ri,'rapimg'))+`<h2 class="${r.win?'okc':'noc'}">${esc(r.title)}</h2><p class="sub">${clock(r.at)}${r.who?' · '+esc(r.who):''}</p>${r.mods?`<div class="mods">${modChips(Object.assign({},r.mods,{wall:r.mods.wall}))}${r.mods.bp?`<span class="mchip good">${IMG('ic_atk','ri')}+${F(r.mods.bp)} pts de combat</span>`:''}</div>`:''}${r.lines.map(l=>`<p>${esc(l)}</p>`).join('')}`;
 if(r.before){const ks=Object.keys(UN).filter(k=>r.before.a[k]||r.before.d[k]);const sv=(b,l)=>b?`<span class="okc">${F(b-(l||0))}</span>`:'';h+=`<table class="tbl"><thead><tr><th>Unité</th><th>Attaquant</th><th>Pertes</th><th>Survivants</th><th>Défenseur</th><th>Pertes</th><th>Survivants</th></tr></thead><tbody>${ks.map(k=>`<tr><td>${uIco(k)} ${UN[k].n}</td><td>${r.before.a[k]?F(r.before.a[k]):''}</td><td class="noc">${r.lossA[k]?F(r.lossA[k]):''}</td><td>${sv(r.before.a[k],r.lossA[k])}</td><td>${r.before.d[k]?F(r.before.d[k]):''}</td><td class="noc">${r.lossD[k]?F(r.lossD[k]):''}</td><td>${sv(r.before.d[k],r.lossD[k])}</td></tr>`).join('')}</tbody><tfoot><tr><td>Population</td><td>${F(uPop(r.before.a))}</td><td class="noc">${F(uPop(r.lossA))}</td><td></td><td>${F(uPop(r.before.d))}</td><td class="noc">${F(uPop(r.lossD))}</td><td></td></tr></tfoot></table>`;
  if(r.loot&&r.loot.some(x=>x))h+=`<p>Butin : ${fmtR(r.loot)}</p>`}
 if(r.spy){const s=r.spy;h+=`<h3>Troupes${s.siege?' (assiégeants)':''}</h3><div class="units">${unitsH(s.units)}</div><h3>Bâtiments</h3><p>${Object.keys(BLD).filter(b=>s.b[b]).map(b=>BLD[b].n+' '+s.b[b]).join(' · ')}${(s.sp||[]).filter(x=>x).map(x=>' · '+SPB[x].n).join('')}</p><h3>Ressources</h3><p>${fmtR([s.r.w,s.r.s,s.r.a])}</p>`}
 if(r.cid&&S.cities[r.cid]&&S.cities[r.cid].o!=S.pid)h+=`<div class="acts"><button class="mini" data-tgt="${r.cid}">Ouvrir la cible</button>${r.spy?`<button class="mini" data-simrep="${r.id}">Simuler contre cette défense</button>`:''}</div>`;
 return h}
function vMsg(){return `<div class="card"><h2>Messages</h2>${S.msg.map(m=>`<div class="msg ${m.act&&!m.done?'act':''}"><span class="sub">${m.at?clock(m.at):'Début'}${m.from?' · '+esc(S.players[m.from].name):''}</span><p>${esc(m.t)}</p>${m.act?m.done?`<span class="sub">${m.done}</span>`:`<div class="acts"><button class="mini" data-ans="${m.id}:1">Accepter</button><button class="mini red" data-ans="${m.id}:0">Refuser</button></div>`:''}</div>`).join('')}</div>`}
// ---- fenêtres
function openM(kind,arg){ui.modal={kind,arg};renderM()}
function closeM(){ui.modal=null;$('#modal').hidden=true;$('#modal').innerHTML=''}
function renderM(){const m=ui.modal;if(!m)return;const el=$('#modal');el.hidden=false;el.classList.toggle('title',['new','menu','over'].includes(m.kind)&&!!A('titre'));let t='',b='';
 if(m.kind=='b')[t,b]=bModal(m.arg);else if(m.kind=='t')[t,b]=tModal(m.arg);else if(m.kind=='player')[t,b]=pModal(m.arg);else if(m.kind=='trade')[t,b]=trModal(m.arg);else if(m.kind=='new')[t,b]=newModal();else if(m.kind=='menu')[t,b]=worldsModal();else if(m.kind=='sim')[t,b]=simModal();else if(m.kind=='q')[t,b]=qModal(m.arg);else if(m.kind=='notes')[t,b]=notesModal();else if(m.kind=='bask')[t,b]=tbAsk();
 else if(m.kind=='over'){t=S.over==2?(S.won.me?'Victoire !':'Le monde est terminé'):'Votre empire est tombé';b=(S.over==2?`<p><b>${esc(S.won.n)}</b> remporte le monde ${esc(S.wn)}${S.won.me?' : votre camp triomphe, archonte !':'.'}</p><p class="sub">Votre score final : ${F(ppts(S.pid))} points, ${citiesOf(S.pid).length} cité(s).</p>`:'<p>Votre dernière cité a été conquise. Le monde continue sans vous…</p>')+'<div class="acts"><button class="up" data-newgame>Nouveau monde</button><button class="mini" data-menu>Mes mondes</button></div>'}

 el.innerHTML=`<div class="mod ${m.kind=='sim'?'wide':''}" role="dialog" aria-modal="true" aria-label="${esc(t)}"><header><h2>${t}</h2>${m.kind=='new'&&!S||m.kind=='over'||m.kind=='bask'?'':'<button class="ib" data-close aria-label="Fermer">×</button>'}</header><div class="mb">${b}</div></div>`;
 const f=el.querySelector('input,select');if(f&&!['b','sim'].includes(m.kind))f.focus();updCmd();updSim()}
function bModal(id){const c=cur(),d=BLD[id],ok=rqOk(c,d.rq),mx=lvq(c,id)>=d.mx;let b=`<p>${d.d}</p>`;
 b+=ok?(mx?'<p class="sub">Niveau maximum.</p>':`<div class="upg">${costH(c,bcost(c,id))}<span class="sub">${dur(btime(c,id))}${d.pop?' · '+d.pop+' pop.':''}</span><button class="up" data-build="${id}">${c.b[id]?'Améliorer au niveau '+(lvq(c,id)+1):'Construire'}</button></div>`):`<p class="noc">Requiert ${Object.entries(d.rq).map(([x,l])=>BLD[x].n+' '+l).join(', ')}</p>`;
 if(id=='senat'){b+=`<h3>Tous les bâtiments</h3><div class="bgrid">${Object.keys(BLD).map(x=>bCard(c,x)).join('')}</div><h3>Bâtiments spéciaux <span class="sub">(Sénat ${SPQ} · un seul par emplacement)</span></h3>`+[0,1].map(sl=>`<div class="spg">${Object.entries(SPB).filter(([,v])=>v.sl==sl).map(([k,v])=>`<div class="bc ${c.sp[sl]==k?'on':''}">${IMG('sp_'+k,'spimg')}<b>${v.n}</b><span class="sub">${v.d}</span>${c.sp[sl]==k?'<span class="okc">Construit</span>':c.sp[sl]||c.bq.some(q=>q.sp&&SPB[q.sp].sl==sl)?'':`${costH(c,SPC)}<button class="mini" data-sp="${k}" ${c.b.senat<SPQ?'disabled':''}>Construire</button>`}</div>`).join('')}</div>`).join('')}
 if(id=='senat')b+=cultH(c)+heroH(c);
 if(['bois','carriere','mine'].includes(id)){const r={bois:'w',carriere:'s',mine:'a'}[id];b+=`<p>Production : <b>${F(prodH(c,r))}</b> / heure.</p>`}
 if(id=='ferme')b+=`<p>Population : ${F(popUsed(c))} / ${F(popMax(c))}</p>`;
 if(id=='entrepot')b+=`<p>Capacité : ${F(cap(c))} par ressource.</p>`;
 if(id=='muraille')b+=`<p>Bonus actuel : +${c.b.muraille*4} % de défense terrestre et ${c.b.muraille*30} de milice. Chaque paire de catapultes ennemies ignore un niveau.</p>`;
 if(id=='caserne'||id=='port')b+=`<h3>Recrutement</h3>`+UK().filter(k=>!UN[k].g&&(UN[k].l?1:0)==(id=='caserne'?1:0)).map(k=>recRow(c,k)).join('');
 if(id=='academie'&&c.b.academie)b+=`<h3>Recherches · ${rpMax(c)-rpUsed(c)} / ${rpMax(c)} points libres</h3><div class="rgrid">${Object.entries(RS).sort((a,b)=>a[1].a-b[1].a).map(([k,r])=>{const dn=c.rs[k],q=c.rq.some(x=>x.k==k),lk=c.b.academie<r.a;
  return `<div class="rc ${dn?'done':lk?'lock':''}">${r.u?portrait(k,'ui'):IMG('rs_'+k,'rki')||'<span class="rk">✦</span>'}<div><b>${r.n}</b><span class="sub">Académie ${r.a} · ${r.rp} pts${r.d?' · '+r.d:r.u?' · débloque l’unité':''}</span>${dn||lk?'':costH(c,r.c)}</div>${dn?'<span class="okc">Acquise</span>':q?'<span class="sub">En cours</span>':lk?'':`<button class="mini" data-rs="${k}">Rechercher</button>`}</div>`}).join('')}</div>`;
 if(id=='temple'&&c.b.temple){if(!c.god)b+=`<h3>Choisissez le dieu protecteur</h3><div class="gods">${Object.entries(GODS).map(([g,G])=>`<button class="god" data-god="${g}">${IMG('dieu_'+g,'godimg')}<b>${G.n}</b>${Object.values(G.pw).map(p=>`<span>${p.n} : ${p.d}</span>`).join('')}</button>`).join('')}</div>`;
  else b+=`<div class="godhead">${IMG('dieu_'+c.god,'godimg sm')}<h3>${GODS[c.god].n} · faveur ${F(S.fav[c.god])} / 500</h3></div>${Object.entries(GODS[c.god].pw).map(([k,p])=>`<div class="qr"><span>${IMG('pw_'+k,'pwimg')}<b>${p.n}</b> <span class="sub">(${p.c} faveur) ${p.d}</span></span>${p.tg=='self'?`<button class="mini" data-cast="${k}">Invoquer</button>`:`<span class="sub">${p.tg=='city'?'depuis la carte':'depuis les mouvements'}</span>`}</div>`).join('')}<h3>Créatures de ${GODS[c.god].n}</h3><p class="sub">Elles coûtent de la faveur en plus des ressources. Les créatures terrestres se forment avec l’infanterie, les marines avec la flotte.</p>${UK().filter(k=>UN[k].g==c.god).map(k=>recRow(c,k)).join('')}`}
 if(id=='marche'&&c.b.marche)b+=mkH(c);
 if(id=='grotte')b+=`<p>Pour espionner, envoyez de l’argent depuis la carte. Votre espion réussit s’il emporte plus de 900 × niveau de grotte adverse + 200 d’argent.</p>`;
 return [esc(d.n)+' — niveau '+c.b[id],b]}
function cultH(c){const l=cultLv();
 return `<h3 class="ih">${IMG('ic_culture','ri')} Culture · niveau ${l}</h3><p>Cités : <b>${cityCount()} / ${maxCities()}</b> permises · points de culture <b>${S.cult}</b> / ${cultNext()} pour le niveau ${l+1} · ${IMG('ic_atk','ri')} points de combat <b>${F(S.bp)}</b></p><p class="sub">Chaque niveau de culture permet une cité de plus. Les fêtes rapportent 1 point chacune ; les points de combat viennent des ennemis tués.</p>
 <div class="fgrid">${Object.entries(FESTS).map(([k,f])=>{const run=S.fest.find(x=>x.k==k&&(f.one||x.c==c.id));return `<div class="bc fc">${IMG(f.img,'spimg')}<b>${f.n}</b><span class="sub">${f.d} · ${dur(f.h*H/S.speed)} · +1 culture</span>${run?`<span class="okc">En cours : <span class="t" data-at="${run.end}"></span></span>`:!f.ok(c)?`<span class="noc">Requiert ${f.rq}</span>`:(f.bp?`<span class="cost">${F(f.bp)} pts de combat</span>`:costH(c,f.c))+`<button class="mini" data-fest="${k}">Lancer</button>`}</div>`}).join('')}</div>`}
function heroH(c){const h=c.hero,fmt=(d,x)=>d.replace('{x}',x).replace('{y}',R(x/2));
 if(h){const D=HEROS[h.k],x=hPct(h);return `<h3 class="ih">${IMG('ic_xp','ri')} Héros de la cité</h3><div class="hero">${IMG(D.img,'heroimg')}<div><b>${D.n}</b> <span class="sub">${D.t} · niveau ${h.lv}${h.lv<HMAX?' · XP '+F(h.xp)+' / '+F(xpNeed(h.lv)):''}</span><p>${fmt(D.d,x)}</p><p class="sub">Il gagne de l’expérience à chaque ennemi tué en sa présence.</p>${h.away?'<span class="sub">En campagne</span>':h.hurt>S.gt?`<span class="noc">Blessé, soigné dans <span class="t" data-at="${h.hurt}"></span></span>`:'<span class="okc">Prêt</span>'} <button class="mini red" data-unhero>Congédier</button></div></div>`}
 const used=citiesOf(S.pid).filter(x=>x.hero).map(x=>x.hero.k),cost=HCOST.map(x=>R(x*(1+.5*used.length)));
 return `<h3 class="ih">${IMG('ic_xp','ri')} Héros</h3><p class="sub">Un héros par cité (Sénat 8). Il mène vos attaques ou défend sa cité, et progresse jusqu’au niveau ${HMAX}.</p><div class="hgrid">${Object.entries(HEROS).filter(([k])=>!used.includes(k)).map(([k,D])=>`<div class="bc hc">${IMG(D.img,'heroimg')}<b>${D.n}</b><span class="sub">${D.t}</span><span class="sub">${fmt(D.d,11)}</span>${costH(c,cost)}<button class="mini" data-hire="${k}" ${c.b.senat<8?'disabled':''}>Engager</button></div>`).join('')}</div>`}
function mkH(c){const ri=k=>RI[k],mine=(S.mko||[]).filter(o=>o.c==c.id),offs=(S.mk||[]).slice().sort((a,b)=>b.gx/b.gy-a.gx/a.gy);
 const opt=v=>RES.map(r=>`<option value="${r}" ${r==v?'selected':''}>${RN[r]}</option>`).join('');
 return `<p>Capacité marchande : <b>${F(mkCap(c))}</b> par échange.</p><h3>Le marché</h3><p class="sub">Offres anonymes des cités voisines. Les marchandises arrivent après le trajet des marchands.</p>
 ${offs.length?`<table class="tbl"><thead><tr><th>On vous donne</th><th>Contre</th><th>Taux</th><th>Expire</th><th></th></tr></thead><tbody>${offs.map(o=>`<tr><td>${ri(o.give)} ${F(o.gx)}</td><td>${ri(o.get)} ${F(o.gy)}</td><td class="${o.gx>=o.gy?'okc':'noc'}">${(o.gx/o.gy).toFixed(2)}</td><td class="sub"><span class="t" data-at="${o.end}"></span></td><td><button class="mini" data-mkacc="${o.id}" ${c.r[o.get]<o.gy||Math.max(o.gx,o.gy)>mkCap(c)?'disabled':''}>Accepter</button></td></tr>`).join('')}</tbody></table>`:'<p class="sub">Aucune offre pour le moment : revenez plus tard.</p>'}
 <h3>Publier une offre</h3><div class="frm mkf">Je donne <input type="number" id="mk-gx" min="100" step="100" value="1000" class="w6"> <select id="mk-give">${opt('w')}</select> contre <input type="number" id="mk-gy" min="100" step="100" value="1000" class="w6"> <select id="mk-get">${opt('s')}</select> <button class="up" data-mkpost>Publier</button></div>
 <p class="sub">Vos ressources sont mises de côté jusqu’à l’échange. Plus votre offre est généreuse, plus elle part vite.</p>
 ${mine.length?mine.map(o=>`<div class="qr"><span>${ri(o.give)} ${F(o.gx)} → ${ri(o.get)} ${F(o.gy)}</span><span class="sub">en attente</span><button class="mini red" data-mkdel="${o.id}">Retirer</button></div>`).join(''):''}`}
function recRow(c,k){const u=UN[k],ok=uOk(c,k),m=maxTrain(c,k);
 return `<div class="rec ${ok?'':'lock'}">${portrait(k,'big')}<div><b>${u.n}</b> <span class="sub">${u.l?'Att. '+u.a+' '+ATN[u.at]+' · Déf. '+u.d.join('/'):u.hold?'Transporte '+u.hold+' pop.':'Att. '+u.a+' · Déf. '+u.d}${u.cap?' · butin '+u.cap:''} · vit. ${u.v} · pop. ${u.p}${u.fly?' · vole (sans transport)':''}${u.fire?' · en défense, détruit un navire attaquant':''}${u.fav?' · <b>'+u.fav+' faveur</b>':''}</span><div>${ok?costH(c,ucost(c,k))+' <span class="sub">'+dur(u.t/S.speed/(1+.06*(u.l?c.b.caserne:c.b.port)))+'</span>':`<span class="noc">Requiert ${u.g&&c.god!=u.g?'le dieu '+GODS[u.g].n+', ':''}${BLD[u.rq[0]].n} ${u.rq[1]}${u.rq2?', '+BLD[u.rq2[0]].n+' '+u.rq2[1]:''}${u.rs&&!c.rs[u.rs]?', recherche '+RS[u.rs].n:''}</span>`}</div></div>
 ${ok?`<div class="rin"><input type="number" min="0" max="${m}" placeholder="0" id="n-${k}" aria-label="Nombre de ${u.n}"><button class="mini" data-max="${k}">max ${m}</button><button class="up" data-train="${k}">Former</button></div>`:''}</div>`}
function tModal(id){const c=cur(),isSlot=id[0]=='S',isV=id[0]=='V';
 if(isV){const[i,v]=id.slice(1).split('_').map(Number),vil=S.islands[i].vil[v],st=S.vs[vkey(i,v)];
  if(st&&st.own||c.isl!==i){ui.view='ile';ui.isl=i;closeM();view();return ['','']}}
 const t=tpos(id),tc=S.cities[id],d=Math.hypot(t.x-c.x,t.y-c.y),sieged=tc&&tc.siege&&tc.siege.o!==S.pid;
 const tabs=isV?[['vatk','Attaquer le village']]:isSlot?[['col','Coloniser']]:tc.o==S.pid?(sieged?[['atk','Briser le siège']]:[['sup','Déplacer / soutenir']]):[['atk','Attaquer'],['sup','Soutenir'],['spy','Espionner']].concat(rel(S.pid,tc.o)!='war'?[['trade','Commercer']]:[]);
 const tab=tabs.some(x=>x[0]==ui.mtab)?ui.mtab:tabs[0][0];ui.mtab=tab;
 let h=isV?`<p>Village paysan de niveau ${(S.vs[id.slice(1)]||S.islands[t.isl].vil[+id.split('_')[1]]).lv} · milice ${F(vDef((S.vs[id.slice(1)]||{lv:S.islands[t.isl].vil[+id.split('_')[1]].lv}).lv))}. Battez-la pour en prendre le contrôle.</p>`:isSlot?`<p>Emplacement libre sur l’île ${t.isl+1}. Envoyez un navire colonisateur pour fonder une nouvelle cité.</p>`:`<p>${chip(tc.o==S.pid?'self':rel(S.pid,tc.o))} Cité de <button class="lnk" data-player="${tc.o}">${esc(S.players[tc.o].name)}</button> · ${F(pts(tc))} points · île ${tc.isl+1}${tc.siege?` · <b class="noc">assiégée par ${esc(S.players[tc.siege.o].name)} jusqu’à ${clock(tc.siege.end)}</b>`:''}</p>`;
 h+=`<p class="sub">Depuis ${esc(c.n)} · distance ${F(d)}${t.isl==c.isl?' · même île : pas besoin de transports':''}</p><div class="tabs">${tabs.map(([k,n])=>`<button data-mtab="${k}" aria-current="${k==tab}">${n}</button>`).join('')}${!isSlot&&!isV&&tc.o!=S.pid?`<button data-foudre="${id}" class="gtab">Pouvoir divin</button>`:''}</div>`;
 if(tab=='spy')h+=c.b.grotte?`<div class="frm"><label>Argent envoyé <input type="number" id="spyamt" min="0" value="1000"></label><button class="up" data-go="spy">Envoyer l’espion</button></div><p class="sub">Arrivée : <b data-dur="${travelSec(c,t,{},'spy')}"></b></p>`:'<p class="noc">Construisez une Grotte pour espionner.</p>';
 else if(tab=='trade')h+=trForm(c,tc);
 else{const ks=Object.keys(UN).filter(k=>c.u[k]>0);
  h+=ks.length?`<div class="cmd">${ks.map(k=>`<label class="cu">${uIco(k)}<span>${UN[k].n}<button class="lnk" data-all="${k}">${c.u[k]}</button></span><input type="number" min="0" max="${c.u[k]}" id="u-${k}" placeholder="0"></label>`).join('')}</div><div class="acts"><button class="mini" data-allland>Toutes les troupes</button><button class="mini" data-none>Aucune</button>${tab=='atk'?'<button class="mini" data-simcmd>Simuler</button>':''}</div>${tab=='atk'&&heroAt(c)?`<label class="ck herock">${IMG(HEROS[c.hero.k].img,'ri')}<input type="checkbox" id="u-hero"> ${HEROS[c.hero.k].n} (niv. ${c.hero.lv}) mène l’attaque</label>`:''}<div id="sum" class="sum"></div>
  <div class="go"><button class="up" data-go="${tab}">${{atk:tc&&tc.o==S.pid?'Attaquer les assiégeants':'Lancer l’attaque',sup:'Envoyer le soutien',col:'Coloniser',vatk:'Attaquer le village'}[tab]}</button>
  ${['atk','sup'].includes(tab)?`<div class="plan"><b>Planifier l’arrivée</b> Jour <input type="number" id="pd" min="1" class="w4"> <input type="number" id="ph" min="0" max="23" class="w3">:<input type="number" id="pm" min="0" max="59" class="w3">:<input type="number" id="ps" min="0" max="59" class="w3"> <span id="pdep" class="sub"></span><button class="mini" data-plan="${tab}">Programmer l’envoi</button></div>`:''}</div><div id="others"></div>`:'<p class="sub">Aucune troupe dans cette cité.</p>'}
 return [isV?'Village '+esc(S.islands[t.isl].vil[+id.split('_')[1]].n):isSlot?'Emplacement libre':esc(tc.n),h]}
function selU(){const u={};for(const k in UN){const e=$('#u-'+k);if(e)u[k]=Math.max(0,Math.min(+e.value||0,cur().u[k]))}return u}
function planAt(){const v=x=>+($('#'+x)?.value||0);return parseClock(v('pd'),v('ph'),v('pm'),v('ps'))}
function updCmd(){const s=$('#sum');if(!s||!ui.modal||ui.modal.kind!='t')return;const c=cur(),u=selU(),t=tpos(ui.modal.arg),at={c:0,t:0,j:0};
 for(const k in u)if(u[k]&&UN[k].l)at[UN[k].at]+=u[k]*UN[k].a;const na=uSum(u,x=>x.l?0:x.a),lp=landPop(u),h=hold(u),nt=needTr(c,t,u);
 const sec=uCount(u)?travelSec(c,t,u,ui.mtab):0;
 s.innerHTML=`<span>Attaque : ${F(at.c)} cont. · ${F(at.t)} tranch. · ${F(at.j)} jet · ${F(na)} navale</span><span class="${nt&&lp>h?'noc':''}">Places : ${lp} / ${nt?h:'—'}</span><span>Butin : ${F(uSum(u,x=>x.cap||0)*(c.rs.butin?1.3:1))}</span>${sec?`<span>Trajet <b>${dur(sec)}</b> · arrivée <b data-dur="${sec}">${clock(S.gt+sec*1000)}</b></span>`:''}`;
 const pd=$('#pd');if(pd&&sec&&!pd.value){const a=new Date(0);const g=Math.floor((S.gt+sec*1000+300000)/1000)+8*H;$('#pd').value=Math.floor(g/86400)+1;$('#ph').value=Math.floor(g%86400/H);$('#pm').value=Math.floor(g%H/60);$('#ps').value=0}
 const dep=$('#pdep');if(dep&&sec){const d=planAt()-sec*1000;dep.textContent=d<S.gt?'trop tôt : départ déjà passé':'départ à '+clock(d)+' (dans '+dur((d-S.gt)/1000)+')'}
 const o=$('#others');if(o){const ks=Object.keys(u).filter(k=>u[k]>0);o.innerHTML=ks.length&&!(t.isl!=null&&ui.mtab=='col')?`<h3>Depuis vos autres cités (mêmes types d’unités)</h3>${citiesOf(S.pid).filter(x=>x.id!=c.id).map(x=>{const sc=travelSec(x,t,Object.fromEntries(ks.map(k=>[k,1])),ui.mtab);return `<div class="qr"><span>${esc(x.n)}</span><span class="sub">trajet ${dur(sc)} · arrivée ${clock(S.gt+sc*1000).replace('Jour','J')}</span></div>`}).join('')||'<p class="sub">Aucune autre cité.</p>'}`:''}}
function trForm(c,tc){return c.b.marche?`<p class="sub">Capacité marchande : ${F(c.b.marche*500*(c.sp[1]=='comptoir'?2:1))}. Laissez « demander » à zéro pour un cadeau, qui améliore l’opinion.</p><div class="trf"><b>Vous envoyez</b>${RES.map(r=>`<label>${RI[r]}<input type="number" min="0" id="tg-${r}" placeholder="0"></label>`).join('')}<b>Vous demandez</b>${RES.map(r=>`<label>${RI[r]}<input type="number" min="0" id="tr-${r}" placeholder="0"></label>`).join('')}</div><button class="up" data-offer="${tc.id}">Proposer</button>`:'<p class="noc">Construisez une Agora pour commercer.</p>'}
function trModal(pid){const p=S.players[pid],cs=citiesOf(pid),c=cur();const tc=cs.sort((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y))[0];
 return ['Commerce avec '+esc(p.name),tc?`<p class="sub">Cité la plus proche : ${esc(tc.n)} · ${chip(rel(S.pid,pid))}</p>`+trForm(c,tc):'<p>Aucune cité.</p>']}
function pModal(pid){const p=S.players[pid];return [esc(p.name),`<p>${chip(rel(S.pid,pid))} ${PERS[p.ai].n} · ${p.al&&S.al[p.al]?esc(S.al[p.al].n)+' · ':''}${F(ppts(pid))} points ${relBar(p.sc)}</p><div class="acts">${dActs(p)}</div><h3>Cités</h3>${citiesOf(pid).map(c=>`<div class="qr"><button class="lnk" data-goto="${c.id}">${esc(c.n)}</button><span class="sub">${F(pts(c))} pts · île ${c.isl+1}</span></div>`).join('')}`]}
function simModal(){const s=ui.sim||{a:{},d:{},o:{}};const ks=UK();
 const c=cur(),col=(p,u)=>ks.map(k=>`<label class="cu">${uIco(k)}<span>${UN[k].n}${p=='a'?`<button class="lnk" data-simfill="${k}" title="Reprendre les ${UN[k].n} de ${esc(c.n)}">${F(c.u[k]||0)}</button>`:''}</span><input type="number" min="0" id="s${p}-${k}" value="${u[k]||''}" placeholder="0"></label>`).join('');
 return ['Simulateur de combat',`<div class="simg"><div><h3>Attaquant <button class="mini" data-simfill="*">Toutes mes troupes</button></h3><p class="sub">Cliquez sur le nombre à côté d’une unité pour reprendre celles de ${esc(c.n)}.</p><div class="cmd one">${col('a',s.a)}</div><label class="ck"><input type="checkbox" id="so-bel" ${s.o.bel?'checked':''}> Bélier (+10 %)</label><label class="ck"><input type="checkbox" id="so-vent" ${s.o.vent?'checked':''}> Vent porteur (+10 %)</label><label class="ck">Moral % <input type="number" id="so-mor" min="30" max="100" value="${R((s.o.mor||1)*100)}" class="w4"></label><label class="ck">Chance % <input type="number" id="so-luck" min="-30" max="30" value="${R((s.o.luck||0)*100)}" class="w4"></label></div>
<div><h3>Défenseur</h3><div class="cmd one">${col('d',s.d)}</div><label class="ck">Muraille <input type="number" id="so-wall" min="0" max="25" value="${s.o.wall||0}" class="w4"></label><label class="ck"><input type="checkbox" id="so-tour" ${s.o.tour?'checked':''}> Tour</label><label class="ck"><input type="checkbox" id="so-phal" ${s.o.phal?'checked':''}> Phalange</label><label class="ck"><input type="checkbox" id="so-egide" ${s.o.egide?'checked':''}> Égide</label><label class="ck"><input type="checkbox" id="so-night" ${s.o.night?'checked':''}> Nuit (×2)</label></div>
<div><h3>Résultat</h3><div id="simres"></div></div></div>`]}
function updSim(){const el=$('#simres');if(!el)return;const g=(p)=>{const u={};for(const k of UK()){const v=+($('#s'+p+'-'+k).value||0);if(v>0)u[k]=v}return u};
 const A=g('a'),D=g('d'),o={bel:$('#so-bel').checked,vent:$('#so-vent').checked,wall:+$('#so-wall').value||0,tour:$('#so-tour').checked,phal:$('#so-phal').checked,egide:$('#so-egide').checked,night:$('#so-night').checked,mor:Math.max(.3,Math.min(1,(+$('#so-mor').value||100)/100)),luck:Math.max(-.3,Math.min(.3,(+$('#so-luck').value||0)/100))};
 ui.sim={a:A,d:D,o};const A2=Object.assign({},A),D2=Object.assign({},D),fr=fireShips(A2,D2),r=calcBattle(A2,D2,o),la=addTo(addTo(Object.assign({},fr.a),lose(A2,r.aLn,x=>!x.l)),lose(A2,r.aLl,x=>x.l)),ld=addTo(addTo(Object.assign({},fr.d),lose(D2,r.dLn,x=>!x.l)),lose(D2,r.dLl,x=>x.l));
 const ks=Object.keys(UN).filter(k=>A[k]||D[k]);
 el.innerHTML=uCount(A)?`<p class="${r.win?'okc':'noc'}"><b>${r.win?'Victoire de l’attaquant':'Défaite de l’attaquant'}</b></p>${r.nD>0||r.nA>0?`<p class="sub">Naval : ${F(r.nA)} contre ${F(r.nD)}</p>`:''}${r.lA!=null?`<p class="sub">Terrestre : ${F(r.lA)} contre ${F(r.lD)}</p>`:''}<table class="tbl"><thead><tr><th></th><th>Pertes att.</th><th>Pertes déf.</th></tr></thead><tbody>${ks.map(k=>`<tr><td>${uIco(k)}</td><td class="noc">${la[k]?la[k]+' / '+A[k]:''}</td><td class="noc">${ld[k]?ld[k]+' / '+D[k]:''}</td></tr>`).join('')}</tbody></table>`:'<p class="sub">Indiquez des unités attaquantes.</p>'}
const PRESETS={
 marathon:['Marathon — très lent, des dizaines de jours',{speed:1,us:1,bots:400,prot:'auto',sg:1,res:1000,goal:'none',al:1,mor:1,nuit:1,tac:1}],
 classique:['Classique — x3, monde sans fin',{speed:3,us:1,bots:100,prot:'auto',sg:1,res:1000,goal:'none',al:1,mor:1,nuit:1,tac:1}],
 rapide:['Rapide — x10, quelques jours',{speed:10,us:2,bots:100,prot:'auto',sg:1,res:3000,goal:'dom:30',al:1,mor:1,nuit:0,tac:1}],
 eclair:['Éclair — partie d’environ 40 min',{speed:100,us:3,bots:30,prot:'300',sg:.5,res:3000,goal:'time:40',al:1,mor:1,nuit:0,tac:1}]};
const sel=(id,opts,v)=>`<select id="${id}">${opts.map(([k,n])=>`<option value="${k}" ${String(k)==String(v)?'selected':''}>${n}</option>`).join('')}</select>`;
function newModal(){const P=PRESETS.classique[1];
 return ['Nouveau monde',`<p>Chaque monde a ses propres règles et sa propre sauvegarde. Vous pouvez en avoir plusieurs et passer de l’un à l’autre depuis le menu « Mondes » (bouton ≡). Le temps ne s’écoule que lorsque le jeu est ouvert et non en pause.</p>
<div class="frm col ng"><label>Préréglage ${sel('ng-pre',Object.entries(PRESETS).map(([k,v])=>[k,v[0]]).concat([['perso','Personnalisé']]),'classique')}</label>
<label>Nom du monde <input id="ng-world" value="${esc(['Égée','Ionie','Cyclades','Crète','Thrace','Sicile','Rhodes','Eubée'][worlds().length%8])}" maxlength="24"></label>
<label>Votre nom <input id="ng-name" value="${esc(S?me().name:'Archonte')}" maxlength="20"></label><label>Nom de votre cité <input id="ng-city" value="Thalassa" maxlength="20"></label>
<label>Difficulté ${sel('ng-diff',[['easy','Facile — bots lents, pacifiques'],['normal','Normal — bots qui espionnent et se coordonnent'],['hard','Difficile — bots rapides, attaques synchronisées']],'normal')}</label>
<label>Vitesse du monde ${sel('ng-speed',[1,2,3,5,10,20,50,100].map(v=>[v,'x'+v]),P.speed)}</label>
<label>Vitesse des unités ${sel('ng-us',[1,2,3].map(v=>[v,'x'+v]),P.us)}</label>
<label>Nombre de dirigeants ${sel('ng-bots',[[30,'30 — archipel intime'],[60,'60'],[100,'100'],[200,'200'],[400,'400 — monde immense']],P.bots)}</label>
<label>Protection divine ${sel('ng-prot',[['auto','Standard (6 h ÷ vitesse)'],['0','Aucune'],['300','5 min'],['900','15 min'],['3600','1 h'],['10800','3 h'],['21600','6 h'],['86400','24 h'],['259200','3 jours'],['604800','7 jours']],P.prot)}</label>
<label>Durée des sièges ${sel('ng-sg',[[.5,'Courte (×0,5)'],[1,'Normale'],[2,'Longue (×2)']],P.sg)}</label>
<label>Ressources de départ ${sel('ng-res',[[1000,'1 000'],[3000,'3 000'],[10000,'10 000']],P.res)}</label>
<label>Alliances de bots ${sel('ng-al',[[1,'Oui'],[0,'Non, chacun pour soi']],P.al)}</label>
<label>Moral ${sel('ng-mor',[[1,'Oui — attaquer bien plus faible que soi est pénalisé'],[0,'Non']],P.mor)}</label>
<label>Bonus de nuit ${sel('ng-nuit',[[0,'Non'],[1,'Oui — de 0 h à 8 h (horloge du jeu), défense ×2']],P.nuit)}</label>
<label>Batailles commandées ${sel('ng-tac',[[1,'Proposer à chaque attaque'],[0,'Jamais, toujours automatique']],P.tac)}</label>
<label>Fin du monde ${sel('ng-goal',[['none','Aucune — monde sans fin'],['dom:20','Domination : 20 % des cités'],['dom:30','Domination : 30 % des cités'],['dom:50','Domination : 50 % des cités'],['time:40','Après 40 min de jeu, le 1er gagne'],['time:90','Après 1 h 30'],['time:240','Après 4 h'],['time:1440','Après 24 h'],['time:10080','Après 7 jours']],P.goal)}</label></div>
<p class="sub" id="ng-est"></p><button class="up" data-start>Fonder la cité</button>`]}
function ngEst(){const e=$('#ng-est');if(!e)return;const sp=+$('#ng-speed').value,b=+$('#ng-bots').value,pr=$('#ng-prot').value,p=pr=='auto'?6*H/sp:+pr;
 e.innerHTML=`Rythme indicatif (temps réel de jeu) : Sénat 10 vers <b>${dur(38*H/sp)}</b>, Sénat 15 vers <b>${dur(69*H/sp)}</b>, première colonie vers <b>${dur(50*H/sp)}</b>. Protection : <b>${p?dur(p):'aucune'}</b>. Carte : ~${Math.max(24,Math.round((b+1)*.78))} îles.`}
function ngApply(k){const P=(PRESETS[k]||[])[1];if(!P)return;for(const f of['speed','us','bots','prot','sg','res','goal','al','mor','nuit','tac'])$('#ng-'+f).value=String(P[f]);ngEst()}
function worldsModal(){const ws=worlds(),DN={easy:'Facile',normal:'Normal',hard:'Difficile'};
 return ['Mondes',`<p class="sub">Chaque monde est enregistré automatiquement dans ce navigateur. Il ne progresse que lorsqu’il est ouvert et non en pause.</p>
<div class="wlist">${ws.map(w=>`<div class="wrow ${S&&w.id==S.wid?'on':''}"><div><b>${esc(w.n)}</b>${S&&w.id==S.wid?' <span class="okc">en cours</span>':''}${w.over?' <span class="sub">(terminé)</span>':''}<span class="sub">${esc(w.pl)} · x${w.sp} · ${DN[w.d]} · ${w.b} dirigeants · ${w.goal=='dom'?'domination '+w.gv+' %':w.goal=='time'?'fin après '+dur(w.gv*60):'sans fin'} · ${F(w.pts)} pts, ${w.c} cité${w.c>1?'s':''} · joué ${dur(w.gt/1000)} · ${new Date(w.at).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'})}</span></div><span class="acts">${S&&w.id==S.wid?`<button class="mini" data-savenow>Enregistrer</button>`:`<button class="up" data-loadw="${w.id}">Jouer</button>`}<button class="mini red" data-delw="${w.id}">Supprimer</button></span></div>`).join('')||'<p class="sub">Aucun monde enregistré.</p>'}</div>
<div class="acts"><button class="up" data-newgame>Nouveau monde</button><button class="mini" data-notes>Notes de version (v${VER})</button></div>`]}
const VER='0.7';
const NOTES=[
['0.7','13 décembre 2026',['Notes de version : la version jouée s’affiche en haut à droite, et cette fenêtre s’ouvre une fois après chaque mise à jour.','Correctif : taches noires sur certains bâtiments modestes (Agora…).']],
['0.6','13 décembre 2026',['Bataille commandée au tour par tour quand votre attaque arrive, ou résolution automatique.','Moral, chance (±30 %), bonus de nuit en option, rapports détaillés (pertes, survivants, modificateurs).','Brûlots, trières légères et 8 créatures divines recrutées au Temple contre de la faveur.','Héros (un par cité, jusqu’au niveau 20), culture et fêtes qui limitent le nombre de cités.','Quêtes d’île : pirates, bête, épave, prophétesse, marchand, fête au village.','Marché anonyme de l’Agora : fini les propositions d’échange en message.','Simulateur : reprise des troupes de la cité en un clic.','Siège : attaques en approche affichées avec leur heure d’arrivée.','Garnison : capacité des transports face aux troupes terrestres.','Bâtiments évolutifs : trois apparences selon le niveau.']],
['0.5','',['Illustrations peintes : cité, carte, îles, unités, dieux, icônes, rapports, écran titre.','Icône d’onglet.']],
['0.4','',['Mondes réglables (vitesse, protection, sièges, fin du monde), jusqu’à 400 dirigeants, une sauvegarde par monde.','Musique grecque antique.']],
['0.3','',['Sièges, Académie, alliances, villages, simulateur, planificateur, quêtes, son.']]];
function notesModal(){return ['Notes de version',`<p class="sub">Vous jouez à la version <b>${VER}</b>.</p>${NOTES.map(([v,d,l])=>`<h3>Version ${v}${d?` <span class="sub">· ${d}</span>`:""}</h3><ul>${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`).join('')}`]}
// ---- rendu global
function view(){const c=cur();if(!c){if(S.over&&!ui.modal)openM('over');return}
 $('#main').innerHTML={cite:vCite,ile:vIle,mer:vMer,armee:vArmee,diplo:vDiplo,rang:vRang,rap:vRap,msg:vMsg}[ui.view]();
 if(ui.view=='mer')fitMap();nav();aside();cityBox();timers()}
function refresh(){ui.sig=sig();view();if(ui.modal&&ui.modal.kind=='b')renderM()}
function sig(){return JSON.stringify([S.cur,ui.isl,S.q,questDone(),citiesOf(S.pid).map(c=>[c.id,c.b,c.bq.length,c.rq.length,c.uq.length?c.uq[0].n:0,c.nq.length?c.nq[0].n:0,uCount(c.u),c.sup.length,c.god,!!c.siege,c.sp]),S.mv.filter(watched).map(m=>m.id),S.sched.length,S.rep.length,S.msg.length,ui.view=='rang'||ui.view=='mer'||ui.view=='diplo'?S.news.length:0,Object.values(S.players).map(p=>rel(S.pid,p.id)[0]).join(''),ui.view=='ile'||ui.view=='cite'?JSON.stringify(S.vs):0,(S.iq||[]).map(q=>q.id).join(),(S.fest||[]).length,S.cult,citiesOf(S.pid).map(c=>c.hero?c.hero.lv+'.'+c.hero.away+'.'+(c.hero.hurt>S.gt):'')])}
function timers(){const g=S.gt;$$('[data-at]').forEach(e=>e.textContent=dur((+e.dataset.at-g)/1000));$$('[data-dur]').forEach(e=>e.textContent=clock(g+(+e.dataset.dur)*1000));
 $$('[data-mvd]').forEach(e=>{const m=S.mv.find(x=>x.id==e.dataset.mvd);if(!m)return;const a=tpos(m.f),b=tpos(m.t);if(!a||!b)return;const p=Math.min(1,Math.max(0,(g-m.st)/(m.at-m.st)));
  e.setAttribute('transform',`translate(${(a.x+(b.x-a.x)*p).toFixed(1)} ${(a.y+(b.y-a.y)*p).toFixed(1)}) rotate(${(Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI).toFixed(0)})`)})}
function fitMap(){const m=$('#map');if(!m)return;ui.ar=m.clientHeight/Math.max(1,m.clientWidth);m.setAttribute('viewBox',`${ui.vb.x} ${ui.vb.y} ${ui.vb.w} ${ui.vb.w*ui.ar}`);
 const r=ui.rb;if(r&&(ui.vb.x<r.x0||ui.vb.y<r.y0||ui.vb.x+ui.vb.w>r.x1||ui.vb.y+ui.vb.w*ui.ar>r.y1||(ui.vb.w<1700)!=r.lod)){ui.stale=1;if(!ui.drag)requestAnimationFrame(reMap)}}
function reMap(){const m=$('#map');if(!ui.stale||!m||ui.drag)return;ui.stale=0;m.outerHTML=mapSVG();fitMap()}
const ZMAX=()=>Math.max(1400,(S.W||1000)*1.2);
function centerOn(c){ui.vb.x=c.x-ui.vb.w/2;ui.vb.y=c.y-ui.vb.w*ui.ar/2;fitMap()}
// ---- boucle
let last=performance.now(),saveT=0;
function loop(){const now=performance.now();let dt=(now-last)/1000;last=now;if(!S)return;
 if(!S.paused&&!S.over&&!S.pend){dt=Math.min(dt,2);while(dt>1e-6&&!S.pend){const d=Math.min(dt,5);step(d);dt-=d}}
 while(notes.length){const n=notes.shift();sfx(n.kind);if(n.kind!='bld'||ui.view!='cite')toast(n.t,n.kind)}
 if(S.over&&!ui.modal)openM('over');
 if(S.pend&&!tb.T&&!(ui.modal&&ui.modal.kind=='bask')){openM('bask');sfx('atk')}
 if(!ui.modal&&!S.pend&&ui.nv!==VER){ui.nv=VER;let o=null;try{o=localStorage.getItem('thalassa_ver');localStorage.setItem('thalassa_ver',VER)}catch(e){}if(o&&o!==VER)openM('notes')}
 topBar();timers();const s=sig();if(s!==ui.sig&&!ui.drag&&!(document.activeElement&&document.activeElement.matches('#main input,#main select'))){ui.sig=s;view()}
 if((saveT+=1)>=60){saveT=0;saveW()}}
// ---- événements
document.addEventListener('click',e=>{const q=a=>e.target.closest('['+a+']');let x;if(!S&&!q('data-start')&&!q('data-loadw')&&!q('data-delw')&&!q('data-newgame'))return;
 if(x=q('data-view')){ui.view=x.dataset.view;if(ui.view=='ile')ui.isl=null;closeM();view();if(ui.view=='mer')centerOn(cur());$('#main').scrollTop=0;return}
 if(q('data-close')||e.target.id=='modal'){if(S&&!(ui.modal&&ui.modal.kind=='bask'))closeM();return}
 if(x=q('data-start')){const v=k=>$('#ng-'+k).value,[gk,gv]=v('goal').split(':');if(S)save();
  const o={world:v('world').trim()||'Égée',name:v('name').trim()||'Archonte',city:v('city').trim()||'Thalassa',diff:v('diff'),speed:+v('speed'),us:+v('us'),bots:+v('bots'),prot:v('prot')=='auto'?null:+v('prot'),sg:+v('sg'),res:+v('res'),al:v('al')=='1',mor:v('mor')=='1',nuit:v('nuit')=='1',tac:v('tac')=='1',goal:gk,gv:+gv||0};
  newGame(o);ui.vb.w=560;const ok=save();closeM();ui.view='cite';view();topBar();toast(ok?'Bienvenue, '+o.name+' !':'Attention : espace de sauvegarde plein, supprimez un ancien monde',ok?'':'bad');return}
 if(x=q('data-loadw')){if(S)save();if(load(x.dataset.loadw)){closeM();ui.view='cite';ui.isl=null;ui.rep=null;S.paused=false;last=performance.now();view();topBar();toast('Monde '+S.wn+' chargé')}return}
 if(x=q('data-delw')){if(!confirmTwice(x))return;const id=x.dataset.delw;delWorld(id);if(S&&id==S.wid){S=null;openM('new');ngEst()}else openM('menu');return}
 if(q('data-newgame')){openM('new');ngEst();return}
 if(q('data-savenow')){done('',save()?'Partie enregistrée':'');return}
 if(x=q('data-claim'))return done(claimQuest(),'Récompense obtenue');
 if(x=q('data-build'))return done(build(cur(),x.dataset.build),BLD[x.dataset.build].n+' en construction');
 if(x=q('data-sp'))return done(buildSp(cur(),x.dataset.sp),SPB[x.dataset.sp].n+' en construction');
 if(x=q('data-rs'))return done(research(cur(),x.dataset.rs),'Recherche lancée : '+RS[x.dataset.rs].n);
 if(x=q('data-cb'))return (cancelBuild(cur(),+x.dataset.cb),done('','Construction annulée'));
 if(x=q('data-open'))return openM('b',x.dataset.open);
 if(x=e.target.closest('.scene .bd'))return openM('b',x.dataset.b);
 if(x=q('data-train')){const n=+($('#n-'+x.dataset.train).value||0);return done(n?train(cur(),x.dataset.train,n):'Indiquez un nombre',n+' × '+UN[x.dataset.train].n+' en formation')}
 if(x=q('data-max')){$('#n-'+x.dataset.max).value=maxTrain(cur(),x.dataset.max);return}
 if(x=q('data-god')){cur().god=x.dataset.god;return done('',GODS[x.dataset.god].n+' protège désormais '+cur().n)}
 if(x=q('data-cast'))return done(cast(cur(),x.dataset.cast),'Pouvoir invoqué');
 if(x=q('data-mkacc'))return done(mkAccept(cur(),+x.dataset.mkacc),'Échange conclu : les marchands sont en route');
 if(q('data-mkpost'))return done(mkPost(cur(),$('#mk-give').value,+$('#mk-gx').value,$('#mk-get').value,+$('#mk-gy').value),'Offre publiée au marché');
 if(x=q('data-mkdel'))return done(mkCancel(+x.dataset.mkdel),'Offre retirée');
 if(x=q('data-fest'))return done(startFest(cur(),x.dataset.fest),'Les festivités commencent');
 if(x=q('data-hire'))return done(hireHero(cur(),x.dataset.hire),HEROS[x.dataset.hire].n+' rejoint votre cité');
 if(x=q('data-unhero')){if(!confirmTwice(x))return;const c=cur();if(c.hero&&c.hero.away)return toast('Le héros est en campagne','bad');c.hero=null;return done('','Le héros quitte la cité')}
 if(x=q('data-iqact')){const qq=(S.iq||[]).find(y=>y.id==x.dataset.iqact);const e2=iqAct(cur(),qq);if(!e2){ui.view='rap';ui.rep=S.rep[0].id}return done(e2,'Quête accomplie')}
 if(x=q('data-iqsend')){const qq=(S.iq||[]).find(y=>y.id==x.dataset.iqsend);const own=citiesOf(S.pid).find(c=>c.isl==qq.i);if(own&&cur().isl!=qq.i)S.cur=own.id;return openM('q',+x.dataset.iqsend)}
 if(x=q('data-iqgo')){const qq=(S.iq||[]).find(y=>y.id==x.dataset.iqgo);const e2=sendQ(cur(),qq,selU());if(!e2)closeM();return done(e2,'Troupes en route')}
 if(x=q('data-vact')){const[k,a]=x.dataset.vact.split(':'),[i,v]=k.split('_').map(Number),c=citiesOf(S.pid).find(y=>y.isl==i&&y.id==S.cur)||citiesOf(S.pid).find(y=>y.isl==i);return done(c?vAct(c,i,v,a):'Aucune cité sur cette île',{demand:'Le village livre ses ressources',loot:'Village pillé',up:'Le village progresse'}[a])}
 if(x=q('data-vtrade')){const[i,v]=x.dataset.vtrade.split('_').map(Number),c=citiesOf(S.pid).find(y=>y.isl==i&&y.id==S.cur)||citiesOf(S.pid).find(y=>y.isl==i);return done(vAct(c,i,v,'trade',[$('#vg-'+v).value,$('#vr-'+v).value,Math.max(0,+$('#va-'+v).value||0)]),'Échange conclu')}
 if(x=q('data-vtarget')){const[i,v]=x.dataset.vtarget.split('_').map(Number);const c=citiesOf(S.pid).find(y=>y.isl==i);if(c&&c.id!=S.cur){S.cur=c.id}ui.mtab='vatk';return openM('t','V'+i+'_'+v)}
 if(x=q('data-cn')){const cs=citiesOf(S.pid),i=cs.findIndex(c=>c.id==S.cur);S.cur=cs[(i+ +x.dataset.cn+cs.length)%cs.length].id;ui.isl=null;closeM();return view()}
 if(x=q('data-sel')){S.cur=x.dataset.sel;ui.view='cite';return view()}
 if(x=q('data-tgt')){closeM();return openM('t',x.dataset.tgt)}
 if(x=q('data-goto')){const c=S.cities[x.dataset.goto];closeM();ui.view='mer';view();centerOn(c);return openM('t',c.id)}
 if(x=q('data-zoom')){const k=+x.dataset.zoom>0?1.25:.8,cx=ui.vb.x+ui.vb.w/2,cy=ui.vb.y+ui.vb.w*ui.ar/2;ui.vb.w=Math.max(160,Math.min(ZMAX(),ui.vb.w*k));centerOn({x:cx,y:cy});return}
 if(q('data-center'))return centerOn(cur());
 if(x=q('data-mtab')){ui.mtab=x.dataset.mtab;return renderM()}
 if(x=q('data-all')){$('#u-'+x.dataset.all).value=cur().u[x.dataset.all];return updCmd()}
 if(q('data-allland')){for(const k in UN){const el=$('#u-'+k);if(el)el.value=cur().u[k]}return updCmd()}
 if(q('data-none')){$$('.cmd input').forEach(i=>i.value='');return updCmd()}
 if(x=q('data-go')){const c=cur(),k=x.dataset.go,id=ui.modal.arg;let e2;
  if(k=='spy')e2=send('spy',c,id,{},{r:[0,0,Math.max(0,+$('#spyamt').value||0)]});else e2=send(k,c,id,selU(),k=='atk'&&$('#u-hero')&&$('#u-hero').checked?{hero:c.hero.k}:undefined);
  if(!e2)closeM();return done(e2,{atk:'Attaque lancée',sup:'Soutien en route',spy:'Espion en route',col:'Colons en route',vatk:'Troupes en route vers le village'}[k])}
 if(x=q('data-plan')){const c=cur(),u=selU(),t=tpos(ui.modal.arg);if(!uCount(u))return toast('Choisissez des unités','bad');const at=planAt()-travelSec(c,t,u,x.dataset.plan)*1000;if(at<=S.gt)return toast('Heure trop proche : le départ serait déjà passé','bad');
  schedule({at,o:S.pid,k:x.dataset.plan,f:c.id,t:ui.modal.arg,u});closeM();return done('','Envoi programmé à '+clock(at))}
 if(x=q('data-unsched')){S.sched=S.sched.filter(s=>s.id!=x.dataset.unsched);return done('','Envoi programmé annulé')}
 if(x=q('data-simfill')){e.preventDefault();const c=cur(),k=x.dataset.simfill;for(const u of k=='*'?UK():[k]){const el=$('#sa-'+u);if(el)el.value=c.u[u]||''}return updSim()}
 if(q('data-notes'))return openM('notes');
 if(q('data-sim')){ui.sim=null;return openM('sim')}
 if(q('data-simcmd')){const t=S.cities[ui.modal.arg],sp=S.rep.find(r=>r.spy&&r.cid==ui.modal.arg);ui.sim={a:selU(),d:sp?sp.spy.units:{},o:{bel:!!cur().rs.belier,wall:sp?sp.spy.b.muraille:0,tour:sp?sp.spy.sp&&sp.spy.sp[1]=='tour':false}};return openM('sim')}
 if(x=q('data-simrep')){const r=S.rep.find(y=>y.id==x.dataset.simrep);ui.sim={a:{},d:r.spy.units,o:{wall:r.spy.b.muraille,tour:r.spy.sp&&r.spy.sp[1]=='tour'}};return openM('sim')}
 if(x=q('data-offer')){const g=RES.map(r=>Math.max(0,+$('#tg-'+r).value||0)),w=RES.map(r=>Math.max(0,+$('#tr-'+r).value||0));if(!g.some(v=>v))return toast('Indiquez ce que vous envoyez','bad');
  const r=tradeOffer(cur(),S.cities[x.dataset.offer],g,w);if(r.ok)closeM();return done(r.ok?'':r.t,r.t)}
 if(x=q('data-dip')){const[id,a]=x.dataset.dip.split(':');if(a=='war'&&!confirmTwice(x))return;const t=diplo(id,a);closeM();return done('',t)}
 if(x=q('data-joinal'))return done(joinAl(x.dataset.joinal),'Vous rejoignez '+S.al[x.dataset.joinal]?.n);
 if(q('data-foundal'))return done(foundAl($('#alname').value.trim()),'Alliance fondée');
 if(x=q('data-leaveal')){if(!confirmTwice(x))return;const a=S.al[me().al];a.m.slice(1).forEach(m=>{if(S.players[m])S.players[m].sc-=10});leaveAl(S.pid);return done('','Vous avez quitté l’alliance')}
 if(x=q('data-alwar')){const[a,st]=x.dataset.alwar.split(':');return done(alWar(a,st),st=='war'?'Guerre déclarée':'Paix signée')}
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
 if(x=q('data-snd'))return sndToggle(x.dataset.snd);
 if(q('data-pause')){S.paused=!S.paused;ui.auto=false;save();return topBar()}
 if(x=e.target.closest('#ile [data-c],#ile [data-s],#ile [data-v]')){const d=x.dataset;if(d.c){const c=S.cities[d.c];if(c.o==S.pid&&!c.siege){S.cur=c.id;ui.view='cite';return view()}return openM('t',c.id)}if(d.s)return openM('t',d.s);
  const[i,v]=d.v.split('_').map(Number),st=S.vs[vkey(i,v)];if(!(st&&st.own)){const c=citiesOf(S.pid).find(y=>y.isl==i);if(!c)return toast('Il faut une cité sur cette île','bad');S.cur=c.id;ui.mtab='vatk';return openM('t','V'+d.v)}}});
function confirmTwice(el){if(el.dataset.sure)return true;el.dataset.sure=1;const t=el.textContent;el.textContent='Confirmer ?';setTimeout(()=>{if(el.isConnected){delete el.dataset.sure;el.textContent=t}},3000);return false}
document.addEventListener('change',e=>{if(e.target.id=='csel'){S.cur=e.target.value;ui.isl=null;closeM();view()}if(e.target.closest('.simg'))updSim();if(e.target.closest('.plan'))updCmd();if(e.target.id=='ng-pre')ngApply(e.target.value);else if(e.target.closest('.ng')&&e.target.tagName=='SELECT'){if(e.target.id!='ng-diff')$('#ng-pre').value='perso';ngEst()}});
document.addEventListener('input',e=>{if(e.target.closest('.cmd')&&!e.target.closest('.simg'))updCmd();if(e.target.closest('.simg'))updSim();if(e.target.closest('.plan'))updCmd()});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&ui.modal&&S)closeM();if(e.key=='Enter'&&e.target.matches('.bd'))openM('b',e.target.dataset.b);
 if(e.code=='Space'&&S&&!e.target.matches('input,select,textarea,button')){e.preventDefault();S.paused=!S.paused;topBar()}});
// carte : glisser et zoomer
document.addEventListener('pointerdown',e=>{const m=e.target.closest('#map');if(!m)return;ui.drag={x:e.clientX,y:e.clientY,vx:ui.vb.x,vy:ui.vb.y,mv:false,t:e.target.closest('[data-c],[data-s],[data-v],[data-i]'),k:ui.vb.w/m.clientWidth};m.setPointerCapture(e.pointerId)});
document.addEventListener('pointermove',e=>{const d=ui.drag;if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(Math.abs(dx)+Math.abs(dy)>4)d.mv=true;if(d.mv){ui.vb.x=d.vx-dx*d.k;ui.vb.y=d.vy-dy*d.k;fitMap()}});
document.addEventListener('pointerup',()=>{const d=ui.drag;ui.drag=null;if(d&&d.mv)reMap();if(!d||d.mv||!d.t)return;const t=d.t.dataset;
 if(t.c){const c=S.cities[t.c];if(c.o==S.pid&&c.id==S.cur&&!c.siege){ui.view='cite';return view()}openM('t',c.id)}else if(t.s)openM('t',t.s);else if(t.v){const[i]=t.v.split('_').map(Number);ui.view='ile';ui.isl=i;view()}else if(t.i!=null){ui.view='ile';ui.isl=+t.i;view()}});
document.addEventListener('wheel',e=>{const m=e.target.closest('#map');if(!m)return;e.preventDefault();const r=m.getBoundingClientRect(),k=e.deltaY>0?1.15:.87,px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
 const nw=Math.max(160,Math.min(ZMAX(),ui.vb.w*k)),wx=ui.vb.x+px*ui.vb.w,wy=ui.vb.y+py*ui.vb.w*ui.ar;ui.vb.w=nw;ui.vb.x=wx-px*nw;ui.vb.y=wy-py*nw*ui.ar;fitMap()},{passive:false});
addEventListener('resize',()=>{if(ui.view=='mer')fitMap()});
document.addEventListener('visibilitychange',()=>{if(!S)return;if(document.hidden){if(!S.paused){S.paused=true;ui.auto=true}save()}else if(ui.auto){S.paused=false;ui.auto=false;last=performance.now()}});
addEventListener('pagehide',()=>{if(S)save()});
// démarrage
if(load()){view();topBar()}else{openM('new');ngEst()}sndUI();
setInterval(loop,250);
window.__adv=sec=>{for(let i=0;i<sec;i+=10)step(10);loop()};
