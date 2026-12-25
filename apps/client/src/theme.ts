/** Couleurs et style communs, tirés des images de docs/references. */
export const COLORS = {
  ink: 0x0a0e1e,
  white: 0xffffff,
  /** Indexés par Side : orange puis bleu. */
  teams: [0xff7c0e, 0x1a86ff],
  yellow: 0xffa800,
  blue: 0x0a84ff,
  purple: 0x7a2cf0,
} as const;

export const TEAM_NAMES = ["Orange", "Bleu"] as const;
export const TEAM_TEXT = ["#ff8a1e", "#2aa8ff"] as const;

export const FONT = "Fredoka";

export const textStyle = (size: number, color = "#ffffff") => ({
  fontFamily: `${FONT}, system-ui, sans-serif`,
  fontStyle: "700",
  fontSize: `${size}px`,
  color,
  stroke: "#0a0e1e",
  strokeThickness: Math.round(size / 4.5),
});
