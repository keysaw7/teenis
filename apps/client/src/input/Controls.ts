import * as Phaser from "phaser";
import type { PlayerInput } from "@jeumaza/shared";
import { WORLD_VIEW, onScreen } from "../view/screen.ts";
import { CONTROLS, loadSpots, radiusOf } from "./layout.ts";
import type { Spot } from "./layout.ts";

const STICK_RADIUS = 84;
const DEAD_ZONE = 0.2;
/** Durée minimale d'un appui, en ms : un tap plus court qu'une image compte quand même. */
const MIN_PRESS = 50;
const CENTER = WORLD_VIEW.width / 2;

const GLYPHS = { jump: "saut", kick: "chaussure" } as const;
const BUTTONS = { jump: "jump", kick: "shoot" } as const;

/** Joystick à 100 %, au repos. */
export function addStickView(scene: Phaser.Scene): { view: Phaser.GameObjects.Container; knob: Phaser.GameObjects.Image } {
  const base = scene.add.image(0, 0, "stick").setDisplaySize(198, 198);
  const knob = scene.add.image(0, 0, "knob").setDisplaySize(84, 84);
  return { view: scene.add.container(0, 0, [base, knob]).setDepth(450), knob };
}

/** Bouton à 100 %, avec son symbole. */
export function addTouchView(
  scene: Phaser.Scene, id: "jump" | "kick",
): { view: Phaser.GameObjects.Container; icon: Phaser.GameObjects.Image } {
  const { radius } = CONTROLS[id];
  const bg = scene.add.image(0, 0, BUTTONS[id]).setDisplaySize(radius * 2.12, radius * 2.12);
  const icon = scene.add.image(0, -3, GLYPHS[id]);
  return { view: scene.add.container(0, 0, [bg, icon]).setDepth(450), icon };
}

/** Joystick et boutons tactiles, avec le clavier en secours sur ordinateur. */
export class Controls {
  private stickPointer: number | null = null;
  private stick = { x: 0, z: 0 };
  /** Place et taille choisies dans les réglages. */
  private home: Spot = { x: 0, y: 0, scale: 1 };
  private readonly origin = { x: 0, y: 0 };
  private readonly base: Phaser.GameObjects.Container;
  private readonly knob: Phaser.GameObjects.Image;
  private readonly jump: TouchButton;
  private readonly kick: TouchButton;
  private readonly keys: Record<string, Phaser.Input.Keyboard.Key> | undefined;

  static preload(scene: Phaser.Scene): void {
    for (const key of ["stick", "knob", "saut", "chaussure", "jump", "shoot", "lever"]) {
      scene.load.image(key, `sprites/${key}.webp`);
    }
  }

  constructor(private readonly scene: Phaser.Scene) {
    const { view, knob } = addStickView(scene);
    this.base = view;
    this.knob = knob;
    this.jump = new TouchButton(scene, "jump");
    this.kick = new TouchButton(scene, "kick");

    onScreen(scene, (area) => {
      const spots = loadSpots(area);
      this.home = spots.stick;
      this.base.setScale(this.home.scale);
      this.jump.place(spots.jump);
      this.kick.place(spots.kick);
      this.resetStick();
    });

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
    this.jump.hide();
    this.kick.hide();
  }

  /** Le bouton de saut montre quand il va lever le ballon. */
  showLift(isLift: boolean): void {
    this.jump.setGlyph(isLift ? "lever" : "saut");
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

  /** Position du doigt dans la zone de jeu. */
  private locate(pointer: Phaser.Input.Pointer): { x: number; y: number } {
    const { scrollX, scrollY } = this.scene.cameras.main;
    return { x: pointer.x + scrollX, y: pointer.y + scrollY };
  }

  private onDown(pointer: Phaser.Input.Pointer): void {
    const point = this.locate(pointer);
    // Zones tactiles plus larges que les boutons ; le plus proche gagne.
    const nearest = [this.jump, this.kick]
      .map((button) => ({ button, distance: button.distance(point) }))
      .sort((a, b) => a.distance - b.distance)[0]!;
    // Le joystick occupe la moitié d'écran où il est posé.
    const isStickHalf = (point.x < CENTER) === (this.home.x < CENTER);
    if (!isStickHalf || nearest.distance < 0) {
      if (nearest.distance < 90) nearest.button.press(pointer.id);
      return;
    }
    // Il se place sous le pouce, sauf sur la zone des boutons du haut.
    if (this.stickPointer !== null || point.y < 160) return;
    this.stickPointer = pointer.id;
    this.origin.x = point.x;
    this.origin.y = point.y;
    this.onMove(pointer);
  }

  private onMove(pointer: Phaser.Input.Pointer): void {
    if (pointer.id !== this.stickPointer) return;
    const { x, y } = this.locate(pointer);
    const dx = x - this.origin.x;
    const dy = y - this.origin.y;
    const size = Math.hypot(dx, dy);
    const reach = STICK_RADIUS * this.home.scale;
    const ratio = size > reach ? reach / size : 1;
    const isActive = size > reach * DEAD_ZONE;
    this.stick = isActive
      ? { x: (dx * ratio) / reach, z: (dy * ratio) / reach }
      : { x: 0, z: 0 };
    this.base.setPosition(this.origin.x, this.origin.y);
    this.knob.setPosition((dx * ratio) / this.home.scale, (dy * ratio) / this.home.scale);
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
    this.base.setPosition(this.home.x, this.home.y);
    this.knob.setPosition(0, 0);
  }
}

class TouchButton {
  private pointerId: number | null = null;
  /** Appui pas encore pris en compte par le match. */
  private isPending = false;
  private pressedAt = 0;
  private readonly button: Phaser.GameObjects.Container;
  private readonly icon: Phaser.GameObjects.Image;

  private spot: Spot = { x: 0, y: 0, scale: 1 };

  constructor(scene: Phaser.Scene, private readonly id: "jump" | "kick") {
    const { view, icon } = addTouchView(scene, id);
    this.button = view;
    this.icon = icon;
  }

  hide(): void {
    this.button.setVisible(false);
  }

  setGlyph(glyph: string): void {
    this.icon.setTexture(glyph);
  }

  /** État du bouton pour cette image. */
  read(): boolean {
    const isPressed = this.pointerId !== null || this.isPending;
    if (performance.now() - this.pressedAt >= MIN_PRESS) this.isPending = false;
    return isPressed;
  }

  place(spot: Spot): void {
    this.spot = spot;
    this.button.setPosition(spot.x, spot.y).setScale(spot.scale);
  }

  /** Distance au bord du bouton, négative à l'intérieur. */
  distance(point: { x: number; y: number }): number {
    return Math.hypot(point.x - this.button.x, point.y - this.button.y) - radiusOf(this.id, this.spot);
  }

  press(id: number): void {
    this.pointerId = id;
    this.isPending = true;
    this.pressedAt = performance.now();
    this.button.setScale(this.spot.scale * 0.9);
  }

  reset(): void {
    this.isPending = false;
    this.release(this.pointerId);
  }

  release(id: number | null): void {
    if (id !== this.pointerId) return;
    this.pointerId = null;
    this.button.setScale(this.spot.scale);
  }
}
