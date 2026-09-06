import { AbsoluteFill } from "remotion";
import { Character, type Mood } from "../kurzgesagt/Character";
import { useEntranceStyle } from "../../animation/useEntranceStyle";
import type { Entrance } from "../../scenes/types";

/** Places a house character at x/y (percent of frame, anchored at its centre). */
export const CharacterOverlay: React.FC<{
  x: number;
  y: number;
  size?: number;
  mood?: Mood;
  bodyColor?: string;
  beakColor?: string;
  flip?: boolean;
  entrance?: Entrance;
  delayFrames?: number;
}> = ({ x, y, size = 420, mood, bodyColor, beakColor, flip, entrance = "pop", delayFrames = 0 }) => {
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
        <Character size={size} mood={mood} bodyColor={bodyColor} beakColor={beakColor} flip={flip} />
      </div>
    </AbsoluteFill>
  );
};
