import { Composition, Still } from "remotion";
import { DURATION, FPS } from "./beats";
import { UbiaThumb } from "./Thumb";
import { UbiaFine, UbiaSheet, UbiaVideo } from "./Video";

export const UbiaCompositions = () => (
  <>
    <Composition id="UBia" component={UbiaVideo} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
    {/* bản giao: 60 hình/giây, mỗi hình chồng nhiều thời điểm sát nhau để cú lia có vệt nhoè như máy quay thật */}
    <Composition id="UBiaFine" component={UbiaFine} durationInFrames={DURATION * 2} fps={FPS * 2} width={1080} height={1920} defaultProps={{ n: 4 as number | number[] }} />
    <Still id="UBiaThumb" component={UbiaThumb} width={1080} height={1920} defaultProps={{ cover: "bia" as const }} />
    <Still
      id="UBiaSheet"
      component={UbiaSheet}
      width={1600}
      height={1432}
      defaultProps={{ times: [0, 1, 2, 3, 4, 5, 6, 7], cols: 4 }}
      calculateMetadata={({ props: { times, cols } }) => {
        const w = Math.min(400, Math.floor(2400 / cols));
        return { width: cols * w, height: Math.ceil(times.length / cols) * (Math.round((w * 16) / 9) + 6) };
      }}
    />
  </>
);
