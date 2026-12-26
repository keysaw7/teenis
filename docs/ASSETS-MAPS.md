# Terrains de Teenis

Les cinq terrains utilisent quatre calques de 1920 × 886, superposés à l’origine du repère.
Ordre de rendu de l’arrière vers l’avant. Décor, court, filet avec son ombre, puis poteau avant.
Le poteau avant se place devant les joueurs. Les aperçus opaques de 520 × 240 composent
ces mêmes calques.

| Terrain | Décor | Court et bordure | Filet et poteau |
|---|---|---|---|
| Plage | Soleil couchant, océan, palmiers et tribunes en bois sous les guirlandes | Sable beige, bord en planches et tranche brune | Bambou doré et corde claire |
| Toits | Ville futuriste, antennes, citernes et public derrière les parapets | Résine ardoise violacée, béton et liseré violet | Métal bleuté et lumière cyan |
| Jungle | Temple moussu, lianes, cascade et animaux sur les gradins | Herbe rase vert profond et dalles moussues | Bois et lianes, cordage clair |
| Banquise | Aurore, montagnes, icebergs, igloos, manchots et ours | Glace bleu moyen désaturé, marge enneigée et tranche froide | Glace facettée et filets blanc bleuté |
| Espace | Terre, dômes lunaires, fusées et public en combinaison | Panneaux gris-violet et liseré lumineux fin | Métal spatial et lumière froide |

Les décors sont des illustrations originales produites avec ImageGen. Le bas des décors
s’estompe vers un sol sombre autour de la ligne d’horizon. Les couleurs des surfaces ont été
choisies pour détacher les joueurs, le ballon et les repères orange, bleu et rouge.

Les calques transparents conservent le canal alpha du Stade de nuit pixel pour pixel.
Les 41 421 pixels opaques au cœur des lignes sont identiques au calque de référence et
les courts sont encodés en WebP sans perte. Les points du tracé se trouvent à (345, 300),
(1575, 300), (1772, 676) et (148, 676). Le filet occupe l’emprise x 938–1011, y 195–712
et le poteau avant x 941–979, y 581–708, bornes supérieures exclues.

## Ambiances

Les ambiances sont des créations originales réalisées avec OpenAI Sound. Pour Plage, le fond
mêle ressac, mouettes et public diffus. Toits mêle circulation lointaine, ventilation et public.
Jungle associe oiseaux, insectes et cascade. Banquise combine vent doux, glace et public étouffé.
Espace superpose la ventilation de la station et des bips discrets.

Les cinq fichiers sont encodés en MP3 mono, 48 kHz, à 96 kbit/s constant. La boucle est
formée par un fondu croisé de 1,5 s vers la prise qui précède le point de départ. Le niveau
pondéré K après décodage diffère de moins de 0,01 dB de `stands.mp3`. Trois passages ont été
décodés et rendus dans Chrome pour chaque fichier. La variation entre les échantillons de part
et d’autre de chaque raccord se situe sous le 99e percentile des variations internes du signal.

Les sons sont destinés à Teenis, y compris à son exploitation commerciale. Les conditions
du compte de création déterminent les droits sur les sorties. Dans la relation entre OpenAI
et l’utilisateur, les droits sur les sorties reviennent à l’utilisateur dans la mesure permise
par la loi. [Conditions d’utilisation d’OpenAI pour l’Europe](https://openai.com/fr-FR/policies/eu-terms-of-use/)

## Inventaire

Les chemins du tableau sont relatifs à `apps/client/public/`. Poids des 30 médias
**2 177 298 octets**.

| Fichier | Dimensions ou durée décodée | Octets |
|---|---:|---:|
| `sprites/maps/plage-decor.webp` | 1920 × 886 | 114 906 |
| `sprites/maps/plage-court.webp` | 1920 × 886 | 61 480 |
| `sprites/maps/plage-filet.webp` | 1920 × 886 | 17 652 |
| `sprites/maps/plage-poteau.webp` | 1920 × 886 | 4 826 |
| `sprites/maps/plage-apercu.webp` | 520 × 240 | 23 798 |
| `audio/ambiance-plage.mp3` | 17,2 s | 207 116 |
| `sprites/maps/toits-decor.webp` | 1920 × 886 | 93 874 |
| `sprites/maps/toits-court.webp` | 1920 × 886 | 52 930 |
| `sprites/maps/toits-filet.webp` | 1920 × 886 | 16 300 |
| `sprites/maps/toits-poteau.webp` | 1920 × 886 | 4 816 |
| `sprites/maps/toits-apercu.webp` | 520 × 240 | 19 592 |
| `audio/ambiance-toits.mp3` | 18 s | 216 620 |
| `sprites/maps/jungle-decor.webp` | 1920 × 886 | 126 096 |
| `sprites/maps/jungle-court.webp` | 1920 × 886 | 95 798 |
| `sprites/maps/jungle-filet.webp` | 1920 × 886 | 17 072 |
| `sprites/maps/jungle-poteau.webp` | 1920 × 886 | 4 680 |
| `sprites/maps/jungle-apercu.webp` | 520 × 240 | 29 232 |
| `audio/ambiance-jungle.mp3` | 17,6 s | 212 012 |
| `sprites/maps/banquise-decor.webp` | 1920 × 886 | 82 996 |
| `sprites/maps/banquise-court.webp` | 1920 × 886 | 88 010 |
| `sprites/maps/banquise-filet.webp` | 1920 × 886 | 17 202 |
| `sprites/maps/banquise-poteau.webp` | 1920 × 886 | 4 804 |
| `sprites/maps/banquise-apercu.webp` | 520 × 240 | 21 614 |
| `audio/ambiance-banquise.mp3` | 18 s | 216 620 |
| `sprites/maps/espace-decor.webp` | 1920 × 886 | 115 862 |
| `sprites/maps/espace-court.webp` | 1920 × 886 | 53 382 |
| `sprites/maps/espace-filet.webp` | 1920 × 886 | 14 990 |
| `sprites/maps/espace-poteau.webp` | 1920 × 886 | 4 724 |
| `sprites/maps/espace-apercu.webp` | 520 × 240 | 21 674 |
| `audio/ambiance-espace.mp3` | 18 s | 216 620 |

Ce document, `docs/ASSETS-MAPS.md`, est le 31e fichier de la livraison.
