import {getInputProps} from 'remotion';
type Red = {cuenta: string; boton: string; hecho: string};
// Nombre de cuenta y botón de la tarjeta final; tools/version_red.sh los cambia para TikTok y YouTube
export const red = (): Red => {
  const p = getInputProps() as Partial<Red>;
  return {cuenta: p.cuenta ?? '@jovaduarterueda', boton: p.boton ?? 'Seguir', hecho: p.hecho ?? 'Siguiendo ✓'};
};
