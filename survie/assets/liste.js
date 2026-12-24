// Images fournies (générées à part). Ajouter ici le nom du fichier dès qu'il est dans assets/ ; sinon le jeu dessine un remplacement.
// Sols possibles : sable, herbe, roche, terre
export const TEX={sable:'sable.jpg',herbe:'herbe.jpg'};
// Portraits et icônes découpés : identifiant (voir src/data.js) -> fichier
export const PORTRAIT=Object.fromEntries('frondeur epeiste archer hoplite cavalier centaure griffon cyclope'.split(' ').map(k=>[k,`p_${k}.webp`]));
export const ICON={};
