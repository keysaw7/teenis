import { WORLD_VIEW } from "./screen.ts";

/** Caméra placée au-dessus de la touche avant, inclinée vers le court. */
const CAMERA = { distance: 2400, tilt: 0.56, horizon: 462 } as const;

export interface ScreenPoint {
  x: number;
  y: number;
  /** Taille apparente : plus grande près du spectateur. */
  scale: number;
}

/** Place un point du monde 3D (x longueur, y hauteur, z largeur) sur l'écran. */
export function project(x: number, y: number, z: number): ScreenPoint {
  const scale = CAMERA.distance / (CAMERA.distance - z);
  return {
    x: WORLD_VIEW.width / 2 + x * scale,
    y: CAMERA.horizon + z * CAMERA.tilt * scale - y * scale,
    scale,
  };
}

/** Ordre d'affichage : ce qui est plus près du spectateur passe devant. */
export const depthOf = (z: number): number => 100 + z / 10;
