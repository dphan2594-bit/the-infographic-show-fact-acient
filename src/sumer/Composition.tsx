import { Composition, Still } from "remotion";
import { DURATION, FPS } from "./beats";
import { Sheet } from "./Sheet";
import { Thumb } from "./Thumb";
import { SumerVideo } from "./Video";

export const SumerCompositions = () => {
  return (
    <>
      <Composition id="SumerSalt" component={SumerVideo} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
      <Still
        id="SumerThumb"
        component={Thumb}
        width={1080}
        height={1920}
        defaultProps={{ top: "NÓ Ở TRONG", topSize: 150, bottom: "BẾP NHÀ BẠN", bottomSize: 136 }}
      />
      <Still id="SumerSheet" component={Sheet} width={1080} height={1920} />
    </>
  );
};
