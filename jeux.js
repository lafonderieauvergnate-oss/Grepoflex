'use strict';
/* Thalassa — Jeux de l'Agora : mini-jeux qui rapportent de l'or (gains plafonnés par jour réel). */
const MGMAX=3;
const MG={duel:{n:'Le Duel des Hérauts',img:'ic_atk',s:'Cartes en temps réel : abattez tours et temple adverses.',d:'Combat de cartes en temps réel : posez vos unités, détruisez les tours et le temple adverses. Victoire : 25 or (+10 avec 3 couronnes), des trophées pour monter d’arène et un coffre.'},
 brawl:{n:'L’Arène des Héros',img:'br_guerrier',s:'Action 3 contre 3 : tenez l’autel central.',d:'Action en 3 contre 3 : choisissez un champion, tirez à la souris et tenez l’autel central. Victoire : 25 or et des trophées.'},
 quiz:{n:'L’énigme de l’Oracle',img:'qu_oracle',s:'Cinq énigmes sur les dieux et les héros, contre la montre.',d:'Cinq questions sur les dieux et les héros (60 énigmes, sans répétition avant d’avoir tout vu). 3 or par bonne réponse, +5 si tout est juste.'},
 char:{n:'La course de chars',img:'ic_char',s:'Quatre attelages, quatre tours : corde, fouet et endurance.',d:'Course en temps réel : quatre attelages, quatre tours. Coupez à la corde, fouettez dans les lignes droites, évitez les débris. 1er : 20 or, 2e : 10, 3e : 5.'}};
