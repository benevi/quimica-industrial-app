import Link from "next/link";
import { Disclosure } from "@/components/ui";
import { SimShell } from "@/components/sim/SimModes";
import { ReactorV2 } from "@/components/sim/reactor/v2/ReactorV2";

export const metadata = { title: "Reactor R-204 · Aula de Química" };

export default function ReactorPage() {
  return (
    <SimShell
      wide
      mode="Reactor"
      title="Lleva un reactor como en el panel de control"
      en="Batch reactor operation"
      lead={
        <>
          Reactor vitrificado <span className="font-mono">R-204</span> de <span className="font-mono">6000 L</span> con su camisa y unidad de temperatura, cinco tanques de cabeza, la bola de cabeza <span className="font-mono">S-204</span>, la bola de fondo <span className="font-mono">S-206</span>, el receptor <span className="font-mono">D-204</span> y la descarga a centrífuga o filtro. Etapa ficticia del intermedio <span className="font-mono">AX-22</span>: reacción, lavados, destilación, cristalización y limpieza.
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
            <li>El lote completo son unas 20 h de planta. Con la barra de tiempo (×10, ×60, ×300 y «Hasta el próximo evento») se juega en 35 a 60 min, y el tiempo se para solo cuando pasa algo. También puedes empezar en un tramo (lavados, destilación, cristalización o limpieza).</li>
            <li>«Qué hacer ahora» te lleva paso a paso por la hoja. Anota cada dato cuando lo lees y firma el paso: al final, Calidad revisa la hoja y lo que guardó el sistema.</li>
            <li>Con averías nadie te dice qué pasa: tienes que verlo en las lecturas, las alarmas y las tendencias, avisar y actuar. Si te atascas, pide una pista.</li>
          </ul>
          <p>
            ¿Tenías una partida del simulador anterior? Sigue en{" "}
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
