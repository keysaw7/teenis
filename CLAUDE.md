# Jeumaza

Tennis-ballon 1v1 mobile. Voir README.md (commandes, structure) et docs/VISION.md (vision, règles, étapes).

## Règles

- `packages/shared` reste déterministe et sans dépendance : pas de Phaser, DOM, `Math.random` ni horloge.
  Le client et le serveur exécutent la même fonction `step()`.
- `GameState` ne contient que des données simples (copiable et envoyable en JSON).
- Le serveur fait autorité : le client n'envoie que ses commandes, validées par `parseInput`.
- L'affichage lit l'état du match et ne le modifie jamais. Il passe par l'interface `Match`.
- Repère 3D de la simulation : x longueur, y hauteur, z largeur, origine au pied du filet.
  Seul `view/projection.ts` convertit vers l'écran.
- Valeurs de gameplay dans `config.ts`, couleurs dans `theme.ts`.
- Textes du jeu en français.
- Avant de terminer : `npm run typecheck && npm test`.
