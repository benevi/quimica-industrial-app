"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/icons";
import { btn } from "@/components/ui";
import * as E from "@/sim/engine";
import type { EventId, SectionId, Sim } from "@/sim/engine";
import { currentTask, nextFieldId, type TaskKind } from "@/sim/guiado";

export { currentTask, nextFieldId };

const LESSON: Record<SectionId, { slug: string; title: string }> = {
  previas: { slug: "buenas-practicas-documentacion", title: "Buenas prácticas de documentación" },
  dispensacion: { slug: "recepcion-y-cuarentena", title: "Recepción y cuarentena" },
  carga: { slug: "carga-e-inertizacion", title: "Carga e inertización" },
  reaccion: { slug: "calor-de-reaccion", title: "Calor de reacción" },
  filtracion: { slug: "filtros", title: "Filtros" },
  cristalizacion: { slug: "cristalizacion", title: "Cristalización" },
  centrifugacion: { slug: "centrifuga", title: "Centrífuga" },
  secado: { slug: "secaderos", title: "Secaderos" },
  envasado: { slug: "envasado-y-etiquetado", title: "Envasado y etiquetado" },
  cierre: { slug: "limpieza-de-equipos", title: "Limpieza de equipos" },
};

const EVENT_TEXT: Record<EventId, string> = {
  bascula: "La báscula B-05 no ha pasado la verificación con la pesa patrón.",
  etiqueta: "Las etiquetas del bidón de 4-aminofenol no coinciden con la orden.",
  oxigeno: "El vacío del R-101 no aguanta y el oxígeno no baja del 2 %.",
  tierra: "La pinza de puesta a tierra no da continuidad.",
  sonda: "Las dos sondas de temperatura del reactor no coinciden (TDAH-101).",
  junta: "Gotea una junta del filtro F-301.",
  agitador: "El agitador del R-101 se ha parado en plena adición.",
  frio: "La camisa del reactor ha dejado de enfriar (fallo del glicol).",
  ipc: "El IPC de fin de reacción no cumple (4-aminofenol > 0,50 %).",
  filtro: "La presión diferencial del filtro ha subido por encima del límite.",
  vibracion: "La centrífuga se ha parado por vibración alta.",
  vacio: "El vacío del secadero se ha perdido.",
  lod: "La pérdida por secado no baja: la torta tiene grumos.",
};

/** Qué hacer ante cada incidencia, si no es el «para, avisa y registra» de siempre. */
const EVENT_HELP: Partial<Record<EventId, string>> = {
  etiqueta: "Con la identidad de una materia prima en duda no se pesa ni se carga. No elijas otro lote por tu cuenta: avisa al supervisor y registra una desviación.",
  oxigeno: "No cargues el sólido con más de un 2 % de oxígeno. Repetir ciclos no sirve si entra aire: avisa al supervisor y registra una desviación.",
  tierra: "Sin puesta a tierra comprobada no se carga polvo: una chispa de electricidad estática puede inflamar el polvo o los vapores. Avisa al supervisor y registra una desviación.",
  sonda: "Compara TI-101 con la sonda de respaldo TI-103: si no coinciden, el lazo puede estar calentando de más sin que se vea. No te fíes de una sola lectura: avisa al supervisor y registra una desviación.",
  junta: "Para la transferencia y aísla el filtro cerrando la XV-105 y la XV-106. No aprietes la brida en servicio y no pises el charco: es solución caliente con ácido. Avisa al supervisor y registra una desviación.",
  agitador: "Para la adición ya: sin agitación el anhídrido se acumula sin reaccionar. No intentes rearrancar el motor. Avisa al supervisor y registra una desviación.",
  ipc: "La hoja ya dice qué hacer: mantén 75–85 °C 30 minutos más y repite el IPC. No pases de etapa ni repitas la muestra sin prolongar. Informa al supervisor.",
  vibracion: "Deja que frene sola, no la rearranques y no abras la tapa. Avisa al supervisor y registra una desviación.",
  lod: "No subas la temperatura para compensar. Avisa al supervisor y registra una desviación.",
};

