// Données du jeu : objets, recettes, constructions, unités, objectifs.
export const DAY=720; // secondes pour une journée complète
export const ITEMS={
 bois:{n:'Bois',w:.5},pierre:{n:'Pierre',w:.5},silex:{n:'Silex',w:.2},fibre:{n:'Fibres',w:.05},peau:{n:'Peau',w:.2},
 pavot:{n:'Pavot',w:.05,d:'Endort les créatures. Glissé dans une offrande, il prolonge leur sommeil.'},
 cuivre:{n:'Cuivre',w:.6},etain:{n:'Étain',w:.6},bronze:{n:'Bronze',w:.8},
 baies:{n:'Baies',w:.1,eat:{f:6,s:4}},viande:{n:'Viande crue',w:.3,eat:{f:9,h:-4}},viandec:{n:'Viande grillée',w:.25,eat:{f:32,h:4}},
 galette:{n:'Galette aux baies',w:.2,eat:{f:22,s:8,h:8}},bandage:{n:'Bandage',w:.1,eat:{h:35},d:'Rend 35 points de vie. Sert aussi à relever un allié à terre.'},
 outre:{n:'Outre',w:.4,d:"Se remplit toute seule quand tu bois au lac. 4 gorgées."},
 idole:{n:'Idole volée',w:1,d:"Les pillards en gardent une dans chacun de leurs trois camps. Il en faut trois au sanctuaire."},
 corne:{n:'Corne du Minotaure',w:2,d:'La preuve de ta victoire.'},
 harnais:{n:'Harnais',w:2,d:'Permet de monter un griffon ou un cyclope rallié.'},
 balle:{n:'Balles de fronde',w:.03},fleche:{n:'Flèches',w:.04},flechep:{n:'Flèches au pavot',w:.04},
 hachep:{n:'Hache de pierre',w:1.5,t:{dmg:13,cd:.62,bois:3,pierre:.5}},piochep:{n:'Pioche de pierre',w:1.5,t:{dmg:10,cd:.68,bois:.7,pierre:3}},
 hacheb:{n:'Hache de bronze',w:2,t:{dmg:24,cd:.55,bois:6,pierre:1}},piocheb:{n:'Pioche de bronze',w:2,t:{dmg:18,cd:.6,bois:1,pierre:6}},
 lance:{n:'Lance de bois',w:1.4,t:{dmg:20,cd:.75,r:3.5}},gourdin:{n:'Gourdin',w:1.6,t:{dmg:6,tor:24,cd:.75},d:'Frappe pour assommer plutôt que pour tuer.'},
 epee:{n:'Épée de bronze',w:1.8,t:{dmg:36,cd:.5}},lanceb:{n:'Lance de bronze',w:2,t:{dmg:42,cd:.75,r:3.8}},
 fronde:{n:'Fronde',w:.4,t:{shot:['balle'],dmg:13,tor:12,cd:.85,v:38}},arc:{n:'Arc',w:1,t:{shot:['flechep','fleche'],dmg:30,cd:.95,v:55},d:"Tire d'abord les flèches au pavot si tu en as."},
 torche:{n:'Torche',w:.6,t:{dmg:9,cd:.7,light:1},d:'Éclaire la nuit et tient les loups à distance.'},
 cuir:{n:'Tenue de cuir',w:4,arm:.15,d:'Réduit les dégâts de 15 %. Tient chaud la nuit et sur les hauteurs.'},panoplie:{n:'Panoplie de bronze',w:9,arm:.38,d:'Réduit les dégâts de 38 %. Étouffante en plein soleil, peu utile contre le froid.'}
};
// st : poste nécessaire (main, feu, etabli, forge) ; l : niveau
export const RECIPES=[
 {o:'hachep',c:{bois:4,pierre:3,fibre:6},l:1},{o:'piochep',c:{bois:4,pierre:4,fibre:6},l:1},{o:'gourdin',c:{bois:8,fibre:4},l:1},
 {o:'lance',c:{bois:8,silex:2,fibre:6},l:1},{o:'torche',c:{bois:3,fibre:6},l:1},{o:'bandage',q:2,c:{fibre:16},l:1},
 {o:'fronde',c:{fibre:20,peau:2},l:2},{o:'balle',q:12,c:{pierre:3},l:2},{o:'outre',c:{peau:5,fibre:10},l:2},
 {o:'viandec',c:{viande:1},l:1,st:'feu'},{o:'galette',c:{baies:8,fibre:4},l:2,st:'feu'},
 {o:'cuir',c:{peau:14,fibre:30},l:3,st:'etabli'},{o:'arc',c:{bois:18,fibre:30,peau:4},l:4,st:'etabli'},{o:'fleche',q:8,c:{bois:3,silex:2,fibre:4},l:4,st:'etabli'},
 {o:'flechep',q:4,c:{fleche:4,pavot:3},l:5,st:'etabli'},{o:'harnais',c:{peau:25,fibre:50,bronze:4},l:6,st:'etabli'},
 {o:'bronze',q:2,c:{cuivre:3,etain:1,bois:4},l:5,st:'forge'},{o:'hacheb',c:{bronze:5,bois:6},l:5,st:'forge'},{o:'piocheb',c:{bronze:5,bois:6},l:5,st:'forge'},
 {o:'epee',c:{bronze:8,bois:3,peau:2},l:6,st:'forge'},{o:'lanceb',c:{bronze:7,bois:12},l:7,st:'forge'},{o:'panoplie',c:{bronze:20,peau:10,fibre:20},l:8,st:'forge'}
];
// g : place sur la grille (sol, bord, toit) ; hp ; r : rayon de collision pour les objets libres
export const BUILDS={
 feu:{n:'Feu de camp',c:{bois:8,pierre:6},l:1,hp:120,r:.7,d:'Griller la viande, éclairer, éloigner les loups.'},
 paillasse:{n:'Paillasse',c:{fibre:30,bois:6},l:1,hp:80,r:0,d:'Tu y reviens après une défaite. Permet de dormir la nuit.'},
 coffre:{n:'Coffre',c:{bois:24,fibre:6},l:2,hp:200,r:.8,d:'Range tes affaires. Tes récolteurs y déposent leur butin.'},
 etabli:{n:'Établi',c:{bois:30,pierre:14,peau:3},l:2,hp:260,r:1.1,d:'Cuir, arc, flèches et harnais.'},
 etendard:{n:'Étendard',c:{bois:12,peau:4,fibre:12},l:3,hp:500,r:.5,d:"Le cœur du camp : +2 places dans ta troupe. Attire aussi les pirates, tous les deux jours."},
 tente:{n:'Tente',c:{bois:20,peau:12,fibre:20},l:4,hp:260,r:1.6,d:'+2 places dans ta troupe (4 tentes au plus).'},
 forge:{n:'Forge',c:{pierre:50,bois:20,peau:6},l:5,hp:500,r:1.3,d:'Fond le cuivre et l\'étain en bronze.'},
 autel:{n:'Autel',c:{pierre:40,bois:10,baies:20},l:5,hp:500,r:1.1,d:'Offre des vivres pour obtenir une bénédiction d\'une journée.'},
 sol:{n:'Plancher',c:{bois:10,pierre:4},l:2,hp:400,g:'sol'},mur:{n:'Mur',c:{bois:12,fibre:4},l:2,hp:450,g:'bord'},porte:{n:'Porte',c:{bois:14,fibre:6},l:2,hp:350,g:'bord'},fenetre:{n:'Fenêtre',c:{bois:12,fibre:6},l:3,hp:380,g:'bord',d:'Un mur ajouré : tes flèches passent, pas les pillards.'},
 toit:{n:'Toit',c:{bois:12,fibre:10},l:3,hp:300,g:'toit',d:'Les cases voisines se raccordent. Bâtis dessus et il devient un étage.'},palissade:{n:'Palissade',c:{bois:16},l:3,hp:700,g:'bord'},
 escalier:{n:'Escalier',c:{bois:18,fibre:4},l:3,hp:380,g:'marche',d:"Se pose sur un plancher et mène à l'étage. Le toit voisin devient une terrasse."},
 potager:{n:'Potager',c:{bois:16,pierre:6,fibre:10},l:3,hp:160,r:1.25,d:'Baies, pavots ou fibres poussent ici. À arroser avec ton outre.'},
 tour:{n:'Plateforme de guet',c:{bois:45,fibre:20},l:6,hp:900,g:'sol',d:'Un poste élevé avec une rampe. Tes tireurs y voient plus loin.'}
};
delete BUILDS.tour;
// m : façon de rallier (don, duel, epreuve, assommer)
export const U={
 frondeur:{n:'Frondeur',hp:80,dmg:10,rng:18,cd:1.7,sp:5.4,m:'don',need:{baies:12,viandec:3},xp:25,h:1,d:'Harcèle de loin, étourdit les créatures.',tor:5},
 epeiste:{n:'Épéiste',hp:140,dmg:16,rng:2.1,cd:1.1,sp:5.6,m:'duel',xp:35,h:1,d:'Bon combattant à tout faire.'},
 archer:{n:'Archer',hp:90,dmg:16,rng:26,cd:2,sp:5.3,m:'don',need:{peau:8,fleche:8,viandec:4},xp:35,h:1,d:'La plus longue portée de ta troupe.'},
 hoplite:{n:'Hoplite',hp:210,dmg:19,rng:2.7,cd:1.4,sp:4.8,arm:.3,m:'duel',xp:50,h:1,d:'Encaisse à ta place, bouclier en avant.'},
 cavalier:{n:'Cavalier',hp:200,dmg:24,rng:2.9,cd:1.3,sp:9,m:'epreuve',q:{k:'loup',n:4,t:'Tuer 4 loups'},xp:55,h:1,horse:1,d:'Rapide, il rattrape les fuyards.'},
 pretresse:{n:'Prêtresse',hp:95,dmg:7,rng:14,cd:2.4,sp:5.2,m:'epreuve',q:{k:'pillard',n:6,t:'Vaincre 6 pillards'},xp:55,h:1,heal:9,d:'Soigne la troupe et relève les alliés à terre.'},
 centaure:{n:'Centaure',hp:240,dmg:22,rng:22,cd:1.8,sp:8.6,m:'assommer',tor:0,tmax:110,food:{baies:5,galette:13},xp:70,shy:1,d:'Archer au galop. Attaque si tu le frappes.',size:1.1},
 griffon:{n:'Griffon',hp:270,dmg:30,rng:3,cd:1.3,sp:9.5,m:'assommer',tmax:150,food:{viande:7,viandec:4},xp:100,mount:'air',d:'Avec un harnais, il te porte dans les airs.',size:1.3},
 cyclope:{n:'Cyclope',hp:640,dmg:55,rng:4.2,cd:2.5,sp:4.6,m:'assommer',tmax:260,food:{viandec:7,viande:3},xp:160,mount:'sol',agg:15,d:'Avec un harnais, il abat les arbres et les murs pour toi.',size:2},
 chevre:{n:'Chèvre',hp:38,dmg:0,sp:6,rng:0,cd:9,prey:1,loot:{viande:3,peau:2},xp:8,size:.7},
 sanglier:{n:'Sanglier',hp:85,dmg:12,rng:1.9,cd:1.3,sp:6.2,loot:{viande:5,peau:4},xp:18,size:.8},
 loup:{n:'Loup',hp:62,dmg:10,rng:1.9,cd:1.15,sp:7,agg:17,loot:{viande:2,peau:3},xp:18,size:.7},
 pillard:{n:'Pillard',hp:80,dmg:9,rng:2.1,cd:1.35,sp:4.9,agg:20,loot:{silex:2,bandage:1},xp:22,h:1},
 pillarda:{n:'Pillard archer',hp:58,dmg:8,rng:20,cd:2.3,sp:4.7,agg:26,loot:{fleche:4,silex:1},xp:22,h:1,k:'pillard'},
 chef:{n:'Chef pillard',hp:260,dmg:19,rng:2.6,cd:1.5,sp:4.9,agg:22,arm:.15,loot:{bronze:4,bandage:2,cuivre:4},xp:80,h:1,k:'pillard',size:1.15},
 minotaure:{n:'Le Minotaure',hp:2600,dmg:42,rng:4,cd:2,sp:6.4,agg:60,arm:.1,loot:{corne:1,bronze:20},xp:600,size:1.9,boss:1}
};
export const NODES={
 pin:{n:'Pin',t:'bois',hp:9,r:.45},olivier:{n:'Olivier',t:'bois',hp:7,r:.5},cypres:{n:'Cyprès',t:'bois',hp:7,r:.4},palmier:{n:'Palmier',t:'bois',hp:6,r:.35},
 rocher:{n:'Rocher',t:'pierre',hp:10,r:1.3,extra:['silex',.35]},veinec:{n:'Veine de cuivre',t:'cuivre',hp:9,r:1.2,ore:1,extra:['pierre',.5]},veinee:{n:"Veine d'étain",t:'etain',hp:8,r:1.2,ore:1,extra:['pierre',.5]},
 buisson:{n:'Buisson à baies',p:{baies:5,fibre:2}},herbe:{n:'Hautes herbes',p:{fibre:7}},fleur:{n:'Pavot',p:{pavot:2}},galet:{n:'Pierres au sol',p:{pierre:2,silex:1}},branche:{n:'Bois flotté',p:{bois:3}}
};
// plans de maisons : assemblage de pièces, posé d'un coup sous forme de chantiers
export const PIECES={};
function maison(k,n,w,h,l,fen,d){const L=[],X=i=>(i-(w-1)/2)*3,Z=j=>(j-(h-1)/2)*3;for(let i=0;i<w;i++)for(let j=0;j<h;j++)L.push({k:'sol',x:X(i),y:0,z:Z(j),r:0},{k:'toit',x:X(i),y:2.92,z:Z(j),r:0,i,j});
 for(let i=0;i<w;i++)L.push({k:i==(w>>1)?'porte':'mur',x:X(i),y:0,z:-h*1.5,r:0},{k:fen&&i==0?'fenetre':'mur',x:X(i),y:0,z:h*1.5,r:0});for(let j=0;j<h;j++)L.push({k:fen&&j==h-1?'fenetre':'mur',x:-w*1.5,y:0,z:Z(j),r:1},{k:fen&&j==0?'fenetre':'mur',x:w*1.5,y:0,z:Z(j),r:1});
 const c={};for(const s of L)for(const q in BUILDS[s.k].c)c[q]=(c[q]||0)+BUILDS[s.k].c[q];PIECES[k]={w,h,l:L};BUILDS[k]={n,c,l,hp:1,g:'plan',d}}
