"use client";

// Etiquetas sobre la escena (HTML encima del 3D, así el texto se lee nítido): el código de cada equipo con su lectura
// principal, el estado de las válvulas que tocan ahora, la graduación del vidrio y la señal de la guía («toca aquí»).
// Es una capa de HTML normal encima del lienzo: cada etiqueta lleva su punto 3D en `data-p` y `Proyector` (dentro del
// lienzo) la coloca en pantalla en cada fotograma. Así no hay una raíz de React por etiqueta.

import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import type { Lectura, State } from "@/sim/vidrio";
import { lecturas } from "@/sim/vidrio";
import { valorLectura } from "../Controles";
import { NOMBRE_SERVICIO } from "./comun";
import { POS, RED, VALVULAS_3D, type V3 } from "./disposicion";
import { marcasVidrio } from "./Vidrio3D";

const MARCAS = marcasVidrio();

/** Coloca en pantalla las etiquetas de `capa` según su punto 3D (`data-p`). Va dentro del lienzo. */
export function Proyector({ capa }: { capa: React.RefObject<HTMLDivElement | null> }) {
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size }) => {
    const c = capa.current;
    if (!c) return;
    c.querySelectorAll<HTMLElement>("[data-p]").forEach((el) => {
      const [x, y, z] = (el.dataset.p ?? "0,0,0").split(",").map(Number);
      v.set(x, y, z).project(camera);
      if (v.z > 1 || v.z < -1) {
        el.style.visibility = "hidden";
        return;
      }
      el.style.visibility = "visible";
      el.style.transform = `translate3d(${(((v.x + 1) / 2) * size.width).toFixed(1)}px, ${(((1 - v.y) / 2) * size.height).toFixed(1)}px, 0) translate(-50%, -50%)`;
    });
  });
  return null;
}

/** Contenedor de una etiqueta anclada a un punto de la escena. */
function Ancla({ p, z, children }: { p: V3; z: number; children: React.ReactNode }) {
  return (
    <div data-p={p.join(",")} className="absolute left-0 top-0" style={{ visibility: "hidden", zIndex: z }}>
      {children}
    </div>
  );
}

type Props = {
  s: State;
  /** Válvulas cuya etiqueta se ve (las del paso, la de la guía, la señalada…). */
  valvulaVisible: (id: string) => boolean;
  seleccion: string | null;
  objetivo: string | null;
  onElegir: (id: string) => void;
  animar: boolean;
  /** La guía pide mirar (esperar), no tocar. */
  mirar: boolean;
  /** Equipos de vidrio cuya graduación se ve. */
  detalle: (id: string) => boolean;
};

const EQUIPOS_ETIQUETA: { id: string; nombre: string; lectura: (L: Record<string, Lectura>, s: State) => string; dy?: number }[] = [
  { id: "R-501", nombre: "Reactor", lectura: (L) => `${valorLectura(L["TI-501"])} °C · ${valorLectura(L["LI-501"])} L`, dy: 2.0 },
  { id: "HV-511", nombre: "Esfera B-32", lectura: (L) => `${valorLectura(L["LI-511"])} L`, dy: 0.62 },
  { id: "HV-512", nombre: "Esfera agua", lectura: (L) => `${valorLectura(L["LI-512"])} L`, dy: 0.62 },
  { id: "E-521", nombre: "Condensador", lectura: (L) => `${valorLectura(L["TI-521"])} °C`, dy: 1.15 },
  { id: "SG-522", nombre: "Mirilla reflujo", lectura: () => "", dy: 0.45 },
  { id: "SG-523", nombre: "Mirilla destilado", lectura: () => "", dy: 0.55 },
  { id: "D-524", nombre: "Receptor", lectura: (L) => `${valorLectura(L["LI-524"])} L`, dy: 0.9 },
  { id: "P-531", nombre: "Bomba de vacío", lectura: (_, s) => (s.bombaVacio ? "en marcha" : "parada"), dy: 0.45 },
  { id: "IBC", nombre: "IBC de IPA", lectura: (L) => `${valorLectura(L["LI-IBC"])} L`, dy: 0.75 },
  { id: "B32", nombre: "Bidón B-32", lectura: (_, s) => `${Math.round(s.b32Contenedor)} kg`, dy: 0.6 },
  { id: "T-541", nombre: "Aguas madres", lectura: (L) => `${valorLectura(L["LI-541"])} L`, dy: 1.15 },
  { id: "FN-551", nombre: "Filtro-secador", lectura: (L) => `${valorLectura(L["TI-551"])} °C`, dy: 1.35 },
  { id: "C-552", nombre: "Centrífuga", lectura: (L) => `${valorLectura(L["SI-552"])} rpm`, dy: 0.65 },
];

const REDES: { y: number; tipo: keyof typeof NOMBRE_SERVICIO; texto: string }[] = [
  { y: RED.n2, tipo: "n2", texto: "Nitrógeno" },
  { y: RED.vapor, tipo: "vapor", texto: "Vapor" },
  { y: RED.aguaIda, tipo: "agua", texto: "Agua de torre, ida" },
  { y: RED.aguaRet, tipo: "agua", texto: "Agua de torre, retorno" },
  { y: RED.vacio, tipo: "vacio", texto: "Vacío" },
  { y: RED.ap, tipo: "agua", texto: "Agua purificada" },
];

const suma = (p: V3, dy: number): V3 => [p[0], p[1] + dy, p[2]];

