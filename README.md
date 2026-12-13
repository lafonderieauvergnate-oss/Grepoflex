# Thalassa

Jeu de stratégie solo pour navigateur PC, dans la Grèce antique.

Développez plusieurs cités, formez armées et flottes, puis pillez, espionnez, commercez et négociez avec 30 dirigeants bots qui jouent en temps réel.

## Jouer
Ouvrez `index.html` dans un navigateur, ou activez GitHub Pages (Settings → Pages → branche `main`, dossier `/`).

- **Pause** : bouton en haut à droite ou barre Espace. Le monde ne tourne que lorsque le jeu est ouvert et non en pause.
- **Vitesse** x1 à x10 et **difficulté** Facile, Normal ou Difficile, à choisir en début de partie.
- La partie est enregistrée dans le navigateur (localStorage). Le monde est sans fin.

## Fichiers
- `engine.js` : règles, monde, combats, IA des bots, diplomatie
- `art.js` : illustrations SVG (cité, carte)
- `ui.js` : interface
- `index.html` : mise en page et styles
