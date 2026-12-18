'use strict';
/* Thalassa — Jeux de l'Agora : mini-jeux qui rapportent de l'or (gains plafonnés par jour réel). */
// jeux mis en pause (aucun pour l’instant)
const MGOFF=[];
const mg={k:null};
const MGR=9,MGDUR={duel:3.2,brawl:2.6,quiz:1.5,char:1.6};
// or gagné ∝ durée moyenne d’une partie : MGR or par minute pour une victoire
const mgG=(k,f)=>Math.round(MGR*MGDUR[k]*f);
const MG={duel:{n:'Le Duel des Hérauts',img:'ic_atk',s:'Cartes en temps réel : abattez tours et temple adverses.',d:`Combat de cartes en temps réel : posez vos unités, détruisez les tours et le temple adverses. Victoire : ${mgG('duel',1)} or (+${mgG('duel',1.2)-mgG('duel',1)} avec 3 couronnes), des trophées pour monter d’arène et un coffre.`},
 brawl:{n:'L’Arène des Héros',img:'br_guerrier',s:'Action : autel en 3 contre 3, ou mêlée générale à 10.',d:`Action : choisissez un champion et tirez à la souris. Deux modes : l’autel en 3 contre 3, ou la mêlée générale à 10 héros sur six cartes, chacun pour soi, où le dernier debout gagne. Victoire : ${mgG('brawl',1)} or et des trophées.`},
 quiz:{n:'L’énigme de l’Oracle',img:'qu_oracle',s:'Sept énigmes contre la montre : mythes, histoire, cités et Thalassa.',d:`Sept questions contre la montre : mythes, histoire, savants, vie des cités, géographie, et une question sur Thalassa elle-même. Plus vous répondez vite, plus vous marquez de points ; les bonnes réponses d’affilée multiplient le score. Un joker de la Pythie par partie retire deux mauvaises réponses. Raccourcis : 1 à 4, J pour le joker, Entrée pour continuer. Jusqu’à ${mgG('quiz',1)} or.`},
 char:{n:'La course de chars',img:'ic_char',s:'Huit attelages, trois circuits : dérapages, offrandes divines et drachmes.',d:`Course vue derrière votre attelage : huit concurrents, trois tours. Dérapez pour charger l’élan, ramassez les offrandes (javelot, chouette, éclair de Zeus…) et les drachmes. 1er : ${mgG('char',1)} or, 2e : ${mgG('char',.65)}, 3e : ${mgG('char',.45)}.`}};
function mgRec(k){if(k=='duel'&&S.duel)return '🏆 '+F(S.duel.tr)+' trophées · '+S.duel.w+' V / '+S.duel.l+' D';if(k=='brawl'&&S.brawl)return '🏆 '+F(S.brawl.tr)+' trophées · '+S.brawl.w+' V / '+S.brawl.l+' D';if(k=='char'&&S.chr&&S.chr.n)return S.chr.w+' victoire'+(S.chr.w>1?'s':'')+' sur '+S.chr.n+(S.chr.best?' · record '+S.chr.best.toFixed(1)+' s':'');if(k=='quiz'&&S.elo&&S.elo.quiz&&S.elo.quiz.n)return S.elo.quiz.n+' partie'+(S.elo.quiz.n>1?'s':'')+(S.qzBest?' · record '+F(S.qzBest)+' points':'');return ''}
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
function eloUpd(k,sc,opp){const e=elo(k),K=e.n<5?90:e.n<15?55:32,E=opp?1/(1+Math.pow(10,(opp-e.r)/400)):.5,d=Math.round(K*(sc-E));e.r=Math.max(400,Math.min(2400,e.r+d));e.n++;e.best=Math.max(e.best,e.r);e.last=d;return d}
const ELOT=[[0,'Novice'],[900,'Apprenti'],[1100,'Initié'],[1300,'Vétéran'],[1500,'Champion'],[1700,'Héros'],[1900,'Légende']];
const eloRank=r=>ELOT.reduce((t,x)=>r>=x[0]?x[1]:t,'Novice');
const eloTxt=k=>{const e=elo(k);return `<span class="elo" title="Votre niveau dans ce jeu. Il monte quand vous gagnez et descend quand vous perdez ; la difficulté s’y adapte.">Elo <b>${e.r}</b> · ${eloRank(e.r)}${e.last?` <i class="${e.last>0?'okc':'noc'}">${e.last>0?'+':''}${e.last}</i>`:''}</span>`};
// classements de l’Agora : les bots jouent aussi aux mini-jeux. Chacun a un Elo par jeu, tiré de son niveau,
// qui dérive un peu chaque jour réel ; tous ne jouent pas à tout (selon un hachage stable de leur id).
const MGK=['duel','brawl','quiz','char'];
const mgH=(s)=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)/4294967296};
function mgBots(){const B=S.mgb=S.mgb||{day:null,r:{}},today=mgDay();
 for(const p of Object.values(S.players)){if(p.hum||p.dead)continue;if(!B.r[p.id]){const sk=skill(p),o={};
   for(const k of MGK){const h=mgH(p.id+k);if(h<.3+.35*Math.min(1,(p.hpd||1)/3))o[k]={r:Math.round(Math.max(650,Math.min(2050,820+900*sk+(mgH(k+p.id)-.5)*440))),n:3+Math.floor(h*40)}}
   B.r[p.id]=o}}
 if(B.day!==today){const d0=B.day?Math.max(1,Math.min(30,Math.round((new Date(today)-new Date(B.day))/864e5)||1)):0;B.day=today;
  if(d0)for(const id in B.r){const p=S.players[id];if(!p)continue;const sk=skill(p),tg=820+900*sk;for(const k in B.r[id]){const e=B.r[id][k],m=Math.min(6,d0)*(1+((p.hpd||1)>2));
   for(let i=0;i<m;i++){e.r=Math.round(Math.max(600,Math.min(2150,e.r+(tg-e.r)*.04+rnd(-28,30))));e.n++}}}}
 return B}