function mgRec(k){if(k=='duel'&&S.duel)return '🏆 '+F(S.duel.tr)+' trophées · '+S.duel.w+' V / '+S.duel.l+' D';if(k=='brawl'&&S.brawl)return '🏆 '+F(S.brawl.tr)+' trophées · '+S.brawl.w+' V / '+S.brawl.l+' D';if(k=='char'&&S.chr&&S.chr.n)return S.chr.w+' victoire'+(S.chr.w>1?'s':'')+' sur '+S.chr.n+(S.chr.best?' · record '+S.chr.best.toFixed(1)+' s':'');if(k=='quiz'&&S.elo&&S.elo.quiz&&S.elo.quiz.n)return S.elo.quiz.n+' partie'+(S.elo.quiz.n>1?'s':'');return ''}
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
['Qui ouvrit la jarre qui libéra les maux sur le monde ?','Pandore','Psyché','Io','Léda'],
['Quel dieu conduit chaque jour le char du soleil ?','Hélios','Apollon','Éos','Hypérion'],
['Quel héros nettoya les écuries d’Augias en détournant deux fleuves ?','Héraclès','Thésée','Jason','Persée'],
['Qui est le père de Zeus ?','Cronos','Ouranos','Océan','Japet'],
['Quelle nymphe retint Ulysse sept ans sur son île ?','Calypso','Circé','Nausicaa','Écho'],
['Quel instrument Hermès inventa-t-il avec une carapace de tortue ?','La lyre','La flûte de Pan','Le tambour','La cithare double'],
['Quel géant à un œil Ulysse aveugla-t-il ?','Polyphème','Argos','Talos','Antée'],
['Quel oiseau est associé à Athéna ?','La chouette','L’aigle','Le paon','Le corbeau'],
['Quel oiseau est associé à Héra ?','Le paon','La colombe','Le cygne','La chouette'],
['Quel fleuve des Enfers fait oublier sa vie passée ?','Le Léthé','Le Styx','L’Achéron','Le Cocyte'],
['Qui fait traverser le Styx aux âmes des morts ?','Charon','Hermès','Thanatos','Minos'],
['Quel musicien descendit aux Enfers chercher Eurydice ?','Orphée','Apollon','Linos','Amphion'],
['Quel chasseur tomba amoureux de son propre reflet ?','Narcisse','Adonis','Actéon','Endymion'],
['Qui offrit la pomme d’or « à la plus belle » ?','Éris','Athéna','Pâris','Héra'],
['Quel héros troyen fut tué par Achille devant les murs de Troie ?','Hector','Énée','Pâris','Priam'],
['Quelle cité Thésée gouverna-t-il ?','Athènes','Sparte','Thèbes','Corinthe'],
['Quel roi de Sparte était l’époux d’Hélène ?','Ménélas','Agamemnon','Léonidas','Tyndare'],
['Quel monstre crachait le feu, avec une tête de lion, de chèvre et un serpent ?','La Chimère','La Sphinge','L’Hydre','Typhon'],
['Qui tua la Chimère, monté sur Pégase ?','Bellérophon','Persée','Thésée','Héraclès'],
['Quelle magicienne aida Jason à conquérir la Toison d’or ?','Médée','Circé','Ariane','Atalante'],
['Avec quoi Ariane aida-t-elle Thésée à sortir du Labyrinthe ?','Un fil','Une torche','Une carte','Une épée'],
['Quel dieu est celui de la guerre brutale ?','Arès','Athéna','Héphaïstos','Hermès'],
['Quelle déesse veille sur les moissons ?','Déméter','Hestia','Perséphone','Artémis'],
['Qui fut condamné à rouler éternellement un rocher au sommet d’une colline ?','Sisyphe','Tantale','Ixion','Prométhée'],
['Quelle créature changeait en pierre ceux qui la regardaient ?','Méduse','La Sphinge','Scylla','Lamia'],
['Entre quels deux monstres Ulysse dut-il passer dans un détroit ?','Scylla et Charybde','Cerbère et Orthos','Les Grées et les Gorgones','Typhon et Échidna'],
['Par quoi les Sirènes attiraient-elles les marins ?','Leur chant','Leur beauté','Des trésors','Des feux sur la côte'],
['Quelle héroïne coureuse perdit une course à cause de pommes d’or ?','Atalante','Ariane','Antigone','Iphigénie'],
['Qui est la mère d’Achille ?','Thétis','Héra','Léda','Danaé'],
['Quel sanctuaire abritait la Pythie ?','Delphes','Dodone','Olympie','Délos'],
['En l’honneur de quel dieu les Jeux olympiques étaient-ils célébrés ?','Zeus','Apollon','Arès','Poséidon']];
const mgDay=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
// classement Elo par mini-jeu : la difficulté suit votre niveau (montée rapide au début, descente quand vous perdez)
function elo(k){S.elo=S.elo||{};return S.elo[k]||(S.elo[k]={r:1000,n:0,best:1000})}
const eloD=k=>Math.max(0,Math.min(1,(elo(k).r-800)/1000));
function eloUpd(k,sc){const e=elo(k),K=e.n<5?90:e.n<15?55:32,d=Math.round(K*(sc-.5));e.r=Math.max(400,Math.min(2400,e.r+d));e.n++;e.best=Math.max(e.best,e.r);e.last=d;return d}
const ELOT=[[0,'Novice'],[900,'Apprenti'],[1100,'Initié'],[1300,'Vétéran'],[1500,'Champion'],[1700,'Héros'],[1900,'Légende']];
const eloRank=r=>ELOT.reduce((t,x)=>r>=x[0]?x[1]:t,'Novice');
const eloTxt=k=>{const e=elo(k);return `<span class="elo" title="Votre niveau dans ce jeu. Il monte quand vous gagnez et descend quand vous perdez ; la difficulté s’y adapte.">Elo <b>${e.r}</b> · ${eloRank(e.r)}${e.last?` <i class="${e.last>0?'okc':'noc'}">${e.last>0?'+':''}${e.last}</i>`:''}</span>`};
function mgLeft(k){S.mg=S.mg||{};if(S.mg.day!==mgDay())S.mg={day:mgDay(),n:{}};return MGMAX-(S.mg.n[k]||0)}
function mgPay(k,g,why){const left=mgLeft(k);qf('mg');if(left<=0||g<=0)return 0;S.mg.n[k]=(S.mg.n[k]||0)+1;gEarn(g,why);saveW();return g}
const mg={k:null};
function jeuxModal(){if(mg.k=='duel')return duelLobby();if(mg.k=='brawl')return brawlLobby();if(mg.k=='quiz')return quizView();if(mg.k=='char')return charView();
 return ['Jeux de l’Agora',`<p class="sub">Détendez-vous entre deux batailles. Chaque jeu rapporte de l’or sur vos ${MGMAX} premières parties du jour (les ronds pleins ● indiquent celles qui restent) ; au-delà, on joue pour la gloire et l’Elo.</p>
 <div class="mggrid">${Object.entries(MG).map(([k,g])=>{const left=Math.max(0,mgLeft(k)),rec=mgRec(k);return `<div class="mgcard" title="${esc(g.d)}"><div class="mgimg">${IMG(g.img,'')}</div><b>${g.n}</b><span class="mgtag">${g.s}</span>${eloTxt(k)}${rec?`<span class="sub">${rec}</span>`:''}<span class="mgleft ${left?'okc':'sub'}">${'●'.repeat(left)}${'○'.repeat(MGMAX-left)} <span>${left?'encore '+left+' partie'+(left>1?'s':'')+' avec or aujourd’hui':'or du jour gagné · pour la gloire'}</span></span><button class="up" data-mg="${k}">Jouer</button></div>`}).join('')}</div>`]}
