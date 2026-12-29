// Données du jeu : objets, recettes, constructions, unités, objectifs.
export const DAY=720; // secondes pour une journée complète
export const ITEMS={
 bois:{n:'Bois',w:.5},pierre:{n:'Pierre',w:.5},silex:{n:'Silex',w:.2},fibre:{n:'Fibres',w:.05},peau:{n:'Peau',w:.2},
 pavot:{n:'Pavot',w:.05,d:'Endort les créatures. Posé à côté d\'une créature assommée, il la garde endormie.'},
 cuivre:{n:'Cuivre',w:.6},etain:{n:'Étain',w:.6},bronze:{n:'Bronze',w:.8},
 baies:{n:'Baies',w:.1,eat:{f:6,s:4}},viande:{n:'Viande crue',w:.3,eat:{f:9,h:-4}},viandec:{n:'Viande grillée',w:.25,eat:{f:32,h:4}},viandef:{n:'Viande fumée',w:.2,eat:{f:29,h:2},d:'Du fumoir. À emporter en voyage.'},poissong:{n:'Poisson grillé',w:.25,eat:{f:28,h:6}},poissonf:{n:'Poisson fumé',w:.2,eat:{f:26,h:3},d:'Du fumoir. À emporter en voyage.'},
 sel:{n:'Sel',w:.05,d:'L\'eau de mer bouillie sur le feu. Il garde la viande sans fumoir.'},salaison:{n:'Salaison',w:.2,eat:{f:25,s:-4},d:'De la viande au sel. Nourrit bien, mais donne soif.'},
 drachme:{n:'Drachmes',w:.005,d:'La monnaie des cités du large. Vends ce qui leur manque, achète ce qu\'elles ont en trop.'},
 vin:{n:'Vin',w:.5,eat:{f:4,s:16},d:'Une marchandise de cité : bon marché à Emporia, cher à Drépane.'},huile:{n:'Huile d\'olive',w:.5,eat:{f:9},d:'Une marchandise de cité : Emporia en presse beaucoup, Drépane en manque.'},
 pourpre:{n:'Étoffe pourpre',w:.8,d:'La plus chère des marchandises. Les navires marchands la transportent d\'une cité à l\'autre.'},poisson:{n:'Poisson',w:.3,eat:{f:15,s:2},d:'Pêché du jour. À griller ou à fumer. Les barques de pêche en vendent en pleine mer.'},
 galette:{n:'Galette aux baies',w:.2,eat:{f:22,s:8,h:8}},bandage:{n:'Bandage',w:.1,eat:{h:35},d:'Rend 35 points de vie et arrête le venin. Sert aussi à relever un allié à terre.'},
 lait:{n:'Lait',w:.2,eat:{f:12,s:20,h:10},d:'Une chèvre apprivoisée en donne deux fois par jour. Nourrit aussi les petits.'},
 outre:{n:'Outre',w:.4,d:"Se remplit toute seule quand tu bois au lac. 4 gorgées."},
 idole:{n:'Idole volée',w:1,d:"Les pillards en gardent une dans chacun de leurs trois camps. Il en faut trois au sanctuaire."},
 corne:{n:'Corne du Minotaure',w:2,d:'La preuve de ta victoire.'},
 harnais:{n:'Harnais',w:2,d:'Permet de monter cheval, taureau, ours, tortue, griffon ou cyclope. S\'améliore depuis la fiche de ta monture.'},
 balle:{n:'Balles de fronde',w:.03},fleche:{n:'Flèches',w:.04},flechep:{n:'Flèches au pavot',w:.04},
 hachep:{n:'Hache de pierre',w:1.5,t:{dmg:13,cd:.62,bois:3,pierre:.5}},piochep:{n:'Pioche de pierre',w:1.5,t:{dmg:10,cd:.68,bois:.7,pierre:3}},
 hacheb:{n:'Hache de bronze',w:2,t:{dmg:24,cd:.55,bois:6,pierre:1}},piocheb:{n:'Pioche de bronze',w:2,t:{dmg:18,cd:.6,bois:1,pierre:6}},
 lance:{n:'Lance de bois',w:1.4,t:{dmg:20,cd:.75,r:3.5}},gourdin:{n:'Gourdin',w:1.6,t:{dmg:6,tor:24,cd:.75},d:'Frappe pour assommer plutôt que pour tuer.'},
 epee:{n:'Épée de bronze',w:1.8,t:{dmg:36,cd:.5}},lanceb:{n:'Lance de bronze',w:2,t:{dmg:42,cd:.75,r:3.8}},
 fronde:{n:'Fronde',w:.4,t:{shot:['balle'],dmg:13,tor:12,cd:.85,v:38}},arc:{n:'Arc',w:1,t:{shot:['flechep','flecheo','fleche'],dmg:30,cd:.95,v:55},d:"Tiens pour bander, relâche pour tirer. Les flèches au pavot partent d'abord si tu en as."},
 carreau:{n:'Trait de baliste',w:.5,d:'Pour la baliste. Un garde se sert dans les coffres du camp.'},
 bolas:{n:'Bolas',w:.3,t:{shot:['bolas'],dmg:2,cd:.9,v:30},d:'Entrave les pattes ou les jambes quelques secondes. Sans effet sur les cyclopes et les meneurs.'},
 croc:{n:"Croc d'Ophion",w:1.5,t:{dmg:42,cd:.46,ven:3.5},d:'Chaque coup empoisonne. Il n\'en existe qu\'un, au fond de l\'antre.'},
 longuevue:{n:'Longue-vue',w:.8,t:{vue:1,cd:.5},d:'Tiens le clic pour regarder au loin : nom, vie, force et dons. Ce que tu observes reste deux minutes sur la boussole.'},
 canne:{n:'Canne à pêche',w:.9,t:{peche:1,cd:.7},d:'Face à l\'eau : lance, ferre quand le bouchon plonge, puis tiens pour ramener et relâche quand le poisson se débat.'},
 epervier:{n:'Filet de pêche',w:2,t:{peche:1,cd:.7},d:'Se lance tout près du bord : pas d\'adresse, mais il lui faut un banc pour bien rendre. Sert aussi depuis ton bateau.'},
 torche:{n:'Torche',w:.6,t:{dmg:9,cd:.7,light:1},d:'Éclaire la nuit et tient les loups à distance.'},
 cuir:{n:'Tenue de cuir',w:4,arm:.15,d:'Réduit les dégâts de 15 %. Tient chaud la nuit et sur les hauteurs.'},panoplie:{n:'Panoplie de bronze',w:9,arm:.38,d:'Réduit les dégâts de 38 %. Étouffante en plein soleil, peu utile contre le froid.'},
 ecaille:{n:'Écaille de serpent',w:.3,d:"Laissée par les vipères et par leur maître. Quatorze font une cuirasse."},
 cuirasse:{n:"Cuirasse d'écailles",w:6,arm:.48,d:'Réduit les dégâts de 48 %. Plus légère que le bronze, et tempérée en toute saison.'}
};
// st : poste nécessaire (main, feu, etabli, forge) ; l : niveau
// difficulté au choix. deg : coups reçus, faim : faim et soif, raid : taille des raids et des attaques de nuit
export const DIFS=[{n:'Douce',d:'Les coups font un tiers de mal en moins, la faim vient lentement, les raids sont petits.',deg:.65,faim:.6,raid:.65},{n:'Normale',d:'L\'équilibre d\'origine.',deg:1,faim:1,raid:1},{n:'Rude',d:'Les coups font plus mal, la faim presse, les raids viennent en nombre.',deg:1.4,faim:1.35,raid:1.4}];
export const RECIPES=[
 {o:'hachep',c:{bois:4,pierre:3,fibre:6},l:1},{o:'piochep',c:{bois:4,pierre:4,fibre:6},l:1},{o:'gourdin',c:{bois:8,fibre:4},l:1},
 {o:'lance',c:{bois:8,silex:2,fibre:6},l:1},{o:'torche',c:{bois:3,fibre:6},l:1},{o:'bandage',q:2,c:{fibre:16},l:1},
 {o:'fronde',c:{fibre:20,peau:2},l:2},{o:'balle',q:12,c:{pierre:3},l:2},{o:'outre',c:{peau:5,fibre:10},l:2},{o:'bolas',q:3,c:{pierre:6,fibre:12},l:2},
 {o:'viandec',c:{viande:1},l:1,st:'feu'},{o:'galette',c:{baies:8,fibre:4},l:2,st:'feu'},
 {o:'poissong',c:{poisson:1},l:1,st:'feu'},{o:'sel',q:3,c:{bois:3},l:3,st:'feu'},{o:'salaison',q:3,c:{viande:3,sel:1},l:3,st:'feu'},{o:'viandef',q:4,c:{viande:4,bois:1},l:4,st:'fumoir'},{o:'poissonf',q:4,c:{poisson:4,bois:1},l:4,st:'fumoir'},
 {o:'canne',c:{bois:5,fibre:12},l:1},{o:'epervier',c:{fibre:60,pierre:6},l:5},
 {o:'cuir',c:{peau:14,fibre:30},l:3,st:'etabli'},{o:'arc',c:{bois:18,fibre:30,peau:4},l:4,st:'etabli'},{o:'fleche',q:8,c:{bois:3,silex:2,fibre:4},l:4,st:'etabli'},
 {o:'flechep',q:4,c:{fleche:4,pavot:3},l:5,st:'etabli'},{o:'carreau',q:4,c:{bois:5,silex:3,fibre:3},l:7,st:'etabli'},{o:'harnais',c:{peau:25,fibre:50,bronze:4},l:6,st:'etabli'},
 {o:'bronze',q:2,c:{cuivre:3,etain:1,bois:4},l:5,st:'forge'},{o:'longuevue',c:{bronze:4,bois:4,peau:2},l:5,st:'forge'},{o:'hacheb',c:{bronze:5,bois:6},l:5,st:'forge'},{o:'piocheb',c:{bronze:5,bois:6},l:5,st:'forge'},
 {o:'charbon',q:2,c:{bois:6},l:8,st:'feu'},{o:'fer',c:{minfer:2,charbon:2},l:9,st:'forge'},{o:'hachef',c:{fer:5,bois:6},l:9,st:'forge'},{o:'piochef',c:{fer:5,bois:6},l:9,st:'forge'},{o:'flecheo',q:8,c:{bois:3,obsi:2,fibre:4},l:9,st:'etabli'},
 {o:'manteau',c:{fourrure:12,fibre:30},l:9,st:'etabli'},{o:'lin',c:{fibre:90,soufre:4},l:9,st:'etabli'},{o:'epeef',c:{fer:8,bois:3,peau:2},l:11,st:'forge'},{o:'lancef',c:{fer:7,bois:12},l:12,st:'forge'},{o:'armuref',c:{fer:18,peau:12,fibre:20},l:13,st:'forge'},
 {o:'epee',c:{bronze:8,bois:3,peau:2},l:6,st:'forge'},{o:'lanceb',c:{bronze:7,bois:12},l:7,st:'forge'},{o:'panoplie',c:{bronze:20,peau:10,fibre:20},l:8,st:'forge'},{o:'cuirasse',c:{ecaille:14,peau:12,bronze:10},l:9,st:'forge'}
];
// ---- deuxième île
Object.assign(ITEMS,{
 minfer:{n:'Minerai de fer',w:.6,d:'Des veines rouille dans la neige et la cendre. Seule une pioche de bronze l\'entame.'},charbon:{n:'Charbon',w:.15,d:'Tiré des arbres calcinés, ou du bois au feu de camp. Il fond le fer.'},fer:{n:'Fer',w:.8},
 obsi:{n:'Obsidienne',w:.3,d:'Du verre de volcan, plus tranchant que le silex. Demande une pioche de bronze.'},soufre:{n:'Soufre',w:.2,d:'Les salamandres en raffolent.'},fourrure:{n:'Fourrure',w:.3,d:'Les bêtes des neiges en portent.'},
 hachef:{n:'Hache de fer',w:2.2,t:{dmg:34,cd:.52,bois:9,pierre:1.5}},piochef:{n:'Pioche de fer',w:2.2,t:{dmg:26,cd:.56,bois:1.5,pierre:9}},epeef:{n:'Épée de fer',w:2,t:{dmg:54,cd:.48}},lancef:{n:'Lance de fer',w:2.2,t:{dmg:62,cd:.74,r:4}},
 flecheo:{n:"Flèches d'obsidienne",w:.04,d:'Moitié plus fortes que les flèches ordinaires, et elles percent les armures.'},
 armuref:{n:'Armure de fer',w:11,arm:.56,d:'Réduit les dégâts de 56 %. Ne protège ni du froid ni de la chaleur.'},manteau:{n:'Manteau de fourrure',w:4,arm:.24,d:'Réduit les dégâts de 24 %. Le seul vêtement qui tienne dans la montagne enneigée, même la nuit.'},
 lin:{n:'Tunique de lin',w:1.5,arm:.1,d:'Réduit les dégâts de 10 %. On y respire : la chaleur du volcan devient supportable.'},
 coeur:{n:'Cœur de Talos',w:2,d:'Tant que tu le portes, tes coups font 12 % de dégâts en plus et le volcan ne t\'étouffe plus.'}});
