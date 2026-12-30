import {SpaV} from './spa/Spa';
import {TemuV} from './temu/Unboxing';
import {PiramideV} from './Piramide';
import {DiomedesV} from './Diomedes';
import {PatasolaV} from './Patasola';
import { MyComposition } from "./Composition";
import { PortadaStill } from "./Portada";
import { MarComposition } from "./Mar";
import { ElefanteComposition } from "./Elefante";
import { IslasComposition } from "./Islas";
import { Llorona } from "./Llorona";
import { Mohan } from "./Mohan";
import { Tornado } from "./Tornado";
import { Universo } from "./Universo";
import { Tortuga } from "./Tortuga";
import { Mapa } from "./Mapa";
import { PruebaLuz } from "./PruebaLuz";
import { RanaV } from "./Rana";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <TemuV />
      <MyComposition />
      <PortadaStill />
      <MarComposition />
      <ElefanteComposition />
      <IslasComposition />
      <Llorona.Comp />
      <Mohan.Comp />
      <Tornado.Comp />
      <Universo.Comp />
      <Tortuga.Comp />
      <Mapa.Comp />
      <PruebaLuz />
      <RanaV.Comp />
      <PiramideV.Comp />
      <PatasolaV.Comp />
      <DiomedesV.Comp />
      <SpaV />
    </>
  );
};