// ---- l'énigme de l'Oracle
function quizNew(){S.qzSeen=(S.qzSeen||[]).filter(i=>i<QZ.length);let pool=QZ.map((_,i)=>i).filter(i=>!S.qzSeen.includes(i));if(pool.length<5){S.qzSeen=[];pool=QZ.map((_,i)=>i)}const idx=pool.sort(()=>Math.random()-.5).slice(0,5);S.qzSeen.push(...idx);mg.q={idx,i:0,ok:0,pick:null,opts:idx.map(i=>QZ[i].slice(1).map((t,j)=>({t,good:!j})).sort(()=>Math.random()-.5))}}
function quizView(){const q=mg.q,done=q.i>=5;
 if(done){const g=q.ok*3+(q.ok==5?5:0);if(!q.paid){q.paid=1;q.gain=mgPay('quiz',g,'énigme de l’Oracle');eloUpd('quiz',q.ok/5)}
  return ['L’énigme de l’Oracle',`${IMG('qu_oracle','tbprev')}<p><b>${q.ok} / 5</b> bonnes réponses. ${eloTxt('quiz')} ${q.gain?`Vous gagnez <b class="okc">${q.gain} or</b>.`:mgLeft('quiz')<=0?'<span class="sub">Plus de gain aujourd’hui : la Pythie vous félicite tout de même.</span>':''}</p><div class="acts"><button class="up" data-mg="quiz">Rejouer</button><button class="mini" data-mg="menu">Autres jeux</button></div>`]}
 const Q=QZ[q.idx[q.i]],op=q.opts[q.i],L=Math.round(30-20*eloD('quiz'));if(q.pick==null&&q.ti!==q.i){q.ti=q.i;q.t0=Date.now();clearTimeout(q.tm);const i0=q.i;q.tm=setTimeout(()=>{if(mg.q===q&&q.i===i0&&q.pick==null){q.pick=-1;sfx('bad');if(ui.modal&&ui.modal.kind=='jeux')renderM()}},L*1000)}
 return ['L’énigme de l’Oracle · question '+(q.i+1)+' / 5',`<p class="quizq">${esc(Q[0])}</p><div class="quiz">${op.map((o,j)=>`<button class="mini ${q.pick!=null?(o.good?'good':j===q.pick?'bad':''):''}" data-qz="${j}" ${q.pick!=null?'disabled':''}>${esc(o.t)}</button>`).join('')}</div>
 ${q.pick==null?`<div class="qtime"><i style="animation-duration:${L}s"></i></div>`:''}${q.pick!=null?`<p class="${q.pick>=0&&op[q.pick].good?'okc':'noc'}">${q.pick>=0&&op[q.pick].good?'Juste ! La Pythie approuve.':(q.pick<0?'Trop tard ! ':'Faux. ')+'La bonne réponse : '+esc(Q[1])+'.'}</p><button class="up" data-qz="next">${q.i<4?'Question suivante':'Résultat'}</button>`:''}<p class="sub">Bonnes réponses : ${q.ok} · ${L} s par question · ${eloTxt('quiz')}</p>`]}
if(typeof document!='undefined'){
 document.addEventListener('click',e=>{const q=a=>e.target.closest('['+a+']');let x;
  if(x=q('data-jeux')){mg.k=null;return openM('jeux')}
  if(x=q('data-mg')){const k=x.dataset.mg;if(k=='menu'){mg.k=null;return renderM()}mg.k=k;if(k=='duel'||k=='brawl')return renderM();if(k=='quiz')quizNew();return renderM()}
  if(x=q('data-qz')){const q2=mg.q;if(!q2)return;if(x.dataset.qz=='next'){q2.i++;q2.pick=null;return renderM()}if(q2.pick!=null)return;q2.pick=+x.dataset.qz;clearTimeout(q2.tm);if(Date.now()-q2.t0>(Math.round(30-20*eloD('quiz'))+.3)*1000){q2.pick=-1;sfx('bad');return renderM()}if(q2.opts[q2.i][q2.pick].good){q2.ok++;sfx('bld')}else sfx('bad');return renderM()}});

}
