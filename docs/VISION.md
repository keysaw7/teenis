# Vision

Un tennis-ballon 1v1 nerveux, compris en deux secondes et jouable avec un ami via un lien.

- Court de tennis rectangulaire vu en 3D inclinée, téléphone à l'horizontale, un joueur de chaque côté du filet.
- On se déplace dans les deux sens, on saute et on frappe du pied ou de la tête. Pas de jetpack ni de boost.
- Persos adultes et élancés, style dessin animé des images de `docs/references/`
  (leurs proportions, le jetpack et la jauge ne sont plus d'actualité).
- Lisibilité avant tout : ombre du ballon et cible au sol pour savoir où aller.

## Règles

- Un seul rebond autorisé, une seule frappe par camp. La volée est permise.
- Point perdu : deux rebonds, ballon dehors ou dans le filet.
- Premier à 7 avec 2 points d'écart ; à 10, un seul point suffit.
- Le service change tous les deux points.
- Le jeu accélère à chaque frappe de l'échange.

## Frappe

- Le stick vise : vers le filet = long, vers l'arrière = court, haut/bas = sur les côtés.
- Un ballon frappé loin du corps en largeur dévie : viser la ligne en bout de course peut sortir.
- Sauter puis frapper un ballon haut fait un smash. Il faut pour ça monter vers le filet.
- La tête a son bouton. Elle prend un ballon à hauteur de tête, dans une zone plus étroite que le
  pied, et renvoie plus vite et plus tendu.

## Étapes

1. **Prototype contre le bot** : fait.
2. **Sensations** : réglages sur de vrais téléphones, sons, assets définitifs (voir ASSETS.md).
3. **1v1 en ligne** : inviter par lien, `OnlineMatch` côté client, prédiction, reconnexion, hébergement.
4. **Contenu** : skins (faits, chaque joueur choisit sa tenue et son ami la voit), installation en PWA.
