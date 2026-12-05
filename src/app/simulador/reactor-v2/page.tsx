import { SimShell } from "@/components/sim/SimModes";
import { ReactorV2 } from "@/components/sim/reactor/v2/ReactorV2";

// Ruta de prueba del reactor R-204 v2 mientras se construye (docs/plan/reactor-v2.md, 10.3). No sustituye aún a
// /simulador/reactor ni sale en la navegación.
export const metadata = { title: "Reactor R-204 v2 (prueba) · Aula de Química", robots: { index: false } };

export default function ReactorV2Page() {
  return (
    <SimShell
      wide
      mode="Reactor v2 (prueba)"
      title="Reactor R-204 con sus tanques, bolas y receptores"
      en="Batch reactor with head tanks and decanters (preview)"
      lead={
        <>
          Versión en construcción del simulador: el sinóptico del sistema de control con los tanques de cabeza, el reactor <span className="font-mono">R-204</span> con su camisa, la bola de fondo <span className="font-mono">S-206</span> y los destinos. Proceso, producto y equipos son ficticios.
        </>
      }
    >
      <ReactorV2 />
    </SimShell>
  );
}
