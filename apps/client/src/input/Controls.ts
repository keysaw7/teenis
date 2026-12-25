import * as Phaser from "phaser";
import type { PlayerInput } from "@jeumaza/shared";
import { WORLD_VIEW } from "../view/screen.ts";

const STICK_RADIUS = 84;
const STICK_HOME = { x: 175, y: 778 };
const DEAD_ZONE = 0.2;
/** Durée minimale d'un appui, en ms : un tap plus court qu'une image compte quand même. */
const MIN_PRESS = 50;
const { width } = WORLD_VIEW;

/** Joystick et boutons tactiles, avec le clavier en secours sur ordinateur. */
export class Controls {
  private stickPointer: number | null = null;
  private stick = { x: 0, z: 0 };
  private readonly origin = { ...STICK_HOME };
  private readonly base: Phaser.GameObjects.Image;
  private readonly knob: Phaser.GameObjects.Image;
  private readonly jump: TouchButton;
  private readonly kick: TouchButton;
  private readonly keys: Record<string, Phaser.Input.Keyboard.Key> | undefined;

  static preload(scene: Phaser.Scene): void {
    for (const key of ["stick", "knob", "saut", "chaussure", "jump", "shoot"]) {
      scene.load.image(key, `sprites/${key}.webp`);
    }
  }

  constructor(scene: Phaser.Scene) {
    this.base = scene.add.image(STICK_HOME.x, STICK_HOME.y, "stick").setDisplaySize(198, 198).setDepth(450);
    this.knob = scene.add.image(STICK_HOME.x, STICK_HOME.y, "knob").setDisplaySize(84, 84).setDepth(451);
    this.jump = new TouchButton(scene, width - 345, 790, 74, "jump", "saut");
    this.kick = new TouchButton(scene, width - 155, 770, 88, "shoot", "chaussure");

    this.keys = scene.input.keyboard?.addKeys(
      "LEFT,RIGHT,UP,DOWN,A,Q,D,W,Z,S,SPACE,X,K,SHIFT",
    ) as Record<string, Phaser.Input.Keyboard.Key> | undefined;

    scene.input.on("pointerdown", this.onDown, this);
    scene.input.on("pointermove", this.onMove, this);
    scene.input.on("pointerup", this.onUp, this);
    scene.input.on("pointerupoutside", this.onUp, this);
    scene.game.events.on(Phaser.Core.Events.BLUR, this.release, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.game.events.off(Phaser.Core.Events.BLUR, this.release, this);
    });
  }

  hide(): void {
    this.base.setVisible(false);
    this.knob.setVisible(false);
    this.jump.hide();
    this.kick.hide();
  }

  read(): PlayerInput {
    const down = (...names: string[]) => names.some((name) => this.keys?.[name]?.isDown);
    const keyX = Number(down("RIGHT", "D")) - Number(down("LEFT", "A", "Q"));
    const keyZ = Number(down("DOWN", "S")) - Number(down("UP", "W", "Z"));
    const hasKeys = keyX !== 0 || keyZ !== 0;
    return {
      moveX: hasKeys ? keyX : this.stick.x,
      moveZ: hasKeys ? keyZ : this.stick.z,
      jump: this.jump.read() || down("SPACE"),
      kick: this.kick.read() || down("X", "K", "SHIFT"),
    };
  }

  private onDown(pointer: Phaser.Input.Pointer): void {
    if (pointer.x < width / 2) {
      // Le joystick se place sous le pouce, sauf sur la zone du bouton menu.
      if (this.stickPointer !== null || pointer.y < 160) return;
      this.stickPointer = pointer.id;
      this.origin.x = pointer.x;
      this.origin.y = pointer.y;
      this.onMove(pointer);
      return;
    }
    // Zones tactiles plus larges que les boutons ; le plus proche gagne.
    const nearest = [this.jump, this.kick]
      .map((button) => ({ button, distance: button.distance(pointer) }))
      .sort((a, b) => a.distance - b.distance)[0];
    if (nearest && nearest.distance < 90) nearest.button.press(pointer.id);
  }

  private onMove(pointer: Phaser.Input.Pointer): void {
    if (pointer.id !== this.stickPointer) return;
    const dx = pointer.x - this.origin.x;
    const dy = pointer.y - this.origin.y;
    const size = Math.hypot(dx, dy);
    const ratio = size > STICK_RADIUS ? STICK_RADIUS / size : 1;
    const isActive = size > STICK_RADIUS * DEAD_ZONE;
    this.stick = isActive
      ? { x: (dx * ratio) / STICK_RADIUS, z: (dy * ratio) / STICK_RADIUS }
      : { x: 0, z: 0 };
    this.base.setPosition(this.origin.x, this.origin.y);
    this.knob.setPosition(this.origin.x + dx * ratio, this.origin.y + dy * ratio);
  }

  private onUp(pointer: Phaser.Input.Pointer): void {
    this.jump.release(pointer.id);
    this.kick.release(pointer.id);
    if (pointer.id === this.stickPointer) this.resetStick();
  }

  /** Relâche tout quand l'appli passe en arrière-plan. */
  private release(): void {
    this.jump.reset();
    this.kick.reset();
    this.resetStick();
  }

  private resetStick(): void {
    this.stickPointer = null;
    this.stick = { x: 0, z: 0 };
    this.base.setPosition(STICK_HOME.x, STICK_HOME.y);
    this.knob.setPosition(STICK_HOME.x, STICK_HOME.y);
  }
}

class TouchButton {
  private pointerId: number | null = null;
  /** Appui pas encore pris en compte par le match. */
  private isPending = false;
  private pressedAt = 0;
  private readonly button: Phaser.GameObjects.Container;

  constructor(
    scene: Phaser.Scene,
    private readonly x: number,
    private readonly y: number,
    private readonly radius: number,
    texture: string,
    glyph: string,
  ) {
    const diameter = radius * 2.12;
    const bg = scene.add.image(0, 0, texture).setDisplaySize(diameter, diameter);
    const icon = scene.add.image(0, -3, glyph);
    this.button = scene.add.container(x, y, [bg, icon]).setDepth(450);
  }

  hide(): void {
    this.button.setVisible(false);
  }

  /** État du bouton pour cette image. */
  read(): boolean {
    const isPressed = this.pointerId !== null || this.isPending;
    if (performance.now() - this.pressedAt >= MIN_PRESS) this.isPending = false;
    return isPressed;
  }

  /** Distance au bord du bouton, négative à l'intérieur. */
  distance(pointer: Phaser.Input.Pointer): number {
    return Math.hypot(pointer.x - this.x, pointer.y - this.y) - this.radius;
  }

  press(id: number): void {
    this.pointerId = id;
    this.isPending = true;
    this.pressedAt = performance.now();
    this.button.setScale(0.9);
  }

  reset(): void {
    this.isPending = false;
    this.release(this.pointerId);
  }

  release(id: number | null): void {
    if (id !== this.pointerId) return;
    this.pointerId = null;
    this.button.setScale(1);
  }
}
