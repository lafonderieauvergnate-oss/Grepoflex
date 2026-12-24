# Ophioussa : visuels à générer

Tout le jeu fonctionne sans ces images : chacune remplace un dessin provisoire. Déposer le fichier dans `assets/` et l'inscrire dans `assets/liste.js`.

## 1. Texture de roche (carré, 2K) — ✅ intégré (v0.2)
> Seamless tileable texture, top-down view, weathered Greek limestone cliff rock, warm light grey with subtle ochre veins and fine cracks, hand-painted game texture, even diffuse lighting, no shadows, no vegetation, no text, edges match perfectly on all sides.

## 2. Texture de terre (carré, 2K) — ✅ intégré (v0.2)
> Seamless tileable texture, top-down view, dry Mediterranean packed earth path, light brown, small pebbles and a few dry pine needles, hand-painted game texture, even diffuse lighting, no shadows, no text, edges match perfectly on all sides.

## 3. Portraits manquants (16:9, grille 4 × 2), joindre un portrait existant (`assets/p_hoplite.webp`) comme référence de style — ✅ intégré (v0.2)
> Sheet of 8 square character portraits in a 4 by 2 grid, equal size, clear white gaps between them, same painted ancient Greek style and same golden border as the reference image. Row 1: young priestess in white robe with a golden diadem; bandit swordsman with a dark red headband; hooded bandit archer; bandit chief with a black crested bronze helmet. Row 2: a minotaur with golden shoulder armour and a double axe; a white mountain goat; a wild boar; a grey wolf with yellow eyes. No text.

## 4. Planches de référence pour de vrais modèles 3D (16:9, une par personnage)
> Character turnaround sheet for a 3D game model: ancient Greek hoplite, bronze helmet with red crest, bronze cuirass, red tunic, sandals. Exactly three full-body views side by side: front, right side, back. Neutral A-pose, arms slightly away from the body, empty hands, no weapon, no shield. Same height and proportions in all views, stylized game proportions, clean flat lighting, plain white background, no text.

Changer la description pour : naufragé (tunique turquoise, bandoulière claire), frondeur, épéiste, archer à capuche verte, prêtresse, pillard, cyclope, minotaure, griffon, centaure.

## Décor (intégré, v0.5)

Les étages tuiles, maçonnerie et enduit de `matieres.jpg` sont calculés par `outils/tuile.py` (à relancer après `matieres.py`). Images générées puis préparées par `outils/matieres.py` : `flore.webp` (feuillages, herbes, fleurs, palmes détourés), `matieres.jpg` (bois, pierre, bronze, cuir, toile, poil, chaume, marbre, silex), `ecorce_pin.jpg`, `ecorce_olivier.jpg`, `foret.jpg`, `pre.jpg`. `vagues.jpg` est calculée par le script.

## Soldats détaillés (intégrés, v0.6)

Frondeur, épéiste, archer, pillard : image en T, modèle 3D 8 000 faces, squelette, puis `outils/convertir.py` (paumes `avant`, sauf le pillard : `bas`). L'archer pillard et le chef pillard sont les modèles de l'archer et de l'hoplite reteints par `outils/teinte.py`.
