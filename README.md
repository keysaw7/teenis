# Jeumaza

Tennis-ballon 1v1 pour téléphone, sur un court vu en 3D inclinée.
Jouer : https://teenis.vercel.app (chaque push sur `main` met le site à jour).

Vision et règles : [docs/VISION.md](docs/VISION.md). Visuels à remplacer : [docs/ASSETS.md](docs/ASSETS.md).

## Lancer

Il faut Node 22.12 ou plus.

```bash
npm install
npm run dev
```

Le jeu s'ouvre sur http://localhost:5173. Pour l'essayer sur un téléphone connecté au même Wi-Fi,
ouvre l'adresse « Network » affichée dans le terminal.

| Commande | Rôle |
|---|---|
| `npm run dev` | Jeu, contre le bot |
| `npm run dev:server` | Serveur de match (port 2567) |
| `npm test` | Tests de la simulation et du serveur |
| `npm run typecheck` | Vérification TypeScript |
| `npm run build` | Version de production dans `apps/client/dist` |

Clavier : flèches ou ZQSD pour bouger et viser, espace pour sauter, X pour frapper.

## Structure

- `packages/shared` : règles et physique du match, bot, format des messages. Aucun affichage.
- `apps/client` : jeu Phaser (scènes, commandes tactiles, dessin).
- `apps/server` : serveur Colyseus qui fait tourner les matchs en ligne.

Les réglages de gameplay sont tous dans `packages/shared/src/config.ts`, les couleurs dans
`apps/client/src/theme.ts`.
