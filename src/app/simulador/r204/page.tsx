import Link from "next/link";
import { Disclosure } from "@/components/ui";
import { SimShell } from "@/components/sim/SimModes";
import { ReactorV2 } from "@/components/sim/reactor/v2/ReactorV2";

export const metadata = { title: "Reactor R-204 (partida antigua) · Aula de Química", robots: { index: false } };

// Simulador anterior (R-204 v2, diciembre de 2026). El simulador de planta es ahora la planta de vidrio en 3D
// (/simulador); este se queda para seguir las partidas que ya estaban empezadas.
export default function ReactorR204Page() {
  return (
    <SimShell
      wide
      crumb="Reactor R-204 (partida antigua)"
      title="Fabrica un lote de principio a fin"
      en="Batch production · plant simulator"
      lead={
        <>
          Etapa ficticia del intermedio <span className="font-mono">AX-22</span> en el reactor vitrificado <span className="font-mono">R-204</span> de <span className="font-mono">6000 L</span>: comprobaciones previas, inertización, cargas desde los tanques de cabeza, reacción, lavados, destilación, cristalización y, en el filtro-secador <span className="font-mono">FN-210</span>, filtración, lavado de la torta, secado y descarga del producto seco. Con su hoja de producción (batch record), que calidad revisa al final.
        </>
      }
      aside={
        <>
          Para entrenar el ojo de calidad sin fabricar:{" "}
          <Link className="text-accent underline underline-offset-2" href="/simulador/auditoria">
            auditoría de hojas de lote
          </Link>
          .
        </>
      }
    >
      <ReactorV2 />
      <Disclosure summary={<span className="font-medium">Cómo funciona este simulador</span>}>
        <div className="max-w-[68ch] space-y-3 text-sm leading-relaxed text-muted">
          <ul className="list-disc space-y-1 pl-5">
            <li>Mandas como en un sistema de control: pulsas un equipo, una válvula o un lazo en el sinóptico y se abre su panel. Nada se hace solo: cargar, decantar o destilar es abrir y cerrar válvulas, arrancar bombas y poner consignas.</li>
            <li>Las cargas desde los tanques de cabeza van por gravedad y las cortas tú: el sistema solo avisa al acercarte a la cantidad objetivo. Pasarse es un hallazgo en la revisión.</li>
            <li>Las válvulas manuales y las mirillas están en campo: ir a ellas tarda 1 min de planta en el modo realista. La mirilla enseña lo que viste la última vez que fuiste.</li>
            <li>El lote siempre empieza por el principio y llega hasta el producto seco, con tiempos reales de planta. Con la barra de tiempo (×10, ×60, ×300 y «Hasta el próximo evento») se acelera, y el tiempo se para solo cuando pasa algo. El lote se guarda en este navegador: puedes dejarlo a medias y seguir otro día.</li>
            <li>«Qué hacer ahora» te lleva paso a paso por la hoja. Anota cada dato cuando lo lees y firma el paso: al final, calidad revisa la hoja y lo que guardó el sistema.</li>
            <li>Con averías nadie te dice qué pasa: tienes que verlo en las lecturas, las alarmas y las tendencias, avisar y actuar. Si te atascas, pide una pista.</li>
          </ul>
          <p>
            ¿Tenías una partida del simulador anterior del reactor? Sigue en{" "}
            <Link className="underline" href="/simulador/reactor-v1">
              la versión anterior
            </Link>
            .
          </p>
          <p className="text-xs">Modelo didáctico. Proceso, producto, equipos y límites son ficticios; en planta manda el procedimiento vigente (SOP) y la hoja de cada lote.</p>
        </div>
      </Disclosure>
    </SimShell>
  );
}
