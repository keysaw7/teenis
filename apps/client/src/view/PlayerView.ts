import type * as Phaser from "phaser";
import { KICK, attackDir } from "@jeumaza/shared";
import type { PlayerState, Side } from "@jeumaza/shared";
import { COLORS } from "../theme.ts";
import { depthOf, project } from "./projection.ts";
import { equippedSkin, loadSkin, POSES, SKIN_FRAME_SIZE, skinFrame, TEAMS } from "./skins.ts";
import type { Pose } from "./skins.ts";

export type Reaction = "win" | "lose" | null;
const FRAME = { frameWidth: 640, frameHeight: 640 };
const FOOT = { x: 280, y: 625 };

function poseOf(gesture: PlayerState["gesture"], isAirborne: boolean): Pose {
  if (gesture === "head" || gesture === "lift" || gesture === "bicycle") return gesture;
  return isAirborne ? "smash" : "kick";
}

/** Fin des images 1, 2 et 3 après le contact, puis fin du geste. La retournée dure plus longtemps. */
const TIMING = [0.065, 0.145, 0.26] as const;
const BICYCLE_TIMING = [0.09, 0.22, KICK.cooldown] as const;

export class PlayerView {
  private readonly sprite: Phaser.GameObjects.Image;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private stride = 0;
  private time = 0;
  private reaction: Reaction = null;
  private reactionStart = 0;
  private contactPending = false;
  private contactTime: number | null = null;

  static preload(scene: Phaser.Scene): void {
    for (const team of TEAMS) {
      for (const pose of POSES) {
        const key = `${team}-${pose}`;
        scene.load.spritesheet(key, `sprites/${key}.webp`, FRAME);
      }
    }
  }

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly side: Side,
    private readonly skin: string = equippedSkin(side),
  ) {
    // La tenue d'un adversaire se charge pendant le décompte, sans retarder le match.
    loadSkin(scene, side, skin);
    scene.load.start();
    this.shadow = scene.add.ellipse(0, 0, 100, 28, COLORS.ink, 0.32).setDepth(4);
    this.sprite = scene.add.image(0, 0, `${TEAMS[side]}-idle`, 0)
      .setOrigin(FOOT.x / FRAME.frameWidth, FOOT.y / FRAME.frameHeight);
  }

  showKickContact(): void {
    this.contactPending = true;
  }

  /** Coordonnées interpolées des pieds. Seuls les compteurs d'animation sont locaux. */
  update(
    player: PlayerState,
    x: number,
    y: number,
    z: number,
    deltaSeconds: number,
    reaction: Reaction = null,
    zoom = 1,
  ): void {
    this.time += deltaSeconds;
    const dir = attackDir(this.side);
    const speed = Math.hypot(player.vx, player.vz);
    const isAirborne = y > 1;
    const isRunning = !isAirborne && speed > 60;
    const sinceKick = KICK.cooldown - player.kickCooldown;
    const [contactEnd, followEnd, gestureEnd] = player.gesture === "bicycle" ? BICYCLE_TIMING : TIMING;
    // Un saut lancé juste après la levée reprend la main sur elle.
    const isCut = player.gesture === "lift" && isAirborne;
    const isKicking = player.kickCooldown > 0 && sinceKick < gestureEnd && !isCut;
    const isRetreating = isRunning && !isKicking && player.vx * dir < -220;
    const facing = isRetreating ? -dir : dir;

    if (this.contactPending) this.contactTime = this.time;
    else if (!isKicking) this.contactTime = null;
    this.contactPending = false;
    if (this.reaction !== reaction) {
      this.reaction = reaction;
      this.reactionStart = this.time;
    }

    let pose: Pose = "idle";
    let frame = Math.floor(this.time * 5) % 4;
    if (isKicking) {
      pose = poseOf(player.gesture, isAirborne);
      // Sur contact, on saute immédiatement l'armé, y compris pour un tir anticipé.
      const elapsed = this.contactTime === null ? sinceKick - 0.035 : this.time - this.contactTime;
      if (elapsed < 0) frame = 0;
      else if (elapsed < contactEnd) frame = 1;
      else if (elapsed < followEnd) frame = 2;
      else frame = 3;
    } else if (isAirborne) {
      pose = "moods";
      frame = player.vy > 0 ? 0 : 1;
    } else if (isRunning) {
      this.stride += deltaSeconds * (6 + speed * 0.019);
      frame = Math.floor(this.stride * 4 / Math.PI) % 8;
      pose = "run";
    } else if (reaction) {
      const elapsed = this.time - this.reactionStart;
      if (reaction === "win") {
        pose = "win";
        frame = Math.floor(elapsed * 6) % 4;
      } else {
        pose = "moods";
        frame = elapsed < 0.42 ? 2 : 3;
      }
    }

    const ground = project(x, 0, z);
    const feet = project(x, y, z);
    const bounce = reaction === "win" && !isRunning ? Math.abs(Math.sin(this.time * 9)) * 16 : 0;
    const skin = skinFrame(this.scene, this.side, this.skin, pose, frame);
    const spriteRatio = skin ? FRAME.frameWidth / SKIN_FRAME_SIZE : 1;
    const scale = feet.scale * zoom * spriteRatio / 3;
    this.sprite
      .setTexture(skin?.key ?? `${TEAMS[this.side]}-${pose}`, skin?.frame ?? frame)
      .setPosition(feet.x, feet.y - bounce)
      .setScale(scale * facing, scale)
      .setDepth(depthOf(z));
    this.shadow
      .setPosition(ground.x, ground.y)
      .setScale(ground.scale * zoom * (1 - Math.min(0.45, (y + bounce) / 320)));
  }
}