function estadoValvula(s: State, id: string): { abierta: boolean; texto: string } {
  const reg = (s.reguladoras as Record<string, { pos: number; modo: string }>)[id];
  if (reg) {
    const a = reg.pos > 1;
    return { abierta: a, texto: `${a ? `abierta ${Math.round(reg.pos)} %` : "cerrada"} · ${reg.modo === "AUTO" ? "auto" : "manual"}` };
  }
  const v = (s.valvulas as Record<string, { pos: number; obj: number }>)[id];
  if (!v) return { abierta: false, texto: "" };
  const a = v.pos > 1;
  const moviendo = Math.abs(v.obj - v.pos) > 1;
  if (moviendo) return { abierta: a, texto: v.obj > v.pos ? "abriendo…" : "cerrando…" };
  return { abierta: a, texto: a ? (v.pos < 99 ? `abierta ${Math.round(v.pos)} %` : "abierta") : "cerrada" };
}

export function Etiquetas({ s, valvulaVisible, seleccion, objetivo, onElegir, animar, mirar, detalle }: Props) {
  const L = lecturas(s);
  return (
    <>
      {EQUIPOS_ETIQUETA.map((e) => {
        const p = POS[e.id];
        if (!p) return null;
        const lec = e.lectura(L, s);
        const activo = seleccion === e.id || objetivo === e.id;
        return (
          <Ancla key={e.id} p={suma(p, e.dy ?? 0.5)} z={2}>
            <button
              type="button"
              tabIndex={-1}
              onClick={() => onElegir(e.id)}
              className={`pointer-events-auto whitespace-nowrap rounded-[8px] border bg-surface/95 px-2 py-1 text-left leading-tight shadow-sm transition-colors hover:border-accent ${activo ? "border-accent ring-2 ring-accent/40" : "border-line-strong"}`}
            >
              <span className="block font-mono text-[0.8rem] font-semibold text-ink">{e.id}</span>
              <span className="block text-[0.72rem] text-muted">
                {e.nombre}
                {lec && <span className="font-mono text-ink"> · {lec}</span>}
              </span>
            </button>
          </Ancla>
        );
      })}
      {VALVULAS_3D.map((v) => {
        const st = estadoValvula(s, v.id);
        const ver = valvulaVisible(v.id);
        const activo = seleccion === v.id || objetivo === v.id;
        return (
          <Ancla key={v.id} p={suma(v.p, 0.27)} z={3}>
            <button
              type="button"
              tabIndex={-1}
              onClick={() => onElegir(v.id)}
              style={ver ? undefined : { display: "none" }}
              className={`pointer-events-auto flex items-center gap-1.5 whitespace-nowrap rounded-full border bg-surface/95 py-0.5 pl-1.5 pr-2 text-[0.72rem] leading-tight shadow-sm hover:border-accent ${activo ? "border-accent ring-2 ring-accent/40" : "border-line-strong"}`}
            >
              {st.abierta ? (
                <span aria-hidden className="inline-block h-2.5 w-2.5 rounded-full border-2 border-[#2f5bea]" />
              ) : (
                <span aria-hidden className="inline-block h-2.5 w-2.5 rounded-full bg-[#c52a1e]" />
              )}
              <span className="font-mono font-semibold text-ink">{v.id}</span>
              <span className={st.abierta ? "text-[#2546c4] dark:text-[#8fa6ff]" : "text-[#a3241a] dark:text-[#ff8a80]"}>{st.texto}</span>
            </button>
          </Ancla>
        );
      })}
      {REDES.map((r) => (
        <Ancla key={r.texto} p={[RED.x1 + 0.2, r.y, RED.z]} z={1}>
          <span className="pointer-events-none inline-block whitespace-nowrap rounded-[6px] bg-surface/85 px-1.5 py-0.5 text-[0.68rem] text-muted" style={{ transform: "translateX(50%)" }}>
            {r.texto}
          </span>
        </Ancla>
      ))}
      {MARCAS.map((m) => (
        <Ancla key={m.equipo + m.texto} p={m.p} z={1}>
          <span
            className="pointer-events-none inline-block whitespace-nowrap rounded bg-surface/85 px-1 font-mono text-[10px] leading-tight text-ink"
            style={detalle(m.equipo) ? { transform: "translateX(55%)" } : { display: "none" }}
          >
            {m.texto}
          </span>
        </Ancla>
      ))}
      <Senal p={(objetivo && POS[objetivo]) || null} animar={animar} mirar={mirar} />
    </>
  );
}

/** Señal de la guía: aro que late y flecha que baja hacia lo que hay que tocar. */
function Senal({ p, animar, mirar }: { p: V3 | null; animar: boolean; mirar: boolean }) {
  return (
    <Ancla p={p ?? [0, -50, 0]} z={5}>
      <div className="pointer-events-none relative" style={{ display: p ? undefined : "none" }}>
        <span aria-hidden className={`absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-accent ${animar ? "animate-ping" : ""}`} />
        <span aria-hidden className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-accent/70" />
        <div className="absolute left-1/2 top-[26px] flex -translate-x-1/2 flex-col items-center">
          <svg width="18" height="16" viewBox="0 0 18 16" aria-hidden className={animar ? "animate-bounce" : ""}>
            <path d="M9 0 L18 12 L12 12 L12 16 L6 16 L6 12 L0 12 Z" fill="var(--color-accent, #2f5bea)" />
          </svg>
          <span className="mt-0.5 whitespace-nowrap rounded-full bg-accent px-2 py-0.5 text-[0.72rem] font-semibold text-white shadow">{mirar ? "Mira aquí" : "Toca aquí"}</span>
        </div>
      </div>
    </Ancla>
  );
}