// g : place sur la grille (sol, bord, toit) ; hp ; r : rayon de collision pour les objets libres
export const BUILDS={
 feu:{n:'Feu de camp',c:{bois:8,pierre:6},l:1,hp:120,r:.7,d:'Griller la viande, éclairer, éloigner les loups.'},
 paillasse:{n:'Paillasse',c:{fibre:30,bois:6},l:1,hp:80,r:0,d:'Tu y reviens après une défaite. Permet de dormir la nuit.'},
 coffre:{n:'Coffre',c:{bois:24,fibre:6},l:2,hp:200,r:.8,d:'Range tes affaires. Tes récolteurs y déposent leur butin. Plusieurs coffres se partagent les objets par type.'},
 mangeoire:{n:'Mangeoire',c:{bois:20,fibre:14},l:2,hp:220,r:.95,d:'+4 places pour tes bêtes (3 mangeoires au plus). Remplie, elle nourrit les petits et permet les naissances.'},
 etabli:{n:'Établi',c:{bois:30,pierre:14,peau:3},l:2,hp:260,r:1.1,d:'Cuir, arc, flèches et harnais.'},
 etendard:{n:'Étendard',c:{bois:12,peau:4,fibre:12},l:3,hp:500,r:.5,d:"Le cœur du camp : +2 places dans ta troupe. Attire aussi les pirates, tous les deux jours. Pour le changer de place, dresses-en un nouveau."},
 tente:{n:'Tente',c:{bois:20,peau:12,fibre:20},l:4,hp:260,r:1.6,d:'+2 places dans ta troupe (4 tentes au plus).'},
 forge:{n:'Forge',c:{pierre:50,bois:20,peau:6},l:5,hp:500,r:1.3,d:'Fond le cuivre et l\'étain en bronze.'},
 autel:{n:'Autel',c:{pierre:40,bois:10,baies:20},l:5,hp:500,r:1.1,d:'Offre des vivres pour obtenir une bénédiction d\'une journée.'},
 sol:{n:'Plancher',c:{bois:10,pierre:4},l:2,hp:400,g:'sol'},mur:{n:'Mur',c:{bois:12,fibre:4},l:2,hp:450,g:'bord'},porte:{n:'Porte',c:{bois:14,fibre:6},l:2,hp:350,g:'bord'},fenetre:{n:'Fenêtre',c:{bois:12,fibre:6},l:3,hp:380,g:'bord',d:'Un mur ajouré : tes flèches passent, pas les pillards.'},
 toit:{n:'Toit',c:{bois:12,fibre:10},l:3,hp:300,g:'toit',d:'Les cases voisines se raccordent. Bâtis dessus et il devient un étage.'},palissade:{n:'Palissade',c:{bois:16},l:3,hp:700,g:'bord'},portail:{n:'Portail',c:{bois:30,fibre:8},l:3,hp:900,g:'bord',d:'Deux battants dans ta palissade, assez hauts pour un cavalier. Vise un pan déjà posé : il prend sa place. S\'ouvre devant toi et les tiens.'},rempart:{n:'Rempart',c:{pierre:30,bois:6},l:6,hp:2000,g:'bord',d:'Presque trois fois plus solide qu\'une palissade. Vise un pan de palissade pour le remplacer.'},
 escalier:{n:'Escalier',c:{bois:18,fibre:4},l:3,hp:380,g:'marche',d:"Se pose sur un plancher et mène à l'étage. Le toit voisin devient une terrasse."},
 potager:{n:'Potager',c:{bois:16,pierre:6,fibre:10},l:3,hp:160,r:1.25,d:'Baies, pavots ou fibres poussent ici. À arroser avec ton outre.'},
 tour:{n:'Plateforme de guet',c:{bois:45,fibre:20},l:6,hp:900,g:'sol',d:'Un poste élevé avec une rampe. Tes tireurs y voient plus loin.'}
};
delete BUILDS.tour;
BUILDS.trophee={n:'Socle à trophée',c:{pierre:24,bois:10},l:4,hp:420,r:.65,d:'Expose le trophée d\'une bête légendaire : toute ta troupe en profite.'};
// bêtes légendaires, de la plus abordable à la plus rude. l : niveau conseillé, r : rumeur, a : conseil, c : pelage, t_ taille, v_ vie, f_ force, s_ vitesse, tr : trophée, bt : ce qu'il apporte
export const LEG={
 chevre:{n:'Amalthée',t:'la chèvre aux cornes d\'or',f:1,l:4,c:[2.1,1.6,.75],t_:1.4,v_:3.4,f_:1,s_:1.5,tr:'Cornes d\'or d\'Amalthée',bt:'Vie de ta troupe +8 %',r:'On a vu briller des cornes d\'or',a:'Elle court plus vite que toi, mais s\'essouffle. Des bolas l\'arrêtent, un arc aussi'},
 sanglier:{n:'Brise-Chêne',t:'le sanglier aux défenses fendues',l:5,c:[.62,.5,.46],t_:1.75,v_:5,f_:1.3,s_:1,tr:'Défenses de Brise-Chêne',bt:'Ta troupe encaisse 8 % de dégâts en moins',r:'Des arbres entiers sont couchés',a:'Il charge tout droit : attire-le contre un arbre, il restera sonné'},
 loup:{n:'Nyx',t:'la louve d\'ombre',f:1,l:6,c:[.3,.3,.44],t_:1.65,v_:5.4,f_:1.25,s_:1.05,tr:'Masque de Nyx',bt:'Ta troupe frappe 8 % plus vite',r:'Un hurlement glace les bergers',a:'Blessée, elle appelle sa meute. Viens avec ta troupe'},
 centaure:{n:'Asbolos',t:'le vieil archer des plaines',l:8,c:[.62,.6,.68],t_:1.2,v_:2.6,f_:.9,s_:1,tr:'Fer et flèches d\'Asbolos',bt:'Portée de tes tireurs +15 %',r:'Des flèches noires sont plantées dans l\'herbe',a:'Trois flèches à la fois quand le sol rougit : écarte-toi, puis colle-le'},
 griffon:{n:'Aella',t:'la griffonne des tempêtes',f:1,l:9,c:[.6,.72,1.15],t_:1.3,v_:2.6,f_:.78,s_:1.05,tr:'Plumes d\'Aella',bt:'Vitesse de ta troupe +8 %',r:'Le vent tourne sans cesse sur les hauteurs',a:'Quand elle ouvre les ailes, sors du cercle ou roule'},
 cyclope:{n:'Brontès',t:'le lanceur de rochers',l:11,c:[.72,.82,1],t_:1.18,v_:2,f_:.8,s_:1,tr:'Œil de Brontès',bt:'Dégâts de ta troupe +12 %',r:'La terre tremble la nuit',a:'De loin il lance des rochers là où tu vas. De près, il est lent'}};
