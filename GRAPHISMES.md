# Graphismes : comment m'aider à faire beaucoup mieux

Le jeu sait maintenant afficher de **vraies illustrations peintes** à la place des dessins vectoriels. Il te suffit de fournir des images : chaque image que tu ajoutes remplace le dessin correspondant. Celles qui manquent gardent l'ancien dessin, tu peux donc avancer petit à petit.

## 1. Comment créer les images (gratuit)
Utilise un générateur d'images par IA. Ils comprennent mieux l'anglais, d'où les consignes en anglais ci-dessous :
- **ChatGPT** (génération d'images, gratuite en quantité limitée) : sait faire des **fonds transparents** si tu le demandes.
- **Microsoft Designer / Bing Image Creator** (gratuit avec un compte Microsoft).
- **Leonardo.ai** ou **Ideogram** (crédits gratuits chaque jour).

Pour retirer le fond d'une image : https://www.remove.bg (gratuit).

**Règle d'or** : garde **le même style** pour toutes les images. Commence chaque consigne par ce bloc :

> `Original hand-painted 2.5D strategy game art, ancient Greece, Aegean island, warm Mediterranean sunlight from the top-left, soft shadows, rich saturated colors, white marble, terracotta roofs, bronze details, high detail, clean edges, no text, no logo, not a copy of any existing game.`

N'écris jamais le nom d'un jeu existant dans la consigne : le résultat doit être original.

## 2. Comment me les envoyer
- **Option A, la plus simple** : glisse les images directement dans notre conversation avec leur nom (ex. `senat.png`). Je les intègre.
- **Option B** : sur GitHub, ouvre le dossier `assets`, puis **Add file → Upload files**, dépose les images et clique sur **Commit changes**. Préviens-moi ensuite : j'ajouterai le fichier `assets/manifest.js`.

Formats : **PNG** pour les images détourées (fond transparent), **JPG** ou **WEBP** pour les fonds. Essaie de rester sous 500 Ko par image.

## 3. La liste, par ordre d'impact

### Priorité 1 : le fond de la cité (1 image, c'est le plus visible)
| Fichier | Taille | Consigne (après le bloc de style) |
|---|---|---|
| `ville.jpg` | 2400 × 1320 | `Wide top-down 3/4 view of a lush green Greek island surrounded by turquoise sea, sandy beaches, small hills and a rocky mountain in the upper-left, a few dirt roads, olive trees and cypresses, EMPTY flat building plots (no buildings), a wooden harbour pier at the bottom-right. Landscape format.` |

Les bâtiments sont posés par-dessus, à ces endroits (en % de la largeur et de la hauteur) :
- Sénat : 49 %, 50 % ;
- Temple : 67 %, 33 % ;
- Caserne : 67 %, 64 % ;
- Agora : 44 %, 71 % ;
- Académie : 35 %, 64 % ;
- Entrepôt : 35 %, 45 % ;
- Carrière : 25 %, 32 % ;
- Bûcherons : 16 %, 56 % ;
- Ferme : 24 %, 77 % ;
- Mine : 84 %, 45 % ;
- Grotte : 88 %, 69 % ;
- Port : 78 %, 88 %.

Il faut donc laisser ces zones dégagées.

> ✅ Tout est intégré : cité, bâtiments, bâtiments spéciaux, muraille, échafaudage, unités, îles, vue d’île, mer, dieux, pouvoirs, recherches, icônes, rapports, écran titre.

### Priorité 2 : les bâtiments (12 images, fond transparent, environ 768 × 768)
Consigne commune à ajouter : `single isolated building, 3/4 isometric view from above, centered, transparent background, PNG`.

| Fichier | Sujet |
|---|---|
| `senat.png` | `Greek council hall (bouleuterion) with marble columns and a triangular pediment, wide stone steps` |
| `temple.png` | `large Doric marble temple with red-and-blue painted frieze, statue at the entrance` |
| `caserne.png` | `Greek military barracks with training yard, weapon racks, shields and spears, red banners` |
| `marche.png` | `Greek agora marketplace: colonnade (stoa), colorful market stalls with awnings, amphorae` |
| `academie.png` | `Greek academy: elegant building with columns, scrolls, a garden courtyard and a sundial` |
| `entrepot.png` | `Greek warehouse with terracotta roof, stacked amphorae, crates and wooden logs` |
| `carriere.png` | `marble quarry cut into a white rock hill, stone blocks, wooden crane` |
| `bois.png` | `lumber camp in a pine forest, stacked logs, sawhorse, small wooden hut` |
| `ferme.png` | `Greek farm with wheat fields, small whitewashed farmhouse, olive grove and vineyard` |
| `mine.png` | `silver mine entrance in a rocky hill with wooden supports, carts and glittering ore` |
| `grotte.png` | `mysterious sea cave entrance among rocks, hidden, with a torch` |
| `port.png` | `Greek harbour: wooden piers, small lighthouse, a moored trireme, stone quay` |

**Bonus** : 3 versions par bâtiment selon le niveau (`senat_1.png` pour les niveaux 1 à 9, `senat_2.png` pour 10 à 19, `senat_3.png` pour 20 et plus), avec la consigne « small and modest », puis « larger », puis « grand and luxurious, gold details ».

### Priorité 3 : les unités (11 portraits, carrés, 512 × 512)
Consigne commune : `character portrait bust, centered, painted game card art, soft blue-gold background`.
Fichiers :
- `u_epee.png` : *Greek swordsman with bronze helmet and round shield* ;
- `u_archer.png` : *Cretan archer with a bow* ;
- `u_frondeur.png` : *slinger with leather sling* ;
- `u_hoplite.png` : *hoplite with crested Corinthian helmet, spear and large round bronze shield* ;
- `u_cavalier.png` : *Greek cavalryman on a horse* ;
- `u_char.png` : *war chariot with two horses* ;
- `u_catapulte.png` : *wooden torsion catapult* ;
- `u_transport.png` : *round-hulled cargo ship* ;
- `u_bireme.png` : *bireme warship with two rows of oars* ;
- `u_galere.png` : *trireme with bronze ram, red sail* ;
- `u_colon.png` : *colonist ship with settlers, amphorae and a white sail*.

### Priorité 4 : les îles de la carte (4 variantes, fond transparent, 1024 × 920)
Fichiers : `ile_1.png` à `ile_4.png`. Consigne : `small green Greek island seen from straight above, sandy shore fading into shallow turquoise water, a few trees and rocks, no buildings, transparent background`. Fais-en 4 de formes différentes.

## 4. Ce que je fais ensuite
Dès que tu m'envoies des images, je :
- les intègre et règle leur taille et leur position ;
- vérifie le rendu par capture d'écran ;
- ajuste le reste de l'interface (couleurs, cadres, police) pour que tout reste cohérent.

---
# Lot 2 : tout ce qui reste (8 planches)
Mêmes réglages : x1, 2K. Le format est indiqué pour chaque planche. Fond **blanc uni**, éléments bien séparés : je découpe tout moi-même.

1. **Dieux** (16:9) : Zeus, Poséidon, Héra, Athéna → `dieu_zeus`, `dieu_poseidon`, `dieu_hera`, `dieu_athena`.
2. **Icônes de l'interface** (1:1, grille 4×4) : bois, pierre, argent, population, faveur, attaque, défense, temps, puis cité, île, carte, armée, diplomatie, classement, rapports, messages.
3. **Pouvoirs divins et recherches** (1:1, grille 4×4) : foudre, vent porteur, marée généreuse, tempête, moisson, ferveur, égide, sagesse, puis pillage, cryptographie, phalange, bélier, cartographie, architecture, conscription, (une case libre).
4. **Bâtiments spéciaux et décors** (16:9, grille 4×3) : thermes, bibliothèque, phare, théâtre, tour de guet, statue divine, oracle, comptoir, muraille, échafaudage, village paysan, petite cité (pour la carte).
5. **Vue d'île** (16:9) : une grande île vue d'en haut, avec 5 emplacements de cité vides.
6. **Illustrations des rapports** (16:9, grille 2×2) : victoire, défaite, espionnage, commerce.
7. **Écran titre** (16:9).
8. **Mer de la carte** (1:1) : texture qui se répète.

Les consignes exactes sont données dans la conversation.

---
# Lot 3 : nouveautés (7 planches) — ✅ tout est intégré
Mêmes réglages : x1, 2K, fond **blanc uni**, éléments bien séparés, aucun texte. Les consignes complètes sont ci-dessous, à copier telles quelles.

## A. Créatures, héros et navires (1:1, grille 4×4)
```
Original hand-painted strategy game art, ancient Greek mythology, character card sprite sheet. Sixteen separate square portrait cards in a grid of 4 columns and 4 rows, well separated on a plain pure white background, each card with a painted background and thin golden border, same classical oil painting style: 1 giant eagle with lightning-charged golden wings, 2 bronze-armored cyclops with a club, 3 sea serpent rising from waves, 4 horse-headed sea monster with fish tail, 5 sacred white bull with golden horns, 6 winged golden griffin, 7 bronze owl-headed guardian giant, 8 armored war centaur with spear, 9 veteran Greek general with grey beard and red cloak, 10 young heroic warrior with lion-skin cloak, 11 female archer heroine with laurel crown, 12 wise strategist with scroll and helmet under arm, 13 seafaring captain with trident-shaped staff, 14 priestess with torch and golden diadem, 15 burning fire ship with flaming sails, 16 small fast light warship with single row of oars. No text, no labels, no numbers.
```

## B. Bâtiments modestes, niveaux 1 à 9 (16:9, grille 4×3)
```
Original hand-painted 2.5D strategy game art, ancient Greece, game asset sprite sheet, SMALL AND MODEST early-game versions made of simple wood, mud brick and plaster, few details. Twelve separate isolated buildings in a grid of 4 columns and 3 rows, each in 3/4 isometric view from above, well separated on a plain pure white background, no ground tiles, same warm painterly style: 1 small council hall with a few wooden columns, 2 small shrine temple, 3 small wooden barracks with a training yard, 4 few market stalls with awnings, 5 small school building with a sundial, 6 small wooden storehouse with amphorae, 7 small stone quarry with a few blocks, 8 small lumber camp with logs, 9 small farmhouse with a wheat field, 10 small silver mine entrance with wooden supports, 11 small hidden cave entrance with a torch, 12 small wooden pier with one boat. No text, no labels, no numbers.
```

## C. Bâtiments grandioses, niveaux 20 et plus (16:9, grille 4×3)
```
Original hand-painted 2.5D strategy game art, ancient Greece, game asset sprite sheet, GRAND AND LUXURIOUS late-game versions: larger, white marble, gold details, statues, banners. Twelve separate isolated buildings in a grid of 4 columns and 3 rows, each in 3/4 isometric view from above, well separated on a plain pure white background, no ground tiles, same warm painterly style: 1 huge marble council hall with many columns and golden pediment, 2 monumental temple with golden statue, 3 large fortified barracks with red banners and a big training ground, 4 grand agora with long colonnades, 5 majestic academy with library and gardens, 6 huge warehouse complex, 7 vast marble quarry with cranes, 8 large sawmill with many workers' huts, 9 rich estate with vineyards, olive groves and a villa, 10 deep silver mine with gilded entrance, 11 secret cave fortress with bronze door, 12 great harbour with stone quays, lighthouse and triremes. No text, no labels, no numbers.
```

## D. Champ de bataille (16:9)
```
Original hand-painted strategy game art, ancient Greece, top-down battlefield seen from straight above: a wide open grassy and dusty plain with a few rocks and olive trees on the sides, at the TOP edge a long thick stone city wall with a central gate and two towers, empty space in the middle for armies, warm sunlight, rich colors, no soldiers, no text.
```

## E. Pions de bataille vus de dessus (1:1, grille 4×4)
```
Original hand-painted strategy game art, ancient Greece, top-down view from straight above, board game token sprite sheet. Sixteen separate round tokens in a grid of 4 columns and 4 rows, well separated on a plain pure white background, each token shows a small tight group of soldiers seen from directly above on a round patch of earth, same painterly style: 1 swordsmen with round shields, 2 archers, 3 slingers, 4 hoplite phalanx with long spears, 5 cavalry riders, 6 war chariot with two horses, 7 wooden catapult with crew, 8 general on horseback with red cloak, 9 giant eagle with spread wings, 10 cyclops, 11 sea serpent coil, 12 sacred bull, 13 griffin with spread wings, 14 bronze giant, 15 centaurs, 16 wooden battering ram with crew. No text, no labels, no numbers.
```

## F. Icônes des nouveautés (1:1, grille 4×4)
```
Original hand-painted game UI icon sheet, ancient Greek style, sixteen separate round icons with golden rim in a grid of 4 columns and 4 rows, well separated on a plain pure white background, same painterly style: 1 golden laurel wreath (culture), 2 festive banquet with amphora and garlands (festival), 3 comedy and tragedy theater masks, 4 olympic torch and discus (games), 5 crescent moon over dark sea (night), 6 knucklebone dice (luck), 7 bronze helmet with rising arrow (morale), 8 golden star with laurel (hero experience), 9 black pirate sail, 10 oracle smoking tripod, 11 merchant ship with sacks, 12 treasure chest on a shipwreck, 13 crossed swords (attack order), 14 raised shield (hold order), 15 running sandal (advance), 16 fire arrow (volley). No text, no labels, no numbers.
```

## G. Quêtes d'île (16:9, grille 3×2)
```
Original hand-painted strategy game art, ancient Greece, six separate rectangular illustration cards in a grid of 3 columns and 2 rows, well separated on a plain pure white background, thin golden border, same classical painterly style: 1 pirate camp on a rocky beach with black-sailed ship, 2 oracle priestess in a misty cave above a smoking tripod, 3 traveling merchant ship unloading goods on a pier, 4 shipwreck with a treasure chest on a sandy shore, 5 wild boar terrorizing farmers in an olive grove, 6 village festival with dancers and musicians around a fire. No text, no labels, no numbers.
```

---
# Lot 4 : assaut en temps réel (6 planches) — ✅ intégré en v0.56 (navires gardés pour la future phase navale)
Mêmes réglages : x1, 2K, fond **blanc uni**, éléments bien séparés, aucun texte. Je découpe tout moi-même.
Style des figurines : le même que les cartes du duel (`du_*`) et du brawl (`br_*`).

## H. Figurines manquantes (1:1, grille 4×4) → `du_char`, `du_centaure`, `du_taureau`, `du_aigle`, `du_colosse`, `du_bete`, `du_milice`, `du_belier`, `du_h1`…`du_h6`, `du_porteur`, `du_tambour`
```
Original stylized hand-painted 3D game figurines, ancient Greek mythology, character sprite sheet. Sixteen separate full-body figurines in a grid of 4 columns and 4 rows, well separated on a plain pure white background, no ground, no shadow, no text, three-quarter front view, slightly oversized heads and hands, bold readable silhouettes, warm painterly shading, same style for all: 1 two-horse bronze war chariot with a driver and a spearman, 2 centaur archer drawing a bow, 3 huge sacred white bull with golden horns charging, 4 giant golden eagle crackling with lightning, 5 bronze colossus warrior statue come to life, 6 enormous wild boar with tusks, 7 peasant militiaman with a pitchfork and straw hat, 8 battering ram on wheels pushed by two soldiers, 9 veteran general with grey beard and crested helmet, 10 young champion with sword and laurel, 11 heroine archer with a long bow, 12 strategist holding a rolled map and a spear, 13 ship captain with a cutlass and cloak, 14 priestess with a glowing staff, 15 standard bearer holding a tall banner, 16 war horn player blowing a curved horn.
```

## I. Unités en couleurs d'équipe (1:1, grille 4×4) → `as_b_*` (bleu, vos troupes) et `as_r_*` (rouge, défenseurs)
```
Original stylized hand-painted 3D game figurines, ancient Greek soldiers, team colors sprite sheet. Sixteen separate full-body figurines in a grid of 4 columns and 4 rows, well separated on a plain pure white background, no ground, no shadow, no text, three-quarter front view, slightly oversized heads, bold readable silhouettes, same painterly style. Top two rows: BLUE team (deep blue cloaks, blue shield emblems): 1 swordsman with round shield, 2 archer, 3 slinger, 4 hoplite with spear and big round shield, 5 horseman, 6 catapult with crew, 7 peasant militiaman, 8 light skirmisher with javelins. Bottom two rows: the SAME eight figures in RED team colors (crimson cloaks, red shield emblems): 9 swordsman, 10 archer, 11 slinger, 12 hoplite, 13 horseman, 14 catapult with crew, 15 peasant militiaman, 16 light skirmisher.
```

## J. Champ de bataille côtier (16:9) → `champ_cote`
```
Original hand-painted strategy game art, ancient Greece, battlefield seen from above at a steep three-quarter angle: at the TOP edge a long thick stone city wall with a central wooden gate and two square towers with red roofs, white houses and temples visible behind the wall; in the middle a wide open dusty and grassy plain with a few rocks and olive trees on the far sides only; at the BOTTOM edge a sandy beach and shallow turquoise sea with three war galleys pulled onto the sand; empty space in the middle for armies, warm afternoon sunlight, rich colors, no soldiers, no text.
```

## K. Muraille en morceaux (16:9, grille 4×2) → `as_tour`, `as_tour_abimee`, `as_tour_ruine`, `as_porte`, `as_porte_brisee`, `as_breche`, `as_archers_mur`, `as_feu`
```
Original hand-painted 2.5D strategy game art, ancient Greece, game asset sprite sheet, eight separate isolated elements in a grid of 4 columns and 2 rows, well separated on a plain pure white background, front three-quarter view from slightly above, same warm painterly style, no text: 1 square stone defensive tower with red tile roof and blue banner, 2 the same tower damaged with cracks and missing stones, 3 the same tower collapsed into a pile of rubble with smoke, 4 heavy wooden city gate in a stone arch, closed, 5 the same gate smashed open with broken planks, 6 a breach in a stone wall with fallen blocks, 7 three archers standing on a wall walkway behind crenellations, 8 burning debris with flames and black smoke.
```

## L. Effets de combat (1:1, grille 4×4) → `fx_*`
```
Original hand-painted game visual effects sprite sheet, ancient Greek battle, sixteen separate isolated effects in a grid of 4 columns and 4 rows, well separated on a plain pure white background, bright readable shapes, painterly style, no text, no gore: 1 volley of five arrows flying diagonally, 2 single flaming arrow, 3 round sling stone with motion streak, 4 big catapult boulder with motion streak, 5 burst of dust from an impact, 6 golden sparks of clashing swords, 7 white impact flash star, 8 small fire burst, 9 column of grey smoke, 10 blue magic shield ripple ring, 11 green healing sparkles rising, 12 lightning strike hitting the ground, 13 golden laurel victory burst, 14 broken shield and spear (defeat), 15 bronze war horn with sound waves, 16 banner planted in the ground.
```

## M. Bataille navale, navires vus de dessus (1:1, grille 4×4) → `nv_b_*`, `nv_r_*` (pour une future phase navale jouée)
```
Original hand-painted strategy game art, ancient Greek warships seen from directly above, sprite sheet. Sixteen separate isolated ships pointing upward in a grid of 4 columns and 4 rows, well separated on a plain pure white background, no water, no text, same painterly style. Top two rows with BLUE sails and blue shields along the hull: 1 bireme with two rows of oars, 2 trireme, 3 fire ship loaded with burning barrels, 4 round-bellied transport ship, 5 large colonist ship with cargo, 6 light scout boat, 7 sinking ship broken in half, 8 floating wreckage. Bottom two rows: the SAME eight in RED sails and red shields.
```

# Lot 5 : reste du jeu (1 planche) — ✅ intégré
## N. Portraits manquants (1:1, grille 2×2) → `u_bete`, `u_milice`, `t_bete`, `t_milice`
```
Original hand-painted strategy game art, ancient Greece, four separate square portrait cards in a grid of 2 columns and 2 rows, well separated on a plain pure white background, each card with a painted background and thin golden border, same classical oil painting style, no text: 1 enormous wild boar with huge tusks in a forest clearing, 2 peasant militiamen with pitchforks and torches in front of a farm, 3 the same wild boar seen from directly above on a round patch of earth (round token), 4 a small group of peasant militiamen seen from directly above on a round patch of earth (round token).
```

# Lot 6 : visages et blasons (2 planches) — intégré (v0.57)
## O. Dirigeants (1:1, grille 4×4) → `ld_1`…`ld_16` (messages, diplomatie, classement, carte)
```
Original hand-painted strategy game art, ancient Greece, sixteen separate round portrait medallions with a thin golden rim in a grid of 4 columns and 4 rows, well separated on a plain pure white background, head and shoulders, three-quarter view, same classical oil painting style, varied ages and temperaments, no text: 1 stern bearded warlord with crested helmet, 2 smiling merchant with rings and a fine cloak, 3 wise grey-haired stateswoman, 4 young ambitious prince with laurel, 5 scarred mercenary captain, 6 serene priestess with a veil, 7 cunning diplomat with a thin smile, 8 jovial fat shipowner, 9 fierce warrior queen with bronze diadem, 10 old philosopher-king with white beard, 11 young sailor-adventurer with tousled hair, 12 proud aristocrat with braided hair, 13 grim fortress commander in heavy armor, 14 charismatic orator raising a hand, 15 shy young scholar with a scroll, 16 sly pirate-turned-noble with a gold earring.
```
## P. Blasons d'alliance (1:1, grille 4×4) → `bl_1`…`bl_16`
```
Original hand-painted game emblem sheet, ancient Greek style, sixteen separate round bronze shields seen from the front in a grid of 4 columns and 4 rows, well separated on a plain pure white background, each with a different painted emblem and a distinct dominant color, same painterly style, no text, no letters: 1 owl on blue, 2 trident on turquoise, 3 lion head on red, 4 eagle on gold, 5 dolphin on sea green, 6 bull head on black, 7 laurel wreath on white, 8 sun on orange, 9 serpent on dark green, 10 horse head on brown, 11 lightning bolt on purple, 12 crescent moon on midnight blue, 13 olive branch on pale green, 14 boar on rust, 15 galley ship on navy, 16 pegasus on sky blue.
```

# Lot 7 : mer, messages, visages (3 planches + 1 décor) — intégré (v0.59–0.60 ; Q et Q bis découpés, en attente de la bataille navale)
Mêmes réglages : x1, 2K, fond **blanc uni**, éléments bien séparés, aucun texte.

## Q. Effets navals vus de dessus (1:1, grille 4×4) → `nf_*` (phase navale jouée, avec les navires `nv_*`)
```
Original hand-painted strategy game visual effects sprite sheet, naval battle in ancient Greece seen from directly above, sixteen separate isolated elements in a grid of 4 columns and 4 rows, well separated on a plain pure white background, same warm painterly style, bright readable shapes, no ships unless stated, no text: 1 long V-shaped white foam wake trail, 2 short foam wake trail, 3 white splash ring where an arrow falls in the water, 4 big water splash column from a boulder, 5 circle of foam and bubbles from a sinking ship, 6 floating broken planks and a mast, 7 floating barrels and amphoras, 8 burning oil slick with flames on the water, 9 bronze ram impact burst with wood splinters, 10 cloud of fire arrows seen from above, 11 drifting black smoke seen from above, 12 swimmer clinging to a plank, 13 small rocky reef with foam around it, 14 red marker buoy with a flag, 15 golden laurel ring floating on water (victory marker), 16 whirlpool of churning dark water.
```

## Q bis. Plan d'eau de bataille navale (16:9) → `champ_mer`
```
Original hand-painted strategy game art, ancient Greek sea seen from directly above, wide calm turquoise and deep blue sea with soft waves and light reflections, at the TOP edge a rocky coastline with a small harbor, a stone lighthouse and a few white houses, at the BOTTOM edge open deep blue water, a few small rocky islets with foam only on the far left and right sides, empty open water in the middle for fleets, warm afternoon sunlight, rich colors, no ships, no text.
```

## R. Icônes de messages et rapports (1:1, grille 4×5) → `mi_*`
```
Original hand-painted game icon sheet, ancient Greek style, twenty separate round icons in a grid of 4 columns and 5 rows, well separated on a plain pure white background, each a small painted object on a round parchment-colored disc with a thin bronze rim, bold readable at small size, same painterly style, no text, no letters: 1 chest overflowing with gold coins (tribute), 2 clenched fist holding a dagger (threat), 3 white dove with an olive branch (peace), 4 two clasped hands (alliance), 5 three spears and a shield (reinforcements), 6 balance scales with goods (trade), 7 dagger in a broken heart-shaped seal (betrayal), 8 sealed scroll with red wax (letter), 9 crossed swords (war declared), 10 broken chain (pact broken), 11 eye in a keyhole (spy report), 12 burning city tower (city attacked), 13 golden crown on a cushion (conquest), 14 sail ship with a flag (colonization), 15 hourglass (waiting), 16 laurel wreath (victory), 17 cracked helmet (defeat), 18 sack of grain and wood logs (resources), 19 temple with rays of light (god favor), 20 trumpet with sound waves (announcement).
```

## S. Seize dirigeants de plus (1:1, grille 4×4) → `ld_17`…`ld_32`
```
Original hand-painted strategy game art, ancient Greece, sixteen separate round portrait medallions with a thin golden rim in a grid of 4 columns and 4 rows, well separated on a plain pure white background, head and shoulders, three-quarter view, same classical oil painting style, varied ages, skin tones and temperaments, no text: 1 bald old admiral with a white beard and sea-blue cloak, 2 young huntress with a bow over her shoulder, 3 red-bearded mountain chieftain with a fur mantle, 4 elegant widow queen in black veil with gold jewels, 5 cheerful wine merchant with a grape-leaf crown, 6 one-eyed veteran with an eye patch and bronze helmet under the arm, 7 dark-skinned southern prince with gold armbands, 8 stern female general with short hair and leather armor, 9 nervous young heir biting his lip, 10 hooded oracle with glowing eyes, 11 broad-shouldered blacksmith-king with soot on his face, 12 laughing island pirate queen with a headscarf, 13 thin calculating treasurer with a coin purse, 14 grandmother matriarch with silver braids, 15 handsome athlete champion with an olive crown, 16 gloomy exiled lord with a tattered purple cloak.
```

# Lot 8 : héros de l’Arène en mouvement (6 planches)

Une planche par héros, **même cadrage pour les six** : 4 colonnes × 3 rangées, format 4:3 (2K). Colonnes : au repos, pas gauche, pas droit, attaque. Rangées : de face (il descend vers nous), de dos (il monte), de profil tourné vers la droite (la gauche s’obtient en miroir). Joins l’image actuelle du héros (`br_<héros>.webp`) en référence pour garder le même visage et les mêmes couleurs.

## T1. Guerrier (4:3, grille 4×3) → `bh_guerrier_*`
```
Original stylized hand-painted 3D game figurine sprite sheet, same character in every cell: a bearded Greek hoplite brawler with a tall red horsehair crest helmet, red cape, bronze cuirass, holding a short bronze multi-barrel blunderbuss-like weapon. Twelve separate full-body poses in a strict grid of 4 columns and 3 rows, every figure the same size, centered in its cell, feet at the same height, well separated on a plain pure white background, no ground, no shadow, no text, no letters, no grid lines. Top-down three-quarter game camera, like a mobile arena brawler. Row 1 facing the camera (walking toward the viewer), row 2 seen from the back (walking away), row 3 in side profile facing right. Column 1 idle standing pose, column 2 walking with left foot forward, column 3 walking with right foot forward, column 4 attack: firing the blunderbuss forward with a small bronze muzzle flash. Consistent colors, outfit and proportions in all twelve poses.
```

## T2. Archere (4:3, grille 4×3) → `bh_archere_*`
```
Original stylized hand-painted 3D game figurine sprite sheet, same character in every cell: a young Greek huntress archer with a laurel wreath in her hair, green cape, light leather armor, holding a wooden bow, quiver of arrows on her back. Twelve separate full-body poses in a strict grid of 4 columns and 3 rows, every figure the same size, centered in its cell, feet at the same height, well separated on a plain pure white background, no ground, no shadow, no text, no letters, no grid lines. Top-down three-quarter game camera, like a mobile arena brawler. Row 1 facing the camera (walking toward the viewer), row 2 seen from the back (walking away), row 3 in side profile facing right. Column 1 idle standing pose, column 2 walking with left foot forward, column 3 walking with right foot forward, column 4 attack: bow fully drawn, arrow aimed forward. Consistent colors, outfit and proportions in all twelve poses.
```

## T3. Javelinier (4:3, grille 4×3) → `bh_javelinier_*`
```
Original stylized hand-painted 3D game figurine sprite sheet, same character in every cell: a bearded Greek javelin thrower wearing a leopard skin over one shoulder and a headband, quiver of javelins on his back, one javelin in hand. Twelve separate full-body poses in a strict grid of 4 columns and 3 rows, every figure the same size, centered in its cell, feet at the same height, well separated on a plain pure white background, no ground, no shadow, no text, no letters, no grid lines. Top-down three-quarter game camera, like a mobile arena brawler. Row 1 facing the camera (walking toward the viewer), row 2 seen from the back (walking away), row 3 in side profile facing right. Column 1 idle standing pose, column 2 walking with left foot forward, column 3 walking with right foot forward, column 4 attack: arm pulled back about to hurl the javelin. Consistent colors, outfit and proportions in all twelve poses.
```

## T4. Pretresse (4:3, grille 4×3) → `bh_pretresse_*`
```
Original stylized hand-painted 3D game figurine sprite sheet, same character in every cell: a Greek priestess in a flowing white and gold robe with a golden headband, holding a tall staff topped with a glowing golden laurel. Twelve separate full-body poses in a strict grid of 4 columns and 3 rows, every figure the same size, centered in its cell, feet at the same height, well separated on a plain pure white background, no ground, no shadow, no text, no letters, no grid lines. Top-down three-quarter game camera, like a mobile arena brawler. Row 1 facing the camera (walking toward the viewer), row 2 seen from the back (walking away), row 3 in side profile facing right. Column 1 idle standing pose, column 2 walking with left foot forward, column 3 walking with right foot forward, column 4 attack: staff raised high, laurel glowing brightly with a golden aura. Consistent colors, outfit and proportions in all twelve poses.
```

## T5. Colosse (4:3, grille 4×3) → `bh_colosse_*`
```
Original stylized hand-painted 3D game figurine sprite sheet, same character in every cell: a huge muscular bearded Greek giant with enormous bronze gauntlet fists wrapped in chains, bare chest, leather belt. Twelve separate full-body poses in a strict grid of 4 columns and 3 rows, every figure the same size, centered in its cell, feet at the same height, well separated on a plain pure white background, no ground, no shadow, no text, no letters, no grid lines. Top-down three-quarter game camera, like a mobile arena brawler. Row 1 facing the camera (walking toward the viewer), row 2 seen from the back (walking away), row 3 in side profile facing right. Column 1 idle standing pose, column 2 walking with left foot forward, column 3 walking with right foot forward, column 4 attack: mid-punch, one gauntlet fist thrust forward. Consistent colors, outfit and proportions in all twelve poses.
```

## T6. Frondeur (4:3, grille 4×3) → `bh_frondeur_*`
```
Original stylized hand-painted 3D game figurine sprite sheet, same character in every cell: a young Greek slinger boy with a headband, short tunic, a leather sling in hand and a pouch of stones at his belt. Twelve separate full-body poses in a strict grid of 4 columns and 3 rows, every figure the same size, centered in its cell, feet at the same height, well separated on a plain pure white background, no ground, no shadow, no text, no letters, no grid lines. Top-down three-quarter game camera, like a mobile arena brawler. Row 1 facing the camera (walking toward the viewer), row 2 seen from the back (walking away), row 3 in side profile facing right. Column 1 idle standing pose, column 2 walking with left foot forward, column 3 walking with right foot forward, column 4 attack: sling whirling above his head, mid-swing. Consistent colors, outfit and proportions in all twelve poses.
```

# Lot 9 : le Duel des Hérauts animé (6 planches + 2 compléments)

Une planche pour 4 figurines : une rangée par figurine, vue de profil tournée vers la droite (l’adversaire s’obtient en miroir). Colonnes : au repos, pas gauche, pas droit, attaque. Format 1:1 (2K), grille 4×4. Joins à chaque fois l’image de référence `refs_duel/Dx_reference.png` (les figurines actuelles, dans l’ordre des rangées) pour garder visages et couleurs.

## D1. Paysans et tireurs (1:1, grille 4×4) → milice, frondeur, archer, recrue
```
Original stylized hand-painted 3D game figurine sprite sheet. Strict grid of 4 columns and 4 rows: 16 separate full-body figures, each centered in its own cell, feet on the same baseline within a row, well separated, plain pure white background, no ground, no shadow, no text, no letters, no grid lines. Every figure is in side profile facing right, seen from a slightly high three-quarter game camera, like a mobile arena card battler. Each row is one single character, identical in its 4 cells: column 1 idle standing, column 2 walking with the left foot forward, column 3 walking with the right foot forward, column 4 attacking. Row 1: a stocky Greek peasant with a wide straw hat, rough beige tunic and a wooden pitchfork; attack: thrusting the pitchfork forward. Row 2: a young curly-haired Greek slinger boy in a short white tunic with a leather sling; attack: sling whirling above his head. Row 3: a young Greek archer with a golden laurel wreath, white tunic and blue cape, holding a wooden bow; attack: bow fully drawn, arrow aimed forward. Row 4: a young Greek recruit in a plain brown tunic with a small round wooden shield and a short spear, no helmet; attack: quick spear jab forward. Keep each character's colors, outfit and proportions identical across its row, and match the style, faces and colors of the attached reference image (one character per row, same order).
```

## D2. Fantassins (1:1, grille 4×4) → hoplite, epee, porteur, cor
```
Original stylized hand-painted 3D game figurine sprite sheet. Strict grid of 4 columns and 4 rows: 16 separate full-body figures, each centered in its own cell, feet on the same baseline within a row, well separated, plain pure white background, no ground, no shadow, no text, no letters, no grid lines. Every figure is in side profile facing right, seen from a slightly high three-quarter game camera, like a mobile arena card battler. Each row is one single character, identical in its 4 cells: column 1 idle standing, column 2 walking with the left foot forward, column 3 walking with the right foot forward, column 4 attacking. Row 1: a Greek hoplite with a bronze Corinthian helmet with a red horsehair crest, big round bronze shield with a lambda sign and a long spear; attack: spear thrust over the shield. Row 2: a young Greek swordsman with brown hair, leather armor, a curved bronze sword and a small round shield; attack: wide sword slash. Row 3: a Greek standard bearer with a red-crested helmet carrying a tall red banner with a golden laurel; attack: swinging the banner pole like a club, banner waving. Row 4: a Greek horn blower soldier with a crested helmet and a blue cape holding a large golden war horn; attack: blowing the horn, cheeks puffed, sound waves. Keep each character's colors, outfit and proportions identical across its row, and match the style, faces and colors of the attached reference image (one character per row, same order).
```

## D3. Héros I (1:1, grille 4×4) → h1 Archélaos, h2 Alkandros, h3 Iolè, h4 Théron
```
Original stylized hand-painted 3D game figurine sprite sheet. Strict grid of 4 columns and 4 rows: 16 separate full-body figures, each centered in its own cell, feet on the same baseline within a row, well separated, plain pure white background, no ground, no shadow, no text, no letters, no grid lines. Every figure is in side profile facing right, seen from a slightly high three-quarter game camera, like a mobile arena card battler. Each row is one single character, identical in its 4 cells: column 1 idle standing, column 2 walking with the left foot forward, column 3 walking with the right foot forward, column 4 attacking. Row 1: Archelaos, a grizzled old bearded Greek general with a red-crested bronze helmet, red cape and round bronze shield; attack: shield bash forward. Row 2: Alkandros, a young heroic Greek champion with curly hair, blue cape and a straight bronze sword; attack: spinning sword strike. Row 3: Iole, a dark-haired Greek huntress archer in a light dress with a quiver; attack: bow drawn with a glowing fire arrow. Row 4: Theron, a bearded Greek strategist in a dark blue cloak holding a scroll and a spear; attack: pointing the spear forward, icy blue glow at the tip. Keep each character's colors, outfit and proportions identical across its row, and match the style, faces and colors of the attached reference image (one character per row, same order).
```

## D4. Héros II et montures (1:1, grille 4×4) → h5 Nausicrate, h6 Hiéra, centaure, cavalier
```
Original stylized hand-painted 3D game figurine sprite sheet. Strict grid of 4 columns and 4 rows: 16 separate full-body figures, each centered in its own cell, feet on the same baseline within a row, well separated, plain pure white background, no ground, no shadow, no text, no letters, no grid lines. Every figure is in side profile facing right, seen from a slightly high three-quarter game camera, like a mobile arena card battler. Each row is one single character, identical in its 4 cells: column 1 idle standing, column 2 walking with the left foot forward, column 3 walking with the right foot forward, column 4 attacking. Row 1: Nausicrate, a bearded Greek sea captain with a red cape, leather armor and a curved kopis blade; attack: leaping forward slash. Row 2: Hiera, a Greek priestess in a flowing white and gold robe holding a tall golden staff topped with a sun; attack: staff raised, golden healing glow. Row 3: a bearded centaur archer with a brown horse body and a wooden bow; walking cells are horse walking steps; attack: bow fully drawn. Row 4: a Greek horseman with a red-crested helmet on a brown horse, holding a spear; walking cells are galloping strides; attack: horse rearing and spear lunging forward. Keep each character's colors, outfit and proportions identical across its row, and match the style, faces and colors of the attached reference image (one character per row, same order).
```

## D5. Colosses et bêtes (1:1, grille 4×4) → cyclope, colosse, taureau, bete
```
Original stylized hand-painted 3D game figurine sprite sheet. Strict grid of 4 columns and 4 rows: 16 separate full-body figures, each centered in its own cell, feet on the same baseline within a row, well separated, plain pure white background, no ground, no shadow, no text, no letters, no grid lines. Every figure is in side profile facing right, seen from a slightly high three-quarter game camera, like a mobile arena card battler. Each row is one single character, identical in its 4 cells: column 1 idle standing, column 2 walking with the left foot forward, column 3 walking with the right foot forward, column 4 attacking. Row 1: a huge one-eyed Greek cyclops giant with a stone club; attack: club smashing down. Row 2: a giant living bronze statue warrior with a bronze sword; attack: heavy overhead sword chop. Row 3: a massive white Cretan bull with golden horns and a golden harness; walking cells are trotting steps; attack: head lowered, goring with the horns. Row 4: the giant dark-brown Erymanthian boar with huge tusks; walking cells are trotting steps; attack: charging tusk strike. Keep each character's colors, outfit and proportions identical across its row, and match the style, faces and colors of the attached reference image (one character per row, same order).
```

## D6. Machines et volants (1:1, grille 4×4) → char, belier, griffon, aigle
```
Original stylized hand-painted 3D game figurine sprite sheet. Strict grid of 4 columns and 4 rows: 16 separate full-body figures, each centered in its own cell, feet on the same baseline within a row, well separated, plain pure white background, no ground, no shadow, no text, no letters, no grid lines. Every figure is in side profile facing right, seen from a slightly high three-quarter game camera, like a mobile arena card battler. Each row is one single character, identical in its 4 cells: column 1 idle standing, column 2 walking with the left foot forward, column 3 walking with the right foot forward, column 4 attacking. Row 1: a Greek war chariot pulled by two white horses with a driver and a spearman in red cloaks; walking cells are galloping horses with spinning wheels; attack: the spearman thrusting his spear. Row 2: a wooden battering ram on wheels with a bronze ram's head, pushed by soldiers under a small roof; walking cells are rolling forward; attack: the ram swinging forward and hitting. Row 3: a golden griffin with eagle head and wings and a lion body; idle hovering, walking cells are wings up then wings down in flight; attack: breathing a burst of fire forward. Row 4: a golden eagle crackling with blue lightning; idle hovering, walking cells are wings up then wings down in flight; attack: talons forward releasing a lightning bolt. Keep each character's colors, outfit and proportions identical across its row, and match the style, faces and colors of the attached reference image (one character per row, same order).
```

## D7. Cartes manquantes (16:9, grille 2×1) → `du_tourelle`, `du_fleches`
```
Original stylized hand-painted 3D game figurine icons, two separate objects side by side in a strict grid of 2 columns and 1 row, each centered in its half, well separated, plain pure white background, no ground, no text, no letters, no grid lines. Same style as Greek-themed mobile card battler figurines, slightly high three-quarter camera. Left: a small wooden Greek defensive turret, a square wooden platform on four legs with a bronze ballista on top and a little red and blue pennant. Right: a volley of a dozen arrows flying in a tight arc, wooden shafts with white feathers and bronze tips, with motion streaks.
```

## D8. Cadres de rareté (16:9, grille 4×1) → `dx_carte_0` … `dx_carte_3`
```
Four ornate empty Greek-style game card frames side by side in a strict grid of 4 columns and 1 row, portrait ratio about 3:4 each, identical shape, same size, well separated, plain pure white background, empty dark blue center, no text, no letters, no characters. Hand-painted 3D game UI style with a Greek key meander border. Frame 1: weathered grey stone and dull bronze (common). Frame 2: polished orange-gold bronze (rare). Frame 3: purple enamel with gold filigree and small amethyst gems (epic). Frame 4: iridescent turquoise and pearl with glowing cyan gems and tiny sparkles (legendary).
```

# Lot 10 : pouvoirs divins manquants (1 planche)

## P1. Huit pouvoirs (16:9, grille 4×2) → `pw_signe`, `pw_colere`, `pw_appel`, `pw_seisme`, `pw_satisf`, `pw_nostalgie`, `pw_protectrice`, `pw_force`
Joindre `refs_course/P1_reference.png` (4 icônes actuelles) pour le style et le cadre.
```
Eight square game icons in a strict grid of 4 columns and 2 rows, each icon the same size, well separated by plain pure white background, no text, no letters, no grid lines. Each icon is a richly hand-painted ancient Greek mythology scene inside a rounded square with a thin polished gold border, same style, framing, lighting and gold border as the attached reference icons. Row 1: (1) a golden chariot pulled by two white winged horses descending from bright clouds; (2) the angry bearded face of a sky god in storm clouds hurling lightning bolts downward onto tiny soldiers; (3) a blue sea wave rising behind a wooden shipyard with a half-built trireme; (4) the ground splitting open with a deep glowing crack under toppling stone city walls. Row 2: (5) a peacock with spread tail feathers in front of golden wheat, olive and silver coins, warm sunlight; (6) a melancholic Greek soldier sitting on his shield looking at a faraway island at dusk, soft purple tones; (7) five young Greek volunteers with spears and round shields marching out of a city gate under an owl banner; (8) a bronze helmet and a spear glowing with golden heroic light, an owl silhouette behind.
```

# Lot 11 : la course de chars refaite, vue derrière l’attelage (5 planches + 3 panoramas + 3 textures)

Vue en perspective derrière votre attelage, comme les jeux de karting des années 90 : le sol (textures) défile en profondeur, les attelages, objets et décors sont des images plates qui grossissent en approchant. Donc : attelages sous 4 angles, décors **vus de face** à hauteur d’homme, et seuls les marquages au sol restent vus de dessus.

## C1 et C2. Attelages sous 4 angles (1:1, grille 4×4, deux planches) → `ck_<équipe>_0..3`
Joindre `refs_course/C1_reference.png`. Une rangée par équipe ; colonnes : de dos, dos trois-quarts droite, profil droit, face trois-quarts droite (la gauche s’obtient en miroir).
C1 : bleu, rouge, vert, jaune. C2 : violet, blanc, noir, orange.
```
Original stylized hand-painted 3D game sprite sheet for a pseudo-3D chariot racing game. Strict grid of 4 columns and 4 rows: 16 separate racing chariots, each centered in its own cell, wheels on the same baseline within a row, well separated, plain pure white background, no ground, no shadow, no text, no letters, no grid lines. Each chariot is a small Greek two-wheeled racing chariot with one charioteer holding the reins, pulled by two galloping horses side by side, camera slightly above, at the height of a person standing on the track. Each row is one team, identical in its 4 cells, only the camera angle changes: column 1 seen exactly from behind (we see the back of the chariot, the charioteer's back and the two horses running away from us), column 2 from behind three-quarter, the horses turned toward the right, column 3 exact side profile facing right, column 4 front three-quarter, the horses facing right and toward the viewer. Same style, proportions and details as the attached reference image. Row 1: blue and gold team, white horses with blue plumes and blankets. Row 2: red and bronze team, chestnut horses with red plumes. Row 3: green and gold team, bay horses with green plumes. Row 4: yellow and white team, palomino horses with yellow plumes.
```
Pour C2, remplacer les 4 dernières phrases par : `Row 1: purple and gold team, dark brown horses with purple plumes. Row 2: white and silver team, grey dappled horses with white plumes. Row 3: black and bronze team, black horses with bronze plumes. Row 4: orange and cream team, chestnut horses with orange plumes.`

## C3. Icônes des objets (16:9, grille 4×2) → `it_ailes`, `it_javelot`, `it_chouette`, `it_huile`, `it_bouclier`, `it_eclair`, `it_pegase`, `it_trident`
Joindre `refs_course/P1_reference.png` pour le cadre doré.
```
Eight square game item icons in a strict grid of 4 columns and 2 rows, same size, well separated by plain pure white background, no text, no letters, no grid lines. Each icon is one single bold object, centered, readable at small size, on a deep blue gradient inside a rounded square with a thin polished gold border, hand-painted 3D game style like the attached reference. Row 1: (1) a pair of small white winged golden sandals with motion streaks; (2) a single bronze-tipped javelin flying diagonally; (3) a small grey-brown owl in flight with glowing golden eyes; (4) a tipped clay amphora spilling a glossy black oil puddle. Row 2: (5) a round golden shield with an owl emblem and a soft protective glow; (6) a jagged bright blue-white lightning bolt; (7) a white winged horse in full gallop, wings spread; (8) a golden trident with three sea-green water splashes.
```

## C4. Objets de course (16:9, grille 4×2) → `cr_offrande`, `cr_drachme`, `cr_javelot`, `cr_chouette`, `cr_bulle`, `cr_dalle`, `cr_huile`, `cr_impact`
Joindre `refs_course/C3_reference.png`. Les 5 premiers sont vus de face, les 3 derniers sont des marquages au sol vus de dessus.
```
Eight separate game objects for a pseudo-3D chariot racing game in a strict grid of 4 columns and 2 rows, each centered in its cell, well separated, plain pure white background, no text, no letters, no grid lines, same hand-painted 3D game style as the attached reference. Objects 1 to 5 are seen from the front at eye level: (1) a glowing sacred offering urn floating above the ground, a golden amphora with a soft golden halo, clearly a pickup; (2) a single shiny gold coin standing upright, owl stamped on it; (3) a bronze-tipped javelin seen from behind and slightly above, flying away from the viewer, with a short motion trail; (4) a small owl seen from behind, wings spread, flying away from the viewer; (5) a translucent golden dome-shaped protective bubble, empty inside, glowing rim. Objects 6 to 8 are flat ground markings seen exactly from straight above: (6) a square marble floor tile with two bright golden chevron arrows pointing up and small white wings on the sides, glowing edges; (7) a flat irregular glossy black oil puddle with a little broken clay shard; (8) a round scorched blackened impact mark with small blue electric sparks.
```

## C5. Décors du bord de piste, vus de face (16:9, grille 4×2) → `cr_olivier`, `cr_cypres`, `cr_colonne`, `cr_brasero`, `cr_foin`, `cr_rocher`, `cr_statue`, `cr_etendard`
```
Eight separate Greek landscape props seen from the front at eye level, full object visible with its base at the bottom of the cell, in a strict grid of 4 columns and 2 rows, each centered in its cell, well separated, plain pure white background, no ground, no shadow, no text, no letters, no grid lines, hand-painted 3D game style, warm Mediterranean light. Row 1: (1) an old olive tree with a twisted trunk and silvery-green leaves; (2) a tall narrow dark-green cypress tree; (3) a white marble doric column; (4) a bronze brazier on a tripod with burning orange fire. Row 2: (5) a stack of three round golden hay bales used as a race barrier; (6) a large grey limestone rock with moss; (7) a marble statue of a winged victory goddess on a square plinth; (8) a red and gold pennant banner on a tall wooden pole.
```

## C6 à C8. Panoramas d’horizon (4:1, un par circuit) → `cr_ciel_olympie`, `cr_ciel_cap`, `cr_ciel_bois`
Ils défilent quand on tourne : les bords gauche et droit doivent se raccorder.
```
Wide seamless panoramic horizon background for a pseudo-3D racing game, 4:1 format, the left and right edges must connect seamlessly, hand-painted 3D game style, warm sunny Mediterranean light, no text, no characters. The horizon line is at the very bottom of the image, nothing in the foreground, only the distant landscape and the sky above it. Distant rolling hills with olive groves, the white marble temple of an ancient Greek sanctuary, a stadium with tiny colorful crowds and flags, blue sky with a few soft clouds.
```
Pour le cap : `… the horizon line is at the very bottom … Deep blue sea with small islands, white cliffs, a lighthouse on a rocky cape, a few sailing ships, bright blue sky with seagulls.`
Pour le bois : `… the horizon line is at the very bottom … A dense sacred forest of oaks and cypresses, a snowy mountain peak behind, a small marble temple among the trees, golden late-afternoon sky.`

## C9 à C11. Textures de sol (1:1, une image par texture) → `cr_tex_sable`, `cr_tex_paves`, `cr_tex_herbe`
Une génération par texture. Il faut qu’elles se répètent sans couture.
```
Seamless tileable top-down ground texture, hand-painted 3D game style, even lighting, no objects, no shadows, no text, no perspective, the edges must tile perfectly. Raked light golden sand of an ancient hippodrome racetrack with subtle wheel ruts and tiny pebbles.
```
```
Seamless tileable top-down ground texture, hand-painted 3D game style, even lighting, no objects, no shadows, no text, no perspective, the edges must tile perfectly. Worn ancient Greek paving stones, irregular pale limestone slabs with thin dark joints and a little grass in the cracks.
```
```
Seamless tileable top-down ground texture, hand-painted 3D game style, even lighting, no objects, no shadows, no text, no perspective, the edges must tile perfectly. Dry Mediterranean grass meadow, green and golden blades, a few tiny white flowers.
```