/** Aviso rojo pequeño (incidente sin comunicar, evento en curso). */
function Alert({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex gap-3 rounded-[var(--radius)] border border-bad bg-bad-soft p-4" role="alert">
      <Icon name="hazard" className="mt-0.5 h-5 w-5 shrink-0 text-bad" />
      <div className="min-w-0">
        <p className="font-medium text-bad">{title}</p>
        <p className="mt-1 text-sm leading-relaxed text-ink">{children}</p>
      </div>
    </div>
  );
}

/** Dónde está, en la pantalla, lo que hay que tocar para el paso actual. */
export function taskTarget(t: { kind: TaskKind; valve?: string; field?: string }): string {
  if (t.valve) return `[data-valve="${t.valve}"]`;
  if (t.field) return `[data-field="${t.field}"]`;
  if (t.kind === "firma") return "#sim-firma";
  if (t.kind === "siguiente") return "#sim-siguiente";
  return "#sim-mandos";
}

/** Botón que nombra la pista («Pulsa «Hacer vacío»…»), para llevar el foco justo a él. */
export function taskButton(detail: string): string | undefined {
  return detail.match(/[Pp]ulsa «([^»]+)»/)?.[1];
}

/**
 * Lleva la vista (y el foco del teclado) al mando o la casilla del paso actual. Con `label`, busca dentro el botón
 * cuyo texto lo contiene; si no, el primer campo o botón disponible.
 */
export function goToTarget(sel: string, label?: string) {
  const el = document.querySelector<HTMLElement>(sel);
  if (!el) return;
  const btns = label ? Array.from(el.querySelectorAll<HTMLButtonElement>("button:not([disabled])")) : [];
  const f = btns.find((b) => b.textContent?.includes(label!)) ?? el.querySelector<HTMLElement>("input:not([disabled]), select:not([disabled]), button:not([disabled])");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  (f ?? el).scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  (f ?? el).focus({ preventScroll: true });
}

type Msg = Sim["messages"][number];

