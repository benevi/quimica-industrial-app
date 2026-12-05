"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AREAS } from "@/sim/reactor/v2/planta";
import { newState } from "@/sim/reactor/v2/model";
import { FIXTURES } from "@/sim/reactor/v2/fixtures";
import type { AreaId } from "@/sim/reactor/v2/tipos";
import { Disclosure } from "@/components/ui";
import { Icon } from "@/components/icons";
import { type Sel, SimCtx, selKey } from "./contexto";
import { useMotor } from "./useMotor";
import { BarraTiempo } from "./BarraTiempo";
import { Dibujo, DibujoMovil, REGIONES_AREA } from "./Sinoptico";
import { Faceplate, tituloSel } from "./Faceplates";
import { Alarmas, Laboratorio, LineasActivas, Registro, ResumenAreas, Tiempos } from "./Paneles";
import { Tendencias } from "./Tendencias";
import { GuiaPanel, HojaPanel, Revision } from "./Hoja";
import { Inicio } from "./Inicio";
import { type Hoja, newHoja } from "./hojaV2";
import type { NuevoLote, State } from "@/sim/reactor/v2/tipos";

/** Partida v2 guardada en este navegador (provisional hasta que el motor publique su guardado). */
const KEY = "quimica-app:reactor-r204-v2";
const KEY_GUIA = "quimica-app:reactor-r204-v2-guia";
/** Partida del simulador anterior (v1), solo para avisar de que sigue guardada. */
const KEY_V1 = "quimica-app:reactor-r204";
type Guardado = { version: 2; s: State; hoja: Hoja; empezado: boolean };

/*
 * Pantalla del reactor R-204 v2 (docs/plan/reactor-v2.md, 8). Fases 1 y 2 de la pantalla: sinóptico general y por
 * áreas, faceplates, barra de tiempo con pausas, mirillas y «Tiempos de la hoja». En móvil (< 640 px) el sinóptico va
 * por áreas en pestañas y el faceplate sale en una hoja inferior con el foco atrapado.
 */

const DEV = process.env.NODE_ENV !== "production";

function useEsMovil() {
  const [movil, setMovil] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const f = () => setMovil(mq.matches);
    f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);
  return movil;
}

const NOMBRE_AREA: Record<AreaId, string> = {
  general: "General",
  ht: "Tanques de cabeza",
  reactor: "Reactor y camisa",
  cabeza: "Cabeza",
  fondo: "Fondo",
  servicios: "Servicios",
};

/** Pestañas con flechas del teclado (patrón «tabs» de ARIA). */
function Pestanas<T extends string>({ items, actual, onChange, etiqueta, idBase }: {
  items: { id: T; titulo: string; hint?: string }[]; actual: T; onChange: (v: T) => void; etiqueta: string; idBase: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const tecla = (e: KeyboardEvent, i: number) => {
    let j = -1;
    if (e.key === "ArrowRight") j = (i + 1) % items.length;
    else if (e.key === "ArrowLeft") j = (i - 1 + items.length) % items.length;
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = items.length - 1;
    if (j < 0) return;
    e.preventDefault();
    onChange(items[j].id);
    ref.current?.querySelectorAll<HTMLButtonElement>("[role=tab]")[j]?.focus();
  };
  return (
    <div ref={ref} role="tablist" aria-label={etiqueta} className="flex gap-1 overflow-x-auto border-b border-line">
      {items.map((it, i) => {
        const on = it.id === actual;
        return (
          <button
            key={it.id}
            type="button"
            role="tab"
            id={`${idBase}-tab-${it.id}`}
            aria-selected={on}
            aria-controls={`${idBase}-panel`}
            tabIndex={on ? 0 : -1}
            title={it.hint}
            onClick={() => onChange(it.id)}
            onKeyDown={(e) => tecla(e, i)}
            className={`-mb-px shrink-0 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm ${on ? "border-accent font-medium text-ink" : "border-transparent text-muted hover:border-line-strong hover:text-ink"}`}
          >
            {it.titulo}
          </button>
        );
      })}
    </div>
  );
}

/** Hoja inferior (bottom sheet) del faceplate en móvil: modal, con «Cerrar», Escape y foco atrapado. */
function HojaInferior({ titulo, que, onCerrar, children }: { titulo: string; que: string; onCerrar: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    el?.querySelector<HTMLElement>("[data-cerrar]")?.focus();
    const tecla = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCerrar();
        return;
      }
      if (e.key !== "Tab" || !el) return;
      const f = Array.from(el.querySelectorAll<HTMLElement>("button, input, select, textarea, a[href], summary, [tabindex]:not([tabindex='-1'])")).filter((x) => !x.hasAttribute("disabled"));
      if (!f.length) return;
      const primero = f[0];
      const ultimo = f[f.length - 1];
      if (e.shiftKey && document.activeElement === primero) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primero.focus();
      }
    };
    document.addEventListener("keydown", tecla);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", tecla);
      document.body.style.overflow = overflow;
    };
  }, [onCerrar]);
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <div className="absolute inset-0 bg-black/40" aria-hidden onClick={onCerrar} />
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="hoja-titulo" className="relative max-h-[85vh] overflow-y-auto rounded-t-[var(--radius-lg)] border-t border-line bg-surface px-4 pb-6 pt-3 shadow-[var(--shadow-lift)]">
        <div className="sticky -top-3 z-10 -mx-4 mb-3 flex items-start gap-3 border-b border-line bg-surface px-4 pb-2 pt-1">
          <div className="min-w-0 flex-1">
            <h2 id="hoja-titulo" className="font-mono text-lg font-semibold text-ink">
              {titulo}
            </h2>
            <p className="text-sm text-muted">{que}</p>
          </div>
          <button type="button" data-cerrar onClick={onCerrar} className="inline-flex min-h-10 items-center gap-1 rounded-[9px] border border-line-strong px-3 text-sm font-medium text-ink">
            <Icon name="close" className="h-4 w-4" />
            Cerrar panel
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