// liste triée d’un jeu : bots + vous (si au moins une partie jouée)
// classement général : pour chaque jeu joué, Elo − 800 points (un Novice à 800 ne rapporte rien, un Champion à 1500 en rapporte 700).
// On additionne les jeux : être bon partout vaut mieux que briller dans un seul.
const MGP0=800,mgPts=r=>Math.max(0,r-MGP0);
function mgBoard(k){const B=mgBots(),L=[];if(k=='all'){const ks=MGK.filter(z=>!MGOFF.includes(z));
  for(const id in B.r){const p=S.players[id];if(!p||p.dead)continue;const o=B.r[id],js=ks.filter(z=>o[z]);if(!js.length)continue;L.push({id,n:p.name,r:js.reduce((t,z)=>t+mgPts(o[z].r),0),g:js.reduce((t,z)=>t+o[z].n,0),j:js.length})}
  const js=ks.filter(z=>elo(z).n);if(js.length)L.push({id:S.pid,n:(S.players[S.pid]||{}).name||'Vous',r:js.reduce((t,z)=>t+mgPts(elo(z).r),0),g:js.reduce((t,z)=>t+elo(z).n,0),j:js.length,me:1});
  L.sort((a,b)=>b.r-a.r||(b.me?1:0)-(a.me?1:0));L.forEach((x,i)=>x.k=i+1);return L}
 for(const id in B.r){const p=S.players[id],e=B.r[id][k];if(p&&!p.dead&&e)L.push({id,n:p.name,r:e.r,g:e.n})}
 const me=elo(k);if(me.n)L.push({id:S.pid,n:(S.players[S.pid]||{}).name||'Vous',r:me.r,g:me.n,me:1});
 L.sort((a,b)=>b.r-a.r||(b.me?1:0)-(a.me?1:0));L.forEach((x,i)=>x.k=i+1);return L}
const mgRank=k=>{const L=mgBoard(k),m=L.find(x=>x.me);return m?{k:m.k,t:L.length}:null};
// après une partie : quelques bots jouent aussi (le classement bouge), puis on note votre place
function mgRankAfter(k){const B=mgBots(),ids=Object.keys(B.r).filter(id=>B.r[id][k]);for(let i=0;i<3&&ids.length;i++){const e=B.r[pick(ids)][k];e.r=Math.round(Math.max(600,Math.min(2150,e.r+rnd(-22,24))));e.n++}
 S.mgRk=S.mgRk||{};const r=mgRank(k);if(!r)return null;const pv=S.mgRk[k];S.mgRk[k]=r.k;return {...r,pv}}
const mgOrd=n=>n==1?'1er':n+'e';
function mgRankTxt(k,sub){const r=mgRank(k);return r?`<span class="mgrk" data-mgrk="${k}" title="Voir le classement">🏛 ${mgOrd(r.k)} sur ${r.t}</span>`:`<span class="mgrk sub" data-mgrk="${k}" title="Voir le classement">🏛 non classé${sub?'':' · jouez une partie'}</span>`}
function mgRankView(){const k=mg.rk||'all',L=mgBoard(k),mi=L.findIndex(x=>x.me),AL=k=='all';
 const show=new Set();L.slice(0,10).forEach((_,i)=>show.add(i));if(mi>=0)for(let i=mi-2;i<=mi+2;i++)if(i>=0&&i<L.length)show.add(i);
 let rows='',last=-1;[...show].sort((a,b)=>a-b).forEach(i=>{if(i>last+1)rows+=`<tr class="gap"><td colspan="5">…</td></tr>`;last=i;const x=L[i];
  rows+=`<tr class="${x.me?'me':''}"><td class="num">${x.k<=3?['🥇','🥈','🥉'][x.k-1]:x.k}</td><td>${esc(x.n)}</td><td class="num"><b>${F(x.r)}</b></td><td>${AL?x.j+' jeu'+(x.j>1?'x':''):eloRank(x.r)}</td><td class="num sub">${x.g}</td></tr>`});
 const me=AL?null:elo(k),r=mi>=0?L[mi]:null,ab=r&&mi>0?L[mi-1]:null,G=S.mgGold||{};
 return ['Classements de l’Agora',`<div class="mgtabs"><button class="${AL?'up':'mini'}" data-mgrt="all">🏆 Général</button>${MGK.filter(z=>!MGOFF.includes(z)).map(z=>`<button class="${z==k?'up':'mini'}" data-mgrt="${z}">${{duel:'⚔ Duel',brawl:'🛡 Arène',quiz:'🔮 Oracle',char:'🏇 Course'}[z]}</button>`).join('')}</div>
 <p class="sub">${AL?`Classement tous jeux confondus : chaque jeu joué rapporte <b>Elo − ${MGP0}</b> points (un Vétéran à 1300 en vaut 500, un Champion à 1500 en vaut 700), et on additionne les jeux. Être bon partout paie plus que briller dans un seul. `:''}${r?`Vous êtes <b>${mgOrd(r.k)}</b> sur ${L.length} joueurs, avec ${AL?F(r.r)+' points':me.r+' d’Elo (meilleur : '+me.best+')'}.${ab?` Encore <b>${F(ab.r-r.r+1)}</b> points pour dépasser ${esc(ab.n)}.`:' Personne au-dessus de vous !'}`:AL?'Jouez à un mini-jeu pour entrer au classement.':'Jouez une partie de ce jeu pour entrer au classement.'} Les autres joueurs de la carte jouent aussi : leur Elo bouge chaque jour.</p>
 <table class="mgtab"><thead><tr><th>#</th><th>Joueur</th><th>${AL?'Points':'Elo'}</th><th>${AL?'Jeux':'Rang'}</th><th>Parties</th></tr></thead><tbody>${rows||'<tr><td colspan="5" class="sub">Personne n’a encore joué.</td></tr>'}</tbody></table>
 <div class="mgstat"><b>Vos gains</b> · Or gagné aux jeux de l’Agora : <b>${F(Object.values(G).reduce((a,b)=>a+b,0))} or</b>${MGK.filter(z=>G[z]).length?' <span class="sub">('+MGK.filter(z=>G[z]).map(z=>({duel:'Duel',brawl:'Arène',quiz:'Oracle',char:'Course'}[z])+' '+F(G[z])).join(' · ')+')</span>':''} · Or gagné au total, toutes sources : <b>${F(S.goldT||0)} or</b></div>
 <div class="acts"><button class="mini" data-mg="menu">Retour aux jeux</button></div>`]}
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
 const st=mgSt(k),parts=[];mg.pay={k,g:0,parts,st,st0,res,rk:mgRankAfter(k)};if(g<=0){saveW();return 0}
 const ef=mgEloF(k),sf=res=='win'?mgStF(st):1,fw=res=='win'&&!S.mg.w[k]?1.5:1;
 parts.push('base '+g);if(ef!=1)parts.push('Elo '+mgX(ef));if(sf>1)parts.push('série de '+st+' '+mgX(Math.round(sf*10)/10));if(fw>1)parts.push('1re victoire du jour ×1,5');if(df<1)parts.push((n+1)+'e partie du jour '+mgPct(df));
 const t=Math.max(1,Math.round(g*df*ef*sf*fw));if(res=='win')S.mg.w[k]=1;S.mg.n[k]=n+1;gEarn(t,why,k);saveW();mg.pay.g=t;return t}
