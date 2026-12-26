import "./index.css";
import { InfographicComposition } from "./Composition";
import { SumerCompositions } from "./sumer/Composition";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <InfographicComposition />
      <SumerCompositions />
    </>
  );
};
