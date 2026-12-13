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
