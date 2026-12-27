# Vision

Un tennis-ballon 1v1 nerveux, compris en deux secondes et jouable avec un ami via un lien.

- Court de tennis rectangulaire vu en 3D inclinée, jeu à l'horizontale quel que soit le sens du téléphone, un joueur de chaque côté du filet.
- On se déplace dans les deux sens, on saute et on frappe du pied ou de la tête. Pas de jetpack ni de boost.
- Persos adultes et élancés, style dessin animé des images de `docs/references/`
  (leurs proportions, le jetpack et la jauge ne sont plus d'actualité).
- Lisibilité avant tout : ombre du ballon et cible au sol pour savoir où aller.

## Règles

- Un seul rebond autorisé, une seule frappe par camp, précédée au plus de trois levées. La volée est permise.
- Point perdu : deux rebonds, ballon dehors ou dans le filet.
- Premier à 7 avec 2 points d'écart ; à 10, un seul point suffit.
- Le service change tous les deux points.
- Le jeu accélère à chaque frappe de l'échange.

## Frappe

- Le stick vise : vers le filet = long, vers l'arrière = court, haut/bas = sur les côtés.
- Un ballon frappé loin du corps en largeur dévie : viser la ligne en bout de course peut sortir.
- Sauter puis frapper un ballon haut fait un smash. Il faut pour ça monter vers le filet.
- Deux boutons. La frappe choisit le geste : pied, tête si le ballon est à hauteur de tête, smash en
  l'air. La tête renvoie plus vite et plus tendu, dans une zone plus étroite.
- La flèche fait sauter, ou lève le ballon s'il est bas et à portée. Sauter puis frapper ce ballon
  levé fait une retournée, le coup le plus puissant. Le stick décale la levée.
- Jusqu'à trois levées d'affilée, comme des jongles : on relève quand le ballon retombe aux jambes.
  Ensuite il faut renvoyer. Si le ballon levé touche le sol, le point est perdu.

## Bot

- Trois niveaux : facile, moyen et difficile, choisis avec le terrain. Réglages dans `packages/shared/src/bot.ts`.
- Il suit les mêmes règles que le joueur : le niveau change sa vitesse, ses réflexes, sa précision et ses coups.

## Maps

- L'hôte choisit le décor avant d'inviter, son ami joue dessus. Contre le bot, on choisit aussi.
- Une map ne change que l'habillage et le fond sonore : terrain, physique et règles sont identiques.

## Étapes

1. **Prototype contre le bot** : fait.
2. **Sensations** : réglages sur de vrais téléphones, sons, assets définitifs (voir ASSETS.md).
3. **1v1 en ligne** : inviter par lien, `OnlineMatch` côté client, prédiction, reconnexion, hébergement.
4. **Contenu** : skins (faits, chaque joueur choisit sa tenue et son ami la voit), installation en PWA.
