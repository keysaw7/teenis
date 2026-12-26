# Visuels de Jeumaza

Les 31 textures de jeu sont dans `apps/client/public/sprites/`. Ensemble, elles pèsent
1 670 762 octets. La plus grande mesure 1920 × 1920. Les images du dossier
`docs/references/` ont servi de direction artistique.

## Joueurs

Les deux séries portent les préfixes `orange-` et `bleu-`. Les planches WebP transparentes
contiennent des cellules de 640 × 640 lues par lignes, de gauche à droite. Le pivot au sol
est en (280, 625). Les joueurs regardent vers la droite. `PlayerView` applique le sens,
le zoom et la projection. Une pose debout mesure environ 600 px de haut.

| Suffixe | Dimensions | Images et utilisation |
|---|---|---|
| `idle.webp` | 1280 × 1280 | 4 poses d’attente |
| `run.webp` | 1920 × 1920 | 8 poses de course, dernière case vide |
| `moods.webp` | 1280 × 1280 | Montée et descente du saut, puis 2 poses de défaite |
| `kick.webp` | 1280 × 1280 | 4 poses de frappe au sol |
| `smash.webp` | 1280 × 1280 | 4 poses de frappe aérienne |
| `win.webp` | 1280 × 1280 | 4 poses de victoire |

Le cycle de frappe dure environ 260 ms. Le contact confirmé sélectionne immédiatement la
deuxième image. L’armé peut occuper les 35 premières millisecondes d’une tentative anticipée.
Les ombres et la cible restent projetées sur le sol en temps réel.

Le coup de tête (`*-head.webp`, `fx-head.webp` et ses sons) est décrit dans
[ASSETS-TETE.md](ASSETS-TETE.md). La levée et la retournée sont décrites dans
[ASSETS-RETOURNEE.md](ASSETS-RETOURNEE.md).

Les tenues sont dans `sprites/skins/` : `<équipe>-<tenue>.webp`, 1440 × 1440, cases de 240 × 240,
six par ligne, poses dans l'ordre de `SKIN_POSE_START` (`view/skins.ts`). `<équipe>-<tenue>-moves.webp`
ajoute la levée et la retournée. `<équipe>-apercus.webp`
contient les vignettes du vestiaire, dans l'ordre de `SKINS`.

Les maps sont dans `sprites/maps/` et décrites dans [ASSETS-MAPS.md](ASSETS-MAPS.md). Le stade utilise
les calques `stade`, `court`, `filet` et `poteau` ci-dessous.

## Décor, interface et effets

| Fichiers WebP | Usage |
|---|---|
| `stade` | Stade de nuit sans terrain, 1920 × 886 |
| `court` | Gazon, lignes et bordure, 1920 × 886 |
| `filet`, `poteau` | Deux calques transparents de 1920 × 886. Le poteau avant se superpose aux joueurs derrière lui |
| `ballon` | Ballon, 256 × 256 |
| `btn-play`, `btn-friends`, `btn-skins` | Boutons, 664 × 172. Libellés français dynamiques |
| `score` | Panneau de score, 364 × 148 |
| `stick`, `knob`, `jump`, `shoot`, `audio` | Joystick et fonds de boutons, 200 × 200 |
| `saut`, `chaussure`, `lever`, `son`, `muet` | Pictogrammes blancs, 108 × 74 |
| `fx` | 768 × 768. Quatre images de 192 × 192 par ligne pour la frappe, le smash, le rebond et la poussière |

Le court, le filet, les commandes, les boutons, le panneau et les effets ont été dessinés sur
une grille en pixels puis exportés en WebP. Les deux joueurs, le stade et le ballon ont été
créés avec ImageGen intégré. Les six anciennes têtes `tete-*.webp` ont été retirées.

## Tracé du court à l'écran

Coins du court sur l'image de 1920 × 886 (calculés par `view/projection.ts`) :

