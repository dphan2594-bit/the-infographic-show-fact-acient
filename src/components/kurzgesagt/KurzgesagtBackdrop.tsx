import { AbsoluteFill } from "remotion";
import { StarField } from "./StarField";
import { LightWedges } from "./LightWedges";
import { GroundSilhouette, type GroundVariant } from "./GroundSilhouette";
import { mix, resolveSky, shade, type SkyName } from "../../theme/kurzgesagt";

export type KurzgesagtBackdropProps = {
  /** named preset from theme/kurzgesagt.ts, or a custom { from, to } pair */
  sky: SkyName | { from: string; to: string };
  /** twinkling stars — space/night scenes only */
  stars?: boolean;
  /** wide light wedges radiating from behind the subject */
  wedges?: boolean;
  /** focal point of the wedges + glow, in percent of frame */
  focus?: { x: number; y: number };
  /** mid-ground silhouette band */
  ground?: GroundVariant;
  groundHeightPercent?: number;
  /** override the derived silhouette tone */
  groundColor?: string;
  /** 0–2 standing silhouette figures on the horizon */
  figures?: number;
  /** soft radial glow behind the subject */
  glow?: boolean;
};

/**
 * The Kurzgesagt "stage": a big smooth vertical gradient between two
 * saturated hues, plus the depth devices from docs/SKILL-KURZGESAGT.md.
 * Deliberately free of grain and vignette — those belong to the cinematic
 * flat-explainer look, not this one.
 */
export const KurzgesagtBackdrop: React.FC<KurzgesagtBackdropProps> = ({
  sky,
  stars = false,
  wedges = false,
  focus = { x: 50, y: 42 },
  ground = "none",
  groundHeightPercent,
  groundColor,
  figures = 0,
  glow = false,
}) => {
  const { from, to } = resolveSky(sky);
  // A single tone *between* the two gradient stops, pushed slightly darker so
  // it separates from the sky without becoming a black hole.
  const silhouette = groundColor ?? shade(mix(from, to, 0.55), 0.28);

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${from} 0%, ${to} 100%)` }}>
      {glow ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at ${focus.x}% ${focus.y}%, ${mix(to, "#FFFFFF", 0.35)}55 0%, transparent 55%)`,
          }}
        />
      ) : null}
      {stars ? <StarField /> : null}
      {wedges ? <LightWedges x={focus.x} y={focus.y} /> : null}
      <GroundSilhouette
        variant={ground}
        color={silhouette}
        heightPercent={groundHeightPercent}
        figures={figures}
      />
    </AbsoluteFill>
  );
};
