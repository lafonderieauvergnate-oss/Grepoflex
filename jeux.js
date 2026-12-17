'use strict';
/* Thalassa — Jeux de l'Agora : mini-jeux qui rapportent de l'or (gains plafonnés par jour réel). */
// jeux mis en pause le temps de finir le Duel et l’Arène
const MGOFF=['quiz'];
const mg={k:null};
const MGR=9,MGDUR={duel:3.2,brawl:2.6,quiz:1.2,char:1.6};
// or gagné ∝ durée moyenne d’une partie : MGR or par minute pour une victoire
const mgG=(k,f)=>Math.round(MGR*MGDUR[k]*f);
const MG={duel:{n:'Le Duel des Hérauts',img:'ic_atk',s:'Cartes en temps réel : abattez tours et temple adverses.',d:`Combat de cartes en temps réel : posez vos unités, détruisez les tours et le temple adverses. Victoire : ${mgG('duel',1)} or (+${mgG('duel',1.2)-mgG('duel',1)} avec 3 couronnes), des trophées pour monter d’arène et un coffre.`},
 brawl:{n:'L’Arène des Héros',img:'br_guerrier',s:'Action : autel en 3 contre 3, ou mêlée générale à 10.',d:`Action : choisissez un champion et tirez à la souris. Deux modes : l’autel en 3 contre 3, ou la mêlée générale à 10 héros sur six cartes, chacun pour soi, où le dernier debout gagne. Victoire : ${mgG('brawl',1)} or et des trophées.`},
 quiz:{n:'L’énigme de l’Oracle',img:'qu_oracle',s:'Cinq énigmes sur les dieux et les héros, contre la montre.',d:`Cinq questions sur les dieux et les héros (120 énigmes, sans répétition avant d’avoir tout vu). Jusqu’à ${mgG('quiz',1)} or si tout est juste.`},
 char:{n:'La course de chars',img:'ic_char',s:'Huit attelages, trois circuits : dérapages, offrandes divines et drachmes.',d:`Course vue derrière votre attelage : huit concurrents, trois tours. Dérapez pour charger l’élan, ramassez les offrandes (javelot, chouette, éclair de Zeus…) et les drachmes. 1er : ${mgG('char',1)} or, 2e : ${mgG('char',.65)}, 3e : ${mgG('char',.45)}.`}};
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
['En l’honneur de quel dieu les Jeux olympiques étaient-ils célébrés ?','Zeus','Apollon','Arès','Poséidon'],
['Quel dieu règne sur le monde des morts ?','Hadès','Thanatos','Hypnos','Charon'],
['Quelle déesse est la sœur et l’épouse de Zeus ?','Héra','Déméter','Hestia','Rhéa'],
['Quelle déesse veille sur le foyer ?','Hestia','Héra','Déméter','Thémis'],
['Quel dieu est celui des forges et des volcans ?','Héphaïstos','Arès','Hermès','Hélios'],
['Quel titan dévorait ses enfants à leur naissance ?','Cronos','Atlas','Hypérion','Océan'],
['Quelle pierre Rhéa fit-elle avaler à Cronos à la place de Zeus ?','Une pierre emmaillotée','Un bloc d’or','Une perle','Un œuf de bronze'],
['Sur quelle île Zeus fut-il caché enfant ?','La Crète','Délos','Rhodes','Chypre'],
['Quel héros étrangla deux serpents dans son berceau ?','Héraclès','Persée','Achille','Jason'],
['Quel lion Héraclès dut-il tuer lors de son premier travail ?','Le lion de Némée','Le lion de Thèbes','Le lion d’Arcadie','Le lion de Lydie'],
['De quoi Héraclès se vêtit-il après son premier travail ?','La peau du lion de Némée','Une armure d’or','Une cape de pourpre','La toison d’un bélier'],
['Quels oiseaux aux plumes de bronze Héraclès chassa-t-il ?','Les oiseaux du lac Stymphale','Les Harpies','Les Sirènes','Les grues de Thrace'],
['Quel chien Héraclès ramena-t-il des Enfers ?','Cerbère','Orthos','Laelaps','Argos'],
['Quel était le nom du navire de Jason ?','L’Argo','L’Odyssée','Le Pégase','L’Ithaque'],
['Où se trouvait la Toison d’or ?','En Colchide','En Crète','En Égypte','À Troie'],
['Quel roi grec commandait l’armée grecque devant Troie ?','Agamemnon','Ménélas','Nestor','Ajax'],
['Combien de temps dura le siège de Troie ?','Dix ans','Trois ans','Sept ans','Vingt ans'],
['Quel prince troyen enleva Hélène ?','Pâris','Hector','Énée','Priam'],
['Quel héros troyen s’enfuit de Troie en portant son père sur son dos ?','Énée','Hector','Pâris','Troïlos'],
['Qui était le roi de Troie pendant la guerre ?','Priam','Hector','Laomédon','Anchise'],
['Quelle princesse troyenne prédisait l’avenir sans jamais être crue ?','Cassandre','Andromaque','Hécube','Polyxène'],
['Quel héros grec se fit passer pour fou pour éviter la guerre de Troie ?','Ulysse','Achille','Diomède','Ajax'],
['Qui était le meilleur ami d’Achille, tué par Hector ?','Patrocle','Ulysse','Ajax','Nestor'],
['Quel est le nom du chien d’Ulysse qui le reconnut à son retour ?','Argos','Cerbère','Laelaps','Orthos'],
['Quel dieu des vents offrit à Ulysse une outre contenant les vents ?','Éole','Borée','Zéphyr','Notos'],
['Quel peuple faisait oublier leur retour à ceux qui goûtaient leur fruit ?','Les Lotophages','Les Lestrygons','Les Phéaciens','Les Cimmériens'],
['Quel titan fut enchaîné sur le Caucase, un aigle lui dévorant le foie ?','Prométhée','Atlas','Épiméthée','Japet'],
['Qui tua le Minotaure ?','Thésée','Héraclès','Persée','Minos'],
['Quel roi de Crète fit construire le Labyrinthe ?','Minos','Égée','Idoménée','Rhadamanthe'],
['Pourquoi la mer Égée porte-t-elle ce nom, selon la légende ?','Le roi Égée s’y jeta','Un navire nommé Égée y coula','Égée était un dieu marin','Une nymphe Égée y vivait'],
['De quelle couleur auraient dû être les voiles de Thésée s’il revenait vivant ?','Blanches','Rouges','Noires','Pourpres'],
['Quel héros reçut de l’aide d’Athéna et d’Hermès pour vaincre Méduse ?','Persée','Thésée','Bellérophon','Jason'],
['Quelle princesse Persée sauva-t-elle d’un monstre marin ?','Andromède','Ariane','Danaé','Io'],
['Quelle gorgone était la seule mortelle des trois ?','Méduse','Sthéno','Euryale','Échidna'],
['Quel cheval ailé naquit du sang de Méduse ?','Pégase','Arion','Xanthos','Chrysaor'],
['Quelle nymphe fut changée en laurier pour échapper à Apollon ?','Daphné','Écho','Syrinx','Callisto'],
['Quelle nymphe ne pouvait que répéter les derniers mots des autres ?','Écho','Daphné','Calypso','Aréthuse'],
['Quel dieu est représenté avec des pattes de bouc et une flûte ?','Pan','Dionysos','Hermès','Priape'],
['Combien y a-t-il de Muses ?','Neuf','Sept','Douze','Trois'],
['Quel héros soutint la voûte céleste à la place d’Atlas ?','Héraclès','Persée','Thésée','Jason'],
['De quel jardin Héraclès devait-il rapporter des pommes d’or ?','Le jardin des Hespérides','Le jardin d’Éden','Le jardin d’Alcinoos','Le jardin d’Adonis'],
['Quel monstre gardait la Toison d’or ?','Un dragon','Un cyclope','Un minotaure','Une hydre'],
['Quelle reine de Carthage aima Énée ?','Didon','Médée','Phèdre','Circé'],
['Quel monstre à corps de lion et tête de femme posait des énigmes à Thèbes ?','Le Sphinx','La Chimère','La Méduse','La Harpie'],
['Qui marche à quatre pattes le matin, sur deux le midi et sur trois le soir, selon l’énigme du Sphinx ?','L’homme','Le cheval','Le temps','Le soleil'],
['Qui fut puni à avoir faim et soif éternellement, l’eau et les fruits lui échappant ?','Tantale','Sisyphe','Ixion','Tityos'],
['Quelle déesse est la mère de Perséphone ?','Déméter','Héra','Gaïa','Rhéa'],
['Quel fruit Perséphone mangea-t-elle aux Enfers, ce qui l’obligea à y revenir chaque année ?','La grenade','La figue','La pomme','L’olive'],
['Quelle déesse personnifie la Terre ?','Gaïa','Rhéa','Déméter','Nyx'],
['Quel dieu est celui de la médecine, fils d’Apollon ?','Asclépios','Hermès','Hygie','Chiron'],
['Quel centaure sage éduqua Achille et Jason ?','Chiron','Nessos','Pholos','Eurytion'],
['Quel héros se fit attacher au mât pour entendre les Sirènes sans danger ?','Ulysse','Jason','Orphée','Énée'],
['Quel musicien protégea les Argonautes des Sirènes par son chant ?','Orphée','Apollon','Amphion','Linos'],
['Quelle déesse de la victoire porte des ailes ?','Niké','Iris','Éos','Nyx'],
['Quelle déesse est celle de l’arc-en-ciel et messagère d’Héra ?','Iris','Niké','Éos','Hébé'],
['Qui tua Achille d’une flèche guidée par Apollon ?','Pâris','Hector','Énée','Memnon'],
['Quel dieu était le père d’Héraclès ?','Zeus','Poséidon','Arès','Apollon'],
['Quelle déesse poursuivit Héraclès de sa haine toute sa vie ?','Héra','Athéna','Aphrodite','Artémis'],
['Quel arbre Athéna offrit-elle aux Athéniens pour devenir leur protectrice ?','L’olivier','Le figuier','Le laurier','Le chêne'],
['Quel dieu disputa Athènes à Athéna en faisant jaillir une source ?','Poséidon','Apollon','Zeus','Hermès'],
['Quelle cité grecque était célèbre pour ses guerriers et sa discipline ?','Sparte','Corinthe','Argos','Mégare']];
const mgDay=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
// classement Elo par mini-jeu : la difficulté suit votre niveau (montée rapide au début, descente quand vous perdez)
function elo(k){S.elo=S.elo||{};return S.elo[k]||(S.elo[k]={r:1000,n:0,best:1000})}
const eloD=k=>Math.max(0,Math.min(1,(elo(k).r-800)/1000));
function eloUpd(k,sc){const e=elo(k),K=e.n<5?90:e.n<15?55:32,d=Math.round(K*(sc-.5));e.r=Math.max(400,Math.min(2400,e.r+d));e.n++;e.best=Math.max(e.best,e.r);e.last=d;return d}
const ELOT=[[0,'Novice'],[900,'Apprenti'],[1100,'Initié'],[1300,'Vétéran'],[1500,'Champion'],[1700,'Héros'],[1900,'Légende']];
const eloRank=r=>ELOT.reduce((t,x)=>r>=x[0]?x[1]:t,'Novice');
const eloTxt=k=>{const e=elo(k);return `<span class="elo" title="Votre niveau dans ce jeu. Il monte quand vous gagnez et descend quand vous perdez ; la difficulté s’y adapte.">Elo <b>${e.r}</b> · ${eloRank(e.r)}${e.last?` <i class="${e.last>0?'okc':'noc'}">${e.last>0?'+':''}${e.last}</i>`:''}</span>`};
// or des mini-jeux : pas de plafond dur, mais un rendement dégressif dans la journée, pondéré par l’Elo et les séries de victoires
const MGTAB=[[3,1],[6,.75],[10,.5],[15,.3],[1e9,.15]];
function mgDayN(k){S.mg=S.mg||{};if(S.mg.day!==mgDay())S.mg={day:mgDay(),n:{},w:{}};S.mg.w=S.mg.w||{};return S.mg.n[k]||0}
const mgDayF=k=>{const n=mgDayN(k);return MGTAB.find(x=>n<x[0])[1]};
const mgEloF=k=>Math.round((.9+.5*eloD(k))*100)/100;
const mgSt=k=>(S.mgs=S.mgs||{})[k]||0;
const mgStF=n=>1+Math.min(.5,.1*Math.max(0,n-1));
const mgLeft=k=>Math.max(0,3-mgDayN(k)); // compat : parties à plein tarif restantes
const mgPct=f=>Math.round(f*100)+' %',mgX=f=>'×'+String(f).replace('.',',');
// res : 'win' | 'draw' | 'lose' — g : or de base (avant multiplicateurs)
function mgPay(k,g,why,res){const df=mgDayF(k),n=mgDayN(k);qf('mg');S.mgs=S.mgs||{};const st0=S.mgs[k]||0;
 if(res=='win')S.mgs[k]=(S.mgs[k]||0)+1;else if(res=='lose')S.mgs[k]=0;
 const st=mgSt(k),parts=[];mg.pay={k,g:0,parts,st,st0,res};if(g<=0){saveW();return 0}
 const ef=mgEloF(k),sf=res=='win'?mgStF(st):1,fw=res=='win'&&!S.mg.w[k]?1.5:1;
 parts.push('base '+g);if(ef!=1)parts.push('Elo '+mgX(ef));if(sf>1)parts.push('série de '+st+' '+mgX(Math.round(sf*10)/10));if(fw>1)parts.push('1re victoire du jour ×1,5');if(df<1)parts.push((n+1)+'e partie du jour '+mgPct(df));
 const t=Math.max(1,Math.round(g*df*ef*sf*fw));if(res=='win')S.mg.w[k]=1;S.mg.n[k]=n+1;gEarn(t,why);saveW();mg.pay.g=t;return t}
