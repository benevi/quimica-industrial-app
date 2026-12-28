"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { getLesson } from "@/content/catalog";
import { EQUIPOS_PLANTA, type EquipoId } from "@/content/equipos-planta";
import { blockColor, blockOfLevel } from "@/content/blocks";
import { Icon, type IconName } from "./icons";
import { Dibujo } from "./mapa/dibujos";
import { FichaEquipo } from "./mapa/FichaEquipo";
import { PageHeader, btn } from "./ui";
import { useProgress } from "@/lib/progress";

type Stage = {
  id: string;
  title: string;
  icon: IconName;
  what: string;
  you: string;
  lessons: string[];
  /** Equipos dibujados; el primero es el que sale en la sala del mapa */
  equipos?: EquipoId[];
  practice?: { href: string; label: string };
};

/** Recorrido de un lote ficticio de API, de la materia prima al cliente. */
const flow: Stage[] = [
  {
    id: "recepcion",
    equipos: ["almacen"],
    title: "Recepción y cuarentena",
    icon: "box",
    what: "Llegan las materias primas. Quedan en cuarentena hasta que el laboratorio las analiza y Calidad las aprueba.",
    you: "Solo se usan materiales con etiqueta de «aprobado» y dentro de fecha.",
    lessons: ["recepcion-y-cuarentena", "toma-de-muestras", "almacenamiento"],
  },
  {
    id: "carga",
    equipos: ["pesada"],
    title: "Pesada y carga",
    icon: "scale",
    what: "Se pesan las cantidades de la hoja de producción y se cargan al reactor, normalmente bajo nitrógeno.",
    you: "Pesas, verificas con un segundo operador y anotas lote y peso en la hoja.",
    lessons: ["unidades-y-conversiones", "densidad", "el-mol", "balanzas-y-pesada", "carga-e-inertizacion"],
    practice: { href: "/calculadoras", label: "Calculadoras" },
  },
  {
    id: "reaccion",
    equipos: ["reactor"],
    title: "Reacción",
    icon: "reactor",
    what: "En el reactor las materias primas se transforman en el producto, controlando temperatura, tiempo y agitación.",
    you: "Vigilas temperatura y presión, sigues las rampas y anotas las lecturas a su hora.",
    lessons: ["reactor-y-servicios", "ecuaciones-y-estequiometria", "calor-de-reaccion", "velocidad-y-catalisis", "reacciones-en-api"],
    practice: { href: "/simulador", label: "Simulador de planta" },
  },
  {
    id: "tratamiento",
    equipos: ["destilacion", "decantacion"],
    title: "Tratamiento",
    icon: "flask",
    what: "Se separa el producto de lo que sobra: lavados, separación de fases, destilación del disolvente.",
    you: "Decantas fases, destilas a vacío y controlas volúmenes y temperaturas.",
    lessons: ["extraccion-liquido-liquido", "destilacion", "acidos-bases-ph", "disolventes-organicos"],
  },
  {
    id: "cristalizacion",
    equipos: ["cristalizador"],
    title: "Cristalización",
    icon: "hexagon",
    what: "Al enfriar o añadir otro disolvente, el producto sale de la disolución como cristales puros.",
    you: "Sigues la rampa de enfriamiento y compruebas que ha cristalizado.",
    lessons: ["la-materia", "cristalizacion", "polimorfismo-y-sales"],
    practice: { href: "/simulador", label: "Simulador de planta" },
  },
  {
    id: "separacion",
    equipos: ["centrifuga", "filtro-secador"],
    title: "Filtración y centrifugación",
    icon: "pipe",
    what: "Se separan los cristales (torta húmeda) del líquido (aguas madres) en un filtro o una centrífuga.",
    you: "Descargas, lavas la torta y vigilas la presión o la velocidad de giro.",
    lessons: ["filtros", "centrifuga", "solidos-y-balances"],
    practice: { href: "/simulador", label: "Simulador de planta" },
  },
  {
    id: "secado",
    equipos: ["doble-cono", "bandejas", "filtro-secador"],
    title: "Secado",
    icon: "thermo",
    what: "Se elimina el disolvente que queda en el sólido, con calor y vacío, hasta que la muestra cumple.",
    you: "Tomas muestra para pérdida por secado o disolventes residuales.",
    lessons: ["secaderos", "karl-fischer", "disolventes-organicos"],
    practice: { href: "/simulador", label: "Simulador de planta" },
  },
  {
    id: "molienda",
    equipos: ["molino", "tamiz"],
    title: "Molienda y tamizado",
    icon: "sample",
    what: "Se ajusta el tamaño de partícula del API seco para que cumpla la especificación.",
    you: "Trabajas con contención frente al polvo y anotas pesos de entrada y salida.",
    lessons: ["molienda-y-tamizado", "tamano-de-particula", "exposicion-y-contencion"],
  },
  {
    id: "envasado",
    equipos: ["envasado"],
    title: "Envasado y etiquetado",
    icon: "box",
    what: "El API se envasa en bolsas y bidones etiquetados con el lote. Queda en cuarentena.",
    you: "Compruebas etiquetas, pesos netos y precintos.",
    lessons: ["envasado-y-etiquetado", "trazabilidad-y-distribucion"],
  },
  {
    id: "liberacion",
    equipos: ["hplc"],
    title: "Análisis y liberación",
    icon: "badge",
    what: "El laboratorio analiza el lote; Calidad revisa la hoja de producción y, si todo cumple, lo libera.",
    you: "Tu hoja tiene que estar completa y sin errores: si no, el lote no sale.",
    lessons: ["especificaciones-y-metodos", "hplc", "certificado-de-analisis", "buenas-practicas-documentacion"],
  },
];

