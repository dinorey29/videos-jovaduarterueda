import { MyComposition } from "./Composition";
import { PortadaStill } from "./Portada";
import { MarComposition } from "./Mar";
import { ElefanteComposition } from "./Elefante";
import { IslasComposition } from "./Islas";
import { Llorona } from "./Llorona";
import { Mohan } from "./Mohan";
import { Tornado } from "./Tornado";
import { Universo } from "./Universo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <PortadaStill />
      <MarComposition />
      <ElefanteComposition />
      <IslasComposition />
      <Llorona.Comp />
      <Mohan.Comp />
      <Tornado.Comp />
      <Universo.Comp />
    </>
  );
};