type PestanaAbajo = "hoja" | "tiempos" | "tendencias" | "lab" | "lineas" | "registro" | "revision";

export function ReactorV2() {
  const motor = useMotor(() => newState());
  const { s, lec, flu, mandar, cargar } = motor;
  const movil = useEsMovil();
  const [area, setArea] = useState<AreaId>("general");
  const [sel, setSel] = useState<Sel | null>(null);
  const [abajo, setAbajo] = useState<PestanaAbajo>("hoja");
  const [empezado, setEmpezado] = useState(false);
  const [hoja, setHojaState] = useState<Hoja>(newHoja());
  const [verGuia, setVerGuia] = useState(true);
  const [hayV1, setHayV1] = useState(false);
  const cargado = useRef(false);

  // Recupera la partida v2 y la preferencia de la guía; mira si hay una partida v1
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw) as Guardado;
        if (d?.version === 2 && d.s?.version === 2) {
          cargar(d.s);
          setHojaState(d.hoja ?? newHoja());
          setEmpezado(!!d.empezado);
        }
      }
      if (localStorage.getItem(KEY_GUIA) === "0") setVerGuia(false);
      setHayV1(!!localStorage.getItem(KEY_V1));
    } catch {
      /* sin almacenamiento: se empieza de cero */
    }
    cargado.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const guardar = useCallback(
    (h: Hoja = hoja, e: boolean = empezado) => {
      if (!cargado.current) return;
      try {
        localStorage.setItem(KEY, JSON.stringify({ version: 2, s, hoja: h, empezado: e } satisfies Guardado));
      } catch {
        /* almacenamiento lleno o bloqueado */
      }
    },
    [hoja, empezado, s],
  );

  // Guarda cada 5 s de pantalla mientras corre el tiempo y al cambiar de hoja
  useEffect(() => {
    const id = setInterval(() => guardar(), 5000);
    return () => clearInterval(id);
  }, [guardar]);

  const setHoja = (fn: (h: Hoja) => void) => {
    const h = structuredClone(hoja);
    fn(h);
    setHojaState(h);
    guardar(h);
  };

  const empezar = (o: NuevoLote) => {
    const nuevo = newState(o);
    cargar(nuevo);
    const h = newHoja();
    setHojaState(h);
    setEmpezado(true);
    setSel(null);
    try {
      localStorage.setItem(KEY, JSON.stringify({ version: 2, s: nuevo, hoja: h, empezado: true } satisfies Guardado));
    } catch {
      /* sin almacenamiento */
    }
  };

  const ocultarGuia = (v: boolean) => {
    setVerGuia(v);
    try {
      localStorage.setItem(KEY_GUIA, v ? "1" : "0");
    } catch {
      /* no se guarda */
    }
  };
  const [anuncio, setAnuncio] = useState("");
  const [fixture, setFixture] = useState("nuevo");
  const origen = useRef<string>("");

  const elegir = useCallback((x: Sel) => {
    setSel(x);
    const t = tituloSel(x);
    setAnuncio(`Panel de ${t.tag} abierto`);
    origen.current = selKey(x);
  }, []);

  const cerrar = useCallback(() => {
    setSel(null);
    // vuelve el foco al elemento del sinóptico que abrió el panel
    const k = origen.current;
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-sel="${CSS.escape(k)}"]`)?.focus());
  }, []);

  const irArea = useCallback((a: AreaId) => {
    setArea(a);
    requestAnimationFrame(() => document.getElementById(`area-tab-${a}`)?.focus());
  }, []);

  const ctx = useMemo(() => ({ s, lec, flu, sel, elegir, mandar, irArea }), [s, lec, flu, sel, elegir, mandar, irArea]);

  const irAlarmas = () => {
    const el = document.getElementById("alarmas-v2");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    el?.focus();
  };

  const regiones = REGIONES_AREA[area];
  const titulo = sel ? tituloSel(sel) : null;

  const sinoptico =
    movil && area === "general" ? (
      <ResumenAreas irArea={irArea} />
    ) : movil ? (
      <DibujoMovil area={area} />
    ) : (
      <Dibujo regiones={regiones} titulo={`Sinóptico: ${area === "general" ? "vista general del R-204 y sus equipos" : NOMBRE_AREA[area]}`} maxW={area === "general" ? undefined : 760} />
    );

  const panel = sel && titulo && (
    <section aria-labelledby="face-titulo" className="rounded-[var(--radius-lg)] border border-line bg-surface p-4 shadow-[var(--shadow)]">
      <div className="mb-3 flex items-start gap-3 border-b border-line pb-2">
        <div className="min-w-0 flex-1">
          <h2 id="face-titulo" className="font-mono text-lg font-semibold text-ink">
            {titulo.tag}
          </h2>
          <p className="text-sm text-muted">{titulo.que}</p>
        </div>
        <button type="button" onClick={cerrar} className="inline-flex min-h-9 items-center gap-1 rounded-[9px] border border-line-strong px-2.5 text-sm font-medium text-ink hover:border-accent hover:text-accent">
          <Icon name="close" className="h-4 w-4" />
          Cerrar panel
        </button>
      </div>
      <Faceplate key={selKey(sel)} sel={sel} />
    </section>
  );

  return (
    <SimCtx.Provider value={ctx}>
      <div className="space-y-4">
        <p className="sr-only" aria-live="polite">
          {anuncio}
        </p>
        {DEV && (
          <div className="flex flex-wrap items-center gap-2 rounded-[var(--radius)] border border-dashed border-line-strong bg-soft px-3 py-2 text-sm">
            <label htmlFor="fixture-v2" className="text-muted">
              Estado de ejemplo (solo en desarrollo)
            </label>
            <select
              id="fixture-v2"
              value={fixture}
              onChange={(e) => {
                const v = e.target.value;
                setFixture(v);
                setSel(null);
                const f = FIXTURES.find((x) => x.id === v);
                cargar(f ? f.crear() : newState({ modo: v === "aprendizaje" ? "aprendizaje" : "realista" }));
                setEmpezado(true);
              }}
              className="rounded-[var(--radius)] border border-line-strong bg-surface px-2 py-1 text-ink"
            >
              <option value="nuevo">Lote nuevo, modo realista (motor)</option>
              <option value="aprendizaje">Lote nuevo, modo aprendizaje (motor)</option>
              {FIXTURES.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.titulo}
                </option>
              ))}
            </select>
          </div>
        )}

        {!empezado ? (
          <Inicio onEmpezar={empezar} hayV1={hayV1} tramosListos={["A"]} />
        ) : (
        <>
        {verGuia ? (
          <GuiaPanel hoja={hoja} onOcultar={() => ocultarGuia(false)} />
        ) : (
          <button type="button" onClick={() => ocultarGuia(true)} className="rounded-[8px] px-2 py-1 text-sm font-medium text-accent hover:bg-accent-soft">
            Mostrar «Qué hacer ahora»
          </button>
        )}
        <BarraTiempo
          s={s}
          vel={motor.vel}
          hastaEvento={motor.hastaEvento}
          pausaAuto={motor.pausaAuto}
          setPausaAuto={motor.setPausaAuto}
          pausa={motor.pausa}
          cerrarPausa={motor.cerrarPausa}
          cambiarVel={motor.cambiarVel}
          correrHastaEvento={motor.correrHastaEvento}
          irAlarmas={irAlarmas}
        />

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="min-w-0 space-y-3">
            <Pestanas idBase="area" etiqueta="Áreas del sinóptico" items={AREAS.map((a) => ({ id: a.id, titulo: NOMBRE_AREA[a.id], hint: a.titulo }))} actual={area} onChange={setArea} />
            <div id="area-panel" role="tabpanel" aria-labelledby={`area-tab-${area}`}>
              {sinoptico}
            </div>
            <p className="text-sm text-muted">
              Pulsa un equipo, una válvula o una lectura para abrir su panel. Válvula abierta: hueca con borde azul; cerrada: rellena; cada una dice su estado.
            </p>
          </div>
          {!movil && (
            <aside className="min-w-0 space-y-4" aria-label="Panel de mando y alarmas">
              {panel ?? (
                <div className="rounded-[var(--radius-lg)] border border-dashed border-line-strong p-4 text-sm text-muted">
                  Elige algo en el sinóptico para ver su panel de mando (faceplate).
                </div>
              )}
              <Alarmas />
            </aside>
          )}
        </div>

        {movil && <Alarmas />}

        <section className="rounded-[var(--radius-lg)] border border-line bg-surface p-4 shadow-[var(--shadow)]">
          <Pestanas<PestanaAbajo>
            idBase="abajo"
            etiqueta="Más información del lote"
            items={[
              { id: "hoja", titulo: "Hoja" },
              { id: "tiempos", titulo: "Tiempos de la hoja" },
              { id: "tendencias", titulo: "Tendencias" },
              { id: "lab", titulo: "Laboratorio" },
              { id: "lineas", titulo: "Qué se mueve ahora" },
              { id: "registro", titulo: "Registro de acciones" },
              { id: "revision", titulo: "Revisión de Calidad" },
            ]}
            actual={abajo}
            onChange={setAbajo}
          />
          <div id="abajo-panel" role="tabpanel" aria-labelledby={`abajo-tab-${abajo}`} className="pt-3">
            {abajo === "hoja" && <HojaPanel hoja={hoja} setHoja={setHoja} />}
            {abajo === "tiempos" && <Tiempos />}
            {abajo === "tendencias" && <Tendencias />}
            {abajo === "revision" && <Revision hoja={hoja} />}
            {abajo === "lab" && <Laboratorio />}
            {abajo === "lineas" && <LineasActivas />}
            {abajo === "registro" && <Registro />}
          </div>
        </section>

        <Disclosure summary={<span className="font-medium">Cómo se lee el sinóptico</span>}>
          <ul className="max-w-[68ch] list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted">
            <li>Válvula automática (XV): con actuador encima. Abierta, hueca con borde azul; cerrada, rellena; abriendo o cerrando, a medias; si no llega a su final de carrera en 10 s, borde rojo discontinuo y «discrepancia».</li>
            <li>Válvula manual (HV): con volante. No la mueve el DCS: «Ir a campo» tarda 1 min de planta en el modo realista.</li>
            <li>Líneas: grises sin caudal; con caudal, trazo que corre con el color del fluido y el caudal escrito al lado. Orgánica en ámbar, acuosa en azul claro con rayas, agua de servicio en violeta, vapor de calefacción en rojo oscuro, glicol en cian.</li>
            <li>Niveles: el líquido sube y baja con el volumen real. En reposo se separan las fases: acuosa abajo (rayada), banda turbia (puntos), capa intermedia (gris) y orgánica arriba (ámbar).</li>
            <li>Lecturas fuera de límite: borde rojo y el texto «fuera de límite» o «sin señal».</li>
          </ul>
        </Disclosure>
        <button
          type="button"
          onClick={() => {
            if (window.confirm("¿Empezar otro lote? El actual se pierde.")) {
              setEmpezado(false);
              setSel(null);
              guardar(hoja, false);
            }
          }}
          className="rounded-[8px] px-2 py-1 text-sm font-medium text-accent hover:bg-accent-soft"
        >
          Empezar otro lote
        </button>
        </>
        )}
      </div>

      {movil && sel && titulo && (
        <HojaInferior titulo={titulo.tag} que={titulo.que} onCerrar={cerrar}>
          <Faceplate key={selKey(sel)} sel={sel} />
        </HojaInferior>
      )}
    </SimCtx.Provider>
  );
}