/** Lo que acompaña a todas las etapas */
const support: Stage[] = [
  {
    id: "gmp",
    title: "GMP y documentación",
    icon: "doc",
    what: "Cada paso queda registrado en la hoja de producción siguiendo ALCOA+. Si algo se sale de lo previsto, se abre una desviación.",
    you: "Escribes lo que haces cuando lo haces, firmas y no corriges con típex.",
    lessons: ["gmp-e-ich-q7", "alcoa-plus", "buenas-practicas-documentacion", "desviaciones", "gestion-de-riesgos"],
  },
  {
    id: "lab",
    title: "Laboratorio de control",
    icon: "flask",
    what: "Analiza materias primas, controles en proceso y producto final.",
    you: "Tomas las muestras con la etiqueta correcta y las entregas a tiempo.",
    lessons: ["toma-de-muestras", "hplc", "oos-y-oot"],
  },
  {
    id: "control",
    title: "Instrumentación y control",
    icon: "gauge",
    what: "Sensores, lazos PID, DCS/SCADA, alarmas y enclavamientos mantienen el proceso dentro de límites.",
    you: "Lees el panel, atiendes alarmas y nunca puenteas un enclavamiento.",
    lessons: ["medidas-de-proceso", "pid-y-simbologia", "lazos-de-control", "dcs-scada-recetas", "alarmas-y-enclavamientos"],
  },
  {
    id: "servicios",
    title: "Servicios auxiliares",
    icon: "pipe",
    what: "Vapor, agua de refrigeración, salmuera, nitrógeno, vacío, aire y agua purificada llegan por tuberías a cada equipo.",
    you: "Abres y cierras las válvulas de servicio en el orden que marca el procedimiento.",
    lessons: ["tuberias-y-valvulas", "bombas", "calor-vapor-intercambiadores", "frio-y-refrigeracion", "aire-y-nitrogeno", "agua-farmaceutica"],
  },
  {
    id: "seguridad",
    title: "Seguridad y medio ambiente",
    icon: "shield",
    what: "Disolventes inflamables, productos potentes y equipos a presión: la seguridad está en todas las etapas.",
    you: "Usas EPI, respetas zonas ATEX, permisos de trabajo y consignaciones.",
    lessons: ["pictogramas-y-fds", "epi", "incendio-y-atex", "permisos-y-consignacion", "emergencias-y-residuos"],
  },
  {
    id: "sistemas",
    title: "Sistemas informáticos",
    icon: "screen",
    what: "ERP para materiales, MES para la hoja electrónica, LIMS para el laboratorio. Todo con audit trail.",
    you: "Firmas con tu usuario y nunca compartes contraseña.",
    lessons: ["sap-en-planta", "mes-y-ebr", "lims", "audit-trail-y-firma-electronica"],
  },
];