// texte de fin de partie : gain + détail du calcul + série
function mgGainTxt(k,gain){const p=mg.pay&&mg.pay.k==k?mg.pay:null,st=mgSt(k);
 let t=gain?`Vous gagnez <b class="okc">${gain} or</b>${p&&p.parts.length>1?` <span class="sub">(${p.parts.join(' · ')})</span>`:''}.`:'';
 if(p&&p.res=='win'&&st>=2)t+=` <span class="mgst">🔥 ${st} victoires d’affilée</span>`;
 else if(p&&p.res=='lose'&&p.st0>=2)t+=` <span class="sub">Série interrompue.</span>`;
 if(p&&p.rk){const d=p.rk.pv?p.rk.pv-p.rk.k:0;t+=` <span class="mgrk" title="Votre place au classement de l’Agora (bouton Classements dans le menu des jeux)">🏛 ${mgOrd(p.rk.k)} sur ${p.rk.t}${d?` <i class="${d>0?'okc':'noc'}">${d>0?'▲':'▼'}${Math.abs(d)}</i>`:''}</span>`}
 return t}
// infos lobby : partie suivante
function mgNextTxt(k){const n=mgDayN(k),df=mgDayF(k),st=mgSt(k),fw=!S.mg.w[k];
 return `<span class="mgleft ${df>=1?'okc':'sub'}" title="Or d’une partie = base × Elo × série × rendement du jour. Rendement : parties 1-3 100 %, 4-6 75 %, 7-10 50 %, 11-15 30 %, puis 15 %. Remis à zéro chaque jour.">Prochaine partie : or à ${mgPct(df)}${n?` (${n} déjà payée${n>1?'s':''} aujourd’hui)`:''} · Elo ${mgX(mgEloF(k))}${st?` · 🔥 série ${st} (${mgX(Math.round(mgStF(st+1)*10)/10)} si victoire)`:''}${fw?' · 1re victoire du jour ×1,5':''}</span>`}
function jeuxModal(){if(mg.k=='rang')return mgRankView();if(mg.k=='duel')return duelLobby();if(mg.k=='brawl')return brawlLobby();if(mg.k=='quiz')return quizView();if(mg.k=='char')return charView();
 return ['Jeux de l’Agora',`<p class="sub">Détendez-vous entre deux batailles. Chaque partie rapporte de l’or : le gain suit votre Elo, grimpe avec vos séries de victoires (+10 % par victoire d’affilée, jusqu’à +50 %) et la 1re victoire du jour vaut ×1,5. Plus vous jouez dans la journée, plus le rendement baisse (100 % → 75 % → 50 % → 30 % → 15 %), sans jamais tomber à zéro.</p><p class="mghub"><button class="mini" data-mgrk="all">🏛 Classements</button> ${(()=>{const L=mgBoard('all'),m=L.find(x=>x.me);return m?`Classement général : <b>${mgOrd(m.k)}</b> sur ${L.length}`:'Classement général : jouez pour y entrer'})()} · Or gagné à l’Agora : <b>${F(Object.values(S.mgGold||{}).reduce((a,b)=>a+b,0))} or</b></p>
 <div class="mggrid">${Object.entries(MG).filter(([k])=>!MGOFF.includes(k)).map(([k,g])=>{const rec=mgRec(k);return `<div class="mgcard" title="${esc(g.d)}"><div class="mgimg">${IMG(g.img,'')}</div><b>${g.n}</b><span class="mgtag">${g.s}</span><span class="mgdur">⏱ ≈ ${MGDUR[k]<2?Math.round(MGDUR[k]*60/10)*10+' s':String(Math.round(MGDUR[k]*2)/2).replace('.',',')+' min'} · victoire ${mgG(k,1)} or</span>${eloTxt(k)}${mgRankTxt(k,1)}${rec?`<span class="sub">${rec}</span>`:''}${mgNextTxt(k)}<button class="up" data-mg="${k}">Jouer</button></div>`}).join('')}</div>`]}
