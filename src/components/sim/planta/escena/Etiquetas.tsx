"use client";

// Etiquetas sobre la escena (HTML encima del 3D, así el texto se lee nítido): el código de cada equipo con su lectura
// principal, el estado de las válvulas, la graduación del vidrio, las capas del filtro-secador y la señal de la guía.
// Es una capa de HTML normal encima del lienzo: cada etiqueta lleva su punto 3D en `data-p` y `Proyector` (dentro del
// lienzo) la coloca en pantalla en cada fotograma. Así no hay una raíz de React por etiqueta.
//
// Para que la planta se entienda, no se ve todo a la vez (Victor, del sinóptico anterior: «no se entiende nada»):
// - solo salen las etiquetas de lo que toca en el paso (según la guía), lo que está debajo del ratón, lo elegido y,
//   con «Todas las válvulas», todo;
// - una etiqueta tapada por un equipo no se ve (se comprueba con un rayo desde la cámara);
// - si dos etiquetas se pisan, la de menos prioridad se aparta un poco o, si no cabe, se esconde. Lo que señala la guía
//   y lo elegido no se esconden nunca.

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { Lectura, ProductoId, State } from "@/sim/vidrio";
import { claves, lecturas, niveles } from "@/sim/vidrio";
import { valorLectura } from "../Controles";
import { fichaDe } from "../fichas";
import { capasFN } from "./Equipos3D";
import { NOMBRE_SERVICIO } from "./comun";
import { EQ, POS, R, RED, VALVULAS_3D, nivelR, type V3 } from "./disposicion";
import { marcasVidrio } from "./Vidrio3D";

const MARCAS = marcasVidrio();

/** Prioridades al repartir el sitio: la más alta se coloca primero y no se mueve. */
const PRIO = { senal: 100, activo: 90, valvula: 55, equipo: 50, contenido: 45, capa: 35, marca: 20, red: 10 } as const;

/** Altura de la etiqueta sobre la válvula (m). La de fondo va debajo: encima la tapa el propio reactor. */
const DY_VALVULA: Record<string, number> = { "HV-506": -0.32 };

/** Sitio que se deja libre alrededor de cada volante (px). */
const RADIO_VOLANTE = 12;

type Caja = { x0: number; y0: number; x1: number; y1: number };
const pisa = (a: Caja, b: Caja) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

/** Un rayo desde la cámara choca con algo opaco antes de llegar al punto: la etiqueta está tapada. */
function tapado(ray: THREE.Raycaster, escena: THREE.Object3D, camara: THREE.Camera, p: THREE.Vector3): boolean {
  const origen = camara.position;
  const dir = p.clone().sub(origen);
  const dist = dir.length();
  ray.set(origen, dir.normalize());
  ray.far = dist;
  const hits = ray.intersectObject(escena, true);
  for (const h of hits) {
    if (h.distance > dist - 0.4) return false; // lo que está pegado al punto es el propio equipo o su válvula
    const o = h.object as THREE.Mesh;
    if (!(o as THREE.Mesh).isMesh || !o.visible) continue;
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!m || (m.transparent && m.opacity < 0.95)) continue; // vidrio y líquidos: se ve a través
    return true;
  }
  return false;
}

/**
 * Coloca en pantalla las etiquetas de `capa` según su punto 3D (`data-p`), esconde las tapadas y aparta las que se
 * pisan. Las cajas de los mandos que flotan sobre la escena (`data-obstaculo`) cuentan como ocupadas. Va dentro del lienzo.
 */
