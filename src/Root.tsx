import "./index.css";
// side-effect: registers the Baloo 2 faces used by the Kurzgesagt style
import "./fonts";
import { InfographicComposition, KurzgesagtComposition } from "./Composition";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <InfographicComposition />
      <KurzgesagtComposition />
    </>
  );
};
