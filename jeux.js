'use strict';
/* Thalassa — Jeux de l'Agora : mini-jeux qui rapportent de l'or (gains plafonnés par jour réel). */
const MGMAX=3;
const MG={duel:{n:'Le Duel des Hérauts',img:'ic_atk',d:'Combat de cartes en temps réel : posez vos unités, détruisez les tours et le temple adverses. Victoire : 25 or (+10 avec 3 couronnes), des trophées pour monter d’arène et un coffre.'},
 brawl:{n:'L’Arène des Héros',img:'br_guerrier',d:'Action en 3 contre 3 : choisissez un champion, tirez à la souris et tenez l’autel central. Victoire : 25 or et des trophées.'},
 quiz:{n:'L’énigme de l’Oracle',img:'qu_oracle',d:'Cinq questions sur les dieux et les héros. 3 or par bonne réponse, +5 si tout est juste.'},
 char:{n:'La course de chars',img:'ic_jeux',d:'Fouettez vos chevaux au bon moment dans les cinq virages. 1er : 20 or, 2e : 10, 3e : 5.'}};
const QZ=[
['Qui a volé le feu aux dieux pour le donner aux hommes ?','Prométhée','Épiméthée','Héphaïstos','Hermès'],
['Quel héros a tranché la tête de Méduse ?','Persée','Thésée','Héraclès','Jason'],
['Quel monstre Thésée affronte-t-il dans le Labyrinthe ?','Le Minotaure','La Chimère','L’Hydre','Cerbère'],
['Combien de travaux Héraclès dut-il accomplir ?','Douze','Sept','Dix','Neuf'],
['Quel dieu règne sur la mer ?','Poséidon','Hadès','Arès','Apollon'],
['Quelle déesse naquit tout armée de la tête de Zeus ?','Athéna','Artémis','Héra','Aphrodite'],
['Qui mena les Argonautes en quête de la Toison d’or ?','Jason','Ulysse','Achille','Persée'],
['Comment s’appelle le chien à trois têtes qui garde les Enfers ?','Cerbère','Orthos','Argos','Ladon'],
['Combien d’années Ulysse erra-t-il avant de retrouver Ithaque ?','Dix','Trois','Sept','Vingt-cinq'],
['Où se trouvait le point faible d’Achille ?','Au talon','À l’épaule','Au genou','À la nuque'],
['Qui est la reine des Enfers, enlevée par Hadès ?','Perséphone','Déméter','Hestia','Héra'],
['Quel dieu forge les armes des dieux ?','Héphaïstos','Arès','Hermès','Dionysos'],
['Qui résolut l’énigme du Sphinx ?','Œdipe','Thésée','Persée','Bellérophon'],
['Quel cheval ailé Bellérophon chevauchait-il ?','Pégase','Arion','Chrysaor','Xanthos'],
['Sur quel mont résident les dieux ?','L’Olympe','Le Parnasse','L’Ida','Le Pélion'],
['Quel dieu est le messager des dieux, aux sandales ailées ?','Hermès','Apollon','Arès','Éole'],
['Qui enleva Hélène, déclenchant la guerre de Troie ?','Pâris','Hector','Ménélas','Agamemnon'],
['Quelle ruse permit aux Grecs d’entrer dans Troie ?','Un cheval de bois','Un souterrain','Une échelle géante','Un déguisement de marchands'],
['Quelle magicienne changea les compagnons d’Ulysse en porcs ?','Circé','Médée','Calypso','Pénélope'],
['Qui est le dieu du vin et de la fête ?','Dionysos','Apollon','Pan','Hermès'],
['Quelle est l’arme de Zeus ?','La foudre','Le trident','L’arc','La lance'],
['Quel titan fut condamné à porter la voûte céleste ?','Atlas','Cronos','Hypérion','Océan'],
['Quel roi changeait en or tout ce qu’il touchait ?','Midas','Crésus','Minos','Tantale'],
['Qui construisit le Labyrinthe de Crète ?','Dédale','Icare','Minos','Talos'],
['Quel fils de Dédale vola trop près du soleil ?','Icare','Phaéton','Hyacinthe','Ganymède'],
['Quelle déesse est celle de l’amour et de la beauté ?','Aphrodite','Hestia','Athéna','Héra'],
['Combien de têtes repoussaient à l’Hydre de Lerne pour chaque tête coupée ?','Deux','Une','Trois','Sept'],
['Qui est l’épouse fidèle d’Ulysse ?','Pénélope','Hélène','Andromaque','Clytemnestre'],
['Quelle déesse est associée à la chasse et à la lune ?','Artémis','Déméter','Héra','Athéna'],
['Qui ouvrit la jarre qui libéra les maux sur le monde ?','Pandore','Psyché','Io','Léda']];
const mgDay=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function mgLeft(k){S.mg=S.mg||{};if(S.mg.day!==mgDay())S.mg={day:mgDay(),n:{}};return MGMAX-(S.mg.n[k]||0)}
function mgPay(k,g,why){const left=mgLeft(k);qf('mg');if(left<=0||g<=0)return 0;S.mg.n[k]=(S.mg.n[k]||0)+1;gEarn(g,why);saveW();return g}
const mg={k:null};
function jeuxModal(){if(mg.k=='duel')return duelLobby();if(mg.k=='brawl')return brawlLobby();if(mg.k=='quiz')return quizView();if(mg.k=='char')return charView();
 return ['Jeux de l’Agora',`<p class="sub">Détendez-vous entre deux batailles. Chaque jeu rapporte de l’or ${MGMAX} fois par jour ; au-delà, on joue pour la gloire.</p>
 <div class="fgrid">${Object.entries(MG).map(([k,g])=>`<div class="bc fc">${IMG(g.img,'spimg')}<b>${g.n}</b><span class="sub">${g.d}</span><span class="${mgLeft(k)?'okc':'sub'}">Parties payées restantes aujourd’hui : ${Math.max(0,mgLeft(k))} / ${MGMAX}</span><button class="up" data-mg="${k}">Jouer</button></div>`).join('')}</div>`]}
