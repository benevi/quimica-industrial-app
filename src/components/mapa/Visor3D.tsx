"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type ComponentType } from "react";
import { Icon } from "../icons";
import type { Orden, PropsModelo } from "./base3d";
import { CICLOS, type Equipo3D, type Fase } from "./ciclos";

const cargando = () => <p className="absolute inset-0 grid place-items-center text-sm text-muted">Cargando el modelo…</p>;

const MODELOS: Record<Equipo3D, ComponentType<PropsModelo>> = {
  centrifuga: dynamic(() => import("./Centrifuga3D"), { ssr: false, loading: cargando }),
  reactor: dynamic(() => import("./Reactor3D"), { ssr: false, loading: cargando }),
  "filtro-secador": dynamic(() => import("./FiltroSecador3D"), { ssr: false, loading: cargando }),
};

function hayWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

const boton = "grid h-9 min-w-9 place-items-center rounded-[9px] border border-line-strong bg-surface px-2 text-sm hover:bg-soft";

/** Equipo en 3D con sus mandos: girar, ver en corte, separar las piezas y seguir el ciclo. */
export function Visor3D({ equipo, sel, alPulsar }: { equipo: Equipo3D; sel: number | null; alPulsar: (i: number) => void }) {
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [animar, setAnimar] = useState(true);
  const [corte, setCorte] = useState(true);
  const [sep, setSep] = useState(0);
  const [fase, setFase] = useState<Fase | null>(null);
  const [orden, setOrden] = useState<Orden | null>(null);
  useEffect(() => {
    setWebgl(hayWebGL());
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const f = () => setAnimar(!m.matches);
    f();
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  const mandar = (tipo: Orden["tipo"]) => setOrden((o) => ({ tipo, n: (o?.n ?? 0) + 1 }));
  const Modelo = MODELOS[equipo];
  const ciclo = CICLOS[equipo];
  const actual = ciclo.find((c) => c.id === fase);

  if (webgl === false) {
    return (
      <p className="mt-4 rounded-[var(--radius)] bg-soft p-4 text-sm">
        Este navegador no puede mostrar gráficos 3D (WebGL). El dibujo en corte tiene las mismas piezas.
      </p>
    );
  }
  return (
    <div className="mt-4">
      <div
        className="relative h-[380px] overflow-hidden rounded-[var(--radius)] border border-line bg-bg sm:h-[470px]"
      >
        {webgl && <Modelo sel={sel} alPulsar={alPulsar} corte={corte} sep={sep} fase={fase} orden={orden} animar={animar} />}
      </div>
      <p className="mt-1.5 text-xs text-muted">Arrastra para girar el equipo. Pulsa una pieza o su número para saber qué es.</p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" className={boton} aria-label="Girar a la izquierda" onClick={() => mandar("izquierda")}>
          <Icon name="back" className="h-4 w-4" />
        </button>
        <button type="button" className={boton} aria-label="Girar a la derecha" onClick={() => mandar("derecha")}>
          <Icon name="arrow" className="h-4 w-4" />
        </button>
        <button type="button" className={boton} aria-label="Acercar" onClick={() => mandar("acercar")}>+</button>
        <button type="button" className={boton} aria-label="Alejar" onClick={() => mandar("alejar")}>−</button>
        <button type="button" className={boton} onClick={() => mandar("inicio")}>Centrar</button>
        <label className="ml-1 flex min-h-9 items-center gap-2 text-sm">
          <input type="checkbox" checked={corte} onChange={(e) => setCorte(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
          Ver por dentro
        </label>
      </div>

      <label className="mt-3 flex items-center gap-3 text-sm">
        <span className="shrink-0">Separar las piezas</span>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={Math.round(sep * 100)}
          onChange={(e) => {
            setSep(Number(e.target.value) / 100);
            setFase(null);
          }}
          className="min-w-0 flex-1 accent-[var(--accent)]"
        />
      </label>

      <div className="mt-4">
        <p className="text-sm font-medium" id="ciclo-equipo">Cómo trabaja, paso a paso</p>
        <div role="group" aria-labelledby="ciclo-equipo" className="mt-2 flex flex-wrap gap-1.5">
          {ciclo.map((c, i) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={fase === c.id}
              onClick={() => {
                setSep(0);
                setFase(fase === c.id ? null : c.id);
              }}
              className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                fase === c.id ? "border-accent bg-accent font-medium text-[var(--on-accent)]" : "border-line-strong hover:bg-soft"
              }`}
            >
              {i + 1}. {c.nombre}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="mt-2 min-h-[5.5rem] text-sm leading-relaxed sm:min-h-16">
          {actual ? (
            <>
              <span className="font-medium">{actual.nombre}</span> <span lang="en" className="text-muted">({actual.en})</span>. {actual.que}
            </>
          ) : (
            <span className="text-muted">Pulsa un paso para ver el equipo en marcha. Púlsalo otra vez para pararlo.</span>
          )}
        </p>
      </div>
    </div>
  );
}
