"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/icons";
import { btn } from "@/components/ui";
import * as E from "@/sim/engine";
import type { EventId, SectionId, Sim, ValveId } from "@/sim/engine";

type Task = { title: string; detail: string; valve?: ValveId };

const openV = (s: Sim, v: ValveId): Task => ({ title: `Abre la válvula ${v}`, detail: `${E.VALVES[v].name}. Pulsa «Abrir» en el panel de válvulas o haz clic en la válvula de la planta (se pone verde).`, valve: v });
const closeV = (s: Sim, v: ValveId, why = "La operación ha terminado: se cierra para que no pase nada por esa línea sin querer."): Task => ({ title: `Cierra la válvula ${v}`, detail: `${E.VALVES[v].name}. ${why}`, valve: v });
/** Primera válvula de la etapa que se ha quedado abierta, como tarea de cierre. */
function closeLeft(s: Sim, sec: SectionId): Task | null {
  const v = E.valvesOf(sec).find((x) => s.valves[x]);
  return v ? closeV(s, v) : null;
}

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

/** Primera tarea de proceso pendiente en la etapa actual, o null si ya están hechas. */
function processTask(s: Sim): Task | null {
  const id = E.SECTIONS[s.section].id;
  const r = s.reactor;
  switch (id) {
    case "previas":
      if (!s.scaleUsed) return { title: "Verifica una báscula con la pesa patrón", detail: "Pulsa «Verificar y usar» en una báscula y mira la lectura con la pesa de 50,00 kg. Tolerancia ± 0,10 kg: si no cumple, no se usa." };
      return null;
    case "dispensacion":
      for (const m of Object.keys(E.MATERIALS) as E.MaterialId[]) {
        const mat = E.MATERIALS[m];
        if (s.verifications[m] != null) continue;
        if (!s.lotsUsed[m]) return { title: `Elige el lote de ${mat.name}`, detail: "Solo vale un lote con estado «Aprobado» y dentro de fecha. Mira la etiqueta de cada envase." };
        if (Math.abs(s.dosed[m] - mat.target) > mat.tol) return { title: `Pesa ${E.fmtNum(mat.target, mat.target < 1 ? 2 : 1)} kg de ${mat.name}`, detail: `Añade o quita producto con los botones hasta que la báscula marque ${E.fmtNum(mat.target - mat.tol, 2)}–${E.fmtNum(mat.target + mat.tol, 2)} kg.` };
        return { title: `Anota lote y peso de ${mat.name} y pide la verificación`, detail: "Escribe en la hoja exactamente lo que marca la báscula. Después, un compañero lo comprueba y firma." };
      }
      return null;
    case "carga":
      if (s.water < 295) {
        if (!s.valves["XV-101"]) return openV(s, "XV-101");
        return { title: "Carga 300 L de agua purificada en el R-101", detail: "Usa los botones de carga y mira el totalizador FQ-101." };
      }
      if (s.valves["XV-101"]) return closeV(s, "XV-101", "Ya tienes el agua: si la dejas abierta, puede seguir entrando agua al reactor.");
      if (!r.agit) return { title: "Arranca el agitador", detail: "Con agitación, el sólido se dispersa y la temperatura es uniforme." };
      if (s.o2 > 2) {
        if (s.inertStep !== "vacio") {
          if (s.valves["XV-102"]) return closeV(s, "XV-102", "Para hacer vacío, el nitrógeno tiene que estar cerrado.");
          if (!s.valves["XV-103"]) return { ...openV(s, "XV-103"), title: "Inertiza (1/2): abre el vacío XV-103" };
          return { title: "Haz vacío en el R-101", detail: `Pulsa «Hacer vacío». Ciclo ${s.inertCycles + 1}: repite vacío y N₂ hasta que el oxígeno (AI-101) baje de 2,0 %.` };
        }
        if (s.valves["XV-103"]) return closeV(s, "XV-103", "Antes de meter nitrógeno, cierra el vacío: si no, el N₂ se va directo a la bomba.");
        if (!s.valves["XV-102"]) return { ...openV(s, "XV-102"), title: "Inertiza (2/2): abre el nitrógeno XV-102" };
        return { title: "Rompe el vacío con nitrógeno", detail: "Pulsa «Romper con N₂». El oxígeno baja en cada ciclo." };
      }
      {
        const c = closeLeft(s, "carga");
        if (c) return c;
      }
      if (!s.afCharged) return { title: "Carga el 4-aminofenol", detail: "El reactor ya está inerte: ahora sí se puede cargar el sólido." };
      return null;
    case "reaccion":
      if (s.events.agitador.active && s.events.agitador.resolved == null) {
        if (r.rate > 0) return { title: "Para la adición de anhídrido", detail: "Sin agitación el anhídrido no se mezcla ni reacciona: se acumula, y cuando vuelva a girar reaccionaría todo de golpe." };
        return { title: "Mantén la adición parada", detail: "Espera a que mantenimiento revise el motor del agitador. Mientras, la camisa sigue enfriando: vigila la temperatura." };
      }
      if (r.addEnd == null && r.added > 0 && !r.agit) {
        if (r.accum > 12) return { title: "Espera antes de arrancar el agitador", detail: `Quedan ${E.fmtNum(r.accum)} L de anhídrido sin reaccionar. Arrancar con tanto acumulado puede disparar la reacción: consulta con el supervisor.` };
        return { title: "Arranca de nuevo el agitador", detail: "Queda poco anhídrido acumulado. Con el agitador en marcha, sigue la adición poco a poco sin pasar de 40 °C." };
      }
      if (r.addEnd == null && !s.valves["XV-104"]) return { ...openV(s, "XV-104"), detail: "Es la válvula manual de salida del depósito D-101. La válvula automática FV-103 regula el caudal, pero sin la XV-104 abierta no pasa nada aunque el panel diga 2 L/min." };
      if (r.addStart == null) return { title: "Pon el reactor en marcha (▶) y abre la adición poco a poco", detail: "La reacción desprende calor. Empieza con 1–2 L/min y mira cómo sube la temperatura." };
      if (r.addEnd == null) return { title: "Añade el anhídrido sin pasar de 40 °C", detail: "Si la temperatura sube deprisa, baja la velocidad o cierra un momento. A 45 °C salta el enclavamiento y la válvula se cierra sola." };
      if (s.valves["XV-104"]) return closeV(s, "XV-104", "La adición ha terminado: se cierra la salida del depósito.");
      if (r.sp < 75) return { title: "Sube la consigna a 80 °C", detail: "Para terminar la reacción hace falta calor: 75–85 °C durante al menos 60 minutos." };
      if (r.inRange < 60) return { title: "Mantén 75–85 °C al menos 60 minutos", detail: `Llevas ${r.inRange} min en rango. Deja correr el tiempo con ▶ y vigila la gráfica.` };
      if (!s.ipc.some((i) => i.ready <= s.clock && i.value <= 0.5)) {
        const pending = s.ipc.some((i) => i.ready > s.clock);
        return pending
          ? { title: "Espera el resultado del IPC", detail: "El laboratorio tarda 20 minutos. Deja correr el reloj con ▶." }
          : { title: "Toma la muestra de IPC", detail: "Especificación: 4-aminofenol ≤ 0,50 %. Si no cumple, mantén 30 min más y repite." };
      }
      return null;
    case "filtracion":
      if (!s.filter.done) {
        const f = s.filter;
        const j = s.events.junta;
        if (j.active && j.resolved == null && !j.isolated) {
          const c = closeLeft(s, "filtracion");
          if (c) return { ...c, detail: `${E.VALVES[c.valve!].name}. Con una fuga se para la transferencia y se aísla el filtro antes de que nadie toque la brida.` };
        }
        if (j.active && j.resolved == null && j.notified == null) return { title: "Avisa de la fuga", detail: "Con el filtro aislado, avisa al supervisor para que mantenimiento cambie la junta." };
        const ev = s.events.filtro;
        if (ev.active && ev.resolved == null) {
          const c = closeLeft(s, "filtracion");
          if (c) return { ...c, detail: `${E.VALVES[c.valve!].name}. Para cambiar el cartucho, primero aísla el filtro cerrando la XV-105 y la XV-106.` };
          return { title: "Cambia el cartucho del filtro", detail: "Con el filtro aislado, pulsa «Parar y cambiar cartucho». Después abre de nuevo las válvulas y sigue." };
        }
        if (!s.valves["XV-105"]) return openV(s, "XV-105");
        if (!s.valves["XV-106"]) return openV(s, "XV-106");
        return { title: "Transfiere la solución por el filtro F-301 al R-102", detail: `Llevas ${f.progress} %. Vigila la presión diferencial: si pasa de 1,5 bar, para y avisa.` };
      }
      return closeLeft(s, "filtracion");
    case "cristalizacion":
      if (!s.cryst.done) return { title: "Programa y ejecuta la cristalización", detail: "Siembra a 58–62 °C y enfría despacio (≥ 120 min) hasta 0–5 °C. Enfriar rápido da cristales finos." };
      return null;
    case "centrifugacion": {
      const c = s.centri;
      if (!c.loaded) {
        if (!s.valves["XV-201"]) return openV(s, "XV-201");
        return { title: "Carga la suspensión en la centrífuga", detail: "Los cristales quedan en la cesta y el líquido sale como aguas madre." };
      }
      if (s.valves["XV-201"]) return closeV(s, "XV-201", "Ya está cargada: cierra la alimentación antes de centrifugar.");
      if (!c.spun) return { title: "Centrifuga y escurre", detail: "El líquido sale por la tela filtrante." };
      if (c.washes < 2) {
        if (!s.valves["XV-202"]) return openV(s, "XV-202");
        return { title: `Lava la torta con agua fría (${c.washes}/2)`, detail: "El lavado arrastra las impurezas que quedan pegadas a los cristales." };
      }
      if (s.valves["XV-202"]) return closeV(s, "XV-202", "Lavados terminados: cierra el agua antes de descargar.");
      if (!c.discharged) return { title: "Descarga la torta", detail: "Anota el peso de la torta húmeda en la hoja." };
      return null;
    }
    case "secado": {
      const d = s.dryer;
      if (!d.loaded) return { title: "Carga la torta en el secadero", detail: "Después cerrarás la tapa y harás vacío." };
      if (!d.samples.some((x) => x.value <= 0.5) && !s.valves["XV-301"]) return { ...openV(s, "XV-301"), detail: "Vacío del secadero. Con vacío, el agua se evapora a menos temperatura y el producto no se degrada." };
      if (d.Tj < 55 || d.Tj > 60) return { title: "Pon la camisa a 55–60 °C", detail: "Más temperatura seca antes, pero puede degradar el producto." };
      if (d.hours < 4) return { title: `Seca hasta las 4 h (${d.hours}/4)`, detail: "Vigila el vacío: debe estar por debajo de 100 mbar." };
      if (!d.samples.some((x) => x.value <= 0.5)) return { title: "Toma muestra de LOD", detail: "Especificación ≤ 0,5 %. Si no cumple, sigue secando y repite." };
      if (s.valves["XV-301"]) return closeV(s, "XV-301", "Producto seco: se cierra el vacío antes de abrir el secadero para descargar.");
      return null;
    }
    case "envasado":
      if (!s.pack.done) return { title: "Descarga y envasa el producto", detail: "Doble bolsa, bidón, peso y etiqueta. Luego calcula el rendimiento." };
      return null;
    case "cierre":
      return { title: "Repasa el registro y envíalo a QA", detail: "Los equipos vaciados quedan como «Sucio» y con la limpieza pedida. Datos completos, firmas en todas las etapas y una desviación por cada cosa que se salió de lo normal." };
  }
}

