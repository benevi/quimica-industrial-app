"use client";

// Bucle de juego de la planta de vidrio: el estado del motor vive en una referencia (se cambia en el sitio con
// `avanzarEn` y `actuarEn`, que es lo rápido) y la pantalla se repinta unas 8 veces por segundo. El tiempo de planta
// corre con requestAnimationFrame: tiempo real × velocidad, con tope por fotograma. Se para solo cuando el motor pide
// mirar algo (`tomarPausa`) y se guarda cada pocos segundos y al salir.

import { useCallback, useEffect, useRef, useState } from "react";
import { actuarEn, alarmas, avanzarEn, guardarPartida, tomarPausa, type Accion, type Resultado, type State } from "@/sim/vidrio";

export const VELOCIDADES = [1, 10, 60, 300] as const;

export type Aviso = { texto: string; ok: boolean; n: number };

export type Lote = {
  /** Estado del motor (mutable: no guardar copias). */
  s: State | null;
  /** Cambia cada vez que la pantalla debe repintarse. */
  tick: number;
  corriendo: boolean;
  velocidad: number;
  hastaEvento: boolean;
  pausa: string | null;
  aviso: Aviso | null;
  cargar: (s: State | null) => void;
  setCorriendo: (v: boolean) => void;
  setVelocidad: (v: number) => void;
  /** Corre deprisa hasta que haya algo que hacer o mirar. */
  irAlEvento: (limiteSeg?: number) => void;
  quitarPausa: () => void;
  hacer: (a: Accion) => Resultado;
  repintar: () => void;
};

/** Hay una válvula que no ha llegado a su posición o un agitador que no ha llegado a su velocidad. */
export function hayMovimiento(s: State): boolean {
  for (const v of Object.values(s.valvulas)) if (Math.abs(v.pos - v.obj) > 1e-6) return true;
  const a = s.agitador;
  return Math.abs(a.rpm - (a.marcha ? a.consigna : 0)) > 1e-6;
}

/** `debeParar` se consulta mientras se corre «hasta el próximo evento» (p. ej. cuando la guía pide tocar algo). */
export function useLote(debeParar: React.RefObject<((s: State) => boolean) | null>): Lote {
  const sRef = useRef<State | null>(null);
  const [tick, setTick] = useState(0);
  const [corriendo, setCorriendo] = useState(false);
  const [velocidad, setVelocidad] = useState(10);
  const [hastaEvento, setHastaEvento] = useState(false);
  const [pausa, setPausa] = useState<string | null>(null);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const nAviso = useRef(0);
  const limite = useRef(8 * 3600);
  const enMarcha = useRef(false);
  enMarcha.current = corriendo || hastaEvento;

  const repintar = useCallback(() => setTick((t) => t + 1), []);

  const cargar = useCallback((s: State | null) => {
    sRef.current = s;
    setCorriendo(false);
    setHastaEvento(false);
    setPausa(null);
    setTick((t) => t + 1);
  }, []);

  const guardar = useCallback(() => {
    if (sRef.current) guardarPartida(sRef.current);
  }, []);

  // Bucle de tiempo
  useEffect(() => {
    if (!corriendo && !hastaEvento) return;
    let raf = 0;
    let ultimo = performance.now();
    let acumulado = 0;
    let ultimoPintado = 0;
    const altasAntes = () => {
      const s = sRef.current;
      return s ? alarmas(s).filter((a) => !a.reconocida).length : 0;
    };
    let sinReconocer = altasAntes();
    const t0 = sRef.current?.t ?? 0;
    const bucle = (ahora: number) => {
      const s = sRef.current;
      if (!s) return;
      const dt = Math.min(0.25, Math.max(0, (ahora - ultimo) / 1000));
      ultimo = ahora;
      let parar = false;
      if (hastaEvento) {
        // Tandas de 30 s de planta durante unos 12 ms por fotograma, hasta el límite pedido (8 h como mucho)
        const ini = performance.now();
        while (performance.now() - ini < 12) {
          avanzarEn(s, 30, true);
          if (s.pausa || (debeParar.current && debeParar.current(s)) || s.t - t0 >= limite.current) {
            parar = true;
            break;
          }
        }
      } else {
        acumulado += dt * velocidad;
        const n = Math.floor(acumulado);
        if (n > 0) {
          acumulado -= n;
          avanzarEn(s, n, true);
        }
      }
      if (s.pausa) {
        const p = tomarPausa(s);
        setPausa(p?.texto ?? null);
        parar = true;
      }
      const sr = altasAntes();
      if (hastaEvento && sr > sinReconocer) parar = true;
      sinReconocer = sr;
      if (parar) {
        setHastaEvento(false);
        setCorriendo(false);
        setTick((t) => t + 1);
        return;
      }
      if (ahora - ultimoPintado > 120) {
        ultimoPintado = ahora;
        setTick((t) => t + 1);
      }
      raf = requestAnimationFrame(bucle);
    };
    raf = requestAnimationFrame(bucle);
    return () => cancelAnimationFrame(raf);
  }, [corriendo, hastaEvento, velocidad, debeParar]);

  // Guardado cada 5 s y al salir
  useEffect(() => {
    const id = window.setInterval(guardar, 5000);
    const salir = () => guardar();
    const oculto = () => {
      if (document.visibilityState === "hidden") guardar();
    };
    window.addEventListener("pagehide", salir);
    window.addEventListener("beforeunload", salir);
    document.addEventListener("visibilitychange", oculto);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("pagehide", salir);
      window.removeEventListener("beforeunload", salir);
      document.removeEventListener("visibilitychange", oculto);
      guardar();
    };
  }, [guardar]);

  const hacer = useCallback((a: Accion): Resultado => {
    const s = sRef.current;
    if (!s) return { ok: false, mensaje: "No hay lote en marcha." };
    const r = actuarEn(s, a);
    if (!r.ok && r.mensaje) setAviso({ texto: r.mensaje, ok: false, n: ++nAviso.current });
    // Con el reloj parado, una válvula o el agitador se quedarían a medio camino («abriendo…») para siempre: el
    // operador tarda esos segundos en girar el volante, así que el reloj corre solo lo que dura el movimiento.
    if (r.ok && !enMarcha.current) {
      for (let n = 0; n < 30 && hayMovimiento(s); n++) avanzarEn(s, 1, true);
      if (s.pausa) setPausa(tomarPausa(s)?.texto ?? null);
    }
    setTick((t) => t + 1);
    return r;
  }, []);

  const irAlEvento = useCallback((limiteSeg = 8 * 3600) => {
    limite.current = limiteSeg;
    setPausa(null);
    setHastaEvento(true);
    setCorriendo(false);
  }, []);

  const setCorr = useCallback((v: boolean) => {
    if (v) setPausa(null);
    setHastaEvento(false);
    setCorriendo(v);
  }, []);

  return {
    s: sRef.current,
    tick,
    corriendo: corriendo || hastaEvento,
    velocidad,
    hastaEvento,
    pausa,
    aviso,
    cargar,
    setCorriendo: setCorr,
    setVelocidad,
    irAlEvento,
    quitarPausa: () => setPausa(null),
    hacer,
    repintar,
  };
}
