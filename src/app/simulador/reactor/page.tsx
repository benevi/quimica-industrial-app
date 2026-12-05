import { Redirige } from "@/components/sim/Redirige";

// El reactor R-204 ya no es un modo aparte: es el simulador de planta (docs/plan/reactor-v2.md, apartado 13).
export const metadata = { title: "Simulador de planta · Aula de Química", robots: { index: false } };

export default function ReactorPage() {
  return <Redirige href="/simulador" texto="El reactor R-204 es ahora el simulador de planta, con el lote entero de principio a fin." />;
}
