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

/**
 * Algo que el operador ha puesto en marcha y aún no ha terminado: una válvula, una reguladora en manual, el agitador o la
 * centrífuga que no han llegado a su posición o velocidad, o una tarea de campo (saco, cambio de PPV, bidón, rasqueteo).
 */
export function hayMovimiento(s: State): boolean {
  return pendientes(s) || firmaMovimiento(s) !== null;
}

/** Tareas de campo en curso: terminan a su hora (`fin`), así que hay que dejar correr el reloj hasta entonces. */
function pendientes(s: State): boolean {
  return s.tareas.length > 0 || s.cf.rasqueteoFin !== null;
}

/** Posiciones y velocidades que aún no han llegado a su objetivo (null si todo ha llegado). */
function firmaMovimiento(s: State): string | null {
  const x: number[] = [];
  for (const v of Object.values(s.valvulas)) if (Math.abs(v.pos - v.obj) > 1e-6) x.push(v.pos);
  for (const r of Object.values(s.reguladoras)) if (r.modo === "MAN" && Math.abs(r.pos - r.salida) > 1e-6) x.push(r.pos);
  const a = s.agitador;
  if (Math.abs(a.rpm - (a.marcha ? a.consigna : 0)) > 1e-6) x.push(a.rpm);
  if (Math.abs(s.cf.rpm - s.cf.consigna) > 1e-6) x.push(s.cf.rpm);
  return x.length ? x.join(",") : null;
}

/** Lo más largo que corre el reloj solo tras una acción con el tiempo parado (el bidón y el cambio de PPV, 5 min). */
const MAX_MOVIMIENTO = 6 * 60;

/**
 * Con el reloj parado, deja correr el tiempo justo lo que tarda en terminar lo que se acaba de mandar (el operador tarda
 * esos segundos en girar el volante o en vaciar el saco). Si el motor pide mirar algo, deja las tareas largas a medias;
 * para también si algo no puede llegar a su objetivo (p. ej. la centrífuga sin corriente).
 */
export function completarMovimiento(s: State, conTareas = true) {
  const sigue = () => (conTareas ? hayMovimiento(s) : firmaMovimiento(s) !== null);
  for (let n = 0; n < MAX_MOVIMIENTO && sigue(); n++) {
    const antes = firmaMovimiento(s);
    avanzarEn(s, 1, true);
    // Si el motor pide mirar algo, las tareas largas esperan, pero la válvula o el agitador acaban su carrera (unos
    // segundos): si no, se quedarían «abriendo…» con el reloj parado. La pausa queda guardada para enseñarla.
    if (s.pausa && conTareas) conTareas = false;
    if ((!conTareas || !pendientes(s)) && antes !== null && firmaMovimiento(s) === antes) return;
  }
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

  /** Al pararse el reloj, lo que se movía termina su carrera (y si eso trae algo que mirar, se enseña). */
  const acabarCarrera = useCallback((s: State) => {
    completarMovimiento(s, false);
    const p = s.pausa ? tomarPausa(s) : null;
    if (p) setPausa((x) => x ?? p.texto);
  }, []);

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
        // Lo que ya se movía (una válvula a medio abrir, el agitador) termina su carrera aunque el reloj se pare, como
        // pasa con el reloj parado; las tareas largas (un saco, un bidón) esperan a que vuelva a correr.
        acabarCarrera(s);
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
  }, [corriendo, hastaEvento, velocidad, debeParar, acabarCarrera]);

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
    const primeraFirma = a.tipo === "firmar" && Object.keys(s.hoja.firmas).length === 0;
    const r = actuarEn(s, a);
    if (!r.ok && r.mensaje) setAviso({ texto: r.mensaje, ok: false, n: ++nAviso.current });
    // Con la primera firma de la hoja empieza el lote: la hora de planta corre sola desde ese momento (luego se puede pausar)
    if (r.ok && primeraFirma && !enMarcha.current) {
      setPausa(null);
      setCorriendo(true);
      setAviso({ texto: "Primer paso firmado: la hora de planta corre desde ahora. Puedes pausarla o cambiar la velocidad arriba.", ok: true, n: ++nAviso.current });
      setTick((t) => t + 1);
      return r;
    }
    // Con el reloj parado, una válvula, el agitador, la centrífuga o un saco se quedarían a medio camino («abriendo…»,
    // «cargando uno…») para siempre: el reloj corre solo lo que dura lo que se ha mandado.
    if (r.ok && !enMarcha.current) {
      completarMovimiento(s);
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
    else if (sRef.current) acabarCarrera(sRef.current);
    setHastaEvento(false);
    setCorriendo(v);
  }, [acabarCarrera]);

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