for(const k in LEG)ITEMS['t_'+k]={n:LEG[k].tr,w:2,d:`Trophée de ${LEG[k].n}. Exposé sur un socle : ${LEG[k].bt.toLowerCase()}.`};
BUILDS.guet={n:'Tour de guet',c:{bois:60,pierre:15,fibre:25},l:4,hp:1100,r:1.4,d:'Un garde y prend son poste et tire sur ce qui menace le camp. Il ne compte pas dans ta troupe.'};
Object.assign(BUILDS,{
 pieux:{n:'Fosse à pieux',c:{bois:22,fibre:4},l:4,hp:420,r:.95,d:'Blesse et ralentit l\'ennemi qui marche dedans. S\'use à chaque prise. Les tiens la contournent.'},
 filet:{n:'Filet au sol',c:{fibre:30,bois:6},l:4,hp:120,r:.95,d:'Se referme sur la première bête ou le premier pillard, puis se retend. Sans effet sur les cyclopes et les meneurs.'},
 baliste:{n:'Baliste',c:{bois:60,bronze:6,fibre:25},l:7,hp:600,r:1.15,d:'Porte à 60 m et traverse deux ennemis. Sers-la toi-même, ou confie-la à un garde. Livrée avec 8 traits.'}});
Object.assign(BUILDS,{
 scierie:{n:'Scierie',c:{bois:45,pierre:16,fibre:10},l:3,hp:380,r:1.6,d:'Tes bûcherons y débitent du bois sans quitter le camp.'},
 carriere:{n:'Carrière',c:{bois:35,pierre:30,fibre:12},l:3,hp:480,r:1.6,d:'Tes carriers y taillent la pierre, avec un peu de silex.'},
 plantation:{n:'Plantation',c:{bois:30,pierre:10,fibre:20,baies:10},l:4,hp:240,r:2.5,d:'Cueilleurs et fermiers y récoltent baies, fibres ou pavots. Rien à arroser.'},
 mine:{n:'Mine',c:{bois:60,pierre:50,peau:4},l:5,hp:520,r:1.8,d:'Tes mineurs en tirent du cuivre et de l\'étain.'}});
Object.assign(BUILDS,{
 ponton:{n:'Ponton',c:{bois:90,fibre:60,peau:16,bronze:8},l:8,hp:900,r:1.3,d:'Trouve seul la bonne rive. Un voilier t\'y attend, gratuit, pour gagner les îles du large avec ceux qui te suivent. C\'est aussi ton chantier naval.'},
 herme:{n:'Hermès',c:{pierre:40,bronze:4},l:6,hp:900,r:.6,d:'Une borne de voyageur. De l\'une à l\'autre, tu te déplaces en un instant, ta troupe avec toi.'}});
// améliorations : coût des niveaux 2 et 3, rendement par niveau. Une troisième place dès le niveau 2
export const AMEL={pecherie:[{bois:80,fibre:70,peau:4},{bois:130,fibre:120,bronze:6}],ponton:[{bois:140,pierre:40,fibre:60,bronze:8},{bois:220,pierre:120,bronze:16,fer:8}],scierie:[{bois:80,pierre:40,fibre:20},{bois:140,pierre:70,bronze:6}],carriere:[{bois:70,pierre:60,fibre:25},{bois:120,pierre:120,bronze:6}],plantation:[{bois:60,pierre:30,fibre:50},{bois:110,pierre:60,bronze:4}],mine:[{bois:110,pierre:90,peau:8},{bois:160,pierre:150,bronze:8}]};
Object.assign(BUILDS,{
 pecherie:{n:'Pêcherie',c:{bois:40,fibre:50,peau:3},l:4,hp:340,r:1.7,d:'Au bord du lac ou de la mer. Tes pêcheurs y remontent du poisson toute la journée.'},
 fumoir:{n:'Fumoir',c:{bois:34,pierre:18,peau:4},l:4,hp:320,r:1.1,d:'Fume la viande et le poisson, qui ne se gâtent plus. Tes cuisiniers s\'en chargent seuls, avec un peu de bois.'},
 cellier:{n:'Cellier',c:{pierre:45,bois:30,fibre:20},l:4,hp:520,r:1.5,cof:1,d:'Un coffre de pierre pour les vivres : ils s\'y gardent dix fois plus longtemps. Tout ce qui se mange dans tes coffres voisins y va tout seul.'}});BUILDS.coffre.cof=1;
