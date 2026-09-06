import { AbsoluteFill } from "remotion";
import { Motif, type MotifShape } from "../kurzgesagt/Motif";
import { useEntranceStyle } from "../../animation/useEntranceStyle";
import type { Entrance } from "../../scenes/types";

/** Places a flat vector prop (planet, sun, millet stalk, sparkle) on frame. */
export const MotifOverlay: React.FC<{
  shape: MotifShape;
  x: number;
  y: number;
  size?: number;
  color?: string;
  accentColor?: string;
  spin?: number;
  entrance?: Entrance;
  delayFrames?: number;
}> = ({ shape, x, y, size = 320, color, accentColor, spin, entrance = "pop", delayFrames = 0 }) => {
  const style = useEntranceStyle(entrance, delayFrames);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: `${x}%`,
          top: `${y}%`,
          transform: `translate(-50%, -50%) ${style.transform}`,
          opacity: style.opacity,
        }}
      >
        <Motif shape={shape} size={size} color={color} accentColor={accentColor} spin={spin} />
      </div>
    </AbsoluteFill>
  );
};
