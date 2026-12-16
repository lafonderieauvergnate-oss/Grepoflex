# Équilibrage — comparaison avec la référence du genre

Source : le wiki public du jeu de référence (pages Bâtiments, Unités, Système de combat, Grotte, Culture, Villages, Conquête, Remparts, Entrepôt, Ferme, Académie, Port, Marché…), lu le 15/12/2026. Seuls les **mécanismes et ordres de grandeur** sont repris, jamais les noms, textes ou images.

Méthode : on ne compare pas des chiffres bruts (nos vitesses sont différentes) mais des **ratios** qui décident du ressenti — heures de production pour payer un niveau, heures pour remplir l'entrepôt, part de la population laissée à l'armée, etc. Les valeurs « Thalassa » sont calculées par le moteur (script `bal/cmp.js`).

## 1. Ce qui est déjà aligné

| Mécanisme | Référence | Thalassa |
|---|---|---|
| Moral (attaquer plus petit que soi) | 0,3 + 3 × (pts défenseur / pts attaquant), plafonné à 100 % | identique |
| Bonus de nuit | défense renforcée la nuit (option de monde) | identique (option « nuit ») |
| Points de culture pour n cités | (n−2)(n−1)·3/2 | même progression |
| Défilé triomphal | 300 points de combat | identique |
| Points de combat | 1 point par population d'unité tuée | identique |
| Remparts | ≈ +4 % de défense par niveau, ~100 % au niveau 20-25 | +4 %/niveau linéaire |
| Recherche | 4 points par niveau d'académie | identique |
| Agora / marché | 500 de capacité marchande par niveau | identique |
| Statistiques des unités de base | attaque / défenses (contondant, tranchant, jet) / butin | même logique (porte-épée défensif, frondeur offensif…) |
| **Grotte** (v0.60) | argent déposé, 1 000/niveau, illimité au niveau 10, espion payé par la grotte, ≥ 1 000, échec si moins que la grotte adverse, perte égale pour la grotte qui démasque | identique |
| **Cachette d'entrepôt** (v0.63) | une part des ressources est intouchable au pillage (~10-18 % de la capacité) | 10 % de la capacité |

## 2. Les écarts qui comptent

### a) Rythme économique : ~15× plus rapide au début, ~6× à la fin
Heures de production d'une mine pour payer son propre niveau suivant (vitesse ×1) :

| Niveau | Référence | Thalassa |
|---|---|---|
| 10 | 6 h | 0,4 h |
| 20 | 10 h | 0,8 h |
| 30 | 14,5 h | 2,2 h |

C'est voulu (partie solo, sessions courtes) et tu as dit aimer ce rythme : **on ne touche pas au rythme global**. Ça explique ton ressenti « un ×10 qui ressemble à un ×20 » : le début est très rapide, la fin l'est moins.

### b) Stockage : l'entrepôt déborde en moins d'une heure
Heures pour remplir l'entrepôt avec une seule mine du même niveau :

| | Référence (×1) | Thalassa (×10) |
|---|---|---|
| Entrepôt 10 / mine 10 | ≈ 84 h | ≈ 0,8 h |
| Entrepôt 20 / mine 20 | ≈ 93 h | ≈ 0,8 h |

