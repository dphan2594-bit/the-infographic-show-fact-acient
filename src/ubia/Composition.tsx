import { Composition, Still } from "remotion";
import { DURATION, FPS } from "./beats";
import { UbiaThumb } from "./Thumb";
import { UbiaSheet, UbiaVideo } from "./Video";

export const UbiaCompositions = () => (
  <>
    <Composition id="UBia" component={UbiaVideo} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
    <Still id="UBiaThumb" component={UbiaThumb} width={1080} height={1920} defaultProps={{ cover: "bia" as const }} />
    <Still
      id="UBiaSheet"
      component={UbiaSheet}
      width={1600}
      height={1432}
      defaultProps={{ times: [0, 1, 2, 3, 4, 5, 6, 7], cols: 4 }}
    />
  </>
);
