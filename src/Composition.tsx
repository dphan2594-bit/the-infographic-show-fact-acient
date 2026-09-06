import { CalculateMetadataFunction, Composition } from "remotion";
import { InfographicVideo, getTotalDurationInFrames } from "./InfographicVideo";
import { activeScenes } from "./scenes/active";
import { kurzgesagtScenes } from "./scenes/kurzgesagt-sample";
import type { Scene } from "./scenes/types";
import type { PostFxPreset } from "./components/PostFx";

type Props = {
  scenes: Scene[];
  postFx?: PostFxPreset;
};

const FPS = 30;
// Vertical 9:16 — YouTube Shorts / TikTok / Reels.
const WIDTH = 1080;
const HEIGHT = 1920;

const calculateMetadata: CalculateMetadataFunction<Props> = ({ props }) => {
  return {
    durationInFrames: Math.max(1, getTotalDurationInFrames(props.scenes)),
  };
};

export const InfographicComposition = () => {
  return (
    <Composition
      id="Infographic"
      component={InfographicVideo}
      durationInFrames={getTotalDurationInFrames(activeScenes)}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{ scenes: activeScenes }}
      calculateMetadata={calculateMetadata}
    />
  );
};

/**
 * Kurzgesagt-style reel — same scene engine, but every frame is drawn in code
 * (gradient sky + flat vector props) and the post stack is "clean", because
 * grain and vignette are exactly what this look must not have.
 */
export const KurzgesagtComposition = () => {
  return (
    <Composition
      id="Kurzgesagt"
      component={InfographicVideo}
      durationInFrames={getTotalDurationInFrames(kurzgesagtScenes)}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{ scenes: kurzgesagtScenes, postFx: "clean" as const }}
      calculateMetadata={calculateMetadata}
    />
  );
};