export const RENDE=[1,1,1.2,1.45],amelN=(k,nv)=>BUILDS[k].l+2*nv;
// postes de production. j : métiers admis, o : ce que rend chaque cycle selon la ressource voulue, n : effort d'un cycle, t : outil en main
export const POSTES={
 scierie:{j:['bois'],o:{bois:{bois:7}},n:3,t:'hachep',a:'Débite du bois à la scierie',f:'bois',c:'#c9a06a'},
 carriere:{j:['pierre'],o:{pierre:{pierre:6,silex:1}},n:3.6,t:'piochep',a:'Taille la pierre à la carrière',f:'pierre',c:'#b9b2a4'},
 plantation:{j:['cueil','ferme'],o:{baies:{baies:4},fibre:{fibre:5},pavot:{pavot:1}},n:3,t:null,a:'Travaille à la plantation',f:'pick',c:'#6d8a48'},
 pecherie:{j:['peche'],o:{poisson:{poisson:1}},n:5,t:'canne',a:'Pêche à la pêcherie',f:'splash',c:'#eaf7fb'},
 mine:{j:['minerai'],o:{cuivre:{cuivre:2},etain:{etain:1}},n:3.6,t:'piochep',a:'Descend à la mine',f:'pierre',c:'#c08a5a'}};
Object.assign(BUILDS,{
 comptoir:{n:'Comptoir',c:{bois:16,fibre:8},l:3,hp:380,g:'bord',d:'Un mur ouvert sur la rue, avec son auvent de toile.'},
 parapet:{n:'Parapet',c:{bois:4,pierre:6},l:3,hp:300,g:'bord',d:"Sur un toit, il en fait une terrasse."},
 rue:{n:'Rue pavée',c:{pierre:2},l:2,hp:1,g:'rue',d:'Marque le départ, puis chaque virage. On y marche plus vite. Le prix est par tronçon de 3 m.'},
 place:{n:'Place pavée',c:{pierre:30},l:3,hp:1,g:'rue',d:'Un cercle de 14 m, à meubler comme tu veux.'},
 fontaine:{n:'Fontaine',c:{pierre:45,bois:6},l:3,hp:600,r:1.7,d:"De l'eau douce au camp. Tes habitants s'y retrouvent quand ils n'ont rien à faire."},
 etal:{n:'Étal',c:{bois:24,fibre:16},l:3,hp:260,r:1.3,d:'Un marchand y troque des ressources. Six offres par jour.'},
 treille:{n:'Treille',c:{bois:20,fibre:12},l:2,hp:220,r:1.35,d:"De l'ombre et du raisin devant la maison."},
 banc:{n:'Banc',c:{pierre:10},l:2,hp:200,r:.75},
 lit:{n:'Lit',c:{bois:12,fibre:14},l:2,hp:140,r:.55,d:'Une nuit dans un lit, et ton habitant travaille 25 % plus vite toute la journée.'},
 table:{n:'Grande tablée',c:{bois:34},l:2,hp:260,r:1.5,d:'Six places. Tes habitants y dînent ensemble chaque soir.'},
 vasque:{n:'Vasque',c:{pierre:12,bois:6},l:3,hp:240,r:.45,d:'Une flamme qui éclaire la rue la nuit.'},
 jarre:{n:'Jarre fleurie',c:{pierre:4,fibre:4,baies:2},l:2,hp:80,r:.42},
 badigeon:{n:'Badigeon',c:{baies:5,fibre:4},l:2,hp:1,g:'peint',d:"Repeint toute la maison visée : murs, volets et tuiles."}});
// teintes de maison : enduit, volets et toiles, tuiles claires et foncées
export const NUANCES=[{n:'Chaux',e:'#e9dcc0',v:'#2f8f9d',t:'#c2683f',f:'#a9552f'},{n:'Ocre',e:'#d6ad66',v:'#5d7a52',t:'#b5613c',f:'#9a4c2e'},{n:'Rose',e:'#d99a80',v:'#3f6f8f',t:'#c97a50',f:'#b0623c'},
 {n:'Blanc',e:'#f3eee2',v:'#2b5f9e',t:'#b8573a',f:'#9c452c'},{n:'Sienne',e:'#cf8a68',v:'#6f8244',t:'#a8553a',f:'#8c4229'},{n:'Azur',e:'#a3bcc4',v:'#8a3b32',t:'#bd6a48',f:'#a3532f'}];
