"use client";

// Pantalla de juego de la planta de vidrio (solo escritorio, desde 1280 px): barra de tiempo arriba, la planta en 3D a
// la izquierda con la ficha del equipo pulsado, las lecturas y alarmas abajo y la hoja de producción fija a la derecha,
// con su propio scroll, para ver qué hay que hacer sin moverse de la planta.

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { VALVULAS, infoPaso, pasoActual, type PasoId, type State } from "@/sim/vidrio";
import { BarraSuperior } from "./BarraSuperior";
import { Ficha } from "./Ficha";
import { INSTRUMENTO_EQUIPO, fichaDe } from "./fichas";
import { avanzarGuia, guiaPaso, urgente } from "./guia";
import { HojaLateral } from "./HojaLateral";
import { Lecturas } from "./Lecturas";
import { ListaEquipos } from "./ListaEquipos";
import { VistaMirilla } from "./VistaMirilla";
import type { Lote } from "./useLote";
import { VISTA_PASO, vistaDe, type Vista } from "./escena/disposicion";

const Escena = dynamic(() => import("./escena/Escena"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center text-sm text-muted" role="status">
      Cargando la planta en 3D…
    </div>
  ),
});

export type Prefs = {
  guiado: boolean;
  camaraAuto: boolean;
  velocidad: number;
  /** Esconder la chapa de la entreplanta para ver la planta baja desde arriba. */
  sinChapa?: boolean;
  guia?: { lote: string; paso: PasoId; idx: number };
};
export const CLAVE_PREFS = "quimica-app:planta-vidrio-prefs";

export function leerPrefs(): Prefs {
  const base: Prefs = { guiado: true, camaraAuto: true, velocidad: 10 };
  try {
    const t = globalThis.localStorage?.getItem(CLAVE_PREFS);
    return t ? { ...base, ...(JSON.parse(t) as Partial<Prefs>) } : base;
  } catch {
    return base;
  }
}
export function guardarPrefs(p: Prefs) {
  try {
    globalThis.localStorage?.setItem(CLAVE_PREFS, JSON.stringify(p));
  } catch {
    /* sin almacenamiento: las preferencias duran lo que la página */
  }
}

function hayWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function useMedia(q: string, inicial: boolean) {
  const [v, setV] = useState(inicial);
  useEffect(() => {
    const m = window.matchMedia(q);
    setV(m.matches);
    const f = () => setV(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, [q]);
  return v;
}

export function Juego({ lote, s, debeParar, onSalir, onRevisar }: { lote: Lote; s: State; debeParar: React.RefObject<((s: State) => boolean) | null>; onSalir: () => void; onRevisar: () => void }) {
  // Al salir se quita primero el 3D (y sus etiquetas HTML) y después se cambia de pantalla: si no, drei intenta
  // quitar etiquetas de un nodo que React ya ha borrado.
  const [salida, setSalida] = useState<(() => void) | null>(null);
  useEffect(() => {
    if (salida) salida();
  }, [salida]);
  const salirCon = useCallback((f: () => void) => setSalida(() => f), []);
  const escritorio = useMedia("(min-width: 1280px)", true);
  const reducido = useMedia("(prefers-reduced-motion: reduce)", false);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const vivo = useRef<State | null>(s);
  vivo.current = s;
  useEffect(() => setWebgl(hayWebGL()), []);

  const [prefs, setPrefs] = useState<Prefs>(() => leerPrefs());
  const cambiarPrefs = useCallback((p: Partial<Prefs>) => {
    setPrefs((x) => {
      const n = { ...x, ...p };
      guardarPrefs(n);
      return n;
    });
  }, []);

  // Velocidad recordada
  const { setVelocidad } = lote;
  useEffect(() => {
    setVelocidad(prefs.velocidad);
    // solo al entrar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── Guía ── */
  const paso = pasoActual(s);
  const idxGuardado = prefs.guia && prefs.guia.lote === s.lote && prefs.guia.paso === paso ? prefs.guia.idx : 0;
  const idx = paso ? avanzarGuia(s, paso, idxGuardado) : 0;
  useEffect(() => {
    if (paso && (idx !== idxGuardado || prefs.guia?.paso !== paso || prefs.guia?.lote !== s.lote)) cambiarPrefs({ guia: { lote: s.lote, paso, idx } });
  }, [paso, idx, idxGuardado, prefs.guia, s.lote, cambiarPrefs]);
  const items = useMemo(() => (paso ? guiaPaso(s, paso) : []), [paso, s]);
  const urg = urgente(s, paso);
  const item = urg ?? items[idx] ?? null;
  // En un lote de examen la guía no se puede encender
  const examen = !!s.examen;
  const guiado = prefs.guiado && !examen;
  const objetivo = guiado && item ? item.objetivo : null;

  // «Hasta el próximo evento» se para cuando la guía pasa al punto siguiente o cambia de paso.
  const marca = useRef({ paso, idx });
  marca.current = { paso, idx };
  useEffect(() => {
    debeParar.current = (x: State) => {
      const p = pasoActual(x);
      if (p !== marca.current.paso) return true;
      // En el examen no se para cuando la guía avanza: eso diría cuándo toca actuar
      if (x.examen) return false;
      return !!p && avanzarGuia(x, p, marca.current.idx) !== marca.current.idx;
    };
  }, [debeParar]);

  /* ── Selección, cámara y etiquetas ── */
  const [seleccion, setSeleccion] = useState<string | null>(null);
  const [lista, setLista] = useState(false);
  const [todas, setTodas] = useState(false);
  // Luz de la mirilla del R-501 y vista por la mirilla: estado de la pantalla (el motor no los necesita).
  const [luz, setLuz] = useState(false);
  const [mirando, setMirando] = useState(false);
  const [vista, setVista] = useState<{ v: Vista; n: number } | null>(paso ? { v: VISTA_PASO[paso], n: 0 } : null);
  const nVista = useRef(1);
  const mover = useCallback((v: Vista | null) => {
    if (v) setVista({ v, n: nVista.current++ });
  }, []);
  const pasoPrevio = useRef(paso);
  useEffect(() => {
    if (paso !== pasoPrevio.current) {
      pasoPrevio.current = paso;
      if (paso && prefs.camaraAuto) mover(VISTA_PASO[paso]);
    }
  }, [paso, prefs.camaraAuto, mover]);

  const elegir = useCallback((id: string | null) => {
    if (!id) return setSeleccion(null);
    setSeleccion(fichaDe(id) ? id : null);
  }, []);

  const mostrar = useCallback(
    (obj: string) => {
      if (obj === "alarmas") {
        document.getElementById("panel-alarmas")?.focus();
        return;
      }
      if (obj === "hoja") {
        document.getElementById("hoja-actual")?.focus();
        return;
      }
      const id = fichaDe(obj) ? obj : (INSTRUMENTO_EQUIPO[obj] ?? null);
      if (id) setSeleccion(id);
      if (prefs.camaraAuto) mover(vistaDe(obj) ?? (id ? vistaDe(id) : null));
    },
    [prefs.camaraAuto, mover],
  );

  const equiposPaso = useMemo(() => new Set(paso ? infoPaso(paso, s).equipos : []), [paso, s]);
  // Equipos que importan en el paso: los de la hoja y los que señala la guía (un instrumento cuenta como su equipo).
  const focoPaso = useMemo(() => {
    const f = new Set<string>(equiposPaso);
    // La válvula del paso trae su equipo (HV-511F, la esfera HV-511)
    for (const id of equiposPaso) {
      const eq = VALVULAS.find((v) => v.id === id)?.equipo;
      if (eq) f.add(eq);
    }
    for (const it of items) {
      f.add(it.objetivo);
      const eq = INSTRUMENTO_EQUIPO[it.objetivo];
      if (eq) f.add(eq);
    }
    return f;
  }, [equiposPaso, items]);
  const objetivoEquipo = objetivo ? (INSTRUMENTO_EQUIPO[objetivo] ?? objetivo) : null;
  const equipoVisible = useCallback(
    (id: string) => todas || id === objetivoEquipo || id === seleccion || focoPaso.has(id),
    [todas, objetivoEquipo, seleccion, focoPaso],
  );
  const valvulasFicha = useMemo(() => new Set(seleccion ? (fichaDe(seleccion)?.valvulas ?? []) : []), [seleccion]);
  const valvulaVisible = useCallback(
    (id: string) => todas || id === objetivo || id === seleccion || valvulasFicha.has(id as never) || equiposPaso.has(id),
    [todas, objetivo, seleccion, valvulasFicha, equiposPaso],
  );
  const detalle = useCallback((id: string) => id === seleccion || id === objetivoEquipo || focoPaso.has(id), [seleccion, objetivoEquipo, focoPaso]);
  const redes = todas || paso === "previas" || seleccion === "servicios";

  /* ── Avisos (acciones que no se pueden hacer) ── */
  const [aviso, setAviso] = useState<{ texto: string; n: number; ok: boolean } | null>(null);
  useEffect(() => {
    if (!lote.aviso) return;
    setAviso(lote.aviso);
    const id = window.setTimeout(() => setAviso(null), 7000);
    return () => window.clearTimeout(id);
  }, [lote.aviso]);

  // Atajo: barra espaciadora para pausar o seguir (fuera de campos de texto)
  const { corriendo, setCorriendo } = lote;
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.code !== "Space" || !t || ["INPUT", "TEXTAREA", "SELECT", "BUTTON", "SUMMARY"].includes(t.tagName)) return;
      e.preventDefault();
      setCorriendo(!corriendo);
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [corriendo, setCorriendo]);

  const hoja = (
    <HojaLateral s={s} hacer={lote.hacer} paso={paso} items={items} idx={idx} urgente={urg} guiado={guiado} examen={examen} onMostrar={mostrar} onRevisar={() => salirCon(onRevisar)} />
  );

  if (!escritorio) {
    return (
      <div className="space-y-4">
        <div className="rounded-[var(--radius-lg)] border border-line bg-surface p-4 text-sm leading-relaxed text-ink">
          <p className="font-semibold">La planta en 3D necesita una pantalla de ordenador (1280 px de ancho o más).</p>
          <p className="mt-1 text-muted">
            Aquí puedes leer la hoja del lote. Para manejar la planta, abre esta página en el ordenador o ensancha la ventana. El lote está guardado y el
            tiempo está parado.
          </p>
          <button type="button" className="mt-3 rounded-[9px] border border-line px-3 py-2 font-medium text-accent hover:bg-soft" onClick={onSalir}>
            Volver al inicio del simulador
          </button>
        </div>
        <div className="h-[80vh] overflow-hidden rounded-[var(--radius-lg)] border border-line">{hoja}</div>
      </div>
    );
  }

  const ficha = seleccion ? (
    <Ficha
      id={seleccion}
      s={s}
      hacer={lote.hacer}
      item={guiado ? item : null}
      onCerrar={() => setSeleccion(null)}
      onIr={(id) => setSeleccion(id)}
      mensaje={null}
      luz={luz}
      onLuz={setLuz}
      onMirar={() => setMirando(true)}
    />
  ) : null;

  return (
    <div className="fixed inset-0 z-50 grid grid-cols-[minmax(0,1fr)_400px] grid-rows-[auto_minmax(0,1fr)_auto] bg-bg">
      <div className="col-span-2">
        <BarraSuperior
          s={s}
          corriendo={lote.corriendo}
          hastaEvento={lote.hastaEvento}
          velocidad={lote.velocidad}
          guiado={guiado}
          examen={examen}
          onCorrer={lote.setCorriendo}
          onVelocidad={(v) => {
            lote.setVelocidad(v);
            cambiarPrefs({ velocidad: v });
          }}
          onEvento={() => lote.irAlEvento(!examen && item && !item.espera ? 15 * 60 : 8 * 3600)}
          onGuiado={(v) => cambiarPrefs({ guiado: v })}
          onSalir={() => salirCon(onSalir)}
        />
      </div>

      {/* Planta */}
      <main className="relative min-h-0 overflow-hidden" aria-label="Planta">
        {webgl === false ? (
          <div className="grid h-full grid-cols-[340px_minmax(0,1fr)] gap-3 p-3">
            <ListaEquipos s={s} seleccion={seleccion} objetivo={objetivo} onElegir={elegir} />
            <div className="min-h-0">
              {mirando ? (
                <VistaMirilla s={s} luz={luz} onLuz={setLuz} hacer={lote.hacer} onCerrar={() => setMirando(false)} animar={!reducido} destacado={objetivo === "mirilla"} />
              ) : ficha ?? (
                <div className="rounded-[var(--radius-lg)] border border-line bg-surface p-4 text-sm text-muted">
                  Este navegador no puede dibujar la planta en 3D (WebGL), pero el lote se juega igual: elige un equipo o una válvula en la lista para ver
                  sus mandos y lecturas.
                </div>
              )}
            </div>
          </div>
        ) : webgl === null || salida ? null : (
          <>
            <div className="absolute inset-0" aria-hidden>
              <Escena
                s={s}
                vivo={vivo}
                tick={lote.tick}
                vista={vista}
                seleccion={seleccion}
                objetivo={objetivo}
                equipoVisible={equipoVisible}
                valvulaVisible={valvulaVisible}
                redes={redes}
                detalle={detalle}
                onElegir={elegir}
                animar={!reducido}
                mirar={!!item?.espera}
                luz={luz}
                chapa={!prefs.sinChapa}
              />
            </div>
            {/* Mandos de la vista */}
            <div className="absolute left-3 top-3 z-[60] flex flex-wrap gap-1.5" data-obstaculo>
              <button type="button" className="rounded-[9px] border border-line bg-surface/95 px-3 py-1.5 text-sm font-medium text-ink shadow-sm hover:bg-soft" onClick={() => setLista((x) => !x)} aria-expanded={lista}>
                Lista de equipos
              </button>
              <button type="button" className="rounded-[9px] border border-line bg-surface/95 px-3 py-1.5 text-sm font-medium text-ink shadow-sm hover:bg-soft" onClick={() => mover(paso ? VISTA_PASO[paso] : null)}>
                Vista del paso
              </button>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-[9px] border border-line bg-surface/95 px-3 py-1.5 text-sm text-ink shadow-sm hover:bg-soft">
                <input type="checkbox" className="h-4 w-4 accent-[var(--accent)]" checked={prefs.camaraAuto} onChange={(e) => cambiarPrefs({ camaraAuto: e.target.checked })} />
                Cámara automática
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-[9px] border border-line bg-surface/95 px-3 py-1.5 text-sm text-ink shadow-sm hover:bg-soft">
                <input type="checkbox" className="h-4 w-4 accent-[var(--accent)]" checked={todas} onChange={(e) => setTodas(e.target.checked)} />
                Todas las válvulas
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-[9px] border border-line bg-surface/95 px-3 py-1.5 text-sm text-ink shadow-sm hover:bg-soft">
                <input type="checkbox" className="h-4 w-4 accent-[var(--accent)]" checked={!!prefs.sinChapa} onChange={(e) => cambiarPrefs({ sinChapa: e.target.checked })} />
                Ocultar la chapa
              </label>
            </div>
            <p data-obstaculo className="pointer-events-none absolute bottom-2 left-3 rounded-[7px] bg-surface/85 px-2 py-1 text-[0.78rem] text-muted">
              Arrastra para girar · rueda para acercar · pulsa un equipo o una válvula para abrir su ficha
            </p>
            {lista && (
              <div className="absolute bottom-10 left-3 top-14 z-[60] w-[330px]" data-obstaculo>
                <ListaEquipos s={s} seleccion={seleccion} objetivo={objetivo} onElegir={elegir} onCerrar={() => setLista(false)} />
              </div>
            )}
            {ficha && <div className="absolute bottom-3 right-3 top-3 z-[60] flex items-start">{ficha}</div>}
            {mirando && (
              <div className="absolute bottom-10 left-3 top-14 z-[61] flex items-start">
                <VistaMirilla s={s} luz={luz} onLuz={setLuz} hacer={lote.hacer} onCerrar={() => setMirando(false)} animar={!reducido} destacado={objetivo === "mirilla"} />
              </div>
            )}
          </>
        )}
        {lote.pausa && (
          <div role="alert" className="absolute left-1/2 top-14 z-[70] flex max-w-[560px] -translate-x-1/2 items-start gap-3 rounded-[12px] border-2 border-signal bg-surface px-4 py-3 shadow-[var(--shadow-lift)]">
            <span aria-hidden className="mt-0.5 text-lg leading-none text-[#8a5d00] dark:text-signal">
              ◆
            </span>
            <div className="min-w-0 text-sm text-ink">
              <p className="font-semibold">Tiempo parado: mira esto</p>
              <p className="mt-0.5 leading-snug">{lote.pausa}</p>
            </div>
            <button type="button" className="shrink-0 rounded-[8px] bg-accent px-3 py-1.5 text-sm font-medium text-[var(--on-accent)] hover:bg-accent-ink" onClick={lote.quitarPausa}>
              Entendido
            </button>
          </div>
        )}
        {aviso && !aviso.ok && (
          <div role="alert" data-aviso={aviso.n} className="absolute bottom-10 left-1/2 z-[70] max-w-[520px] -translate-x-1/2 rounded-[12px] border border-bad/50 bg-surface px-4 py-2.5 text-sm text-ink shadow-[var(--shadow-lift)]">
            <span className="font-semibold text-bad">No se puede: </span>
            {aviso.texto}
          </div>
        )}
        {aviso?.ok && (
          <div role="status" className="absolute bottom-10 left-1/2 z-[70] max-w-[520px] -translate-x-1/2 rounded-[12px] border border-accent/50 bg-surface px-4 py-2.5 text-sm text-ink shadow-[var(--shadow-lift)]">
            {aviso.texto}
          </div>
        )}
      </main>

      {/* Hoja de producción, fija a la derecha */}
      <div className="row-span-2 min-h-0">{hoja}</div>

      {/* Lecturas y alarmas */}
      <div className="h-[150px] min-h-0">
        <Lecturas s={s} hacer={lote.hacer} onVer={mostrar} objetivo={objetivo} />
      </div>
    </div>
  );
}

