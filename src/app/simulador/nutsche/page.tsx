import { Redirige } from "@/components/sim/Redirige";

// El Nutsche FD-401 dejó de ser un modo del simulador: el filtrado y el secado se hacen ahora al final del lote del
// R-204, en el filtro-secador FN-210 (docs/plan/reactor-v2.md, apartado 13).
export const metadata = { title: "Simulador de planta · Aula de Química", robots: { index: false } };

export default function NutschePage() {
  return <Redirige href="/simulador" texto="El filtro-secador se practica ahora al final del lote del simulador de planta, en el FN-210." />;
}