export const TEINT=new Set(['mur','porte','fenetre','comptoir','parapet','toit','etal','lit']);
// m : façon de rallier (don, duel, epreuve, assommer)
export const U={
 frondeur:{n:'Frondeur',hp:80,dmg:10,rng:18,cd:1.7,sp:5.4,m:'don',need:{baies:12,viandec:3},xp:25,h:1,d:'Harcèle de loin, étourdit les créatures.',tor:5},
 epeiste:{n:'Épéiste',hp:140,dmg:16,rng:2.1,cd:1.1,sp:5.6,m:'duel',xp:35,h:1,d:'Bon combattant à tout faire.'},
 archer:{n:'Archer',hp:90,dmg:16,rng:26,cd:2,sp:5.3,m:'don',need:{peau:8,fleche:8,viandec:4},xp:35,h:1,d:'La plus longue portée de ta troupe.'},
 hoplite:{n:'Hoplite',hp:210,dmg:19,rng:2.7,cd:1.4,sp:4.8,arm:.3,m:'duel',xp:50,h:1,d:'Encaisse à ta place, bouclier en avant.'},
 cavalier:{n:'Cavalier',hp:200,dmg:24,rng:2.9,cd:1.3,sp:9,m:'epreuve',q:{k:'loup',n:4,t:'Tuer 4 loups'},xp:55,h:1,horse:1,d:'Rapide, il rattrape les fuyards.'},
 pretresse:{n:'Prêtresse',hp:95,dmg:7,rng:14,cd:2.4,sp:5.2,m:'epreuve',q:{k:'pillard',n:6,t:'Vaincre 6 pillards'},xp:55,h:1,heal:9,d:'Soigne la troupe et relève les alliés à terre.'},
 centaure:{n:'Centaure',hp:240,dmg:22,rng:22,cd:1.8,sp:8.6,m:'assommer',tor:0,tmax:110,food:{baies:5,galette:13},xp:70,shy:1,d:'Archer au galop. Attaque si tu le frappes.',size:1.1},
 griffon:{n:'Griffon',hp:270,dmg:30,rng:3,cd:1.3,sp:9.5,m:'assommer',tmax:150,food:{viande:7,viandec:4},xp:100,nid:1,mount:'air',d:'Avec un harnais, il te porte dans les airs.',size:1.3},
 cyclope:{n:'Cyclope',hp:640,dmg:55,rng:4.2,cd:2.5,sp:4.6,m:'assommer',tmax:260,food:{viandec:7,viande:3},xp:160,mount:'sol',agg:15,d:'Avec un harnais, il abat les arbres et les murs pour toi.',size:2},
 chevre:{n:'Chèvre',hp:38,dmg:0,sp:6,rng:0,cd:9,prey:1,loot:{viande:3,peau:2},xp:8,size:.7,m:'douceur',bt:1,nid:1,food:{baies:34},d:'Donne du lait et des fibres deux fois par jour.'},
 sanglier:{n:'Sanglier',hp:85,dmg:12,rng:1.9,cd:1.3,sp:6.2,loot:{viande:5,peau:4},xp:18,size:.8,m:'assommer',bt:1,nid:1,tmax:85,food:{baies:8,galette:22},d:'Porte 40 kg pour toi et déterre des trouvailles en chemin.'},
 loup:{n:'Loup',hp:62,dmg:10,rng:1.9,cd:1.15,sp:7,agg:17,loot:{viande:2,peau:3},xp:18,size:.7,m:'assommer',bt:1,nid:1,tmax:64,food:{viande:20,viandec:11},d:'Flaire les dangers de loin. Plus la meute est grande, plus il mord fort.'},
 cheval:{n:'Cheval',hp:170,dmg:16,rng:2.3,cd:1.3,sp:10,prey:1,loot:{viande:6,peau:6},xp:26,size:1.1,m:'douceur',bt:1,nid:1,food:{baies:17},mount:'sol',d:'La monture la plus rapide au sol. Attelé à une charrette, il ramène la récolte des autres.'},
 taureau:{n:'Taureau',hp:310,dmg:30,rng:2.7,cd:1.5,sp:6.6,loot:{viande:12,peau:9},xp:52,size:1.2,m:'assommer',bt:1,nid:1,tmax:165,food:{baies:4,galette:11},mount:'sol',ht:1.75,rad:.8,d:'Laboure mieux que personne, et tire la charrette. Monté, il renverse ce qu\'il charge.'},
 ours:{n:'Ours',hp:400,dmg:36,rng:2.8,cd:1.6,sp:6,agg:11,loot:{viande:12,peau:12},xp:70,size:1.35,m:'assommer',bt:1,nid:1,tmax:200,food:{viande:5,viandec:3,baies:2},mount:'sol',ht:1.75,rad:.9,d:'Garde le camp la nuit, abat des arbres le jour. Monté, il porte aussi un tireur.'},
 aigle:{n:'Aigle',hp:58,dmg:11,rng:2,cd:1,sp:9,loot:{viande:1,peau:1},xp:30,size:.5,m:'assommer',bt:1,nid:1,tmax:46,food:{viande:17,viandec:10},vol:1,ht:.95,rad:.4,d:'Vole au-dessus de toi et signale ce qui rôde à 95 m. Au camp, il voit venir l\'ennemi de très loin.'},
 tortue:{n:'Tortue géante',hp:820,dmg:26,rng:3,cd:2.2,sp:3.1,arm:.35,prey:1,loot:{viande:10,peau:6},xp:80,size:1.9,m:'douceur',bt:1,nid:1,food:{baies:9},mount:'sol',nage:1,ht:1.75,rad:1.25,d:'Lente mais increvable : porte 100 kg, traverse l\'eau, et laisse la place à un tireur.'},
 pillard:{n:'Pillard',dur:1,hp:80,dmg:9,rng:2.1,cd:1.35,sp:4.9,agg:20,loot:{silex:2,bandage:1},xp:22,h:1},
 pillarda:{n:'Pillard archer',hp:58,dmg:8,rng:20,cd:2.3,sp:4.7,agg:26,loot:{fleche:4,silex:1},xp:22,h:1,k:'pillard'},
 chef:{n:'Chef pillard',hp:260,dmg:19,rng:2.6,cd:1.5,sp:4.9,agg:22,arm:.15,loot:{bronze:4,bandage:2,cuivre:4},xp:80,h:1,k:'pillard',size:1.15},
 minotaure:{n:'Le Minotaure',hp:2600,dmg:42,rng:4,cd:2,sp:6.4,agg:60,arm:.1,loot:{corne:1,bronze:20},xp:600,size:1.9,boss:1},
 elephant:{n:'Éléphant nain',hp:980,dmg:38,rng:3.2,cd:2,sp:5.6,arm:.15,prey:1,loot:{viande:16,peau:18},xp:120,size:1.9,m:'douceur',bt:1,nid:1,food:{baies:5,galette:12},mount:'sol',ht:2.5,rad:1.2,d:'Porte 180 kg sur son dos sans charrette. Monté, il couche les arbres et laisse place à un tireur.'},
 lion:{n:'Lion',hp:290,dmg:33,rng:2.6,cd:1.25,sp:7.4,agg:15,loot:{viande:8,peau:8},xp:85,size:1.1,m:'assommer',bt:1,nid:1,tmax:170,food:{viande:7,viandec:4},ht:1.35,rad:.7,d:'Le meilleur combattant parmi tes bêtes. La nuit, il garde le camp.'},
 bouquetin:{n:'Bouquetin',hp:95,dmg:0,sp:7.4,rng:0,cd:9,prey:1,loot:{viande:5,peau:2,fourrure:2},xp:20,size:.8,m:'douceur',bt:1,nid:1,food:{baies:22},ht:1.2,rad:.45,d:'Donne de la fourrure deux fois par jour.'},
 salamandre:{n:'Salamandre',hp:420,dmg:34,rng:2.9,cd:1.5,sp:5.8,arm:.2,agg:13,loot:{viande:4,charbon:5,soufre:3},xp:120,size:1.3,m:'assommer',bt:1,nid:1,tmax:210,food:{soufre:9,viande:4},ht:.95,rad:.9,feu:1,d:'Ses morsures brûlent. Près d\'elle, on n\'a jamais froid.'},
 talos:{n:'Talos',hp:7800,dmg:58,rng:5,cd:2.3,sp:4.6,agg:42,arm:.82,loot:{coeur:1,fer:20,obsi:10,bronze:12},xp:1100,size:2.6,boss:1},
 villageois:{n:'Habitant',hp:70,dmg:0,sp:5,rng:0,cd:9,xp:0,h:1,d:''},villageoise:{n:'Habitante',hp:70,dmg:0,sp:5,rng:0,cd:9,xp:0,h:1,d:''},
 chefh:{n:'Cheffe de Halia',hp:620,dmg:24,rng:2.8,cd:1.3,sp:5.2,arm:.2,xp:150,h:1,size:1.1,d:''},chefa:{n:'Chef d\'Aspis',hp:760,dmg:29,rng:2.8,cd:1.35,sp:5,arm:.35,xp:220,h:1,size:1.15,d:''},chefm:{n:'Chef de Métalla',hp:820,dmg:27,rng:2.6,cd:1.5,sp:4.7,arm:.25,xp:200,h:1,size:1.15,d:''},
 vipere:{n:'Vipère',hp:46,dmg:8,rng:1.8,cd:1.6,sp:4.7,agg:9,xp:20,loot:{ecaille:1,viande:1},size:.6,ven:2},
 ophion:{n:'Ophion',hp:1300,dmg:24,rng:4.3,cd:2,sp:4.3,agg:40,xp:400,loot:{ecaille:16,peau:6},size:5,boss:1,ven:3}
};
export const NODES={
 pin:{n:'Pin',t:'bois',hp:9,r:.45},olivier:{n:'Olivier',t:'bois',hp:7,r:.5},cypres:{n:'Cyprès',t:'bois',hp:7,r:.4},palmier:{n:'Palmier',t:'bois',hp:6,r:.35},
 rocher:{n:'Rocher',t:'pierre',hp:10,r:1.3,extra:['silex',.35]},veinec:{n:'Veine de cuivre',t:'cuivre',hp:9,r:1.2,ore:1,extra:['pierre',.5]},veinee:{n:"Veine d'étain",t:'etain',hp:8,r:1.2,ore:1,extra:['pierre',.5]},
 sapin:{n:'Sapin',t:'bois',hp:12,r:.45},mort:{n:'Arbre calciné',t:'bois',hp:5,r:.4,extra:['charbon',.6]},veinef:{n:'Veine de fer',t:'minfer',hp:12,r:1.2,ore:2,extra:['pierre',.4]},obsi:{n:'Obsidienne',t:'obsi',hp:9,r:1.2,ore:2,extra:['pierre',.3]},soufre:{n:'Soufre',t:'soufre',hp:7,r:1.2,ore:1,extra:['pierre',.4]},
 buisson:{n:'Buisson à baies',p:{baies:5,fibre:2}},herbe:{n:'Hautes herbes',p:{fibre:7}},fleur:{n:'Pavot',p:{pavot:2}},galet:{n:'Pierres au sol',p:{pierre:2,silex:1}},branche:{n:'Bois flotté',p:{bois:3}}
};
// plans de maisons : assemblage de pièces, posé d'un coup sous forme de chantiers
export const PIECES={};
// R : niveaux, chaque rangée va de gauche à droite, la première donne sur la rue. S : pièces particulières, clé niveau+colonne+rangée+côté (a avant, b arrière, g gauche, d droite)
const COTE={a:[0,-1],b:[0,1],g:[-1,0],d:[1,0]};
function plan(k,n,l,R,S,d,plus=[],trou=''){const L=[],h=R[0].length,w=R[0][0].length,X=i=>(i-(w-1)/2)*3,Z=j=>(j-(h-1)/2)*3,y=v=>v*3.04,la=(v,i,j)=>(R[v]?.[j]?.[i]??'.')!='.';
 const bord=(q,v,i,j,c)=>{const [a,b]=COTE[c];L.push({k:q,x:X(i)+a*1.5,y:y(v),z:Z(j)+b*1.5,r:a?1:0,f:a+b<0?1:0})};
 for(let v=0;v<R.length;v++)for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(la(v,i,j)){if(!v)L.push({k:'sol',x:X(i),y:0,z:Z(j),r:0});for(const c in COTE)if(!la(v,i+COTE[c][0],j+COTE[c][1]))bord(S[''+v+i+j+c]||'mur',v,i,j,c);
  if(trou!=''+v+i+j)L.push({k:'toit',x:X(i),y:y(v)+2.92,z:Z(j),r:0,i,j,pl:R[v+1]?1:0});if(R[v+1]&&!la(v+1,i,j))for(const c in COTE)if(!la(v,i+COTE[c][0],j+COTE[c][1]))bord('parapet',v+1,i,j,c)}
 for(const [q,x,z,r=0,yy]of plus)L.push({k:q,x,z,y:yy??0,r,lib:yy==null?1:0});
 fini(k,n,l,w,h,L,d)}