export function Proyector({ capa }: { capa: React.RefObject<HTMLDivElement | null> }) {
  const v = useMemo(() => new THREE.Vector3(), []);
  const ray = useMemo(() => {
    const r = new THREE.Raycaster();
    r.params.Points = { threshold: 0 };
    r.params.Line = { threshold: 0 };
    return r;
  }, []);
  const ultimo = useRef(0);
  const ocultas = useRef(new WeakMap<HTMLElement, boolean>());
  useFrame(({ camera, size, scene }) => {
    const c = capa.current;
    if (!c) return;
    const base = c.getBoundingClientRect();
    const ocupado: Caja[] = [];
    document.querySelectorAll<HTMLElement>("[data-obstaculo]").forEach((o) => {
      const r = o.getBoundingClientRect();
      if (r.width > 0) ocupado.push({ x0: r.left - base.left - 4, y0: r.top - base.top - 4, x1: r.right - base.left + 4, y1: r.bottom - base.top + 4 });
    });
    const ahora = performance.now();
    const mirarTapadas = ahora - ultimo.current > 200;
    if (mirarTapadas) ultimo.current = ahora;

    type Item = { el: HTMLElement; x: number; y: number; prio: number; fija: boolean };
    const items: Item[] = [];
    c.querySelectorAll<HTMLElement>("[data-p]").forEach((el) => {
      const [x, y, z] = (el.dataset.p ?? "0,0,0").split(",").map(Number);
      v.set(x, y, z).project(camera);
      const px = ((v.x + 1) / 2) * size.width;
      const py = ((1 - v.y) / 2) * size.height;
      if (v.z > 1 || v.z < -1 || px < -40 || px > size.width + 40 || py < -40 || py > size.height + 40) {
        el.style.visibility = "hidden";
        return;
      }
      const fija = el.dataset.fija === "1";
      if (mirarTapadas && !fija && el.dataset.ocluir !== "0") ocultas.current.set(el, tapado(ray, scene, camera, new THREE.Vector3(x, y, z)));
      if (!fija && ocultas.current.get(el)) {
        el.style.visibility = "hidden";
        return;
      }
      items.push({ el, x: px, y: py, prio: Number(el.dataset.prio ?? 0), fija });
    });
    items.sort((a, b) => b.prio - a.prio);
    // Ninguna etiqueta tapa el volante de una válvula: si no, al pulsar el volante se abriría la ficha de la etiqueta
    for (const it of items) {
      const punta = it.el.dataset.punta;
      if (!punta) continue;
      const [a, b2, c2] = punta.split(",").map(Number);
      v.set(a, b2, c2).project(camera);
      const px = ((v.x + 1) / 2) * size.width;
      const py = ((1 - v.y) / 2) * size.height;
      ocupado.push({ x0: px - RADIO_VOLANTE, y0: py - RADIO_VOLANTE, x1: px + RADIO_VOLANTE, y1: py + RADIO_VOLANTE });
    }
    for (const it of items) {
      const caja = it.el.dataset.caja?.split(",").map(Number);
      if (caja) {
        // La señal de la guía: no se mueve; reserva su sitio (aro y rótulo) para que nada la tape.
        ocupado.push({ x0: it.x + caja[0], y0: it.y + caja[1], x1: it.x + caja[2], y1: it.y + caja[3] });
        it.el.style.visibility = "visible";
        it.el.style.transform = `translate3d(${it.x.toFixed(1)}px, ${it.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
        continue;
      }
      const w = it.el.offsetWidth;
      const h = it.el.offsetHeight;
      let puesto: number | null = null;
      const paso = h + 3;
      for (const d of [0, -paso, paso, -2 * paso, 2 * paso]) {
        const r: Caja = { x0: it.x - w / 2, y0: it.y - h / 2 + d, x1: it.x + w / 2, y1: it.y + h / 2 + d };
        if (r.y0 < 0 || r.y1 > size.height || r.x0 < 0 || r.x1 > size.width) continue;
        if (!ocupado.some((o) => pisa(o, r))) {
          ocupado.push(r);
          puesto = d;
          break;
        }
      }
      if (puesto === null && it.fija) {
        // No cabe en ningún sitio libre, pero no se esconde: se queda en su punto y reserva su sitio igualmente.
        puesto = 0;
        ocupado.push({ x0: it.x - w / 2, y0: it.y - h / 2, x1: it.x + w / 2, y1: it.y + h / 2 });
      }
      if (puesto === null) {
        it.el.style.visibility = "hidden";
        continue;
      }
      it.el.style.visibility = "visible";
      it.el.style.transform = `translate3d(${it.x.toFixed(1)}px, ${(it.y + puesto).toFixed(1)}px, 0) translate(-50%, -50%)`;
      // Línea guía hasta lo que nombra (válvulas y nombres al pasar el ratón): así no hay duda de a qué volante va.
      const linea = it.el.querySelector<HTMLElement>(":scope > [data-linea]");
      const punta = it.el.dataset.punta;
      if (linea && punta) {
        const [a, b2, c2] = punta.split(",").map(Number);
        v.set(a, b2, c2).project(camera);
        const dx = ((v.x + 1) / 2) * size.width - it.x;
        const dy = ((1 - v.y) / 2) * size.height - (it.y + puesto);
        const len = Math.hypot(dx, dy);
        if (len < 10) linea.style.display = "none";
        else {
          linea.style.display = "block";
          linea.style.width = `${len.toFixed(1)}px`;
          linea.style.transform = `rotate(${Math.atan2(dy, dx).toFixed(4)}rad)`;
        }
      }
    }
  });
  return null;
}

/** Contenedor de una etiqueta anclada a un punto de la escena. `fija`: no se esconde aunque esté tapada o pise a otra. */
function Ancla({ p, z, prio, fija = false, caja, punta, children }: { p: V3; z: number; prio: number; fija?: boolean; caja?: string; punta?: V3; children: React.ReactNode }) {
  return (
    <div data-p={p.join(",")} data-prio={prio} data-fija={fija ? "1" : "0"} data-caja={caja} data-punta={punta?.join(",")} className="absolute left-0 top-0" style={{ visibility: "hidden", zIndex: z }}>
      {punta && (
        <span
          aria-hidden
          data-linea
          className="pointer-events-none absolute left-1/2 top-1/2 h-[1.5px] origin-left bg-[#e8edf4] shadow-[0_0_0_1px_rgba(12,16,24,0.55)]"
          style={{ display: "none" }}
        >
          <span className="absolute -right-[3px] -top-[2.25px] h-[6px] w-[6px] rounded-full bg-[#e8edf4] shadow-[0_0_0_1px_rgba(12,16,24,0.6)]" />
        </span>
      )}
      <div className="relative">{children}</div>
    </div>
  );
}

type Props = {
  s: State;
  /** Equipos cuya etiqueta se ve (los del paso, el elegido, el que está bajo el ratón…). */
  equipoVisible: (id: string) => boolean;
  /** Válvulas cuya etiqueta se ve (las del paso, la de la guía, la elegida…). */
  valvulaVisible: (id: string) => boolean;
  /** Rótulos de las redes de servicios. */
  redes: boolean;
  seleccion: string | null;
  objetivo: string | null;
  onElegir: (id: string) => void;
  animar: boolean;
  /** La guía pide mirar (esperar), no tocar. */
  mirar: boolean;
  /** Equipos cuyo detalle (graduación del vidrio, capas del filtro) se ve. */
  detalle: (id: string) => boolean;
  /** Lo que está bajo el ratón y el punto 3D donde está. */
  sobre: { id: string; p: V3 | null } | null;
  /** Punto donde se pulsó lo elegido (para los objetos sin posición propia). */
  puntoSel: V3 | null;
  /** Luz de la mirilla encendida. */
  luz: boolean;
};

export const EQUIPOS_ETIQUETA: { id: string; nombre: string; lectura: (L: Record<string, Lectura>, s: State) => string; dy?: number; titulo?: string }[] = [
  { id: "R-501", nombre: "Reactor", lectura: (L) => `${valorLectura(L["TI-501"])} °C · ${valorLectura(L["LI-501"])} L`, dy: 2.0 },
  { id: "mirilla", titulo: "Mirilla del R-501", nombre: "Visor y luz", lectura: () => "", dy: 0.55 },
  { id: "HV-511", nombre: "Esfera anhídrido", lectura: (L) => `${valorLectura(L["LI-511"])} L`, dy: 0.62 },
  { id: "HV-512", nombre: "Esfera agua", lectura: (L) => `${valorLectura(L["LI-512"])} L`, dy: 0.62 },
  { id: "E-521", nombre: "Condensador", lectura: (L) => `${valorLectura(L["TI-521"])} °C`, dy: 0.62 },
  { id: "SG-522", nombre: "Mirilla reflujo", lectura: () => "", dy: 0.45 },
  { id: "SG-523", nombre: "Mirilla destilado", lectura: () => "", dy: 0.55 },
  { id: "D-524", nombre: "Receptor", lectura: (L) => `${valorLectura(L["LI-524"])} L`, dy: 0.9 },
  { id: "P-531", nombre: "Bomba de vacío", lectura: (_, s) => (s.bombaVacio ? "en marcha" : "parada"), dy: 0.45 },
  { id: "IBC", titulo: "PPV", nombre: "Ácido acético", lectura: (L) => (L["LI-PPV"] ? `${valorLectura(L["LI-PPV"])} L` : "no se usa en este lote"), dy: 0.85 },
  { id: "ANH", nombre: "Anhídrido acético", lectura: (_, s) => `${Math.round(s.anhidridoContenedor)} kg`, dy: 0.6 },
  { id: "T-541", nombre: "Aguas madres", lectura: (L) => `${valorLectura(L["LI-541"])} L`, dy: 1.15 },
  { id: "FN-551", nombre: "Filtro-secador", lectura: (L) => `${valorLectura(L["TI-551"])} °C`, dy: 0.55 },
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

/** Punto en el centro de la cuña cortada (35°, mira a la cámara), a un radio y una altura, respecto a un centro. */
const enCorte = (c: V3, r: number, y: number): V3 => [c[0] + r * Math.sin((35 * Math.PI) / 180), y, c[2] + r * Math.cos((35 * Math.PI) / 180)];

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

const fmtKg = (kg: number) => Math.round(kg).toLocaleString("es-ES");

/** Rótulo pequeño de lo que se ve dentro de un equipo cortado (capas del filtro, contenido del reactor). */
function Rotulo({ texto, oscuro = false }: { texto: string; oscuro?: boolean }) {
  return (
    <span
      className={`pointer-events-none inline-block whitespace-nowrap rounded-[6px] px-1.5 py-0.5 text-[0.72rem] font-medium leading-tight shadow-sm ${oscuro ? "bg-[#1d2738]/90 text-white" : "bg-surface/95 text-ink"}`}
    >
      {texto}
    </span>
  );
}

/** Objetos que ya tienen su propia etiqueta (equipos con código y válvulas). */
const CON_ETIQUETA = new Set<string>([...EQUIPOS_ETIQUETA.map((e) => e.id), ...VALVULAS_3D.map((v) => v.id)]);

/** Nombre al pasar el ratón (o al elegir) de lo que no tiene etiqueta propia: palé, plataforma, tuberías, boca, camisa… */
function Nombre({ id, p, elegido, onElegir, producto }: { id: string; p: V3; elegido: boolean; onElegir: (id: string) => void; producto: ProductoId }) {
  const f = fichaDe(id, producto);
  if (!f) return null;
  // El nombre largo manda; debajo, el código si lo tiene (HV-505E, M-501…).
  const titulo = f.nombre;
  const sub = f.titulo === f.id && /\d/.test(f.id) ? f.id : null;
  return (
    <Ancla p={[p[0], p[1] + 0.3, p[2]]} z={6} prio={PRIO.activo + 1} fija punta={p}>
      <button
        type="button"
        tabIndex={-1}
        onClick={() => onElegir(id)}
        className={`pointer-events-auto max-w-[260px] rounded-[8px] border bg-surface/95 px-2 py-1 text-left leading-tight shadow-sm ${elegido ? "border-accent ring-2 ring-accent/40" : "border-line-strong"}`}
      >
        <span className="block text-[0.8rem] font-semibold text-ink">{titulo}</span>
        {sub && <span className="block text-[0.72rem] text-muted">{sub}</span>}
        {!elegido && <span className="block text-[0.7rem] text-muted">Pulsa para ver qué es</span>}
      </button>
    </Ancla>
  );
}

export function Etiquetas({ s, equipoVisible, valvulaVisible, redes, seleccion, objetivo, onElegir, animar, mirar, detalle, sobre, puntoSel, luz }: Props) {
  const L = lecturas(s);
  const nR = niveles(s)["R-501"];
  const fn = detalle("FN-551") ? capasFN(s) : null;
  const yLiqR = nivelR(nR.litros);
  const verContenido = equipoVisible("R-501") && (nR.aspecto === "suspensión" || nR.aspecto === "turbidez incipiente" || nR.aspecto === "sólido sin disolver") && yLiqR > R.y0 + 0.2;
  const textoContenido =
    nR.aspecto === "suspensión"
      ? `Suspensión: ${fmtKg(s.rec["R-501"].m[claves(s).prS])} kg de cristal`
      : nR.aspecto === "turbidez incipiente"
        ? "Primera turbidez: empieza a salir cristal"
        : `Sólido sin disolver: ${fmtKg(s.rec["R-501"].m[claves(s).mpS])} kg`;
  return (
    <>
      {EQUIPOS_ETIQUETA.map((e) => {
        const p = POS[e.id];
        const activo = seleccion === e.id || objetivo === e.id;
        if (!p || !(activo || equipoVisible(e.id))) return null;
        const lec = e.id === "mirilla" ? (luz ? "luz encendida" : "luz apagada") : e.lectura(L, s);
        return (
          <Ancla key={e.id} p={suma(p, e.dy ?? 0.5)} z={activo ? 4 : 2} prio={activo ? PRIO.activo : PRIO.equipo} fija={activo}>
            <button
              type="button"
              tabIndex={-1}
              onClick={() => onElegir(e.id)}
              className={`pointer-events-auto whitespace-nowrap rounded-[8px] border bg-surface/95 px-2 py-1 text-left leading-tight shadow-sm transition-colors hover:border-accent ${activo ? "border-accent ring-2 ring-accent/40" : "border-line-strong"}`}
            >
              <span className={`block text-[0.8rem] font-semibold text-ink ${e.titulo ? "" : "font-mono"}`}>{e.titulo ?? e.id}</span>
              <span className="block text-[0.72rem] text-muted">
                {e.nombre}
                {lec && <span className="font-mono text-ink"> · {lec}</span>}
              </span>
            </button>
          </Ancla>
        );
      })}
      {VALVULAS_3D.map((v) => {
        const activo = seleccion === v.id || objetivo === v.id;
        if (!(activo || valvulaVisible(v.id))) return null;
        const st = estadoValvula(s, v.id);
        return (
          <Ancla key={v.id} p={suma(v.p, DY_VALVULA[v.id] ?? 0.27)} z={activo ? 4 : 3} prio={activo ? PRIO.activo : PRIO.valvula} fija={activo} punta={v.p}>
            <button
              type="button"
              tabIndex={-1}
              onClick={() => onElegir(v.id)}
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
      {redes &&
        REDES.map((r) => (
          <Ancla key={r.texto} p={[RED.x1 + 0.2, r.y, RED.z]} z={1} prio={PRIO.red}>
            <span className="pointer-events-none inline-block whitespace-nowrap rounded-[6px] bg-surface/85 px-1.5 py-0.5 text-[0.68rem] text-muted" style={{ transform: "translateX(50%)" }}>
              {r.texto}
            </span>
          </Ancla>
        ))}
      {MARCAS.filter((m) => detalle(m.equipo)).map((m) => (
        <Ancla key={m.equipo + m.texto} p={m.p} z={1} prio={PRIO.marca}>
          <span className="pointer-events-none inline-block whitespace-nowrap rounded bg-surface/85 px-1 font-mono text-[10px] leading-tight text-ink" style={{ transform: "translateX(55%)" }}>
            {m.texto}
          </span>
        </Ancla>
      ))}
      {/* Lo que hay dentro del reactor (se ve por el corte) */}
      {verContenido && (
        <Ancla p={enCorte([0, 0, 0], 0.55, Math.max(R.y0 + 0.12, yLiqR - 0.22))} z={2} prio={PRIO.contenido}>
          <Rotulo texto={textoContenido} oscuro />
        </Ancla>
      )}
      {/* Capas del filtro-secador en el corte: líquido, torta y placa filtrante con su tela */}
      {fn && (
        <>
          {fn.hLiq > 0.04 && (
            <Ancla p={enCorte(EQ.fn551, 0.45, fn.yTorta + fn.hTorta + fn.hLiq / 2)} z={2} prio={PRIO.capa}>
              <Rotulo texto={fn.n.aspecto === "torta" ? "Aguas madres sobre la torta" : "Suspensión"} />
            </Ancla>
          )}
          {fn.hTorta > 0.03 && (
            <Ancla p={enCorte(EQ.fn551, 0.45, fn.yTorta + fn.hTorta / 2)} z={2} prio={PRIO.capa}>
              <Rotulo texto={fn.seca ? `Torta seca · ${fmtKg(fn.n.solidoKg)} kg` : `Torta húmeda · ${fmtKg(fn.n.solidoKg)} kg de cristal`} />
            </Ancla>
          )}
          <Ancla p={enCorte(EQ.fn551, 0.45, fn.yFondo - 0.06)} z={2} prio={PRIO.capa}>
            <Rotulo texto="Placa filtrante y tela" oscuro />
          </Ancla>
        </>
      )}
      {/* Nombre de lo que está bajo el ratón o elegido, si no tiene etiqueta propia */}
      {sobre && sobre.p && !CON_ETIQUETA.has(sobre.id) && sobre.id !== seleccion && <Nombre id={sobre.id} p={sobre.p} elegido={false} onElegir={onElegir} producto={s.producto} />}
      {seleccion && !CON_ETIQUETA.has(seleccion) && (puntoSel ?? POS[seleccion]) && <Nombre id={seleccion} p={(puntoSel ?? POS[seleccion]) as V3} elegido onElegir={onElegir} producto={s.producto} />}
      <Senal p={(objetivo && POS[objetivo]) || null} animar={animar} mirar={mirar} />
    </>
  );
}

/** Señal de la guía: aro que late y flecha que baja hacia lo que hay que tocar. */
function Senal({ p, animar, mirar }: { p: V3 | null; animar: boolean; mirar: boolean }) {
  if (!p) return null;
  return (
    <Ancla p={p} z={5} prio={PRIO.senal} fija caja="-30,-30,30,64">
      <div className="pointer-events-none relative">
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