// nouvelles énigmes : [catégorie, question, bonne réponse, 3 mauvaises]
const QZ2=[
['Histoire','En quelle année eut lieu la bataille de Marathon ?','490 av. J.-C.','480 av. J.-C.','431 av. J.-C.','338 av. J.-C.'],
['Histoire','Quel roi spartiate tint le défilé des Thermopyles face aux Perses ?','Léonidas','Lycurgue','Agésilas','Ménélas'],
['Histoire','Quelle bataille navale vit les Grecs vaincre la flotte perse en 480 av. J.-C. ?','Salamine','Actium','Lépante','Aigos Potamos'],
['Histoire','Quel stratège athénien fit construire la flotte victorieuse à Salamine ?','Thémistocle','Périclès','Alcibiade','Miltiade'],
['Histoire','Quel homme d’État a donné son nom au « siècle » d’or d’Athènes ?','Périclès','Solon','Clisthène','Dracon'],
['Histoire','Quelle guerre opposa Athènes et Sparte de 431 à 404 av. J.-C. ?','La guerre du Péloponnèse','Les guerres médiques','La guerre de Troie','Les guerres puniques'],
['Histoire','Contre quel empire les Grecs menèrent-ils les guerres médiques ?','L’Empire perse','L’Égypte des pharaons','L’Empire romain','L’Empire assyrien'],
['Histoire','Quel roi de Macédoine conquit l’Empire perse ?','Alexandre le Grand','Philippe II','Ptolémée Ier','Séleucos'],
['Histoire','Qui fut le précepteur d’Alexandre le Grand ?','Aristote','Platon','Socrate','Pythagore'],
['Histoire','Quel cheval Alexandre le Grand montait-il ?','Bucéphale','Pégase','Arion','Xanthe'],
['Histoire','Dans quelle ville Alexandre le Grand mourut-il ?','Babylone','Alexandrie','Pella','Persépolis'],
['Histoire','Quelle était la capitale de la Macédoine de Philippe II ?','Pella','Thèbes','Mycènes','Corinthe'],
['Histoire','Quelle bataille donna à Philippe II la domination de la Grèce en 338 av. J.-C. ?','Chéronée','Leuctres','Platées','Gaugamèles'],
['Histoire','Quelle cité battit Sparte à Leuctres en 371 av. J.-C. ?','Thèbes','Athènes','Corinthe','Argos'],
['Histoire','Quelle bataille terrestre de 479 av. J.-C. mit fin à l’invasion perse ?','Platées','Marathon','Les Thermopyles','Chéronée'],
['Histoire','Quel roi perse envoya l’expédition vaincue à Marathon ?','Darius Ier','Xerxès','Cyrus','Cambyse'],
['Histoire','Quel roi perse mena la grande invasion de 480 av. J.-C. ?','Xerxès','Darius Ier','Cyrus','Artaxerxès'],
['Histoire','Selon la légende, quel messager courut de Marathon à Athènes annoncer la victoire ?','Phidippidès','Léonidas','Miltiade','Hermès'],
['Histoire','Comment s’appelaient les 10 000 soldats d’élite du roi perse ?','Les Immortels','Le Bataillon sacré','Les Myrmidons','Les Argyraspides'],
['Histoire','Quel corps d’élite thébain était formé de 150 couples de guerriers ?','Le Bataillon sacré','Les Immortels','Les Hétaires','Les Myrmidons'],
['Histoire','Quel législateur athénien était connu pour ses lois très sévères ?','Dracon','Solon','Clisthène','Lycurgue'],
['Histoire','Quel Athénien est considéré comme le père de la démocratie (réformes de 508 av. J.-C.) ?','Clisthène','Périclès','Pisistrate','Dracon'],
['Histoire','Quel législateur légendaire aurait donné ses lois à Sparte ?','Lycurgue','Solon','Dracon','Minos'],
['Histoire','Combien de rois Sparte avait-elle en même temps ?','Deux','Un','Trois','Cinq'],
['Histoire','Comment s’appelait l’éducation militaire des jeunes Spartiates ?','L’agogè','L’éphébie','Le symposion','L’ostracisme'],
['Histoire','Quelle dynastie grecque régna sur l’Égypte après Alexandre ?','Les Ptolémées','Les Séleucides','Les Antigonides','Les Attalides'],
['Histoire','Quelle reine fut la dernière de la dynastie des Ptolémées ?','Cléopâtre','Bérénice','Arsinoé','Néfertiti'],
['Histoire','Quel nœud Alexandre trancha-t-il d’un coup d’épée ?','Le nœud gordien','Le nœud de Thésée','Le nœud d’Héraclès','Le nœud de Troie'],
['Histoire','Quelle civilisation crétoise bâtit le palais de Cnossos ?','La civilisation minoenne','La civilisation mycénienne','Les Phéniciens','Les Étrusques'],
['Histoire','De quelle cité Agamemnon était-il le roi ?','Mycènes','Sparte','Troie','Ithaque'],
['Histoire','Quelle porte ornée de deux fauves garde l’entrée de Mycènes ?','La porte des Lions','La porte d’Ishtar','La porte Dorée','La porte des Taureaux'],
['Histoire','Quel peuple marin inventa l’alphabet dont dérive l’alphabet grec ?','Les Phéniciens','Les Égyptiens','Les Perses','Les Crétois'],
['Savants et arts','Quel philosophe fut condamné à boire la ciguë ?','Socrate','Platon','Diogène','Épicure'],
['Savants et arts','Quel philosophe fonda l’Académie à Athènes ?','Platon','Aristote','Zénon','Socrate'],
['Savants et arts','Quel philosophe vivait, dit-on, dans une jarre ?','Diogène','Socrate','Héraclite','Thalès'],
['Savants et arts','Qui se serait écrié « Eurêka ! » dans son bain ?','Archimède','Euclide','Pythagore','Thalès'],
['Savants et arts','Dans quelle cité vivait Archimède ?','Syracuse','Athènes','Alexandrie','Corinthe'],
['Savants et arts','À quel poète attribue-t-on l’Iliade et l’Odyssée ?','Homère','Hésiode','Sophocle','Hérodote'],
['Savants et arts','Quel historien est surnommé le « père de l’Histoire » ?','Hérodote','Thucydide','Xénophon','Plutarque'],
['Savants et arts','Quel auteur tragique a écrit Œdipe roi ?','Sophocle','Eschyle','Euripide','Aristophane'],
['Savants et arts','Quel auteur comique a écrit Les Nuées et Les Guêpes ?','Aristophane','Ménandre','Sophocle','Euripide'],
['Savants et arts','Quel médecin a donné son nom au serment des médecins ?','Hippocrate','Galien','Asclépios','Hérophile'],
['Savants et arts','Quel mathématicien a donné son nom au théorème du triangle rectangle ?','Pythagore','Euclide','Archimède','Ératosthène'],
['Savants et arts','Quel savant d’Alexandrie mesura la circonférence de la Terre ?','Ératosthène','Aristarque','Ptolémée','Hipparque'],
['Savants et arts','Quel mathématicien a écrit les Éléments ?','Euclide','Pythagore','Archimède','Thalès'],
['Savants et arts','Quel sculpteur réalisa la grande statue d’Athéna du Parthénon ?','Phidias','Praxitèle','Myron','Polyclète'],
['Savants et arts','Quelle célèbre statue de Myron représente un athlète lançant un disque ?','Le Discobole','Le Doryphore','L’Aurige','Le Kouros'],
['Savants et arts','Quelle poétesse vivait sur l’île de Lesbos ?','Sappho','Hypatie','Aspasie','Corinne'],
['Savants et arts','Quelle savante enseignait les mathématiques et la philosophie à Alexandrie ?','Hypatie','Sappho','Aspasie','Cléopâtre'],
['Savants et arts','Quelle inscription ornait le temple d’Apollon à Delphes ?','« Connais-toi toi-même »','« Carpe diem »','« Veni, vidi, vici »','« Panta rhei »'],
['Savants et arts','Quelle lettre grecque désigne le rapport du périmètre du cercle à son diamètre ?','Pi','Sigma','Delta','Oméga'],
['Savants et arts','Quelle est la dernière lettre de l’alphabet grec ?','Oméga','Zêta','Thêta','Epsilon'],
['Savants et arts','Combien de lettres compte l’alphabet grec classique ?','24','26','22','30'],
['Cités et vie','Quel temple de l’Acropole était dédié à Athéna Parthénos ?','Le Parthénon','L’Héphaïstéion','L’Olympiéion','Le temple d’Apollon'],
['Cités et vie','Comment s’appelait la place publique d’une cité grecque ?','L’agora','L’acropole','Le forum','Le gymnase'],
['Cités et vie','Comment appelait-on la ville haute fortifiée d’une cité grecque ?','L’acropole','L’agora','La nécropole','Le prytanée'],
['Cités et vie','Quel est le grand port d’Athènes, relié à la ville par les Longs Murs ?','Le Pirée','Ostie','Rhodes','Syracuse'],
['Cités et vie','Quelle monnaie d’argent utilisait-on à Athènes ?','La drachme','Le denier','Le sesterce','Le florin'],
['Cités et vie','Quel animal figurait sur les pièces d’Athènes ?','La chouette','L’aigle','Le lion','Le dauphin'],
['Cités et vie','Comment appelait-on le vote qui exilait un citoyen d’Athènes pour dix ans ?','L’ostracisme','Le plébiscite','La proscription','L’excommunication'],
['Cités et vie','Sur quoi écrivait-on le nom du citoyen à ostraciser ?','Un tesson de poterie','Une tablette de cire','Un papyrus','Une feuille d’olivier'],
['Cités et vie','Comment s’appelait le fantassin lourd des cités grecques ?','L’hoplite','Le peltaste','Le légionnaire','Le hussard'],
['Cités et vie','Quelle formation serrée de fantassins faisait la force des armées grecques ?','La phalange','La légion','La cohorte','La tortue'],
['Cités et vie','Combien de rangs de rameurs comptait une trière ?','Trois','Deux','Quatre','Cinq'],
['Cités et vie','Quelle était l’arme principale d’une trière ?','Un éperon de bronze','Une catapulte','Un lance-flammes','Un canon'],
['Cités et vie','En quel métal étaient le casque et le bouclier de l’hoplite ?','Le bronze','L’acier','L’or','Le plomb'],
['Cités et vie','Comment s’appelait le banquet où les Grecs buvaient et discutaient ?','Le symposion','L’agora','Le gymnase','Le prytanée'],
['Cités et vie','Avec quoi les Grecs coupaient-ils leur vin avant de le boire ?','De l’eau','Du lait','De la bière','Du vinaigre'],
['Cités et vie','Quel grand vase à deux anses servait à transporter l’huile et le vin ?','L’amphore','Le cratère','Le kylix','Le rhyton'],
['Cités et vie','Quel vêtement drapé portaient les Grecs ?','Le chiton','La toge','Le kimono','Le sari'],
['Cités et vie','Où les athlètes grecs s’entraînaient-ils ?','Au gymnase','À l’agora','Au temple','Au théâtre'],
['Cités et vie','Comment les athlètes concouraient-ils aux Jeux olympiques ?','Nus','En armure','En tunique','Masqués'],
['Cités et vie','Tous les combien d’années se tenaient les Jeux olympiques antiques ?','Quatre ans','Deux ans','Cinq ans','Sept ans'],
['Cités et vie','En quelle année date-t-on traditionnellement les premiers Jeux olympiques ?','776 av. J.-C.','490 av. J.-C.','1200 av. J.-C.','323 av. J.-C.'],
['Cités et vie','Que recevaient les vainqueurs des Jeux olympiques ?','Une couronne d’olivier','Une coupe d’or','Un bouclier d’argent','Un cheval'],
['Cités et vie','Quels jeux se tenaient à Delphes en l’honneur d’Apollon ?','Les Jeux pythiques','Les Jeux isthmiques','Les Jeux néméens','Les Panathénées'],
['Cités et vie','Quelle épreuve olympique mêlait la lutte et la boxe ?','Le pancrace','Le pentathlon','Le stade','Le dolichos'],
['Cités et vie','Combien d’épreuves comptait le pentathlon ?','Cinq','Trois','Sept','Dix'],
['Cités et vie','Comment s’appelait la course d’une seule longueur de stade ?','Le stade','Le diaule','Le dolichos','L’hoplitodromos'],
['Cités et vie','Quelle course moderne est née du récit de Phidippidès ?','Le marathon','Le décathlon','Le relais','Le steeple'],
['Cités et vie','Combien compte-t-on de Merveilles du monde antique ?','Sept','Cinq','Neuf','Douze'],
['Cités et vie','Quelle merveille se dressait à l’entrée du port de Rhodes ?','Le Colosse','Le Phare','Le Mausolée','La statue de Zeus'],
['Cités et vie','Où se trouvait la statue de Zeus en or et en ivoire, l’une des Sept Merveilles ?','À Olympie','À Athènes','À Delphes','À Corinthe'],
['Cités et vie','Quelle ville fondée par Alexandre abritait un célèbre phare ?','Alexandrie','Antioche','Pergame','Byzance'],
['Géographie','Quelle mer sépare la Grèce de l’actuelle Turquie ?','La mer Égée','La mer Ionienne','L’Adriatique','La mer Noire'],
['Géographie','Quelle mer borde l’ouest de la Grèce ?','La mer Ionienne','La mer Égée','La mer Tyrrhénienne','La mer de Marmara'],
['Géographie','Dans quelle grande presqu’île du sud de la Grèce se trouve Sparte ?','Le Péloponnèse','L’Attique','La Chalcidique','La Béotie'],
['Géographie','Dans quelle région se trouve Athènes ?','L’Attique','La Béotie','La Laconie','L’Arcadie'],
['Géographie','Quelle est la plus grande île grecque ?','La Crète','L’Eubée','Rhodes','Lesbos'],
['Géographie','Quel isthme relie le Péloponnèse au reste de la Grèce ?','L’isthme de Corinthe','L’isthme de Suez','L’isthme de Panama','L’isthme de Kra'],
['Géographie','Quelle ville française fut fondée par des Grecs venus de Phocée ?','Marseille','Lyon','Bordeaux','Nice'],
['Géographie','Quel était l’ancien nom grec d’Istanbul ?','Byzance','Smyrne','Éphèse','Nicée'],
['Géographie','Quel est le plus haut sommet de Grèce ?','L’Olympe','Le Parnasse','L’Ida','Le Pélion'],
['Géographie','Sur les pentes de quel mont se trouve Delphes ?','Le Parnasse','L’Olympe','L’Ida','L’Athos'],
['Géographie','Quel oracle de Zeus répondait par le bruissement des chênes ?','Dodone','Delphes','Délos','Olympie'],
['Géographie','Sur quelle île naquirent Apollon et Artémis ?','Délos','La Crète','Rhodes','Naxos'],
['Géographie','Sur quelle île Thésée abandonna-t-il Ariane ?','Naxos','Délos','La Crète','Lesbos'],
['Géographie','Sur quelle île se dresse le palais de Cnossos ?','La Crète','Chypre','Rhodes','Sicile']];

