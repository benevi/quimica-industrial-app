"use client";

// Simulador de planta (planta de vidrio en 3D): inicio, juego y revisión final. El motor está en `src/sim/vidrio`.

import { useCallback, useEffect, useRef, useState } from "react";
import { PRODUCTOS, borrarPartida, leerPartida, nuevoLote, type State } from "@/sim/vidrio";
import { Final } from "./Final";
import { Inicio, type Nivel, type OpcionesInicio } from "./Inicio";
import { infoPractica, prepararPractica } from "@/sim/vidrio/practicas";
import { Juego, guardarPrefs, leerPrefs } from "./Juego";
import { useLote } from "./useLote";

type Fase = "inicio" | "juego" | "final";

function nombreLote(prefijo: string) {
  const d = new Date();
  const n = Math.floor(Math.random() * 900) + 100;
  return `${prefijo}-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}-${n}`;
}

export function PlantaSim() {
  const debeParar = useRef<((s: State) => boolean) | null>(null);
  const lote = useLote(debeParar);
  const [fase, setFase] = useState<Fase>("inicio");
  const [guardada, setGuardada] = useState<State | null>(null);
  const [listo, setListo] = useState(false);
  const [guiado, setGuiado] = useState(true);
  const [preparando, setPreparando] = useState<{ titulo: string; hechos: number; faltan: number } | null>(null);
  const [errorPractica, setErrorPractica] = useState<string | null>(null);

  useEffect(() => {
    setGuardada(leerPartida()?.s ?? null);
    setGuiado(leerPrefs().guiado);
    setListo(true);
  }, []);

  const { cargar, setCorriendo } = lote;

  const seguir = useCallback(() => {
    if (!guardada) return;
    cargar(guardada);
    setFase("juego");
  }, [guardada, cargar]);

  const empezar = useCallback(
    (o: OpcionesInicio) => {
      borrarPartida();
      const s = nuevoLote({
        producto: o.producto,
        destino: o.destino,
        averias: o.averias,
        lote: nombreLote(PRODUCTOS[o.producto].prefijoLote),
        examen: o.nivel === "examen",
      });
      guardarPrefs({ ...leerPrefs(), guiado: o.nivel === "guiado", guia: undefined });
      cargar(s);
      setFase("juego");
      window.scrollTo(0, 0);
    },
    [cargar],
  );

  /** Prepara la práctica a trozos (un paso del turno anterior cada vez) para que la pantalla no se quede congelada. */
  const practicar = useCallback(
    async (id: string, nivel: Nivel) => {
      const p = infoPractica(id);
      if (!p || preparando) return;
      setErrorPractica(null);
      setPreparando({ titulo: p.titulo, hechos: 0, faltan: 1 });
      try {
        const g = prepararPractica(p, nombreLote(PRODUCTOS[p.producto].prefijoLote));
        let s: State | null = null;
        for (;;) {
          await new Promise((r) => setTimeout(r, 0));
          const r = g.next();
          if (r.done) {
            s = r.value;
            break;
          }
          setPreparando({ titulo: p.titulo, hechos: r.value.hechos, faltan: r.value.faltan });
        }
        if (nivel === "examen") s.examen = true;
        borrarPartida();
        guardarPrefs({ ...leerPrefs(), guiado: nivel === "guiado", guia: undefined });
        cargar(s);
        setFase("juego");
        window.scrollTo(0, 0);
      } catch (e) {
        setErrorPractica(e instanceof Error ? e.message : String(e));
      } finally {
        setPreparando(null);
      }
    },
    [cargar, preparando],
  );

  const salir = useCallback(() => {
    setCorriendo(false);
    setGuardada(lote.s ? structuredClone(lote.s) : (leerPartida()?.s ?? null));
    setFase("inicio");
  }, [setCorriendo, lote.s]);

  if (!listo) return <p className="text-sm text-muted">Cargando el simulador…</p>;

  if (fase === "juego" && lote.s) {
    return (
      <Juego
        key={lote.s.lote}
        lote={lote}
        s={lote.s}
        debeParar={debeParar}
        onSalir={salir}
        onRevisar={() => {
          setCorriendo(false);
          setFase("final");
          window.scrollTo(0, 0);
        }}
      />
    );
  }
  if (fase === "final" && lote.s) {
    return (
      <Final
        s={lote.s}
        onVolver={() => setFase("juego")}
        onRepetir={
          lote.s.practica
            ? () => {
                const id = lote.s?.practica?.id;
                const nivel: Nivel = lote.s?.examen ? "examen" : leerPrefs().guiado ? "guiado" : "hoja";
                cargar(null);
                setFase("inicio");
                if (id) void practicar(id, nivel);
              }
            : undefined
        }
        onNuevo={() => {
          cargar(null);
          borrarPartida();
          setGuardada(null);
          setFase("inicio");
        }}
      />
    );
  }
  return (
    <Inicio
      guardada={guardada}
      guiadoInicial={guiado}
      onSeguir={seguir}
      onEmpezar={empezar}
      onPractica={(id, nivel) => void practicar(id, nivel)}
      preparando={preparando}
      errorPractica={errorPractica}
    />
  );
}
