"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FAULTS_V2 } from "@/sim/reactor/v2/model";
import { AVERIAS_POR_TRAMO, sortearTurno } from "@/sim/reactor/v2/tramos";
import type { DestinoDescarga, Fault, ModoJuego, NuevoLote, TramoId } from "@/sim/reactor/v2/tipos";

/*
 * Pantalla de inicio del R-204 v2 (8.4): tramo, modo realista o aprendizaje, destino de la hoja, averías y placa del
 * equipo. Avisa si hay una partida del simulador anterior (v1) guardada en este navegador.
 */

const TRAMOS: { id: TramoId; titulo: string; texto: string }[] = [
  { id: "A", titulo: "Lote completo", texto: "Desde las comprobaciones previas: preparación, carga, reacción y todo lo demás (unas 20 h de planta)." },
  { id: "B", titulo: "Tramo B: lavados", texto: "Empieza con la reacción terminada: enfriar, dos lavados y decantar en el reactor y en la bola S-206." },
  { id: "C", titulo: "Tramo C: destilación", texto: "Secado azeotrópico con la bola S-204 y concentración a vacío a D-204." },
  { id: "D", titulo: "Tramo D: cristalización y descarga", texto: "Siembra, rampa de frío y descarga a la centrífuga o al filtro." },
  { id: "E", titulo: "Tramo E: limpieza", texto: "Limpieza con tolueno caliente y cierre de la hoja." },
];

type ModoAverias = "ninguna" | "sorpresa" | "turno" | "elegir";

const ORDEN: TramoId[] = ["A", "B", "C", "D", "E"];

export function Inicio({ onEmpezar, hayV1, preparando, tramoInicial = "A", onSeguir }: {
  onEmpezar: (o: NuevoLote, escenario: string) => void; hayV1: boolean; preparando: TramoId | null; tramoInicial?: TramoId; onSeguir?: () => void;
}) {
  const [tramo, setTramo] = useState<TramoId>(tramoInicial);
  useEffect(() => setTramo(tramoInicial), [tramoInicial]);
  const [modo, setModo] = useState<ModoJuego>("realista");
  const [destino, setDestino] = useState<DestinoDescarga>("C-215");
  const [averias, setAverias] = useState<ModoAverias>("ninguna");
  const [elegidas, setElegidas] = useState<Fault[]>([]);
  const empezar = () => {
    // Solo las averías que pueden salir desde el tramo elegido en adelante
    const i = ORDEN.indexOf(tramo);
    const posibles = AVERIAS_POR_TRAMO.slice(i).flat();
    const sorpresa = () => [posibles[Math.floor(Math.random() * posibles.length)]];
    const turno = () => {
      const t = sortearTurno().filter((f) => posibles.includes(f));
      return t.length ? t : sorpresa();
    };
    const lista = averias === "sorpresa" ? sorpresa() : averias === "turno" ? turno() : averias === "elegir" ? elegidas : [];
    onEmpezar({ tramo, modo, destinoHoja: destino, averias: lista }, averias);
  };
  const radio = "mt-1 h-4 w-4 shrink-0 accent-[var(--accent)]";
  return (
    <section aria-labelledby="inicio-v2" className="space-y-5 rounded-[var(--radius-lg)] border border-line bg-surface p-4 shadow-[var(--shadow)] sm:p-6">
      <div>
        <h2 id="inicio-v2" className="t-h2 text-ink">
          Prepara el lote
        </h2>
        <p className="mt-1 max-w-[68ch] text-sm text-muted">
          Reactor vitrificado <span className="font-mono">R-204</span> de <span className="font-mono">6000 L</span> con camisa y TCU, cinco tanques de cabeza, bola de cabeza <span className="font-mono">S-204</span>, bola de fondo <span className="font-mono">S-206</span>, receptor <span className="font-mono">D-204</span> y destinos <span className="font-mono">C-215</span> o <span className="font-mono">FN-210</span>. Producto ficticio <span className="font-mono">AX-22</span>.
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
        <legend className="t-card text-ink">Dónde empiezas</legend>
        {TRAMOS.map((t) => {
          return (
            <label key={t.id} className="flex gap-2 text-sm text-ink">
              <input type="radio" name="tramo" className={radio} checked={tramo === t.id} onChange={() => setTramo(t.id)} />
              <span>
                <span className="font-medium">{t.titulo}</span>
                <span className="block text-muted">{t.texto}</span>
              </span>
            </label>
          );
        })}
      </fieldset>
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
          <option value="C-215">Centrífuga C-215 (por defecto)</option>
          <option value="FN-210">Filtro FN-210</option>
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
      {preparando && (
        <p role="status" className="text-sm text-ink">
          Preparando el tramo {preparando}: el operador automático hace el lote hasta ese punto. Tarda unos segundos…
        </p>
      )}
      <button type="button" onClick={empezar} disabled={preparando !== null || (averias === "elegir" && elegidas.length === 0)} className="inline-flex items-center justify-center rounded-[9px] bg-accent px-4 py-2.5 font-medium text-[var(--on-accent)] hover:bg-accent-ink disabled:opacity-50">
        Empezar el lote
      </button>
    </section>
  );
}