// ---- l'énigme de l'Oracle : 7 questions, points selon la vitesse, série, joker de la Pythie
const QA=QZ.map(q=>['Mythes',...q]).concat(QZ2),QN=7,qzL=()=>Math.round(30-20*eloD('quiz'));
// question sur Thalassa, tirée des données du jeu (toujours juste, même si les chiffres changent)
function qzGame(){const sh=a=>a.slice().sort(()=>Math.random()-.5),G=Object.keys(GODS),U=UK().map(k=>[k,UN[k]]),T=[];
 const my=U.filter(([,u])=>u.g);if(my.length){const [,u]=pick(my);T.push(['Dans Thalassa, quel dieu permet de recruter l’unité « '+u.n+' » ?',GODS[u.g].n,...G.filter(g=>g!=u.g).map(g=>GODS[g].n).slice(0,3)])}
 {const g=pick(G),pw=pick(Object.values(GODS[g].pw)),o=sh(G.filter(x=>x!=g)).map(x=>pick(Object.values(GODS[x].pw)).n);T.push(['Dans Thalassa, quel pouvoir divin appartient à '+GODS[g].n+' ?',pw.n,...o.slice(0,3)])}
 for(const [mx,l,lab,f] of [[1,1,'la plus rapide','v'],[1,0,'le plus puissant en attaque','a'],[0,1,'la plus lente','v']]){const c=sh(U.filter(([,u])=>u.l==l&&u[f]>0)).slice(0,4);const vs=c.map(([,u])=>u[f]),best=mx?Math.max(...vs):Math.min(...vs);
  if(c.length==4&&vs.filter(v=>v==best).length==1){const w=c.find(([,u])=>u[f]==best);T.push(['Dans Thalassa, quel'+(l?'le unité terrestre':' navire')+' est '+(l?lab:lab.replace('la plus','le plus'))+' ?',w[1].n,...c.filter(x=>x!==w).map(([,u])=>u.n)])}}
 {const fl=U.filter(([,u])=>u.fly),gr=U.filter(([,u])=>u.l==1&&!u.fly);if(fl.length&&gr.length>=3)T.push(['Dans Thalassa, laquelle de ces unités vole ?',pick(fl)[1].n,...sh(gr).slice(0,3).map(([,u])=>u.n)])}
 {const fv=U.filter(([,u])=>u.fav),[,u]=pick(fv),o=[...new Set(fv.map(([,x])=>x.fav).filter(f=>f!=u.fav))];if(o.length>=3)T.push(['Dans Thalassa, combien de faveur coûte l’unité « '+u.n+' » ?',String(u.fav),...sh(o).slice(0,3).map(String)])}
 const q=pick(T.filter(t=>t.length==5&&new Set(t.slice(1)).size==4));return q?['Thalassa',...q]:null}
