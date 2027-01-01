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
import { TabanoV } from "./Tabano";
import { HieloV } from "./Hielo";
import { ChupacabrasV } from "./Chupacabras";
import { SvalbardV } from "./Svalbard";
import { RelampagosV } from "./Relampagos";
import { SilbonV } from "./Silbon";
import { JirafaV } from "./Jirafa";
import { LatinoV } from "./Latino";
import { AnonuevoV } from "./Anonuevo";
import { AjoloteV } from "./Ajolote";
import { BermudasV } from "./Bermudas";
import { CaimanV } from "./Caiman";
import { MadremonteV } from "./Madremonte";
import { TilcayoV } from "./Tilcayo";
import { RanaV } from "./Rana";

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
      <Tortuga.Comp />
      <Mapa.Comp />
      <PruebaLuz />
      <RanaV.Comp />
      <PiramideV.Comp />
      <PatasolaV.Comp />
      <DiomedesV.Comp />
      <TabanoV.Comp />
      <HieloV.Comp />
      <ChupacabrasV.Comp />
      <SvalbardV.Comp />
      <RelampagosV.Comp />
      <SilbonV.Comp />
      <JirafaV.Comp />
      <LatinoV.Comp />
      <AnonuevoV.Comp />
      <MadremonteV.Comp />
      <CaimanV.Comp />
      <BermudasV.Comp />
      <AjoloteV.Comp />
      <TilcayoV.Comp />
    </>
  );
};
