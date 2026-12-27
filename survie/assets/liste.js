// Images fournies (générées à part). Ajouter ici le nom du fichier dès qu'il est dans assets/ ; sinon le jeu dessine un remplacement.
// Sols possibles : sable, herbe, roche, terre
export const TEX={sable:'sable.webp',herbe:'pre.jpg',roche:'roche.webp',terre:'terre.webp',foret:'foret.jpg',vagues:'vagues.jpg',paves:'paves.jpg'};
// Portraits et icônes découpés : identifiant (voir src/data.js) -> fichier
export const PORTRAIT=Object.fromEntries('frondeur epeiste archer hoplite cavalier centaure griffon cyclope pretresse pillard pillarda chef minotaure chevre sanglier loup'.split(' ').map(k=>[k,`p_${k}.webp`]));
export const ICON={};

// personnages détaillés : clé du jeu -> {m: modèle m_<nom>.js, t: texture, ht: taille en mètres}
export const PERSO={joueur:{},joueur_cuir:{m:'joueur',r:{tissu:'#9c5f30',blanc:'#d9b98a'}},joueur_lin:{m:'joueur',r:{tissu:'#f0e6cd',blanc:'#d8ab4a'}},joueur_fourrure:{m:'joueur',r:{tissu:'#6d5038',blanc:'#cfc0a6',poil:1},col:1},
 joueur_ecaille:{m:'hoplite',t:'m_joueur_bronze.webp',ht:2.1,r:{metal:'#4f9a6a',tissu:'#7a4a2a',ecaille:1}},joueur_fer:{m:'hoplite',t:'m_joueur_bronze.webp',ht:2.1,r:{metal:'#aab6c2',tissu:'#7d2a2a'}},hoplite:{ht:2.1},joueur_bronze:{m:'hoplite',t:'m_joueur_bronze.webp',ht:2.1},
 frondeur:{ht:1.78},epeiste:{ht:1.86},archer:{ht:1.86},pillard:{ht:1.9},pillarda:{m:'archer',t:'m_pillarda.webp',ht:1.84},chef:{m:'hoplite',t:'m_chef.webp',ht:2.2},
 cavalier:{m:'hoplite',t:'m_cavalier.webp',ht:2.05},pretresse:{ht:1.76},villageois:{m:'frondeur',ht:1.76,c:'#cfd6c4'},villageoise:{m:'pretresse',ht:1.7,c:'#e8c49a'},chefh:{m:'pretresse',ht:1.84,c:'#7fd0dc'},chefa:{m:'hoplite',t:'m_chef.webp',ht:2.2,c:'#ffb49a'},chefm:{m:'epeiste',ht:2.05,c:'#e8c070'},
 cyclope:{ht:2.02},minotaure:{ht:2.2}};

// bêtes détaillées (outils/bete.py) : ht = hauteur du modèle en mètres, mord = façon d'attaquer, plat = part de la hauteur perdue une fois couchée sur le flanc
export const BETE={loup:{ht:1.2,mord:'croc'},sanglier:{ht:1.12,mord:'defense',broute:.3},chevre:{ht:1.32,mord:'defense',broute:.42},cheval:{ht:2.25,mord:'croc',broute:.42},centaure:{ht:2.65,mord:'arc',buste:1,plat:.5},griffon:{ht:1.95,mord:'griffe',plat:.42}};
// lieux de l'île (outils/decor.py) : ht = hauteur en mètres
export const LIEU={tentep:{ht:3.5},epave:{ht:4.6,pen:.2,enf:.7},barque:{ht:3.7,enf:.5},ruine:{m:'colonne',ht:4.3},statue:{ht:4.1},socle:{m:'autelsanc',ht:2.5}};