function quizNew(){S.qzSeen=(S.qzSeen||[]).filter(i=>i<QA.length);let pool=QA.map((_,i)=>i).filter(i=>!S.qzSeen.includes(i));if(pool.length<QN){S.qzSeen=[];pool=QA.map((_,i)=>i)}
 const idx=pool.sort(()=>Math.random()-.5).slice(0,QN-1);S.qzSeen.push(...idx);const qs=idx.map(i=>QA[i]);let gq=null;try{gq=typeof UN!='undefined'&&qzGame()}catch(e){}
 qs.splice(Math.random()*QN|0,0,gq||QA[pool[QN-1]||0]);
 mg.q={qs,i:0,ok:0,pts:0,st:0,bst:0,pick:null,jok:1,cut:{},res:[],sp:0,opts:qs.map(Q=>Q.slice(2).map((t,j)=>({t,good:!j})).sort(()=>Math.random()-.5))}}
// réponse (j = -1 : temps écoulé)
function qzAns(j){const q=mg.q;if(!q||q.i>=QN||q.pick!=null)return;clearTimeout(q.tm);const L=qzL(),el=(Date.now()-q.t0)/1000;if(j>=0&&el>L+.3)j=-1;if(j>=0&&q.cut[q.i]&&q.cut[q.i].includes(j))return;
 q.pick=j;const ok=j>=0&&q.opts[q.i][j].good;let p=0;
 if(ok){const sp=cClampQ(1-el/L);p=Math.round((100+100*sp)*(1+.1*Math.min(5,q.st)));q.ok++;q.st++;q.bst=Math.max(q.bst,q.st);q.sp+=sp;q.pts+=p;sx('ok',{p:1+.06*Math.min(5,q.st-1)});if(q.st>=3)sx('coin',{dl:.15})}else{q.st=0;sx('bad')}
 q.res.push({ok,p,t:Math.min(el,L)});if(ui.modal&&ui.modal.kind=='jeux')renderM()}