function fini(k,n,l,w,h,L,d){const c={};for(const s of L)for(const q in BUILDS[s.k].c)c[q]=(c[q]||0)+BUILDS[s.k].c[q];PIECES[k]={w,h,l:L};BUILDS[k]={n,c,l,hp:1,g:'plan',d}}
plan('maisonnette','Maisonnette',2,[['#','#']],{'000a':'porte'},'Deux lits, une porte : le bon début.',[['lit',-0.8,1.9,Math.PI,0],['lit',0.8,1.9,Math.PI,0]]);
plan('maison','Maison',2,[['##','##']],{'010a':'porte','001b':'fenetre','001g':'fenetre','010d':'fenetre'},'Trois lits et trois fenêtres. Quatre toits donnent une place de plus dans ta troupe.',[['lit',-2.25,1.9,Math.PI,0],['lit',-0.8,1.9,Math.PI,0],['lit',2.25,1.9,Math.PI,0]]);
plan('echoppe','Échoppe',3,[['##']],{'000a':'comptoir','010a':'porte','000b':'fenetre'},'Un comptoir ouvert sur la rue, et le lit du marchand.',[['lit',1.85,0.82,Math.PI/2,0]]);
plan('maisonangle',"Maison d'angle",3,[['#.','##']],{'000a':'fenetre','011a':'porte','001g':'fenetre','011d':'fenetre'},'En équerre, avec une treille devant la porte.',[['treille',1.5,-1.6],['lit',-2.25,1.9,Math.PI,0],['lit',-.8,1.9,Math.PI,0]]);
plan('maisonetage','Maison à étage',4,[['##','##'],['..','##']],{'010a':'porte','000a':'fenetre','010d':'fenetre','111a':'porte','101a':'fenetre','101g':'fenetre','111b':'fenetre','111d':'fenetre'},"Un escalier, une chambre et une terrasse au-dessus de la rue.",[['escalier',-1.5,1.5,Math.PI/2,0],['lit',.75,1.9,Math.PI,0],['lit',2.25,1.9,Math.PI,0],['lit',2.25,1.9,Math.PI,3.04]],'001');
plan('grandemaison','Grande maison',5,[['###','###']],{'010a':'porte','000a':'fenetre','020a':'fenetre','001b':'fenetre','021b':'fenetre'},'Quatre lits et de beaux volumes.',[['lit',-3.75,1.9,Math.PI,0],['lit',-2.3,1.9,Math.PI,0],['lit',2.3,1.9,Math.PI,0],['lit',3.75,1.9,Math.PI,0]]);
plan('maisoncour','Maison à cour',5,[['#.#','###']],{'011a':'porte','000a':'fenetre','020a':'fenetre','000d':'fenetre','020g':'fenetre','001b':'fenetre','021b':'fenetre'},'Deux ailes autour d\'une petite cour fleurie.',[['jarre',-.95,-.5],['jarre',.95,-.5],['lit',-3.75,-1.9,0,0],['lit',-2.3,-1.9,0,0],['lit',2.3,-1.9,0,0],['lit',3.75,-1.9,0,0]]);
fini('agora','Grand-place',4,4,4,[{k:'place',x:0,y:0,z:0,r:0,lib:1},{k:'fontaine',x:0,y:0,z:0,r:0,lib:1},...[[-4.6,1.6,1.9],[4.6,1.6,-1.9]].map(([x,z,r])=>({k:'etal',x,z,y:0,r,lib:1})),...[[-2.6,4.2,2.6],[2.6,4.2,-2.6]].map(([x,z,r])=>({k:'banc',x,z,y:0,r,lib:1})),...[[-4.6,-4.2],[4.6,-4.2],[0,6]].map(([x,z])=>({k:'vasque',x,z,y:0,r:0,lib:1}))],'Le cœur de la ville : pavés, fontaine, deux étals, bancs et vasques.');
// valeurs du troc
export const VAL={bois:1,pierre:1.2,fibre:.8,baies:1,silex:2,viande:3,pavot:3,peau:4.5,cuivre:4,etain:6,bandage:8,fleche:1.4,bronze:13};
// métiers et aptitudes de 1 à 3
export const METIERS={bat:'Bâtisseur',bois:'Bûcheron',pierre:'Carrier',minerai:'Mineur',cueil:'Cueilleur',ferme:'Fermier',cuis:'Cuisinier',forge:'Forgeron',art:'Artisan',chasse:'Chasseur',peche:'Pêcheur',trait:'Attelage',labour:'Laboureur',livre:'Livreur',garde:'Gardien'};
export const APT={frondeur:{peche:3,cueil:2,ferme:2,chasse:2,art:1,bois:1,pierre:1,bat:1},epeiste:{bois:2,peche:1,bat:2,forge:2,art:1,pierre:1,cueil:1,chasse:1},archer:{chasse:3,peche:2,cueil:2,cuis:2,art:2,bois:1,bat:1},hoplite:{bat:2,peche:2,pierre:2,minerai:2,forge:1,bois:1,cueil:1},cavalier:{chasse:3,bois:2,cueil:2,cuis:1,bat:1},pretresse:{ferme:3,peche:1,cuis:3,art:3,cueil:1,bat:1},centaure:{cueil:3,chasse:3,bois:2,bat:1},griffon:{livre:3,minerai:3,pierre:2},sanglier:{labour:2,cueil:2},loup:{garde:2,chasse:2},cheval:{trait:3},taureau:{labour:3,trait:2},ours:{garde:3,bois:3},aigle:{garde:2,livre:1},tortue:{trait:2},elephant:{trait:3,bois:2},lion:{garde:3,chasse:3},salamandre:{garde:3},cyclope:{bat:3,bois:3,pierre:3,minerai:3}};
// rangs du camp : à réunir, places gagnées, vitesse de travail
export const RANGS=[{n:'Campement',v:0},
 {n:'Hameau',v:.1,p:2,q:[['etendard',1],['feu',1],['coffre',1],['@hab',3]]},
 {n:'Village',v:.2,p:2,q:[['@mur',24],['etabli',1],['potager',1],['@lit',4],['@hab',5]]},
 {n:'Bourg',v:.35,p:3,q:[['@mur',60],['forge',1],['potager',2],['fontaine',1],['@rue',12],['@lit',7],['@hab',8]]},
 {n:'Cité',v:.5,p:4,q:[['@mur',120],['autel',1],['potager',4],['etal',2],['@rue',40],['@lit',10],['@hab',12]]}];