/** «Qué hacer ahora»: la única pieza llamativa de la pantalla, con el color de señal. */
export function Coach({
  s,
  notice,
  unread = [],
  onRead,
  hidden = false,
  onToggleHints,
  onGo = goToTarget,
}: {
  s: Sim;
  /** Aviso de que el reloj se ha parado solo (alarma, hora que anotar…). */
  notice?: string | null;
  /** Mensajes nuevos del supervisor, el sistema de control o el laboratorio. */
  unread?: Msg[];
  onRead?: () => void;
  /** Modo práctica con las pistas ocultas. */
  hidden?: boolean;
  onToggleHints?: () => void;
  /** Lleva al mando del paso (el simulador vuelve antes a la etapa en curso si se estaba consultando otra). */
  onGo?: (sel: string, label?: string) => void;
}) {
  const sec = E.SECTIONS[s.section];
  const lesson = LESSON[sec.id];
  if (s.closed) {
    return (
      <section aria-labelledby="coach-h" className="rounded-[var(--radius-lg)] border border-line bg-surface p-5 shadow-[var(--shadow)]">
        <p className="flex items-center gap-1.5 text-sm text-ok">
          <Icon name="check" className="h-4 w-4" /> Lote cerrado
        </p>
        <h2 id="coach-h" className="mt-1 t-h3">
          El registro está en QA
        </h2>
        <p className="mt-1 text-sm text-muted">Debajo tienes el informe de QA: la decisión sobre el lote, los hallazgos con la lección que conviene repasar y el siguiente paso.</p>
        <button type="button" className={`${btn.quiet} -ml-2 mt-2`} onClick={() => onGo("#informe-qa")}>
          Ir al informe
        </button>
      </section>
    );
  }
  const ev = (Object.keys(s.events) as EventId[]).find((k) => {
    const e = s.events[k];
    return e.active && e.start != null && e.start <= s.clock && e.notified == null && e.resolved == null;
  });
  const t = currentTask(s);
  const pendInc = (s.incidents ?? []).filter((i) => i.notified == null && i.id !== s.halt);
  const last = unread.slice(-2);
  return (
    <div className="space-y-3">
      {notice && (
        <p role="status" className="flex items-start gap-2 rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-sm shadow-[var(--shadow)]">
          <Icon name="gauge" className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
          <span>{notice}</span>
        </p>
      )}
      {pendInc.length > 0 && (
        <Alert title={`Incidente sin comunicar: ${pendInc[0].title}`}>
          {hidden
            ? "Hay algo que aún no has comunicado."
            : "Avisa al supervisor y abre una desviación (abajo, «Comunicación e incidencias»). Aunque hayas rehecho la fase, el incidente ocurrió y tiene que quedar documentado."}
        </Alert>
      )}
      {ev && (
        <Alert title={EVENT_TEXT[ev]}>
          {hidden
            ? "Decide tú: ¿qué hay que hacer primero por seguridad, a quién se avisa y qué se registra?"
            : <>
                {EVENT_HELP[ev] ?? "Primero, seguridad: para lo que estés haciendo si hace falta. Después avisa al supervisor y registra una desviación."}{" "}
                Lo tienes abajo, en «Comunicación e incidencias».
              </>}
        </Alert>
      )}
      {last.length > 0 && (
        <section aria-label="Mensajes nuevos" className="rounded-[var(--radius)] border border-line bg-surface p-3 text-sm shadow-[var(--shadow)]">
          <p className="text-xs text-muted">{unread.length > 1 ? `${unread.length} mensajes nuevos` : "Mensaje nuevo"}</p>
          <ul className="mt-1 space-y-1.5" aria-live="polite">
            {last.map((m, i) => (
              <li key={`${m.time}-${i}`} className="leading-relaxed">
                <strong>{m.from}:</strong> {m.text}
              </li>
            ))}
          </ul>
          {onRead && (
            <button type="button" className={`${btn.quiet} -ml-2 mt-1`} onClick={onRead}>
              Entendido
            </button>
          )}
        </section>
      )}
      {hidden ? (
        <section aria-labelledby="coach-h" className="rounded-[var(--radius-lg)] border border-line bg-surface p-5 shadow-[var(--shadow)]">
          <p className="text-sm text-muted">
            Paso {s.section + 1} de {E.SECTIONS.length}: <span className="text-ink">{sec.title.replace(/^\d+\.\s*/, "")}</span>
          </p>
          <h2 id="coach-h" className="mt-1.5 t-h3">
            Pistas ocultas
          </h2>
          <p className="mt-1 max-w-[60ch] text-sm leading-relaxed text-muted">Sigue la hoja como en planta. Si te atascas, puedes ver la pista del paso que toca.</p>
          {onToggleHints && (
            <button type="button" className={`${btn.secondary} mt-3`} onClick={onToggleHints}>
              Ver la pista
            </button>
          )}
        </section>
      ) : (
        <section aria-labelledby="coach-h" aria-live="polite" className="relative overflow-hidden rounded-[var(--radius-lg)] border border-signal bg-signal-soft">
          <span aria-hidden className="absolute inset-y-0 left-0 w-1.5 bg-signal" />
          <div className="p-5 pl-7">
            <p className="text-sm text-muted">
              Qué hacer ahora · paso {s.section + 1} de {E.SECTIONS.length}: <span className="text-ink">{sec.title.replace(/^\d+\.\s*/, "")}</span>
            </p>
            <h2 id="coach-h" className="mt-1.5 text-lg font-semibold leading-snug text-ink">
              {t.title}
            </h2>
            <p className="mt-1.5 max-w-[60ch] text-sm leading-relaxed text-ink">{t.detail}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-1 gap-y-1">
              <button type="button" className={btn.secondary} onClick={() => onGo(taskTarget(t), t.kind === "proceso" && !t.valve ? taskButton(t.detail) : undefined)}>
                {t.kind === "hoja" ? "Ir a la casilla" : t.valve ? "Ir a la válvula" : t.kind === "firma" ? "Ir a la firma" : t.kind === "siguiente" ? "Ir al botón" : "Ir al mando"}
              </button>
              <Link href={`/leccion/${lesson.slug}`} target="_blank" className={btn.quiet}>
                <Icon name="book" className="h-4 w-4" />
                Repasar: {lesson.title}
                <span className="sr-only"> (se abre en otra pestaña)</span>
              </Link>
              {onToggleHints && (
                <button type="button" className={`${btn.quiet} ml-auto`} onClick={onToggleHints}>
                  Ocultar pistas
                </button>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
