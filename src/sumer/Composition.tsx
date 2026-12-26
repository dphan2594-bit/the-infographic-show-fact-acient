import { Composition, Still } from "remotion";
import { DURATION, FPS } from "./beats";
import { Sheet } from "./Sheet";
import { SumerVideo } from "./Video";

export const SumerCompositions = () => {
  return (
    <>
      <Composition id="SumerSalt" component={SumerVideo} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
      <Still id="SumerSheet" component={Sheet} width={1080} height={1920} />
    </>
  );
};