// texte de fin de partie : gain + détail du calcul + série
function mgGainTxt(k,gain){const p=mg.pay&&mg.pay.k==k?mg.pay:null,st=mgSt(k);
 let t=gain?`Vous gagnez <b class="okc">${gain} or</b>${p&&p.parts.length>1?` <span class="sub">(${p.parts.join(' · ')})</span>`:''}.`:'';
 if(p&&p.res=='win'&&st>=2)t+=` <span class="mgst">🔥 ${st} victoires d’affilée</span>`;
 else if(p&&p.res=='lose'&&p.st0>=2)t+=` <span class="sub">Série interrompue.</span>`;
 return t}
// infos lobby : partie suivante
function mgNextTxt(k){const n=mgDayN(k),df=mgDayF(k),st=mgSt(k),fw=!S.mg.w[k];
 return `<span class="mgleft ${df>=1?'okc':'sub'}" title="Or d’une partie = base × Elo × série × rendement du jour. Rendement : parties 1-3 100 %, 4-6 75 %, 7-10 50 %, 11-15 30 %, puis 15 %. Remis à zéro chaque jour.">Prochaine partie : or à ${mgPct(df)}${n?` (${n} déjà payée${n>1?'s':''} aujourd’hui)`:''} · Elo ${mgX(mgEloF(k))}${st?` · 🔥 série ${st} (${mgX(Math.round(mgStF(st+1)*10)/10)} si victoire)`:''}${fw?' · 1re victoire du jour ×1,5':''}</span>`}