Conséquence : dès qu'on s'absente une heure, la production est perdue, et le rattrapage hors-ligne (jusqu'à 72 h) ne sert presque à rien. **Recommandation n° 1** : courbe d'entrepôt plus forte (≈ 4 à 6 h de production à ×10), sans changer la production.

### c) Courbe de production exponentielle en fin de partie
Notre production croît en 1,1^niveau (niveau 35 ≈ 40 fois le niveau 10) ; celle de la référence croît presque linéairement (niveau 40 ≈ 5 fois le niveau 10). En fin de partie, l'argent n'est plus une contrainte : seule la population limite l'armée. **Recommandation n° 2** : aplatir la courbe au-delà du niveau 20 (début de partie inchangé).

### d) Population : armées 2× plus grandes
Cité pleine (ferme 40 et tous les bâtiments au maximum) :

| | Référence | Thalassa |
|---|---|---|
| Population max | ≈ 3 000 | 5 850 |
| Prise par les bâtiments | ≈ 1 000 | 1 067 |
| Reste pour l'armée | ≈ 2 000 | ≈ 4 780 |

Les bâtiments de la référence coûtent beaucoup plus de population (Sénat 25 ≈ 125, Temple 5 par niveau, Académie 3, Port 4). **Recommandation n° 3** (à discuter) : ferme moins généreuse ou bâtiments plus gourmands. Effet : chaque unité compte davantage et les erreurs coûtent plus cher, donc le jeu est moins « facile ».

### e) Villages : pas de plafond journalier
La référence plafonne ce qu'un village donne par jour (6 250 à 12 500 de chaque ressource à ×1 selon son niveau). Chez nous, seul le délai (30 min / vitesse) et l'humeur limitent. **Recommandation n° 4** : plafond journalier proportionnel à la vitesse.

### f) Conquête
Siège : 8 h / vitesse chez nous ; l'ordre de grandeur de la référence est d'environ 12 h / vitesse, avec une plus grosse escorte. À garder en tête si les conquêtes deviennent trop faciles.

## 3. Stratégies de joueurs (guides du wiki) → comportement des bots

- **Sécuriser avant de s'étendre** : ville défensive solide (porte-épée + archers) avant le premier navire de colonisation. Les bots « défensifs » le font ; les autres colonisent parfois trop tôt.
- **Spécialiser les cités** : offensives ou défensives, pas les deux. Les plans de construction (Économie / Offensive / Défensive / Navale) le permettent ; les bots pourraient en choisir un par cité.
- **Villages** : demander souvent, piller rarement (sinon révolte). Les bots exploitent déjà les villages ; à vérifier qu'ils ne pillent pas trop.
- **Espionner avant d'attaquer** : maintenant payé par la grotte, les bots dosent leurs espions selon la grotte visée.
- **Moral** : attaquer bien plus petit que soi est pénalisant. Ça protège les petits bots.

## 4. Fait dans cette série

- v0.60 : grotte au fonctionnement de la référence (dépôt, coût de l'espion, perte en cas d'échec, prérequis Sénat 10, Entrepôt 7, Agora 4) ; migration des grottes existantes.
- v0.63 : cachette d'entrepôt (10 % de la capacité à l'abri du pillage).

- v0.64 : les 4 recommandations, validées :
  1. **Entrepôt** × (1 + 0,5 × (vitesse − 1)) : à ×10, 5,5 fois plus grand (≈ 4-7 h de production au lieu de < 1 h). La cachette suit (10 %).
  2. **Production** : identique jusqu'au niveau 20, puis +650/h par niveau (niveau 35 : 15 200 au lieu de 44 000 à ×1).
  3. **Population** : ferme = 90 + 2 610 × (niveau/40)^1,45 (≈ 2 700 au niveau 40, ×1,1 avec les thermes) ; population par niveau : Sénat 4, Port 4, Temple 4, Académie 3, production 2,5, Agora 2,5, Muraille 2,5, Caserne 2, Grotte 1. Armée d'une cité pleine : ≈ 1 800 au lieu de 4 780.
  4. **Villages** : plafond journalier par village = (5 000 + 1 250 × niveau) × vitesse, de chaque ressource.

Mesure sur ton monde x10 (+24 h simulées) : 98 cités de bots dépassent la nouvelle limite au départ, 6 après 6 h (elles agrandissent leur ferme) ; 56 bots ont plusieurs cités à +24 h ; le meilleur bot passe de 2 062 à 6 840 points.

## v0.70 — Percée, bandits, bots conquérants

- Percée (a25, 8000/8000/9000, 6 pts) : attaque navale ×0,5 ; flotte battue → transports perdus (D−A)/(D+3A), le reste débarque. Sans Percée : (D−A)/(D+A), le reste rentre (wiki, Système de combat).
- Bandits (wiki Camps de bandits) : butin plafonné par la capacité de butin ; renforts offerts vagues impaires ≤ 19, faveur toutes les 5 ; attente 120 s × 1,055^vague (8 h max) ; points de combat = population tuée.
- Bots : Académie 28 visée dès Sénat 15 (agressifs ou habiles), 180 pop réservés au colonisateur dans les OT. Sim ×10 : premiers sièges J9, 15 au J14.

## v0.69 — Recherches, villages, bandits