maison('maisonnette','Maisonnette',1,2,2,0,'Un plan complet, que tes bâtisseurs réalisent pièce par pièce.');
maison('maison','Maison',2,2,3,1,'Quatre cases et trois fenêtres. Quatre toits logent un habitant de plus.');
maison('grandemaison','Grande maison',3,2,5,1,'Pour donner des airs de ville à ton camp.');
// métiers et aptitudes de 1 à 3
export const METIERS={bat:'Bâtisseur',bois:'Bûcheron',pierre:'Carrier',minerai:'Mineur',cueil:'Cueilleur',ferme:'Fermier',cuis:'Cuisinier',forge:'Forgeron'};
export const APT={frondeur:{cueil:2,ferme:2,bois:1,pierre:1,bat:1},epeiste:{bois:2,bat:2,pierre:1,cueil:1,forge:2},archer:{cueil:2,cuis:2,bois:1,bat:1},hoplite:{bat:2,pierre:2,minerai:2,bois:1,cueil:1},cavalier:{bois:2,cueil:2,cuis:1,bat:1},pretresse:{ferme:3,cuis:3,cueil:1,bat:1},centaure:{cueil:3,bois:2,bat:1},griffon:{minerai:3,pierre:2},cyclope:{bat:3,bois:3,pierre:3,minerai:3}};
// rangs du camp : à réunir, places gagnées, vitesse de travail
export const RANGS=[{n:'Campement',v:0},
 {n:'Hameau',v:.1,p:2,q:[['etendard',1],['feu',1],['coffre',1],['@hab',3]]},
 {n:'Village',v:.2,p:2,q:[['@mur',24],['etabli',1],['potager',1],['@hab',5]]},
 {n:'Bourg',v:.35,p:3,q:[['@mur',60],['forge',1],['potager',2],['coffre',2],['@hab',8]]},
 {n:'Cité',v:.5,p:4,q:[['@mur',120],['autel',1],['potager',4],['palissade',12],['@hab',12]]}];
