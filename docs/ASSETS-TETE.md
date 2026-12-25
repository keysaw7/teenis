# Jeu de tête

## Planches WebP

Les fichiers se trouvent dans `apps/client/public/sprites/`. Toutes les cases sont transparentes, sans fond ni ombre au sol.

| Fichier | Dimensions | Découpage | Octets |
|---|---|---|---:|
| `orange-head.webp` | 1280 × 1280 | 2 × 2 cases de 640 × 640 | 125 704 |
| `bleu-head.webp` | 1280 × 1280 | 2 × 2 cases de 640 × 640 | 110 478 |
| `fx-head.webp` | 768 × 192 | 4 cases de 192 × 192 sur une ligne | 12 660 |

### Repères de contact

L’image 2 est la case supérieure droite, d’indice 1. Les coordonnées en pixels sont mesurées depuis le coin supérieur gauche **de la case**, x vers la droite et y vers le bas. Le point retenu est le bord extérieur du bandeau sur le front. Le pivot au sol est (280, 625).

| Joueur | Front dans la case | Décalage depuis le pivot | Front dans la planche |
|---|---|---|---|
| Orange | (483, 136) | (+203, −489) | (1123, 136) |
| Bleu | (478, 138) | (+198, −487) | (1118, 138) |

Les deux joueurs regardent vers la droite. Pour le joueur retourné horizontalement, inverser le signe du décalage horizontal avant de multiplier par l’échelle d’affichage. L’impact graphique est centré en (96, 96) dans sa case.

### Consignes de création

Les poses ont été créées avec ImageGen intégré en prenant comme références les planches d’attente originales `orange-idle.webp` et `bleu-idle.webp`. Conserver pour chaque joueur sa silhouette adulte, sa coiffure, son bandeau, sa tenue, les contours bleu nuit et les ombres franches. Garder les deux pieds plantés, les genoux fléchis et l’échelle d’environ 600 px debout. Exclure ballon, ombre portée, texte et effets des planches de personnage.

Ordre de lecture par lignes, de gauche à droite.

1. **Armé** — Buste en arrière, bras écartés, regard dirigé vers la droite.
2. **Contact** — Projeter le buste et le front vers la droite, menton rentré, bras tirés en arrière.
3. **Accompagnement** — Pousser le buste encore plus loin et abaisser la tête dans le prolongement de la trajectoire.
4. **Retour** — Redresser le corps et ramener les bras vers la position d’attente.

L’effet a été dessiné sur grille et exporté en WebP sans perte. Quatre pointes blanc menthe, des éclats dorés en diagonale et une onde circulaire reprennent le trait de la première ligne de `fx.webp`. Les éclats s’écartent et l’onde devient translucide à la quatrième image.

## Sons et droits

Les fichiers se trouvent dans `apps/client/public/audio/`. Format MP3 mono, 48 kHz, débit constant de 96 kbit/s.

| Fichier | Durée décodée | Attaque mesurée |
|---|---:|---:|
| `head-1.mp3` | 189 ms | 0,85 ms |
| `head-2.mp3` | 206 ms | 0,40 ms |
| `head-3.mp3` | 179 ms | 0,21 ms |

Les trois prises originales ont été créées pour Jeumaza avec OpenAI Sound à partir d’une description textuelle de contacts du front sur un ballon gonflé. Micro proche, son rond, mat et bref, sans voix, musique ou ambiance. Le montage comprend une coupe à l’attaque, une égalisation des bas médiums, une saturation douce, un fondu de fin et un ajustement du niveau. Les fichiers `kick-*.mp3` servent uniquement de référence d’écoute et de niveau.

Ces trois créations sont destinées à l’exploitation du jeu, y compris commerciale. Aucun échantillon de banque tierce ni redevance de bibliothèque. Entre OpenAI et l’utilisateur, les droits sur les sorties reviennent à l’utilisateur dans la mesure permise par la loi et selon les conditions du compte de création. [Conditions d’utilisation d’OpenAI pour l’Europe, section « Contenu »](https://openai.com/fr-FR/policies/eu-terms-of-use/)

## Contrôles sur les exports

- Superposition de chaque case avec la case d’attente correspondante et lecture en boucle à 80 px. Les extrémités des semelles sont à 2 px au plus de la référence sur la grille de 640 px.
- Vérification du canal alpha, des marges transparentes et de la séparation des cases.
- Écoute successive de `kick-1.mp3` et des trois variantes décodées. L’énergie pondérée K sur une fenêtre commune de 400 ms diffère de moins de 0,1 dB de la moyenne des trois frappes au pied. Le seuil d’attaque est fixé à 2 % de la pleine échelle.