/** Primer dato de la etapa actual que falta en la hoja. */
export function nextFieldId(s: Sim): string | null {
  const id = E.SECTIONS[s.section].id;
  const f = E.FIELDS.find((x) => x.section === id && !s.entries[x.id]);
  return f ? f.id : null;
}

export function currentTask(s: Sim): Task & { kind: "proceso" | "hoja" | "firma" | "siguiente" } {
  const id = E.SECTIONS[s.section].id;
  const p = processTask(s);
  if (p && id !== "cierre") return { ...p, kind: "proceso" };
  const f = nextFieldId(s);
  if (f) {
    const def = E.FIELDS.find((x) => x.id === f)!;
    return { title: `Anota en la hoja: ${def.label}`, detail: "Está resaltado en amarillo. Escribe el valor que ves en el equipo o en el reloj de planta y pulsa «Registrar».", kind: "hoja" };
  }
  if (id === "cierre") return { ...p!, kind: "proceso" };
  if (s.signatures[id] == null) return { title: "Firma la etapa", detail: "Firmar es declarar que lo anotado es cierto y completo. Revisa antes de firmar.", kind: "firma" };
  return { title: "Pasa a la siguiente etapa", detail: "Pulsa «Pasar a la siguiente etapa», debajo de la hoja.", kind: "siguiente" };
}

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