// potager : semence, récolte ; offrandes : niveau pour ouvrir, couleur, contenu, un lot au choix du sort
export const PLANTS={baies:{n:'Baies',g:4,q:26},pavot:{n:'Pavots',g:2,q:10},fibre:{n:'Fibres',g:6,q:45}};
export const OFFR=[
 {n:'Offrande de bronze',l:1,c:'#ffb648',xp:30,i:{bandage:3,viandec:4,baies:15},u:[{fibre:40},{peau:8},{silex:10,bois:20}]},
 {n:"Offrande d'argent",l:5,c:'#8fe0ff',xp:80,i:{bandage:3,bronze:5,cuivre:6,fleche:14},u:[{flechep:8},{peau:18},{etain:6}]},
 {n:"Offrande d'or",l:10,c:'#d39bff',xp:170,i:{bandage:5,bronze:12,etain:5,flechep:12},u:[{epee:1},{lanceb:1},{hacheb:1},{piocheb:1},{harnais:1}]}
];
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
 {t:'Construis un établi',f:g=>[g.st.built.etabli|0,1],x:'Niveau 2 requis'},
 {t:'Dresse ton étendard',f:g=>[g.st.built.etendard|0,1],x:'Niveau 3. Le camp accueille plus de soldats, mais attire les pirates'},
 {t:'Fais de ton camp un hameau',f:g=>[g.st.cite|0,1],x:'Un étendard, un feu, un coffre et trois compagnons. Suis tes progrès dans l\'onglet Cité'},
 {t:'Pose le plan d\'une maison',f:g=>[g.st.plan|0,1],x:'B, puis Maisonnette. Tes bâtisseurs apportent les matériaux et la construisent'},
 {t:'Sème un potager',f:g=>[g.st.sem|0,1],x:'Des vivres et du pavot sans courir les prés. {KeyE} pour semer et arroser'},
 {t:'Mène ta troupe contre un camp de pillards et prends leur idole',f:g=>[g.st.got.idole|0,1],x:'G : suivez-moi. V : attaquez ma cible'},
 {t:'Assomme une créature et gagne sa confiance',f:g=>[g.st.beast|0,1],x:'Gourdin, fronde ou flèches au pavot, puis offrandes'},
 {t:'Construis une forge et fonds du bronze',f:g=>[g.st.made.bronze|0,2],x:'Cuivre et étain se trouvent sur les hauteurs'},
 {t:'Réunis les trois idoles',f:g=>[g.st.got.idole|0,3],x:'Un camp à l\'ouest, un à l\'est, un au nord'},
 {t:'Dépose les idoles au sanctuaire et bats le Minotaure',f:g=>[g.st.boss|0,1],x:'Au nord-est. Viens avec toute ta troupe'},
 {t:'Fais de ton camp une cité',f:g=>[g.st.cite|0,4],x:'Hameau, village, bourg, cité : tout est dans l\'onglet Cité'},
 {t:"L'île est à toi. Continue à agrandir ton camp !",f:g=>[0,1],x:'',end:1}
];