- arrière gauche : 345, 300
- arrière droit : 1575, 300
- avant droit : 1772, 676
- avant gauche : 148, 676
- pied du filet, arrière : 960, 285
- haut du filet, arrière : 960, 207
- pied du filet, avant : 960, 702
- haut du filet, avant : 960, 596

<details>
<summary>Consignes de création ImageGen</summary>

Les poses orange initiales prennent `references/personnage.webp` comme référence de style.
Les autres planches reprennent l’attente de leur joueur. La première consigne est commune
aux deux planches orange initiales. Le bleu en attente reprend la pose orange.

**orange-idle et orange-kick**

Production-ready transparent game sprite sheet, portrait canvas. Exactly four separate full-body frames on a strict evenly-sized 2 columns by 2 rows grid; each pose fits entirely within its own quadrant, with plenty of transparent outer margins and an empty transparent gutter between quadrants. No lines, numbering, text, or backgrounds. Same character, palette, facial structure, camera and physical scale every frame. Right-facing, no facing changes. Character should occupy 85–90% of the height of each quadrant. Sole of planted shoe sits on same local baseline in each cell. Draw precise consistent outlines and keep every hair tip, hand and shoe fully visible. Reference image only for line/shading idiom and energy; reinterpret as original adult athlete with full-length limbs.
Original adult male tennis-football athlete, lean long legs, realistic stylized adult proportions exactly six heads tall, right-facing 3/4 side profile. Distinct dark auburn swept-back pointed quiff in three chunky spikes, burnt-orange athletic sweatband around forehead, tan warm skin, mature angular jaw, bright tangerine short-sleeve football jersey with ivory V-neck and sleeve trim, midnight navy shorts with one ivory-orange outer seam stripe, ivory calf socks with orange double rings, vivid tangerine turf shoes with ivory soles. Thick clean midnight-navy contour, bold simple 2-tone cel shading, vivid compact color palette, crisp polished cartoon game illustration. Simple believable athletic anatomy. No logos, lettering, equipment, flame, ball, ground, ground shadow, or scenery.

**orange-idle**

Four nearly identical frames showing a subtle seamless breathing loop in a grounded ready stance, knees very gently flexed, one foot ahead, arms relaxed bent and fists loose, focused friendly competitive expression, feet locked in place. Top-left neutral; top-right inhale chest rises slightly; bottom-left end inhale; bottom-right exhale. Keep faces confident and readable, slight head/chest motion only. All four poses stand in place at same anchor. Production sprite art, not a character design exploration.

**orange-kick**

Four successive grounded instep kick poses in reading order. TOP LEFT wind-up, lean forward, right striking leg bent behind, arms balancing. TOP RIGHT at actual ball contact, lean slightly back and extend right leg almost straight horizontally to the RIGHT, instep clearly pointing right, left leg planted under body. BOTTOM LEFT follow-through, right leg extends slightly higher and across, upper body counterbalances. BOTTOM RIGHT recovery, drop right knee toward the ground, maybe raised foot just off ground. Left support foot remains planted in all four frames. Sports animation clear readable silhouettes. Keep athlete moderately sized inside each cell and allow generous space for long extended limbs.

**bleu-idle**

Produce a polished transparent sprite sheet EXACTLY TWO BY TWO, four full bodies, separate, with clear transparent gutters between equal cells, centered in respective quadrants. No ground, text, marks, ball, symbols, shadows, logos, props or effects. Right-facing 3/4 profile. Athletic mature ADULT, long legs (6 heads tall), same scale and design each pose. Rich cel shaded cartoon sports game, clean thick dark navy outlines. Preserve the reference's illustration style. New original rival athlete, same proportions and art style. Distinct dark brown skin, strong jaw, shaved sides with a tall, textured indigo-black curly high top fade, several chunky curved spikes and one curl up front, electric blue forehead sweatband, vivid cobalt blue jersey with white V neck and white sleeve edge, navy shorts with vertical bright cyan stripe, white knee socks with two blue rings, bright blue cleats. NO orange anywhere on his outfit. Match each ready stance from the supplied image. Neutral, breathing in, chest rises, breathing out. Friendly competitive confident smile. Portrait canvas.