/** «Qué hacer ahora»: la única pieza llamativa de la pantalla, con el color de señal. */
export function Coach({ s }: { s: Sim }) {
  const sec = E.SECTIONS[s.section];
  const lesson = LESSON[sec.id];
  if (s.closed) {
    return (
      <section aria-labelledby="coach-h" className="rounded-[var(--radius-lg)] border border-line bg-ok-soft p-5">
        <p className="flex items-center gap-1.5 text-sm text-ok">
          <Icon name="check" className="h-4 w-4" /> Lote cerrado
        </p>
        <h2 id="coach-h" className="mt-1 t-h3">
          El registro está en QA
        </h2>
        <p className="mt-1 text-sm text-muted">Abre «10. Cierre y revisión de QA» para ver el informe.</p>
      </section>
    );
  }
  const ev = (Object.keys(s.events) as EventId[]).find((k) => {
    const e = s.events[k];
    return e.active && e.start != null && e.start <= s.clock && e.notified == null && e.resolved == null;
  });
  const t = currentTask(s);
  const pendInc = (s.incidents ?? []).filter((i) => i.notified == null && i.id !== s.halt);
  return (
    <div className="space-y-3">
      {pendInc.length > 0 && (
        <Alert title={`Incidente sin comunicar: ${pendInc[0].title}`}>
          Avisa al supervisor y abre una desviación (abajo, «Comunicación e incidencias»). Aunque hayas rehecho la fase, el incidente ocurrió y
          tiene que quedar documentado.
        </Alert>
      )}
      {ev && (
        <Alert title={EVENT_TEXT[ev]}>
          {EVENT_HELP[ev] ??
            "Primero, seguridad: para lo que estés haciendo si hace falta. Después avisa al supervisor y registra una desviación."}{" "}
          Lo tienes abajo, en «Comunicación e incidencias».
        </Alert>
      )}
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
          <Link href={`/leccion/${lesson.slug}`} target="_blank" className={`${btn.quiet} -ml-2 mt-3`}>
            <Icon name="book" className="h-4 w-4" />
            Repasar: {lesson.title}
          </Link>
        </div>
      </section>
    </div>
  );
}