// ---- l'énigme de l'Oracle
function quizNew(){const idx=QZ.map((_,i)=>i).sort(()=>Math.random()-.5).slice(0,5);mg.q={idx,i:0,ok:0,pick:null,opts:idx.map(i=>QZ[i].slice(1).map((t,j)=>({t,good:!j})).sort(()=>Math.random()-.5))}}
function quizView(){const q=mg.q,done=q.i>=5;
 if(done){const g=q.ok*3+(q.ok==5?5:0);if(!q.paid){q.paid=1;q.gain=mgPay('quiz',g,'énigme de l’Oracle')}
  return ['L’énigme de l’Oracle',`${IMG('qu_oracle','tbprev')}<p><b>${q.ok} / 5</b> bonnes réponses. ${q.gain?`Vous gagnez <b class="okc">${q.gain} or</b>.`:mgLeft('quiz')<=0?'<span class="sub">Plus de gain aujourd’hui : la Pythie vous félicite tout de même.</span>':''}</p><div class="acts"><button class="up" data-mg="quiz">Rejouer</button><button class="mini" data-mg="menu">Autres jeux</button></div>`]}
 const Q=QZ[q.idx[q.i]],op=q.opts[q.i];
 return ['L’énigme de l’Oracle · question '+(q.i+1)+' / 5',`<p class="quizq">${esc(Q[0])}</p><div class="quiz">${op.map((o,j)=>`<button class="mini ${q.pick!=null?(o.good?'good':j==q.pick?'bad':''):''}" data-qz="${j}" ${q.pick!=null?'disabled':''}>${esc(o.t)}</button>`).join('')}</div>
 ${q.pick!=null?`<p class="${op[q.pick].good?'okc':'noc'}">${op[q.pick].good?'Juste ! La Pythie approuve.':'Faux. La bonne réponse : '+esc(Q[1])+'.'}</p><button class="up" data-qz="next">${q.i<4?'Question suivante':'Résultat'}</button>`:''}<p class="sub">Bonnes réponses : ${q.ok}</p>`]}