// potager : semence, récolte ; offrandes : niveau pour ouvrir, couleur, contenu, un lot au choix du sort
export const PLANTS={baies:{n:'Baies',g:4,q:26},pavot:{n:'Pavots',g:2,q:10},fibre:{n:'Fibres',g:6,q:45}};
export const OFFR=[
 {n:'Offrande de bronze',l:1,c:'#ffb648',xp:30,i:{bandage:3,viandec:4,baies:15},u:[{fibre:40},{peau:8},{silex:10,bois:20}]},
 {n:"Offrande d'argent",l:5,c:'#8fe0ff',xp:80,i:{bandage:3,bronze:5,cuivre:6,fleche:14},u:[{flechep:8},{peau:18},{etain:6}]},
 {n:"Offrande d'or",l:10,c:'#d39bff',xp:170,i:{bandage:5,bronze:12,etain:5,flechep:12},u:[{harnais:1},{bronze:8},{flechep:14}]}
];
// pelages : teinte appliquée au dessin (au-delà de 1, elle éclaircit), chance de le croiser ; seuls les petits ont ceux marqués « né »
export const ROBES=[{n:'',c:null},{n:'sombre',c:[.42,.42,.5],p:.13},{n:'roux',c:[1.25,.72,.42],p:.11},{n:'clair',c:[1.7,1.62,1.5],p:.08},{n:'doré',c:[2,1.45,.5],p:.025,r:1},
 {n:'d\'argent',c:[1.5,1.75,2.2],r:1,ne:1},{n:'d\'azur',c:[.6,1.05,1.9],r:1,ne:1},{n:'de braise',c:[1.75,.74,.5],r:1,ne:1}];
