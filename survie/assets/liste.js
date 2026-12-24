// Images fournies (générées à part). Ajouter ici le nom du fichier dès qu'il est dans assets/ ; sinon le jeu dessine un remplacement.
// Sols possibles : sable, herbe, roche, terre
export const TEX={sable:'sable.jpg',herbe:'pre.jpg',roche:'roche.jpg',terre:'terre.jpg',foret:'foret.jpg',vagues:'vagues.jpg',paves:'paves.jpg'};
// Portraits et icônes découpés : identifiant (voir src/data.js) -> fichier
export const PORTRAIT=Object.fromEntries('frondeur epeiste archer hoplite cavalier centaure griffon cyclope pretresse pillard pillarda chef minotaure chevre sanglier loup'.split(' ').map(k=>[k,`p_${k}.webp`]));
export const ICON={};

// personnages détaillés : clé du jeu -> {m: modèle m_<nom>.js, t: texture, ht: taille en mètres}
export const PERSO={joueur:{},joueur_cuir:{m:'joueur',t:'m_joueur_cuir.jpg'},hoplite:{ht:2.1},joueur_bronze:{m:'hoplite',t:'m_joueur_bronze.jpg',ht:2.1},
 frondeur:{ht:1.78},epeiste:{ht:1.86},archer:{ht:1.86},pillard:{ht:1.9},pillarda:{m:'archer',t:'m_pillarda.jpg',ht:1.84},chef:{m:'hoplite',t:'m_chef.jpg',ht:2.2}};