function jeuxModal(){if(mg.k=='duel')return duelLobby();if(mg.k=='brawl')return brawlLobby();if(mg.k=='quiz')return quizView();if(mg.k=='char')return charView();
 return ['Jeux de l’Agora',`<p class="sub">Détendez-vous entre deux batailles. Chaque partie rapporte de l’or : le gain suit votre Elo, grimpe avec vos séries de victoires (+10 % par victoire d’affilée, jusqu’à +50 %) et la 1re victoire du jour vaut ×1,5. Plus vous jouez dans la journée, plus le rendement baisse (100 % → 75 % → 50 % → 30 % → 15 %), sans jamais tomber à zéro.</p>
 <div class="mggrid">${Object.entries(MG).filter(([k])=>!MGOFF.includes(k)).map(([k,g])=>{const rec=mgRec(k);return `<div class="mgcard" title="${esc(g.d)}"><div class="mgimg">${IMG(g.img,'')}</div><b>${g.n}</b><span class="mgtag">${g.s}</span><span class="mgdur">⏱ ≈ ${MGDUR[k]<2?Math.round(MGDUR[k]*60/10)*10+' s':String(Math.round(MGDUR[k]*2)/2).replace('.',',')+' min'} · victoire ${mgG(k,1)} or</span>${eloTxt(k)}${rec?`<span class="sub">${rec}</span>`:''}${mgNextTxt(k)}<button class="up" data-mg="${k}">Jouer</button></div>`}).join('')}</div>`]}
