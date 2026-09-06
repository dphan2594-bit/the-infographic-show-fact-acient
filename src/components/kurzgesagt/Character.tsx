import { useCurrentFrame } from "remotion";
import { PALETTE, shade, tint } from "../../theme/kurzgesagt";

export type Mood = "happy" | "curious" | "worried" | "excited";

/** Brow angle + iris aim + beak state per mood — the whole "acting" budget. */
// SVG rotation is clockwise, so a POSITIVE angle on the left brow lifts its
// outer end (open, friendly) and a negative one lifts the inner end (worry).
const MOOD_RIG: Record<
  Mood,
  { browL: number; browR: number; browLift: number; look: [number, number]; openBeak: boolean }
> = {
  happy: { browL: 4, browR: -4, browLift: -4, look: [0, 0], openBeak: true },
  curious: { browL: 14, browR: -2, browLift: -6, look: [4, -5], openBeak: false },
  worried: { browL: -20, browR: 20, browLift: 4, look: [0, 3], openBeak: false },
  excited: { browL: 6, browR: -6, browLift: -14, look: [0, -3], openBeak: true },
};

/**
 * The house character: a round flat-hue bird drawn around a local 300x300
 * origin so it can be re-scaled and re-placed with a single number.
 *
 * Face rules from docs/SKILL-KURZGESAGT.md — big white eye ellipses, dark
 * iris, TWO highlight dots of different sizes, thick rounded brows, blush at
 * 50%. A face missing brows and blush reads as clip-art, so neither is
 * optional here.
 */
export const Character: React.FC<{
  size: number;
  mood?: Mood;
  bodyColor?: string;
  beakColor?: string;
  /** warm rim stroke on the light-facing edge; pass null to switch it off */
  rimColor?: string | null;
  /** mirror horizontally so two characters can face each other */
  flip?: boolean;
  /** gentle idle bob + blink, on by default */
  idle?: boolean;
}> = ({
  size,
  mood = "happy",
  bodyColor = PALETTE.sky,
  beakColor = PALETTE.amber,
  rimColor = PALETTE.sun,
  flip = false,
  idle = true,
}) => {
  const frame = useCurrentFrame();
  const rig = MOOD_RIG[mood];

  const bob = idle ? Math.sin(frame * 0.08) * 5 : 0;
  // blink: a short eye squash roughly every 2.7s at 30fps
  const blinkPhase = frame % 81;
  const blinking = idle && blinkPhase > 76;
  const eyeRy = blinking ? 3 : 26;

  const wing = shade(bodyColor, 0.2);
  const beakDark = shade(beakColor, 0.25);

  return (
    <svg width={size} height={size} viewBox="6 70 240 240" style={{ overflow: "visible" }}>
      <g transform={flip ? "translate(300,0) scale(-1,1)" : undefined}>
        {/* flat contact shadow — every object touching a surface gets one */}
        <ellipse cx={150} cy={278} rx={86} ry={16} fill="#000000" opacity={0.18} />

        <g transform={`translate(0 ${bob})`}>
          {/* feet */}
          <rect x={118} y={246} width={26} height={26} rx={12} fill={beakDark} />
          <rect x={158} y={246} width={26} height={26} rx={12} fill={beakDark} />

          {/* body — one flat hue, plus a single darker plane for the wing */}
          <ellipse
            cx={150}
            cy={168}
            rx={84}
            ry={94}
            fill={bodyColor}
            stroke={rimColor ?? undefined}
            strokeWidth={rimColor ? 7 : 0}
            strokeOpacity={rimColor ? 0.55 : 0}
            strokeDasharray={rimColor ? "150 400" : undefined}
            strokeDashoffset={rimColor ? -30 : undefined}
            strokeLinecap="round"
          />
          <ellipse cx={206} cy={186} rx={30} ry={52} fill={wing} transform="rotate(12 206 186)" />

          {/* beak — two halves hinged at the face when the mood is talking */}
          {rig.openBeak ? (
            <>
              <path d="M146 164 L184 172 L146 186 Z" fill="#4A1730" />
              <path d="M146 156 L186 170 L146 168 Z" fill={beakColor} />
              <path d="M146 182 L186 174 L146 192 Z" fill={beakDark} />
            </>
          ) : (
            <path d="M148 160 L184 174 L148 188 Z" fill={beakColor} />
          )}

          {/* eyes */}
          {[112, 172].map((cx, i) => (
            <g key={cx}>
              <ellipse cx={cx} cy={132} rx={24} ry={eyeRy} fill={PALETTE.white} />
              {blinking ? null : (
                <>
                  <circle cx={cx + rig.look[0]} cy={132 + rig.look[1]} r={11} fill="#1B1436" />
                  <circle cx={cx + rig.look[0] - 4} cy={128 + rig.look[1]} r={4.5} fill={PALETTE.white} />
                  <circle cx={cx + rig.look[0] + 5} cy={136 + rig.look[1]} r={2.2} fill={PALETTE.white} />
                </>
              )}
              {/* thick rounded brow, angled for the emotion */}
              <rect
                x={cx - 26}
                y={96 + rig.browLift}
                width={52}
                height={14}
                rx={7}
                fill={shade(bodyColor, 0.45)}
                transform={`rotate(${i === 0 ? rig.browL : rig.browR} ${cx} ${102 + rig.browLift})`}
              />
            </g>
          ))}

          {/* blush — a rosy pink rather than the palette's coral, which turns
              muddy at 50% over a cool body hue */}
          <ellipse cx={92} cy={166} rx={19} ry={11} fill="#FF7C9C" opacity={0.72} />
          <ellipse cx={196} cy={166} rx={19} ry={11} fill="#FF7C9C" opacity={0.72} />

          {/* tail */}
          <path d="M70 190 L18 214 L72 224 Z" fill={tint(wing, 0.08)} />
        </g>
      </g>
    </svg>
  );
};
