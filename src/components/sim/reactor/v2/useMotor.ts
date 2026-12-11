"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { eventosPausa, flujos, lecturas, mandar as mandarMotor, step } from "@/sim/reactor/v2/model";
import type { Comando, EventoPausa, State } from "@/sim/reactor/v2/tipos";

/** Velocidades de la barra de tiempo (4.2). «Hasta el próximo evento» corre a ×1200 y se para en el primero. */
export const VELOCIDADES = [0, 1, 10, 60, 300] as const;
export const VEL_EVENTO = 1200;

/**
 * Bucle de tiempo del simulador v2. Cada 200 ms avanza 0,2 s × velocidad de planta, en pasos de 1 s, y se para al
 * primer evento de `eventosPausa` si la pausa automática está puesta (o si se corre «hasta el próximo evento»).
 */
export function useMotor(crear: () => State) {
  const sim = useRef<State | null>(null);
  if (sim.current === null) sim.current = crear();
  const [tick, setTick] = useState(0);
  const [vel, setVel] = useState(0);
  const [hastaEvento, setHastaEvento] = useState(false);
  const [pausaAuto, setPausaAuto] = useState(true);
  const [pausa, setPausa] = useState<EventoPausa[] | null>(null);
  const pausaAutoRef = useRef(pausaAuto);
  pausaAutoRef.current = pausaAuto;

  const refrescar = useCallback(() => setTick((n) => n + 1), []);

  const velocidad = hastaEvento ? VEL_EVENTO : vel;

  useEffect(() => {
    if (velocidad === 0) return;
    let acc = 0;
    const id = setInterval(() => {
      const s = sim.current!;
      acc += 0.2 * velocidad;
      let parar: EventoPausa[] | null = null;
      while (acc >= 1) {
        const t0 = s.t;
        step(s, 1);
        acc -= 1;
        // Cada evento dice desde qué velocidad pausa (4.3); «hasta el próximo evento» para en cualquiera
        const ev = eventosPausa(s, t0).filter((p) => hastaEvento || velocidad >= (p.velocidadMin ?? 0));
        if (ev.length && (pausaAutoRef.current || hastaEvento)) {
          parar = ev;
          break;
        }
      }
      if (parar) {
        setVel(0);
        setHastaEvento(false);
        setPausa(parar);
      }
      setTick((n) => n + 1);
    }, 200);
    return () => clearInterval(id);
  }, [velocidad, hastaEvento]);

  const mandar = useCallback(
    (c: Comando) => {
      const r = mandarMotor(sim.current!, c);
      refrescar();
      return r;
    },
    [refrescar],
  );

  const cambiarVel = useCallback((v: number) => {
    setHastaEvento(false);
    setVel(v);
    if (v > 0) setPausa(null);
  }, []);

  const correrHastaEvento = useCallback(() => {
    setPausa(null);
    setHastaEvento(true);
  }, []);

  const cargar = useCallback(
    (s: State) => {
      sim.current = s;
      setVel(0);
      setHastaEvento(false);
      setPausa(null);
      refrescar();
    },
    [refrescar],
  );

  const s = sim.current;
  // Las lecturas y los flujos se recalculan en cada tic (el estado se muta en sitio)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const lec = useMemo(() => lecturas(s), [s, tick]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const flu = useMemo(() => flujos(s), [s, tick]);

  return {
    s, lec, flu, tick, vel, hastaEvento, velocidad, pausaAuto, setPausaAuto, pausa, cerrarPausa: () => setPausa(null),
    cambiarVel, correrHastaEvento, mandar, cargar, refrescar,
  };
}