**bleu-kick**

Create a production-ready transparent sprite sheet EXACTLY TWO BY TWO, four full bodies, separate, with clear transparent gutters between equal cells, centered in respective quadrants. No ground, text, marks, ball, symbols, shadows, logos, props or effects. Right-facing 3/4 profile. Athletic mature ADULT, long legs (6 heads tall), same scale and design each pose. Rich cel shaded cartoon sports game, clean thick dark navy outlines. Preserve the reference's illustration style, exact skin tone, hair, headband, colors, clothes and shoes, the very same character as supplied. Grounded football kick sequence. Frame one windup with leg behind, frame two extended horizontal rightward kick at waist height while standing on a single planted foot, frame three follow-through slightly higher straight kick, frame four knee drops and leg comes down for recovery. Left foot planted in same spot.

**orange-moods**

Produce a polished transparent sprite sheet EXACTLY TWO BY TWO, four full bodies, separate, with clear transparent gutters between equal cells, centered in respective quadrants. No ground, text, marks, ball, symbols, shadows, logos, props or effects. Right-facing 3/4 profile. Athletic mature ADULT, long legs (6 heads tall), same scale and design each pose. Rich cel shaded cartoon sports game, clean thick dark navy outlines. Preserve the reference's illustration style. Exact same orange athlete and outfit. Top row is jumping in the air with arms for balance, first springing up with a raised knee and second falling down toward landing with legs below. Bottom row is DEFEAT on ground, discouraged. Bottom left standing with head down hands on hips, bottom right slumping chin tucked head down shoulders drop.

**bleu-moods**

Create a production-ready transparent sprite sheet EXACTLY TWO BY TWO, four full bodies, separate, with clear transparent gutters between equal cells, centered in respective quadrants. No ground, text, marks, ball, symbols, shadows, logos, props or effects. Right-facing 3/4 profile. Athletic mature ADULT, long legs (6 heads tall), same scale and design each pose. Rich cel shaded cartoon sports game, clean thick dark navy outlines. Preserve the reference's illustration style, exact skin tone, hair, headband, colors, clothes and shoes, the very same character as supplied. Top row jumping in air, first spring up with knee raised, second coming down toward landing legs below. Bottom row standing in defeat, first sad with head lowered hands on hips, second slumping further chin tucked, shoulders droop.

**orange-run**

Produce a polished transparent sprite sheet EXACTLY FOUR COLUMNS TWO ROWS, eight full bodies, separate, with clear transparent gutters between equal cells, centered in respective cells. No ground, text, marks, ball, symbols, shadows, logos, props or effects. Right-facing 3/4 profile. Athletic mature ADULT, long legs (6 heads tall), same scale and design each pose. Rich cel shaded cartoon sports game, clean thick dark navy outlines. Preserve the reference's illustration style. Wide landscape 2:1 8-frame RUNNING TO THE RIGHT animation of the very same orange character as supplied. Preserve exact outfit, face skin color and hair. Every pose must have distinctly different leg and arm positions to create a continuous sprint cycle. Top row near leg goes from full stride reaching front, to weight down, passing under hip, pushing off behind body. Bottom row far leg goes through same four positions with near side knee coming up in front. Athletic sprints, alternating sides. Avoid standing idle.

**bleu-run**