// dons innés d'une bête : ce que chaque point apporte
export const DONS={vie:['Vie',.05],force:['Dégâts',.05],vit:['Vitesse',.02]};
// qualité de l'équipement trouvé dans les offrandes
export const PALIER=[1,1.18,1.38,1.6],STUFF=[['hachep','piochep','lance','gourdin','fronde','torche'],['gourdin','fronde','arc','cuir','lance','hacheb','piocheb'],['epee','lanceb','hacheb','piocheb','arc','panoplie','gourdin','fronde']];
// selles : p, part des coups épargnée à la monture ; v, allure
export const SELLES=[{n:'Harnais',p:0,v:1},{n:'Selle cousue',c:{peau:24,fibre:40,bois:12},l:8,p:.2,v:1.06,d:'Tes montures encaissent 20 % de moins, et les plus grandes portent un tireur'},{n:'Selle renforcée',c:{peau:30,bois:20,bronze:10},l:11,p:.35,v:1.12,d:'Tes montures encaissent 35 % de moins et vont plus vite'},{n:'Selle de guerre',c:{peau:40,bronze:22,ecaille:6},l:14,p:.5,v:1.18,d:'Tes montures encaissent moitié moins et vont plus vite'}];
// premier compagnon proposé en début de partie
export const DEPART={frondeur:'Frappe de loin et étourdit : idéal pour assommer ta première créature.',epeiste:'Solide et rapide : le plus simple pour débuter.',archer:'Touche de très loin, mais tombe vite si on l\'approche.',hoplite:'Encaisse à ta place, lent mais très résistant.'};
export const BLESS={
 force:{n:'Souffle de guerre',d:'+25 % de dégâts pour toi et ta troupe',c:{viandec:8}},
 vigueur:{n:'Faveur des guérisseuses',d:'Ta vie remonte trois fois plus vite',c:{galette:6}},
 moisson:{n:'Mains généreuses',d:'+50 % de ressources récoltées',c:{baies:40}}
};
// Objectifs guidés ; f(G) renvoie [fait, total]
export const GOALS=[
 {t:'Ramasse des pierres et du bois flotté sur la plage',f:g=>[Math.min(g.st.got.bois|0,6)+Math.min(g.st.got.pierre|0,4),10],x:'Approche-toi et appuie sur {KeyE}'},
 {t:'Mets ton compagnon au travail',f:g=>[g.st.trav||g.st.solo?1:0,1],x:'{KeyJ} près de lui : il récolte et bâtit pour toi. {KeyJ} encore pour le rappeler'},
 {t:'Arrache des hautes herbes pour leurs fibres',f:g=>[g.st.got.fibre|0,20],x:'E sur les touffes hautes, dans les prés'},
 {t:'Fabrique une hache de pierre',f:g=>[g.st.made.hachep|0,1],x:'I ouvre le sac et la fabrication'},
 {t:'Bois au lac, au milieu de l\'île',f:g=>[g.st.drink|0,1],x:"Suis l'icône de goutte sur la boussole, puis E au bord de l'eau"},
 {t:'Construis un feu de camp',f:g=>[g.st.built.feu|0,1],x:'B ouvre les constructions'},
 {t:'Chasse et grille 3 viandes',f:g=>[g.st.made.viandec|0,3],x:'Chèvres dans les prés. Appuie sur {KeyE} devant le feu'},
 {t:'Pose une paillasse',f:g=>[g.st.built.paillasse|0,1],x:"Tu y reviendras si tu tombes au combat"},
 {t:'Ouvre une offrande tombée du ciel',f:g=>[g.st.off|0,1],x:'Une colonne de lumière la signale. Elle ne reste que quelques minutes'},
 {t:'Rallie un soldat errant',f:g=>[g.st.tamed|0,1],x:'Frondeurs et épéistes errent dans les prés : parle-leur avec E'},
 {t:'Apprivoise une bête',f:g=>[g.st.apv|0,1],x:'Le plus simple : une chèvre. Prends 6 baies, approche en marchant, puis {KeyE} trois fois'},
 {t:'Construis un établi',f:g=>[g.st.built.etabli|0,1],x:'Niveau 2 requis'},
 {t:'Dresse ton étendard',f:g=>[g.st.built.etendard|0,1],x:'Niveau 3. Le camp accueille plus de soldats, mais attire les pirates'},
 {t:'Fais de ton camp un hameau',f:g=>[g.st.cite|0,1],x:'Un étendard, un feu, un coffre et trois compagnons. Suis tes progrès dans l\'onglet Cité'},
 {t:'Pose le plan d\'une maison',f:g=>[g.st.plan|0,1],x:'B, puis Maisonnette. Tes bâtisseurs apportent les matériaux et la construisent'},
 {t:'Trace une rue pavée',f:g=>[Math.min(g.st.rue|0,5),5],x:'B, puis Rue pavée : clique le départ, puis chaque virage'},
 {t:'Construis une fontaine',f:g=>[g.st.built.fontaine|0,1],x:'Seule, ou avec le plan Grand-place'},
 {t:'Donne un lit à trois habitants',f:g=>[Math.min(g.st.lits|0,3),3],x:'Les plans de maisons en ont déjà. Un habitant bien reposé travaille plus vite'},
 {t:'Partage le repas du soir',f:g=>[Math.min(g.st.repas|0,3),3],x:'Mets de la viande grillée ou des baies dans un coffre : ils dînent avant la nuit'},
 {t:'Pêche trois poissons',f:g=>[Math.min(g.st.peche|0,3),3],x:'Fabrique une canne à pêche dans ton sac, prends-la en main face au lac ou à la mer. {Frappe} pour lancer, encore quand le bouchon plonge'},
 {t:'Sème un potager',f:g=>[g.st.sem|0,1],x:'Des vivres et du pavot sans courir les prés. {KeyE} pour semer et arroser'},
 {t:'Construis un poste de production',f:g=>[['scierie','carriere','plantation','mine','pecherie'].some(k=>g.st.built[k])?1:0,1],x:'Scierie, carrière, plantation ou mine. Un compagnon y travaille sans quitter le camp'},
 {t:'Garde tes vivres : bâtis un fumoir ou un cellier',f:g=>[(g.st.built.fumoir|0)+(g.st.built.cellier|0)?1:0,1],x:'Niveau 4. La viande crue se perd en quelques jours, jamais la viande fumée. Tes habitants s\'en occupent seuls'},
 {t:'Fais fabriquer un objet à l\'établi ou à la forge',f:g=>[g.st.cmd|0,1],x:'Ouvre l\'établi, touche « Commander ». Un artisan prend les matériaux dans les coffres'},
 {t:'Pose un piège autour de ton camp',f:g=>[(g.st.built.pieux|0)+(g.st.built.filet|0)?1:0,1],x:'Fosse à pieux ou filet, là où l\'ennemi passe. Dès le quatrième jour, des bêtes viennent rôder la nuit'},
 {t:'Fais naître un petit',f:g=>[g.st.nais|0,1],x:'Deux bêtes de la même espèce près d\'une mangeoire remplie : parle à l\'une d\'elles'},
 {t:'Mène ta troupe contre un camp de pillards et prends leur idole',f:g=>[g.st.got.idole|0,1],x:'G : suivez-moi. V : attaquez ma cible'},
 {t:'Assomme une créature et gagne sa confiance',f:g=>[g.st.beast|0,1],x:'Gourdin, fronde ou flèches au pavot, puis une réserve de nourriture'},
 {t:'Construis une forge et fonds du bronze',f:g=>[g.st.made.bronze|0,2],x:'Cuivre et étain se trouvent sur les hauteurs'},
 {t:'Observe une bête à la longue-vue',f:g=>[Math.min(g.st.obs|0,1),1],x:'Elle se fabrique à la forge. Prends-la en main et tiens {Frappe}'},
 {t:'Abats une bête légendaire et expose son trophée',f:g=>[Math.min(g.st.leg|0,1)+Math.min(g.st.expo|0,1),2],x:'Suis « Traces » sur la boussole. Le socle à trophée est dans Construire, Camp'},
 {t:'Confie un métier à une bête',f:g=>[(g.st.lab|0)+(g.st.char|0)+(g.st.livr|0)+(g.st.ronde|0)?1:0,1],x:'Ouvre la fiche d\'une bête, puis Métiers : le loup garde, le sanglier laboure, le cheval tire une charrette, le griffon livre'},
 {t:'Améliore ta selle',f:g=>[Math.min(g.st.selle|0,1),1],x:'Harnais en main, près de ton établi : la fiche d\'une monture propose de la coudre'},
 {t:"Trouve l'antre du serpent",f:g=>[g.st.antre|0,1],x:'Une porte à colonnes au pied de la montagne, au nord du lac. Emporte une torche et des bandages'},
 {t:'Affronte Ophion au fond de son antre',f:g=>[g.st.oph|0,1],x:'Niveau 8 conseillé. Ses écailles ne cèdent que près des flammes : allume les braseros'},
 {t:'Réunis les trois idoles',f:g=>[g.st.got.idole|0,3],x:'Un camp à l\'ouest, un à l\'est, un au nord'},
 {t:'Dépose les idoles au sanctuaire et bats le Minotaure',f:g=>[g.st.boss|0,1],x:'Au nord-est. Viens avec toute ta troupe'},
 {t:'Fais de ton camp une cité',f:g=>[g.st.cite|0,4],x:'Hameau, village, bourg, cité : tout est dans l\'onglet Cité'},
 {t:'Repousse trois attaques de nuit',f:g=>[Math.min(g.st.nuit|0,3),3],x:'Quand le cor sonne, une meute ou un cyclope approche du camp'},
 {t:'Tire dix traits à la baliste',f:g=>[Math.min(g.st.bal|0,10),10],x:'Elle perce deux ennemis d\'un coup, de très loin'},
 {t:'Construis un ponton au bord de la mer',f:g=>[g.st.built.ponton|0,1],x:'Une fumée monte à l\'ouest : une autre île. Le ponton est dans Construire, Mer, dès le niveau 8 : approche-toi de l\'eau, il se cale seul'},
 {t:'Mène ton bateau jusqu\'à la grande île',f:g=>[g.st.i2|0,1],x:'Embarque avec {KeyE}, puis cap à l\'ouest. Ceux qui te suivent montent à bord'},
 {t:'Éveille trois hermès sur Aithalia',f:g=>[Math.min(g.st.herm|0,3),3],x:'Ces bornes sont sur ta carte. Une fois éveillées, elles te transportent de l\'une à l\'autre'},
 {t:'Fonds du fer',f:g=>[Math.min(g.st.made.fer|0,1),1],x:'Le minerai se cache dans la neige et la cendre. Pioche de bronze en main, et du charbon pour la forge'},
 {t:'Couds un manteau de fourrure',f:g=>[g.st.made.manteau|0,1],x:'Bouquetins, loups et ours des neiges donnent leur fourrure. Sans lui, la montagne te gèle'},
 {t:'Libère les trois camps d\'Aithalia',f:g=>[Math.min(g.st.camp2|0,3),3],x:'Le rivage d\'abord, puis la steppe, et les glaces en dernier'},
 {t:'Affronte Talos à sa forge',f:g=>[g.st.talos|0,1],x:'Niveau 18 conseillé, au pied du volcan. Son bronze ne cède qu\'après ses grandes attaques : vise alors la cheville'},
 {t:'Parle au chef d\'un village grec',f:g=>[g.st.vilv|0,1],x:'Halia, au nord de la crique, est la plus proche. Le chef se tient près du feu'},
 {t:'Rends service à deux villages',f:g=>[Math.min(g.st.serv|0,2),2],x:'Une livraison, une chasse ou une escorte : demande au chef'},
 {t:'Signe une alliance, ou impose un tribut',f:g=>[(g.st.alli|0)+(g.st.vilp|0)?1:0,1],x:'60 de confiance pour s\'allier. Aspis et Métalla sont rivaux : aider l\'un fâche l\'autre'},
 {t:'Accoste dans une cité du large',f:g=>[Math.min(g.st.cit|0,1),1],x:'Emporia est droit au nord d\'Ophioussa, Drépane droit au sud. La boussole les montre dès que tu es en mer'},
 {t:'Gagne 300 drachmes au commerce',f:g=>[Math.min(g.st.dra|0,300),300],x:'Chaque cité paie cher ce qui lui manque. Vin, huile et pourpre d\'Emporia se vendent bien à Drépane'},
 {t:'Agrandis ton ponton',f:g=>[Math.min(g.st.port|0,1),1],x:'Ouvre-le avec {KeyE}. Au niveau 2, il abrite un deuxième bateau et les marchands viennent plus souvent'},
 {t:'Entre dans Drépane',f:g=>[g.st.drep|0,1],x:'Ses portes s\'ouvrent à 20 de confiance. Le maître du port, sur le quai, prend tes cadeaux et te confie des services'},
 {t:'Construis un bateau au chantier du ponton',f:g=>[Math.min(g.st.bats|0,1),1],x:'Barque rapide, voilier, navire marchand ou trière : ouvre ton ponton avec {KeyE}'},
 {t:'Envoie un convoi vendre à ta place',f:g=>[Math.min(g.st.conv|0,1),1],x:'Ouvre ton ponton, puis « Convoi » sur un bateau à quai : charge-le, choisis la cité, donne-lui une escorte'},
 {t:'Envoie une équipe en expédition',f:g=>[Math.min(g.st.exp|0,1),1],x:'Ouvre ton ponton, puis « Expédition » sur un bateau à quai : choisis le lieu, l\'équipe, et prévois des repas'},
 {t:'Nomme un intendant sur l\'autre île',f:g=>[g.st.int|0,1],x:'Il faut un coffre et un compagnon là-bas. Puis onglet Cité, « Deuxième camp »'},
 {t:'Coule ou capture un navire pirate',f:g=>[Math.min(g.st.pir|0,1),1],x:'Ils rôdent autour d\'Ophioussa. {Frappe} pour tirer, fonce dessus pour l\'éperonner, ou aborde-les'},
 {t:'Prends la mer à bord d\'une trière',f:g=>[g.st.trin|0,1],x:'Elle se construit à un ponton de niveau 3. Sa baliste perce les coques de loin'},
 {t:'La mer et ses îles sont à toi. Continue à agrandir ton camp !',f:g=>[0,1],x:'',end:1}
];
