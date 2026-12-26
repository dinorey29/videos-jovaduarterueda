import { MyComposition } from "./Composition";
import { PortadaStill } from "./Portada";
import { MarComposition } from "./Mar";
import { ElefanteComposition } from "./Elefante";
import { IslasComposition } from "./Islas";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <PortadaStill />
      <MarComposition />
      <ElefanteComposition />
      <IslasComposition />
    </>
  );
};
