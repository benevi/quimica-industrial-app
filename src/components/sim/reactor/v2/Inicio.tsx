"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { hayPartidaAntigua } from "@/sim/reactor/v2/guardado";
import { FAULTS_V2 } from "@/sim/reactor/v2/model";
import { sortearTurno } from "@/sim/reactor/v2/tramos";
import type { DestinoDescarga, Fault, ModoJuego, NuevoLote } from "@/sim/reactor/v2/tipos";

/*
 * Pantalla de inicio del R-204 v2 (8.4): modo realista o aprendizaje, destino de la hoja, averías y placa del equipo.
 * Sin tramos (decisión 13.3): el lote siempre empieza por el principio, se guarda solo y se sigue otro día. Avisa si hay una partida del simulador anterior (v1) guardada en este navegador.
 */

type ModoAverias = "ninguna" | "sorpresa" | "turno" | "elegir";

export function Inicio({ onEmpezar, hayV1, onSeguir }: {
  onEmpezar: (o: NuevoLote, escenario: string) => void; hayV1: boolean; onSeguir?: () => void;
}) {
  const [modo, setModo] = useState<ModoJuego>("realista");
  const [destino, setDestino] = useState<DestinoDescarga>("FN-210");
  const [averias, setAverias] = useState<ModoAverias>("ninguna");
  const [elegidas, setElegidas] = useState<Fault[]>([]);
  const empezar = () => {
    // El lote siempre empieza por el principio (decisión 13.3): pueden salir todas las averías
    const sorpresa = () => [FAULTS_V2[Math.floor(Math.random() * FAULTS_V2.length)].id];
    const lista = averias === "sorpresa" ? sorpresa() : averias === "turno" ? sortearTurno() : averias === "elegir" ? elegidas : [];
    onEmpezar({ modo, destinoHoja: destino, averias: lista }, averias);
  };
  // Una partida guardada antes de que el lote llegara al producto seco no se puede seguir: se avisa
  const [antigua, setAntigua] = useState(false);
  useEffect(() => setAntigua(hayPartidaAntigua()), []);
  const radio = "mt-1 h-4 w-4 shrink-0 accent-[var(--accent)]";
  return (
    <section aria-labelledby="inicio-v2" className="space-y-5 rounded-[var(--radius-lg)] border border-line bg-surface p-4 shadow-[var(--shadow)] sm:p-6">
      <div>
        <h2 id="inicio-v2" className="t-h2 text-ink">
          Prepara el lote
        </h2>
        <p className="mt-1 max-w-[68ch] text-sm text-muted">
          Reactor vitrificado <span className="font-mono">R-204</span> de <span className="font-mono">6000 L</span> con camisa y TCU, cinco tanques de cabeza, bola de cabeza <span className="font-mono">S-204</span>, bola de fondo <span className="font-mono">S-206</span>, receptor <span className="font-mono">D-204</span>, filtro-secador agitado <span className="font-mono">FN-210</span> (o centrífuga <span className="font-mono">C-215</span> si lo dice la hoja) y envasado en bidones con báscula. Producto ficticio <span className="font-mono">AX-22</span>. El lote va de las comprobaciones previas al producto seco envasado; se guarda solo y lo puedes seguir otro día.
        </p>
      </div>
      {onSeguir && (
        <p className="flex flex-wrap items-center gap-2 rounded-[var(--radius)] border border-line bg-soft px-3 py-2 text-sm text-ink">
          Tienes un lote en curso. Si empiezas otro, se pierde.
          <button type="button" onClick={onSeguir} className="rounded-[8px] border border-line-strong bg-surface px-2.5 py-1 font-medium hover:border-accent hover:text-accent">
            Seguir con el lote en curso
          </button>
        </p>
      )}
      {antigua && (
        <p className="rounded-[var(--radius)] border border-line bg-soft px-3 py-2 text-sm text-ink">
          El lote que tenías guardado era de la versión anterior, que acababa al descargar la suspensión. El simulador ahora llega hasta el producto seco envasado y ese lote no se puede seguir: empieza uno nuevo.
        </p>
      )}
      {hayV1 && (
        <p className="rounded-[var(--radius)] border border-[var(--color-signal)] bg-signal-soft px-3 py-2 text-sm text-ink">
          Tienes una partida del simulador anterior del reactor guardada en este navegador. No se pierde: sigue en{" "}
          <Link className="underline" href="/simulador/reactor-v1">
            la versión anterior del reactor
          </Link>
          , donde puedes terminarla. Esta versión empieza aparte.
        </p>
      )}
      <fieldset className="space-y-2">
        <legend className="t-card text-ink">Modo</legend>
        <label className="flex gap-2 text-sm text-ink">
          <input type="radio" name="modo" className={radio} checked={modo === "realista"} onChange={() => setModo("realista")} />
          <span>
            <span className="font-medium">Realista</span>
            <span className="block text-muted">Ir a campo (válvulas manuales, muestras, mirillas, siembra) tarda 1 min de planta.</span>
          </span>
        </label>
        <label className="flex gap-2 text-sm text-ink">
          <input type="radio" name="modo" className={radio} checked={modo === "aprendizaje"} onChange={() => setModo("aprendizaje")} />
          <span>
            <span className="font-medium">Aprendizaje</span>
            <span className="block text-muted">Las acciones de campo son al momento.</span>
          </span>
        </label>
      </fieldset>
      <label className="block text-sm text-ink">
        <span className="t-card block">Destino de la suspensión que dice la hoja</span>
        <select value={destino} onChange={(e) => setDestino(e.target.value as DestinoDescarga)} className="mt-1 rounded-[var(--radius)] border border-line-strong bg-surface px-2 py-1.5">
          <option value="FN-210">Filtro-secador FN-210 (por defecto)</option>
          <option value="C-215">Centrífuga C-215 (la torta pasa luego al FN-210 a secar)</option>
        </select>
      </label>
      <fieldset className="space-y-2">
        <legend className="t-card text-ink">Averías</legend>
        {(
          [
            ["ninguna", "Sin averías", "Para aprender la secuencia."],
            ["sorpresa", "Una avería sorpresa", "No sabrás cuál ni cuándo: tendrás que verla."],
            ["turno", "Turno real", "Dos o tres averías sin avisar."],
            ["elegir", "Elegir las averías", "Para practicar una en concreto."],
          ] as const
        ).map(([id, t, d]) => (
          <label key={id} className="flex gap-2 text-sm text-ink">
            <input type="radio" name="averias" className={radio} checked={averias === id} onChange={() => setAverias(id)} />
            <span>
              <span className="font-medium">{t}</span>
              <span className="block text-muted">{d}</span>
            </span>
          </label>
        ))}
        {averias === "elegir" && (
          <ul className="grid gap-1 pl-6 sm:grid-cols-2">
            {FAULTS_V2.map((f) => (
              <li key={f.id}>
                <label className="flex gap-2 text-sm text-ink">
                  <input
                    type="checkbox"
                    className={radio}
                    checked={elegidas.includes(f.id)}
                    onChange={(e) => setElegidas((x) => (e.target.checked ? [...x, f.id] : x.filter((y) => y !== f.id)))}
                  />
                  <span>
                    {f.title} <span className="text-muted">({f.when})</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        )}
      </fieldset>
      <button type="button" onClick={empezar} disabled={averias === "elegir" && elegidas.length === 0} className="inline-flex items-center justify-center rounded-[9px] bg-accent px-4 py-2.5 font-medium text-[var(--on-accent)] hover:bg-accent-ink disabled:opacity-50">
        Empezar el lote
      </button>
    </section>
  );
}