// ---- l'énigme de l'Oracle
function quizNew(){S.qzSeen=(S.qzSeen||[]).filter(i=>i<QZ.length);let pool=QZ.map((_,i)=>i).filter(i=>!S.qzSeen.includes(i));if(pool.length<5){S.qzSeen=[];pool=QZ.map((_,i)=>i)}const idx=pool.sort(()=>Math.random()-.5).slice(0,5);S.qzSeen.push(...idx);mg.q={idx,i:0,ok:0,pick:null,opts:idx.map(i=>QZ[i].slice(1).map((t,j)=>({t,good:!j})).sort(()=>Math.random()-.5))}}
function quizView(){const q=mg.q,done=q.i>=5;
 if(done){const g=mgG('quiz',q.ok/5);if(!q.paid){q.paid=1;eloUpd('quiz',q.ok/5);q.gain=mgPay('quiz',g,'énigme de l’Oracle',q.ok>=4?'win':q.ok==3?'draw':'lose')}
  return ['L’énigme de l’Oracle',`${IMG('qu_oracle','tbprev')}<p><b>${q.ok} / 5</b> bonnes réponses. ${eloTxt('quiz')} ${mgGainTxt('quiz',q.gain)}</p><div class="acts"><button class="up" data-mg="quiz">Rejouer</button><button class="mini" data-mg="menu">Autres jeux</button></div>`]}
 const Q=QZ[q.idx[q.i]],op=q.opts[q.i],L=Math.round(30-20*eloD('quiz'));if(q.pick==null&&q.ti!==q.i){q.ti=q.i;q.t0=Date.now();clearTimeout(q.tm);const i0=q.i;q.tm=setTimeout(()=>{if(mg.q===q&&q.i===i0&&q.pick==null){q.pick=-1;sfx('bad');if(ui.modal&&ui.modal.kind=='jeux')renderM()}},L*1000)}
 return ['L’énigme de l’Oracle · question '+(q.i+1)+' / 5',`<p class="quizq">${esc(Q[0])}</p><div class="quiz">${op.map((o,j)=>`<button class="mini ${q.pick!=null?(o.good?'good':j===q.pick?'bad':''):''}" data-qz="${j}" ${q.pick!=null?'disabled':''}>${esc(o.t)}</button>`).join('')}</div>
 ${q.pick==null?`<div class="qtime"><i style="animation-duration:${L}s"></i></div>`:''}${q.pick!=null?`<p class="${q.pick>=0&&op[q.pick].good?'okc':'noc'}">${q.pick>=0&&op[q.pick].good?'Juste ! La Pythie approuve.':(q.pick<0?'Trop tard ! ':'Faux. ')+'La bonne réponse : '+esc(Q[1])+'.'}</p><button class="up" data-qz="next">${q.i<4?'Question suivante':'Résultat'}</button>`:''}<p class="sub">Bonnes réponses : ${q.ok} · ${L} s par question · ${eloTxt('quiz')}</p>`]}
if(typeof document!='undefined'){
 document.addEventListener('click',e=>{const q=a=>e.target.closest('['+a+']');let x;
  if(x=q('data-jeux')){mg.k=null;return openM('jeux')}
  if(x=q('data-mg')){const k=x.dataset.mg;if(k=='menu'){mg.k=null;return renderM()}mg.k=k;if(k=='duel'||k=='brawl')return renderM();if(k=='quiz')quizNew();return renderM()}
  if(x=q('data-qz')){const q2=mg.q;if(!q2)return;if(x.dataset.qz=='next'){q2.i++;q2.pick=null;return renderM()}if(q2.pick!=null)return;q2.pick=+x.dataset.qz;clearTimeout(q2.tm);if(Date.now()-q2.t0>(Math.round(30-20*eloD('quiz'))+.3)*1000){q2.pick=-1;sfx('bad');return renderM()}if(q2.opts[q2.i][q2.pick].good){q2.ok++;sfx('bld')}else sfx('bad');return renderM()}});

}
