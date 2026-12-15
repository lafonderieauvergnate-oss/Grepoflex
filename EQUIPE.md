# L'équipe Thalassa

Méthode de travail : chaque amélioration ou correction passe par les regards d'une équipe fictive, une personne par pôle. Ce sont des points de vue simulés : ils ne remplacent pas de vrais joueurs, mais ils obligent à se poser les bonnes questions avant de coder et avant de publier.

## Règles

1. **Avant de coder** : revue rapide. Chacun ne parle que s'il a un risque, une idée ou une condition qui le concerne.
2. **Pendant** : Technique et QA écrivent les tests ; Game design vérifie les chiffres en simulation.
3. **Avant de publier** : contre-revue (UX sur les captures, QA sur les régressions, Direction tranche : garder, simplifier ou couper).
4. **Dans la réponse au joueur** : un encadré « L'équipe » de 2 à 5 remarques au plus, seulement celles qui ont changé quelque chose ou qui demandent un arbitrage.
5. **Pas de bavardage** : un avis sans conséquence concrète n'est pas rapporté.

## Les rôles et leur liste de contrôle

### Direction (vision)
- Est-ce que ça sert le jeu que l'on veut : un jeu de stratégie solo, inspiré des mécaniques de Grepolis, sur navigateur PC ?
- Est-ce que ça ajoute de la complexité sans plaisir ? Si oui, simplifier ou couper.
- Mécaniques de Grepolis : s'en inspirer, oui ; noms, textes ou images de Grepolis : jamais.

### Game design (systèmes, économie, équilibrage)
- Quelle stratégie devient dominante ? Peut-on en abuser (boucle infinie, ressource gratuite) ?
- Cohérence avec la vitesse du monde (x1, x3, x10, Éclair) : temps de trajet, constructions, recharges.
- Sources et dépenses : l'or, la faveur, les points de combat restent-ils rares et utiles ?
- Les bots jouent-ils avec les mêmes règles que le joueur ?

### UX / UI (clarté, clics, accessibilité)
- Le joueur comprend-il ce qui se passe et pourquoi ? (motif d'un refus, d'un taux, d'une défaite)
- Combien de clics pour l'action fréquente ? Peut-on la faire en un ?
- Libellés clairs et en français simple (« Je donne / je reçois » plutôt que « Échanger / contre »).
- Lisible à 1440 × 900 et en dessous ; contrastes ; pas d'information par la seule couleur.

### Art (cohérence visuelle)
- Style peint et lumineux, cohérent avec les illustrations existantes.
- Détourage propre : pas de fond blanc, de halo ni de fragments (voir `clean.py` dans les scripts de test).
- Les images viennent du joueur (Magnific) : fournir des prompts en anglais, puis découper soi-même.

### Son
- Chaque action importante a-t-elle un retour sonore ? Un son d'erreur distinct ?
- Rien de répétitif ni d'agaçant sur une longue session.

### Technique (architecture, performance, sauvegardes)
- Scripts classiques chargés dans l'ordre : engine.js, assets/manifest.js, art.js, audio.js, bataille.js, ui.js, jeux.js, duel.js, brawl.js, chars.js.
- Éviter les collisions de noms (fonctions globales, classes CSS) : chercher avant de nommer.
- **Les mondes existants reçoivent toujours la mise à jour** : migration dans `fixS`, `load`, `islMig`, `popFix`… même si cela change des choses.
- Performance : génération et simulation correctes jusqu'à 400 bots.

### QA (tests, cas limites, régressions)
- Tests Playwright à 1440 × 900 ; la suite de régression doit passer avant chaque publication.
- Cas limites : cité assiégée, cité perdue, mouvements en vol, ancienne sauvegarde, ressources à la limite de l'entrepôt.
- Captures d'écran pour tout changement visible.

### Données (mesure)
- Qu'est-ce qui dirait que le changement marche ? (simulation sur 24 h, répartition des stratégies, durée d'une partie)
- Comparer avant / après quand c'est mesurable.

### Narration (univers, ton)
- Les textes, rapports et messages des bots ont-ils le ton de la Grèce antique du jeu, sans anachronisme gênant ?
- Une règle de jeu peut-elle être expliquée par l'univers en une phrase ?
- Les bots ont chacun leur caractère (conquérant, bâtisseur, marchand, gardien) et leur style.

## Bêta-testeurs (5 personas)

Ils jouent quand un changement touche le parcours d'un joueur : nouvelle mécanique, refonte d'écran, équilibrage, ou une autocritique générale. Chacun joue une session scriptée (Playwright) dans son style, puis rapporte ce qui l'a bloqué, agacé ou surpris. Leurs retours passent par l'équipe avant d'être corrigés.

| Persona | Profil | Ce qu'il fait | Ce qu'il remonte |
|---|---|---|---|
| **Léa, la débutante** | N'a jamais joué à un jeu de stratégie. 20 min le soir. | Nouveau monde par défaut, suit les quêtes, clique partout, lit peu. | Mots inconnus, boutons qui ne disent pas ce qu'ils font, moments où elle ne sait pas quoi faire. |
| **Marc, le vétéran** | Des années de jeux de stratégie en ligne, joue à x10, optimise. | Rush militaire, espionnage, simulateur, conquête, compare chiffres et temps de trajet. | Incohérences de règles, calculs faux, raccourcis manquants, trop de clics pour une action répétée. |
| **Sofia, la diplomate** | Joue pour les relations, pas pour les batailles. | Tchat avec les bots, alliances, commerce, demandes de soutien. | Réponses de bots incohérentes ou répétitives, propositions sans suite, messages trop nombreux. |
| **Hugo, le bâtisseur** | Aime l'économie et l'empire qui grandit. | Plusieurs cités, plans de construction, équilibrage des ressources, villages, festivals. | Gestion multi-cités pénible, ressources bloquées, informations dispersées. |
| **Inès, la casseuse** | Testeuse dans l'âme. | Saisies absurdes, double-clics, vitesse Éclair, anciennes sauvegardes, fenêtre étroite, rechargement en plein mouvement. | Erreurs JavaScript, états impossibles (négatifs, NaN), chevauchements d'affichage, pertes de données. |

Règles :
- Chaque session produit des **constats** classés : bloquant, gênant, détail.
- **Tous les constats vont à toute l'équipe de développement.** Chaque pôle (Direction, Game design, UX/UI, Art, Son, Technique, QA, Données, Narration) les lit avec sa propre grille et dit ce qu'ils signifient pour lui : un même retour peut cacher un problème de règle, d'écran, de texte et de code à la fois. La correction retenue doit convenir à tous les pôles concernés.
- Un constat bloquant est corrigé avant publication ; les autres sont triés par la Direction.
- Les bêta-testeurs ne remplacent pas la suite de régression QA : ils la complètent par le point de vue du joueur.

## Contraintes du projet (rappel)

- Jeu solo, sans service payant : pas d'API ni de modèle de langage pour les bots.
- Pas de flot de messages au retour du joueur (« je ne veux pas 10 messages en me reconnectant »).
- Mini-jeux : genres libres, jamais les noms, personnages ou images d'un jeu existant.
- Chaque version : notes de version dans `ui.js` (VER et liste), commit, publication.