/** Lecciones de una etapa, con la marca de las hechas. */
function Lecciones({ slugs, className = "" }: { slugs: string[]; className?: string }) {
  const { progress } = useProgress();
  return (
    <div className={`min-w-0 ${className}`}>
      <h3 className="t-card mb-2.5">Lecciones que lo explican</h3>
      <ul className="grid grid-cols-1 gap-2 md:grid-cols-2">
        {slugs.map((slug) => {
          const l = getLesson(slug);
          if (!l) return null;
          const c = blockColor[blockOfLevel(l.level).id];
          const ok = progress[slug]?.done;
          return (
            <li key={slug}>
              <Link href={`/leccion/${slug}`} className="card-link group flex h-full items-center gap-3 rounded-[var(--radius)] border border-line bg-surface p-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md font-mono text-xs" style={{ background: c.soft, color: c.fg }}>
                  {ok ? <Icon name="check" className="h-4 w-4" /> : `N${l.level}`}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium group-hover:text-accent">
                    {l.title}
                    {ok && <span className="sr-only"> (hecha)</span>}
                  </span>
                  <span className="mt-0.5 line-clamp-2 text-xs leading-snug text-muted sm:line-clamp-1">{l.summary}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function PlantMap() {
  const [sel, setSel] = useState<string>("reaccion");
  const [equipo, setEquipo] = useState<EquipoId>("reactor");
  const detalle = useRef<HTMLElement>(null);
  const stage = [...flow, ...support].find((s) => s.id === sel)!;
  const idx = flow.findIndex((s) => s.id === sel);

  const elegir = (s: Stage) => {
    setSel(s.id);
    if (s.equipos) setEquipo(s.equipos[0]);
    // La ficha queda debajo del mapa: si no se ve su principio, se baja hasta ella
    requestAnimationFrame(() => {
      const el = detalle.current;
      if (!el) return;
      const y = el.getBoundingClientRect().top;
      if (y > window.innerHeight * 0.6 || y < 0) {
        el.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      }
    });
  };

  return (
    <div>
      <PageHeader
        crumbs={[{ href: "/", label: "Hoy" }, { label: "Mapa de planta" }]}
        title="Mapa de planta"
        en="Plant map"
        icon="map"
        lead="La planta por dentro, sala a sala, de la materia prima al cliente. Pulsa una sala para ver su equipo pieza a pieza, qué haces tú allí y qué lecciones lo explican."
      />

      <div className="space-y-8">
        <section aria-labelledby="mapa-proceso">
          <h2 id="mapa-proceso" className="t-h3 mb-3">
            El recorrido de un lote
          </h2>
          {/* Las salas comparten pared: el hueco de 2 px deja ver el fondo oscuro de la rejilla */}
          <ol className="grid grid-cols-2 gap-[2px] overflow-hidden rounded-[var(--radius-lg)] border-2 border-[var(--dib-trazo)] bg-[var(--dib-trazo)] md:grid-cols-5">
            {flow.map((s, i) => {
              const on = s.id === sel;
              return (
                <li key={s.id} className="relative">
                  <button
                    type="button"
                    onClick={() => elegir(s)}
                    aria-pressed={on}
                    className={`flex h-full w-full flex-col text-left transition-colors focus-visible:-outline-offset-4 ${on ? "bg-accent-soft" : "bg-surface hover:bg-soft"}`}
                  >
                    <svg viewBox="0 0 360 280" aria-hidden className="block w-full px-1 pt-2">
                      <Dibujo id={s.equipos![0]} />
                    </svg>
                    <span className={`flex w-full flex-1 items-start gap-2 border-t px-2.5 py-2.5 ${on ? "border-accent bg-accent text-[var(--on-accent)]" : "border-line"}`}>
                      <span className={`grid h-5 min-w-5 shrink-0 place-items-center rounded-full px-1 text-xs font-semibold tabular-nums ${on ? "bg-[var(--on-accent)] text-accent" : "bg-accent-soft text-accent"}`}>
                        <span className="sr-only">Etapa </span>
                        {i + 1}
                      </span>
                      <span className="min-w-0 text-sm font-medium leading-tight">{s.title}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <h2 className="t-card mb-2.5 mt-6">Presente en todas las salas</h2>
          <ul className="grid grid-cols-1 gap-2.5 min-[400px]:grid-cols-2 sm:grid-cols-3 sm:gap-3">
            {support.map((s) => {
              const on = s.id === sel;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => elegir(s)}
                    aria-pressed={on}
                    className={`flex h-full w-full items-center gap-2.5 rounded-[var(--radius)] border px-3 py-2.5 text-left text-sm leading-snug transition-colors ${
                      on ? "border-accent bg-accent-soft font-medium text-accent-ink shadow-[inset_0_0_0_1px_var(--accent)]" : "border-line bg-surface hover:border-line-strong"
                    }`}
                  >
                    <Icon name={s.icon} className="h-5 w-5 shrink-0 text-accent" />
                    {s.title}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section
          ref={detalle}
          aria-labelledby="mapa-etapa"
          className="scroll-mt-20 rounded-[var(--radius-lg)] border border-line bg-surface p-4 shadow-[var(--shadow)] sm:p-6"
        >
          <div aria-live="polite">
            <p className="text-sm text-muted">{idx >= 0 ? `Etapa ${idx + 1} de ${flow.length}` : "En todas las salas"}</p>
            <h2 id="mapa-etapa" className="t-h2 mt-0.5 flex items-center gap-2">
              <Icon name={stage.icon} className="h-6 w-6 shrink-0 text-accent" /> {stage.title}
            </h2>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-8">
            <p className="max-w-[60ch] leading-relaxed">{stage.what}</p>
            <div className="rounded-[var(--radius)] bg-soft p-4 text-sm">
              <p className="font-medium">Qué haces tú como operador</p>
              <p className="mt-1 leading-relaxed">{stage.you}</p>
            </div>
          </div>

          {stage.equipos && (
            <div className="mt-6 border-t border-line pt-6">
              {stage.equipos.length > 1 && (
                <div role="group" aria-label="Equipos de esta sala" className="mb-5 flex flex-wrap gap-2">
                  {stage.equipos.map((id) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={equipo === id}
                      onClick={() => setEquipo(id)}
                      className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                        equipo === id ? "border-accent bg-accent font-medium text-[var(--on-accent)]" : "border-line-strong hover:bg-soft"
                      }`}
                    >
                      {EQUIPOS_PLANTA[id].nombre}
                    </button>
                  ))}
                </div>
              )}
              <FichaEquipo key={`${sel}-${equipo}`} equipo={EQUIPOS_PLANTA[equipo]} />
            </div>
          )}

          <Lecciones slugs={stage.lessons} className="mt-6 border-t border-line pt-6" />

          {idx >= 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {stage.practice && (
                <Link href={stage.practice.href} className={btn.primary}>
                  Practicar en {stage.practice.label}
                </Link>
              )}
              {idx > 0 && (
                <button type="button" onClick={() => elegir(flow[idx - 1])} className={btn.secondary}>
                  <Icon name="back" className="h-4 w-4" />
                  {flow[idx - 1].title}
                </button>
              )}
              {idx < flow.length - 1 && (
                <button type="button" onClick={() => elegir(flow[idx + 1])} className={btn.secondary}>
                  {flow[idx + 1].title}
                  <Icon name="arrow" className="h-4 w-4" />
                </button>
              )}
            </div>
          )}
        </section>

        <p className="max-w-[68ch] text-sm text-muted">
          La planta es ficticia. Los dibujos son esquemas en corte, sin escala: sirven para reconocer cada pieza, no para operar el equipo.
        </p>
      </div>
    </div>
  );
}
