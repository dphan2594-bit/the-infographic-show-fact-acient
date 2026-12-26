import "./index.css";
import { InfographicComposition } from "./Composition";
import { SumerCompositions } from "./sumer/Composition";
import { UbiaCompositions } from "./ubia/Composition";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <InfographicComposition />
      <SumerCompositions />
      <UbiaCompositions />
    </>
  );
};
