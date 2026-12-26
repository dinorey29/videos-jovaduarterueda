import { MyComposition } from "./Composition";
import { PortadaStill } from "./Portada";
import { MarComposition } from "./Mar";
import { ElefanteComposition } from "./Elefante";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <PortadaStill />
      <MarComposition />
      <ElefanteComposition />
    </>
  );
};
