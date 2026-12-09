"use client";

// Ficha flotante del equipo o la válvula que se ha pulsado: para qué sirve, sus mandos, sus lecturas y, en modo guiado,
// qué toca ahora y por qué.

import { useEffect, useRef } from "react";
import type { Accion, Resultado, State } from "@/sim/vidrio";
import type { ReguladoraId, ValvulaId } from "@/sim/vidrio";
import { Icon } from "@/components/icons";
import { AccionCtl, MandoValvula, TablaLecturas } from "./Controles";
import { fichaDe, padreDe, type AccionCampo } from "./fichas";
import type { ItemGuia } from "./guia";

/** Acción de campo que corresponde a un objetivo de la guía que no es una válvula. */
const ACCION_OBJETIVO: Record<string, AccionCampo[]> = {
  "M-501": ["agitador"],
  "P-531": ["bomba"],
  boca: ["boca", "saco", "sembrar"],
  IBC: ["pinzaIBC", "cambiarIBC"],
  ANH: ["pinzaAnhidrido"],
  "C-552": ["centrifuga"],
  mirilla: ["luzMirilla", "mirarMirilla"],
};

export function Ficha({
  id,
  s,
  hacer,
  item,
  onCerrar,
  onIr,
  mensaje,
  luz = false,
  onLuz,
  onMirar,
}: {
  id: string;
  s: State;
  hacer: (a: Accion) => Resultado;
  item: ItemGuia | null;
  onCerrar: () => void;
  onIr: (id: string) => void;
  mensaje: string | null;
  /** Luz de la mirilla del R-501 (estado de la pantalla). */
  luz?: boolean;
  onLuz?: (v: boolean) => void;
  /** Abre la vista por la mirilla. */
  onMirar?: () => void;
}) {
  const f = fichaDe(id, s.producto);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, [id]);
  if (!f) return null;
  const padre = padreDe(id);
  const objetivo = item?.objetivo ?? null;
  const aquiToca = !!item && (objetivo === id || f.valvulas.includes(objetivo as ValvulaId) || (ACCION_OBJETIVO[objetivo ?? ""] ?? []).some((a) => f.acciones.includes(a)));
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="dialog"
      aria-label={`Ficha de ${f.titulo}`}
      data-obstaculo
      onKeyDown={(e) => {
        if (e.key === "Escape") onCerrar();
      }}
      className="flex max-h-full w-[360px] flex-col overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface shadow-[var(--shadow-lift)] outline-none"
    >
      <div className="flex items-start gap-3 border-b border-line px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-lg font-semibold leading-tight text-ink">{f.titulo}</p>
          <p className="text-sm text-ink">{f.nombre}</p>
        </div>
        <button type="button" onClick={onCerrar} className="rounded-[8px] p-1.5 text-muted hover:bg-soft hover:text-ink" aria-label="Cerrar la ficha">
          <Icon name="close" className="h-5 w-5" />
        </button>
      </div>
      <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto px-4 py-3">
        {f.queEs && (
          <p className="text-[0.9rem] leading-snug text-muted">
            <span className="font-medium text-ink">Qué es: </span>
            {f.queEs}
          </p>
        )}
        <p className="text-[0.9rem] leading-snug text-muted">
          <span className="font-medium text-ink">Para qué sirve: </span>
          {f.paraQue}
        </p>
        {aquiToca && item && (
          <p className="rounded-[10px] border border-accent/50 bg-accent-soft px-3 py-2 text-[0.9rem] leading-snug text-ink">
            <span className="font-semibold text-accent">Ahora toca: </span>
            {item.texto}
          </p>
        )}
        {mensaje && (
          <p role="alert" className="rounded-[10px] border border-bad/40 bg-bad-soft px-3 py-2 text-[0.9rem] leading-snug text-ink">
            <span className="font-semibold text-bad">No se puede: </span>
            {mensaje}
          </p>
        )}
        {id === "mirilla" && (
          <div className={`rounded-[10px] border p-2.5 ${aquiToca ? "border-accent bg-accent-soft ring-2 ring-accent/40" : "border-line bg-surface"}`}>
            <p className="flex items-center gap-1.5 text-[0.92rem] font-medium text-ink">
              <span aria-hidden className={`inline-block h-2.5 w-2.5 rounded-full ${luz ? "bg-[#f3e2b0] ring-2 ring-[#f3e2b0]/40" : "border-2 border-muted"}`} />
              Luz de mirilla: {luz ? "encendida" : "apagada"}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button type="button" aria-pressed={luz} onClick={() => onLuz?.(!luz)} className="rounded-[8px] border border-line bg-surface px-2.5 py-1.5 text-sm font-medium text-ink hover:border-line-strong hover:bg-soft">
                {luz ? "Apagar la luz" : "Encender la luz"}
              </button>
              <button type="button" onClick={() => onMirar?.()} className="rounded-[8px] border border-accent bg-accent px-2.5 py-1.5 text-sm font-medium text-[var(--on-accent)] hover:bg-accent-ink">
                Mirar por la mirilla
              </button>
            </div>
          </div>
        )}
        {id === "R-501" && (
          <button type="button" className="text-left text-sm font-medium text-accent underline underline-offset-2" onClick={() => onIr("mirilla")}>
            Mirilla con luz: mirar dentro e inspeccionar el vidrio
          </button>
        )}
        {f.acciones
          .filter((a) => a !== "luzMirilla" && a !== "mirarMirilla")
          .map((a) => (
            <AccionCtl key={a} que={a} s={s} hacer={hacer} destacado={!!item && (ACCION_OBJETIVO[objetivo ?? ""] ?? []).includes(a)} />
          ))}
        {f.valvulas.map((v) => (
          <MandoValvula key={v} id={v as ValvulaId | ReguladoraId} s={s} hacer={hacer} destacado={objetivo === v} />
        ))}
        <TablaLecturas tags={f.lecturas} s={s} />
        {padre && padre !== id && (
          <button type="button" className="text-sm font-medium text-accent underline underline-offset-2" onClick={() => onIr(padre)}>
            Ver el equipo: {fichaDe(padre, s.producto)?.titulo}
          </button>
        )}
      </div>
    </div>
  );
}