// ---- la course de chars : un curseur va et vient, il faut frapper dans la zone verte
function charNew(){mg.c={lap:0,pos:[0,0,0,0],names:['Vous','Kallias','Démétria','Lykon'],zone:rnd(.2,.65),w:.22,t:0,hit:null,dir:1,x:0,over:false,v:.9}}
function charView(){const c=mg.c;
 if(c.over){const rank=1+c.pos.slice(1).filter(p=>p>c.pos[0]).length,g=[20,10,5,0][rank-1];if(!c.paid){c.paid=1;c.gain=mgPay('char',g,'course de chars')}
  return ['La course de chars',`${charTrack(c)}<p><b>${rank==1?'Victoire ! La foule vous acclame.':rank+'e place.'}</b> ${c.gain?`Vous gagnez <b class="okc">${c.gain} or</b>.`:mgLeft('char')<=0&&g?'<span class="sub">Plus de gain aujourd’hui.</span>':''}</p><div class="acts"><button class="up" data-mg="char">Nouvelle course</button><button class="mini" data-mg="menu">Autres jeux</button></div>`]}
 return ['La course de chars · virage '+(c.lap+1)+' / 5',`${charTrack(c)}<div class="cbar"><div class="cz" style="left:${c.zone*100}%;width:${c.w*100}%"></div><div class="cc" id="ccur" style="left:${c.x*100}%"></div></div>
 <p class="sub">Cliquez sur « Fouetter » (ou appuyez sur Espace) quand le curseur est dans la zone verte. Au centre de la zone, c’est encore mieux.</p>${c.hit?`<p class="${c.hit[0]}">${c.hit[1]}</p>`:''}<div class="acts"><button class="up" data-chw>Fouetter !</button></div>`]}
function charTrack(c){const max=Math.max(1,...c.pos);return `<div class="ctrack">${c.names.map((n,i)=>`<div class="cl ${i?'':'me'}"><span>${n}</span><div class="cp"><i style="width:${Math.min(100,c.pos[i]/(5*1.15)*100)}%"></i></div></div>`).join('')}</div>`}
function charWhip(){const c=mg.c;if(!c||c.over)return;const mid=c.zone+c.w/2,dx=Math.abs(c.x-mid),inz=c.x>=c.zone&&c.x<=c.zone+c.w;
 const g=inz?1-dx/(c.w/2)*.4:Math.max(.15,.55-(dx-c.w/2)*2);c.hit=inz?(g>.85?['okc','Parfait ! Les chevaux s’envolent.']:['okc','Bien joué.']):['noc','Trop '+(c.x<c.zone?'tôt':'tard')+' : le char dérape.'];
 c.pos[0]+=g;for(let i=1;i<4;i++)c.pos[i]+=rnd(.62,1.02);c.lap++;if(c.lap>=5)c.over=true;else{c.zone=rnd(.08,.92-c.w);c.w=Math.max(.1,c.w-.025);c.v+=.12}sfx(inz?'click':'bad');renderM()}
let mgT=null;
function mgTick(){const c=mg.c,e=document.getElementById('ccur');if(!c||c.over||!e||!ui.modal||ui.modal.kind!='jeux'||mg.k!='char')return;
 c.x+=c.dir*c.v*.03;if(c.x>1){c.x=1;c.dir=-1}if(c.x<0){c.x=0;c.dir=1}e.style.left=(c.x*100)+'%'}
if(typeof document!='undefined'){
 setInterval(mgTick,30);
 document.addEventListener('click',e=>{const q=a=>e.target.closest('['+a+']');let x;
  if(x=q('data-jeux')){mg.k=null;return openM('jeux')}
  if(x=q('data-mg')){const k=x.dataset.mg;if(k=='menu'){mg.k=null;return renderM()}mg.k=k;if(k=='duel'||k=='brawl')return renderM();if(k=='quiz')quizNew();if(k=='char')charNew();return renderM()}
  if(x=q('data-qz')){const q2=mg.q;if(!q2)return;if(x.dataset.qz=='next'){q2.i++;q2.pick=null;return renderM()}if(q2.pick!=null)return;q2.pick=+x.dataset.qz;if(q2.opts[q2.i][q2.pick].good){q2.ok++;sfx('bld')}else sfx('bad');return renderM()}
  if(q('data-chw'))return charWhip()});
 document.addEventListener('keydown',e=>{if(e.code=='Space'&&ui.modal&&ui.modal.kind=='jeux'&&mg.k=='char'&&mg.c&&!mg.c.over){e.preventDefault();e.stopImmediatePropagation();charWhip()}},true)}
