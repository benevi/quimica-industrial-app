import { Redirige } from "@/components/sim/Redirige";

// El simulador de planta es la planta de vidrio (docs/plan/reactor-vidrio.md); el R-204 v2 queda en /simulador/r204.
export const metadata = { title: "Simulador de planta · Aula de Química", robots: { index: false } };

export default function ReactorPage() {
  return <Redirige href="/simulador" texto="El simulador de planta es ahora la planta de vidrio, con el lote entero de principio a fin." />;
}
