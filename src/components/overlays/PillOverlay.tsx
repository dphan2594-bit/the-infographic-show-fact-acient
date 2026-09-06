import { AbsoluteFill } from "remotion";
import { useEntranceStyle } from "../../animation/useEntranceStyle";
import { CHROME, PALETTE, TYPE } from "../../theme/kurzgesagt";
import type { Entrance } from "../../scenes/types";

export type PillVariant = "title" | "year" | "source";

/**
 * The three chrome pills of the Kurzgesagt look: a title pill top-centre, a
 * year badge top-left, a source citation bottom-right prefixed "►". All three
 * are rounded, soft-shadowed and never sit flush against the frame edge.
 */
export const PillOverlay: React.FC<{
  text: string;
  variant?: PillVariant;
  accentColor?: string;
  entrance?: Entrance;
  delayFrames?: number;
}> = ({ text, variant = "title", accentColor, entrance, delayFrames = 0 }) => {
  const defaultEntrance: Entrance =
    variant === "title" ? "slideDown" : variant === "year" ? "slideRight" : "fade";
  const style = useEntranceStyle(entrance ?? defaultEntrance, delayFrames);

  const skin =
    variant === "title"
      ? {
          background: accentColor ?? PALETTE.cream,
          color: PALETTE.ink,
          fontSize: TYPE.pill,
          padding: "16px 40px",
        }
      : variant === "year"
        ? {
            background: accentColor ?? PALETTE.ink,
            color: PALETTE.cream,
            fontSize: TYPE.badge,
            padding: "12px 28px",
          }
        : {
            background: "rgba(20,10,58,0.55)",
            color: "rgba(255,255,255,0.9)",
            fontSize: TYPE.source,
            padding: "10px 22px",
          };

  const box: React.CSSProperties =
    variant === "title"
      ? { justifyContent: "flex-start", alignItems: "center", padding: "96px 60px 0" }
      : variant === "year"
        ? { justifyContent: "flex-start", alignItems: "flex-start", padding: "96px 60px 0" }
        : { justifyContent: "flex-end", alignItems: "flex-end", padding: "0 60px 56px" };

  return (
    <AbsoluteFill style={{ flexDirection: "column", ...box }}>
      <div
        style={{
          ...skin,
          fontFamily: TYPE.fontFamily,
          fontWeight: 800,
          borderRadius: CHROME.pillRadius,
          boxShadow: CHROME.pillShadow,
          textAlign: "center",
          // a title pill and a year badge share the top strip, so the title
          // stays narrow enough to clear the badge — keep titles short
          maxWidth: variant === "title" ? "70%" : "88%",
          lineHeight: 1.15,
          opacity: style.opacity,
          transform: style.transform,
        }}
      >
        {variant === "source" ? `${CHROME.sourcePrefix} ${text}` : text}
      </div>
    </AbsoluteFill>
  );
};