const cClampQ=x=>x<0?0:x>1?1:x;
function qzJoker(){const q=mg.q;if(!q||!q.jok||q.pick!=null||q.i>=QN)return;q.jok=0;const bad=q.opts[q.i].map((o,j)=>o.good?-1:j).filter(j=>j>=0).sort(()=>Math.random()-.5);q.cut[q.i]=bad.slice(0,2);sx('divine');renderM()}
function qzNext(){const q=mg.q;if(!q||q.pick==null)return;q.i++;q.pick=null;renderM()}
function quizView(){const q=mg.q;if(!q){quizNew();return quizView()}const done=q.i>=QN;
 if(done){const fr=Math.min(1,(q.ok+.5*q.sp)/(QN*1.5));if(!q.paid){q.paid=1;eloUpd('quiz',fr);q.rec=q.pts>(S.qzBest||0);if(q.rec)S.qzBest=q.pts;q.gain=mgPay('quiz',mgG('quiz',fr),'énigme de l’Oracle',q.ok>=5?'win':q.ok==4?'draw':'lose');sx(q.ok>=5?'win':q.ok==4?'ok':'lose')}
  return ['L’énigme de l’Oracle',`<div class="qzend">${IMG('qu_oracle','tbprev')}<div><p class="qzsc"><b>${F(q.pts)}</b> points · ${q.ok} / ${QN} bonnes réponses${q.bst>=3?` · série de ${q.bst}`:''}${q.rec?' · <b class="okc">nouveau record !</b>':''}</p><p>${q.ok>=5?'La Pythie est impressionnée.':q.ok==4?'La Pythie hésite.':'La Pythie reste de marbre.'} ${eloTxt('quiz')} ${mgGainTxt('quiz',q.gain)}</p></div></div>
  <ol class="qzrec">${q.qs.map((Q,i)=>{const r=q.res[i]||{};return `<li class="${r.ok?'okc':'noc'}"><span>${r.ok?'✔':'✘'}</span> ${esc(Q[1])} <b>${esc(Q[2])}</b>${r.ok?` <i>+${r.p}</i>`:''}</li>`}).join('')}</ol>
  <div class="acts"><button class="up" data-mg="quiz">Rejouer (Entrée)</button><button class="mini" data-mg="menu">Autres jeux</button></div>`]}
 const Q=q.qs[q.i],op=q.opts[q.i],L=qzL(),cut=q.cut[q.i]||[];
 if(q.pick==null&&q.ti!==q.i){q.ti=q.i;q.t0=Date.now();clearTimeout(q.tm);const i0=q.i;q.tm=setTimeout(()=>{if(mg.q===q&&q.i===i0&&q.pick==null)qzAns(-1)},L*1000);clearInterval(q.tk);q.tk=setInterval(()=>{if(mg.q!==q||q.i!==i0||q.pick!=null||!ui.modal||ui.modal.kind!='jeux'){clearInterval(q.tk);return}const lf=L-(Date.now()-q.t0)/1000;if(lf<=5.05&&lf>0)sx('tick',{p:lf<2.5?1.25:1})},1000)}
 const last=q.res[q.i],left=Math.max(0,L-(Date.now()-q.t0)/1000);
 return ['L’énigme de l’Oracle',`<div class="qzhead"><span class="qzcat">${esc(Q[0])}</span><span>Question ${q.i+1} / ${QN}</span><span><b>${F(q.pts)}</b> points</span>${q.st>=2?`<span class="mgst">🔥 ${q.st} d’affilée · ×${(1+.1*Math.min(5,q.st)).toFixed(1).replace('.',',')}</span>`:''}</div>
 <p class="quizq">${esc(Q[1])}</p><div class="quiz">${op.map((o,j)=>`<button class="mini ${q.pick!=null?(o.good?'good':j===q.pick?'bad':''):''}${cut.includes(j)?' qcut':''}" data-qz="${j}" ${q.pick!=null||cut.includes(j)?'disabled':''}><kbd>${j+1}</kbd> ${esc(o.t)}</button>`).join('')}</div>
 ${q.pick==null?`<div class="qtime"><i style="animation-duration:${L}s;animation-delay:-${(L-left).toFixed(2)}s"></i></div><div class="acts"><button class="mini" data-qz="joker" ${q.jok?'':'disabled'} title="Retire deux mauvaises réponses, une fois par partie (touche J)">🔮 Souffle de la Pythie${q.jok?'':' (utilisé)'}</button></div>`:''}
 ${q.pick!=null?`<p class="${last.ok?'okc':'noc'}">${last.ok?`Juste ! +${last.p} points${last.t<L*.35?' (réponse éclair)':''}.`:(q.pick<0?'Trop tard ! ':'Faux. ')+'La bonne réponse : '+esc(Q[2])+'.'}</p><button class="up" data-qz="next">${q.i<QN-1?'Question suivante':'Résultat'} (Entrée)</button>`:''}
 <p class="sub">${L} s par question · plus vous êtes rapide, plus vous marquez · touches 1 à 4, J pour le joker · ${eloTxt('quiz')}</p>`]}
