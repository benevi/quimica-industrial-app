import { PlantaSim } from "@/components/sim/planta/PlantaSim";

export const metadata = { title: "Simulador de planta · Aula de Química" };

// El simulador de planta es la planta de vidrio en 3D (reactor vitrificado R-501, esferas de vidrio, condensador,
// filtro-secador FN-551 y centrífuga C-552), con la hoja de producción al lado. Motor en src/sim/vidrio; pantalla en
// src/components/sim/planta. El R-204 anterior sigue en /simulador/r204 para las partidas empezadas.
export default function SimuladorPage() {
  return <PlantaSim />;
}