Create a production-ready transparent sprite sheet EXACTLY FOUR COLUMNS TWO ROWS, eight full bodies, separate, with clear transparent gutters between equal cells, centered in respective cells. No ground, text, marks, ball, symbols, shadows, logos, props or effects. Right-facing 3/4 profile. Athletic mature ADULT, long legs (6 heads tall), same scale and design each pose. Rich cel shaded cartoon sports game, clean thick dark navy outlines. Preserve the reference's illustration style, exact skin tone, hair, headband, colors, clothes and shoes, the very same character as supplied. Landscape 2:1, eight successive RUNNING TO THE RIGHT animation poses, legs cycling through full sprint stride then foot lands then passing under hip then pushes off behind. Bottom row opposite leg forward now, cycling same four positions with arms alternating. Arms drive, knees lift high, athlete leans forward.

**orange-smash et bleu-smash**

Create a production-ready transparent sprite sheet EXACTLY TWO BY TWO, four full bodies, separate, with clear transparent gutters between equal cells, centered in respective quadrants. No ground, text, marks, ball, symbols, shadows, logos, props or effects. Right-facing 3/4 profile. Athletic mature ADULT, long legs (6 heads tall), same scale and design each pose. Rich cel shaded cartoon sports game, clean thick dark navy outlines. Preserve the reference's illustration style, exact skin tone, hair, headband, colors, clothes and shoes, the very same character as supplied. Square canvas. Airborne high scissor kick sequence, facing right, airborne athletic sports poses. Body LEANS BACK as he extends leg diagonally UP to RIGHT to strike over head height. Upper left tuck knee to prepare to kick; upper right explosive high extended athletic kick, straight leg reaching up to head level, other knee bent down. Lower left maximum high kick follow-through; lower right pulls leg back and begins to land. Arms spread to balance. Keep all limbs inside their quadrants with generous room for extended legs.

**orange-win et bleu-win**

Create a production-ready transparent sprite sheet EXACTLY TWO BY TWO, four full bodies, separate, with clear transparent gutters between equal cells, centered in respective quadrants. No ground, text, marks, ball, symbols, shadows, logos, props or effects. Right-facing 3/4 profile. Athletic mature ADULT, long legs (6 heads tall), same scale and design each pose. Rich cel shaded cartoon sports game, clean thick dark navy outlines. Preserve the reference's illustration style, exact skin tone, hair, headband, colors, clothes and shoes, the very same character as supplied. Portrait canvas. Four animation frames celebrating victory joyfully. Feet fixed. Top left pumps one fist smiling, top right raises both fists up laughing, bottom left triumphantly stretches arms in the air with eyes closed, bottom right happy open arms with fists up at shoulder level. Stand tall in all poses. Expressive happy adult face.

**ballon**

A single classic black-and-white hand stitched SOCCER BALL as a polished cartoon mobile sports game sprite. Clean precise symmetrical perfect circular geometry, big deep midnight navy pentagons and bright ivory white hexagons, midnight navy moderately thick outer contour, subtle periwinkle two tone cel shadow on lower right for spherical volume, a few clean white gloss highlights at top left. Simple bold flat vector-like shapes readable at 22 pixels. Fill the image with the entire ball with 4 percent transparent padding. No ground or cast shadow, no logo, no text, no motion effects, no other elements. Transparent background square.

**stade**

2.17:1 ultra-wide LANDSCAPE rectangular background asset for a 2D mobile sports game. Painted cartoon stadium stands at night seen from a high sideline seat looking across. All important detail in TOP 32 percent only. Near top at x=17 and 83 percent, two flaring ice blue glowing banks of floodlights, pointed diagonally inward over a vast oval bowl of stadium crowd, soft light cones. Thin crescent of ink midnight indigo sky, sweeping curved dark navy stadium architecture, softly blurred tiers of tiny low contrast spectator dots in muted deep blue, purple, coral and teal. Cheerful rich illustrated game art. Beautiful lighting, very restrained contrast. Bottom TWO THIRDS featureless dark indigo matte with subtle reflected blue ambient light where our court will be laid later. NO field, grass, court, ball, players, net, goals, text, signage, logos, UI or watermark. Symmetric, clean.

</details>
