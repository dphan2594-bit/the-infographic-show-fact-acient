import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { TYPE } from "../../theme/kurzgesagt";

export type CaptionVariant = "bar" | "stroke";

/**
 * Voiceover subtitle. Two skins:
 *
 * - "bar" (default) — the flat-explainer look: white text on a dark rounded
 *   plate, safe over busy photographic art.
 * - "stroke" — the Kurzgesagt look: chunky white rounded sans with a dark
 *   outline drawn *behind* the fill (`paint-order: stroke fill`), so the type
 *   sits directly on the artwork with no plate stealing contrast from it.
 */
export const CaptionOverlay: React.FC<{
  text: string;
  position?: "top" | "bottom";
  variant?: CaptionVariant;
}> = ({ text, position = "bottom", variant = "bar" }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });

  if (variant === "stroke") {
    return (
      <AbsoluteFill
        style={{ justifyContent: position === "bottom" ? "flex-end" : "flex-start" }}
      >
        <div
          style={{
            margin: position === "bottom" ? "0 auto 150px" : "150px auto 0",
            maxWidth: "84%",
            opacity,
            fontFamily: TYPE.fontFamily,
            fontWeight: 800,
            fontSize: TYPE.caption,
            color: "#FFFFFF",
            textAlign: "center",
            lineHeight: 1.25,
            WebkitTextStrokeWidth: 10,
            WebkitTextStrokeColor: "#140A3A",
            paintOrder: "stroke fill",
          }}
        >
          {text}
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill
      style={{ justifyContent: position === "bottom" ? "flex-end" : "flex-start" }}
    >
      <div
        style={{
          margin: position === "bottom" ? "0 auto 64px" : "64px auto 0",
          maxWidth: "80%",
          opacity,
          backgroundColor: "rgba(0,0,0,0.7)",
          padding: "14px 28px",
          borderRadius: 12,
        }}
      >
        <div
          style={{
            fontFamily: "Arial, sans-serif",
            fontWeight: 600,
            fontSize: 26,
            color: "white",
            textAlign: "center",
            lineHeight: 1.3,
          }}
        >
          {text}
        </div>
      </div>
    </AbsoluteFill>
  );
};