- 41 recherches de l’académie avec leurs effets Grepolis (Conquête a28 obligatoire pour poser un siège, Démocratie siège ×1,1, Grêle, Pillage du temple ×5 faveur par unité mythique, Expérience +10 % de ses pertes en points de combat, Vin fort fêtes 20 h, Couchettes +6 places, Bélier navires +10 %, Phalange, Sélection ×1,1 mythiques…).
- Catapultes : muraille −⌊survivantes/2⌋ niveaux après une victoire terrestre ; la muraille n’est plus réduite pendant le combat.
- Transport rapide : 800/0/400, 5 pop, 10 places, vitesse 165.
- Villages : 8 offres [5,10,20,40,90,180,240,480] min, rendements Grepolis par niveau 1–6 × vitesse, Diplomatie ×1,15 ; sans Butin seulement 5/20/90/240 min.
- Camp de bandits : 100 vagues, trajet 5 s jusqu’à la vague 10, puis (2500/(v/11)+300)/vitesse ; repos 5 min puis 1 h ; +100 or à la fin.
- Îles : +10 %/−10 % sur deux ressources dès le niveau 20. Théâtre sans bonus de production. Trajet +300 s.
- Non repris : Percée.

## v0.68 — Grepolis ×1 = Thalassa ×1

Décision du joueur : tout reprendre de Grepolis, la vitesse du monde servant ensuite à accélérer. Sources : wiki EN (valeurs actuelles, premiers niveaux quasi instantanés), wiki FR en complément, tutoriels du forum FR.

- **Bâtiments** : table niveau par niveau (coût, population cumulée, durée au Sénat 15, points) pour les 13 bâtiments ; niveaux max : Sénat 25, production 40, Ferme 40, Entrepôt 35, Caserne 30, Académie 36, Agora 30, Port 30, Temple 30, Grotte 10, Muraille 25. Prérequis de Grepolis (Port : Sénat 14, Bûcherons 15, Mine 10…).
- **Durées** : durée de la table ÷ 0,712 × facteur du Sénat (100 % au niveau 1, 45 % au 25), ÷ vitesse.
- **Production** : 7/h au niveau 0, 8 au 1, 150 au 20, 350 au 40 (× vitesse). Plus de bonus de bois.
- **Entrepôt** : 300 au niveau 1 → 28 142 au 35 ; cachette 100 par niveau. **Ferme** : 114 → 3 000.
- **Unités** : coûts, population, attaque, défenses, butin de Grepolis ; vitesse = 11 × vitesse Grepolis (calée pour qu'un transport mette ~2 h 30 vers l'île voisine à ×1) ; temps de recrutement de Grepolis, accélérés par Caserne/Port (100 % → 59,4 % au niveau 30). Trière = trirème (2000/1300/1300, 16 pop.), colonisateur 10 000 ×3 et 170 pop. Créatures divines calées sur leurs équivalents.
- **Recherches** : niveaux d'académie, coûts et points de Grepolis.
- **Remparts** : défense de base 10 + 10/niveau et bonus de la table (3,7 % → 141,9 %). Milice : 10 par niveau de ferme, 250 au plus.
- **Fêtes** : Fête 15 000/18 000/15 000 sur 24 h (Académie 30), Théâtre 10 000/12 000/10 000 sur 5 jours, Jeux 50 or sur 24 h, Défilé 300 points de combat. Culture : (n−2)(n−1)×3/2, déjà identique.
- **Spéciaux** : coûts de Grepolis, 60 habitants, 500 points, Sénat 21 (droite) / 24 (gauche).
- **Siège** : 24 h ÷ vitesse. Villages : demande ≈ offre 40 min de Grepolis, plafond 6 250 + 1 250/niveau par jour × vitesse.
- **Bots** : revenu de villages simulé (50 + 450 × talent par heure × vitesse), points de combat → défilés → culture, armée limitée tant que la cité n'est pas développée, épargne pour le colonisateur. Les bons bots spécialisent leurs cités (OT, BF, birèmes, DT) ; les débutants recrutent au hasard.

Mesure (nouvelle partie ×10, niveau 8, 60 bots) : jour 3 Sénat moyen 14 ; premières colonies au jour 4 ; jour 6 : meilleurs bots 3-4 cités.