if(typeof document!='undefined'){
 document.addEventListener('click',e=>{const q=a=>e.target.closest('['+a+']');let x;
  if(x=q('data-jeux')){mg.k=null;return openM('jeux')}
  if(x=q('data-mgrk')){mg.rk=x.dataset.mgrk;mg.k='rang';if(!ui.modal||ui.modal.kind!='jeux')return openM('jeux');return renderM()}
  if(x=q('data-mgrt')){mg.rk=x.dataset.mgrt;return renderM()}
  if(x=q('data-mg')){const k=x.dataset.mg;if(k=='menu'){mg.k=null;return renderM()}mg.k=k;if(k=='duel'||k=='brawl')return renderM();if(k=='quiz')quizNew();return renderM()}
  if(x=q('data-qz')){const v=x.dataset.qz;if(v=='next')return qzNext();if(v=='joker')return qzJoker();return qzAns(+v)}});
 document.addEventListener('keydown',e=>{if(!ui.modal||ui.modal.kind!='jeux'||mg.k!='quiz'||!mg.q||e.ctrlKey||e.metaKey||e.altKey)return;const q=mg.q,m=/^(Digit|Numpad)([1-4])$/.exec(e.code);
  const stop=()=>{e.preventDefault();e.stopImmediatePropagation()};
  if(m&&q.i<QN){stop();return qzAns(+m[2]-1)}if(e.code=='KeyJ'){stop();return qzJoker()}if(e.code=='Enter'||e.code=='NumpadEnter'||e.code=='Space'){stop();if(q.i>=QN){quizNew();return renderM()}if(q.pick!=null)return qzNext()}},true);

}
