# Levée et retournée

Les fichiers de jeu sont relatifs à `apps/client/public/`. Les coordonnées sont locales à la case,
en pixels depuis le coin supérieur gauche, x vers la droite et y vers le bas. Tous les joueurs
attaquent vers la droite. Retourner la planche à l’affichage pour le camp opposé.

## Planches classiques

Chaque WebP transparent contient quatre cases de 640 × 640, sur deux lignes et deux colonnes.
Lecture par lignes, de gauche à droite. Le pivot est (280, 625). L’image de contact est la deuxième,
en haut à droite, indice 1. Le repère correspond au bord extérieur du dessus de la chaussure,
à proximité des lacets.

| Fichier | Dimensions | Contact dans la case | Depuis le pivot | Dans la planche |
|---|---|---|---|---|
| `sprites/orange-lift.webp` | 1280 × 1280 | (375, 497) | (+95, −128) | (1015, 497) |
| `sprites/bleu-lift.webp` | 1280 × 1280 | (375, 508) | (+95, −117) | (1015, 508) |
| `sprites/orange-bicycle.webp` | 1280 × 1280 | (320, 90) | (+40, −535) | (960, 90) |
| `sprites/bleu-bicycle.webp` | 1280 × 1280 | (320, 90) | (+40, −535) | (960, 90) |

La levée passe de l’armé à la touche sous le ballon, puis à l’accompagnement vers la taille
et au retour en appui. La retournée enchaîne bascule, extension verticale en ciseau, passage
du pied au-dessus de la tête et regroupement. La tête se trouve à droite lors du contact.
Les dessins ont été réalisés avec ImageGen à partir des modèles de Jeumaza.

## Variantes et impact

Les six planches de `sprites/skins/` mesurent 960 × 480. Chaque ligne contient quatre cases
de 240 × 240, avec un pivot en (105, 234). La première ligne couvre la levée, la deuxième
la retournée. Les contacts correspondent aux indices 1 et 5.

| Personnage | Camp orange | Camp bleu |
|---|---|---|
| Éclipse | `orange-eclipse-moves.webp` | `bleu-eclipse-moves.webp` |
| Rétro | `orange-retro-moves.webp` | `bleu-retro-moves.webp` |
| Volt | `orange-volt-moves.webp` | `bleu-volt-moves.webp` |

`sprites/fx-bicycle.webp` mesure 768 × 192. Quatre cases de 192 × 192 sur une ligne.
L’étoile blanche et or, l’arc et l’onde de choc sont centrés en (96, 96). L’onde disparaît
sur la dernière case. Le contrôle visuel utilise un cycle de 260 ms, avec des poses de
35, 65, 80 puis 80 ms, à 80 px.

## Audio

MP3 mono, 48 kHz, 96 kbit/s. Durées mesurées après décodage. La crête est estimée par
suréchantillonnage ×4. Le niveau relatif compare l’énergie pondérée K sur une même fenêtre
de 500 ms à la moyenne des frappes au pied pour la levée et des smashs pour la retournée.

| Fichier | Durée | Crête estimée | Niveau relatif | Départ |
|---|---:|---:|---:|---|
| `audio/lift-1.mp3` | 150 ms | −9,3 dBTP | −7,3 dB | Touche immédiate |
| `audio/lift-2.mp3` | 175 ms | −8,3 dBTP | −7,8 dB | Touche immédiate |
| `audio/bicycle-1.mp3` | 432 ms | −1,4 dBTP | +3,1 dB | Souffle puis impact à 23 ms |
| `audio/bicycle-2.mp3` | 464 ms | −1,6 dBTP | +2,2 dB | Souffle puis impact à 26 ms |

Les quatre sons proviennent de prises originales créées pour Jeumaza avec OpenAI Sound
à partir de descriptions de touches de ballon, d’impacts sur cuir et de déplacements d’air.
Le montage combine découpe, égalisation, réglage de hauteur, superposition du souffle
et de la frappe, saturation douce et fondu de fin. Les fichiers de frappe et de smash du jeu
servent de références d’écoute.

Ces créations sont destinées à l’exploitation commerciale de Jeumaza. Elles n’incorporent
aucun échantillon de banque tierce. Dans la relation entre OpenAI et l’utilisateur, les droits
sur les sorties reviennent à l’utilisateur dans la mesure permise par la loi et selon les conditions
du compte de création. [Conditions d’utilisation d’OpenAI pour l’Europe](https://openai.com/fr-FR/policies/eu-terms-of-use/)
