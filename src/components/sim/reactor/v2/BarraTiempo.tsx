"use client";

import { fmtHora } from "@/sim/reactor/v2/model";
import type { EventoPausa, State } from "@/sim/reactor/v2/tipos";
import { VELOCIDADES } from "./useMotor";

const TIPO_PAUSA: Record<EventoPausa["tipo"], string> = {
  alarma: "Alarma",
  interlock: "Interlock",
  preseleccion: "Aviso de carga",
  laboratorio: "Laboratorio",
  cronometro: "Tiempo de la hoja",
  fase: "Cambio de fase",
  consigna: "Consigna",
  ebullicion: "Ebullición",
  turno: "Turno",
  nivel: "Nivel",
};

/** Turno de la hora de planta (el lote empieza a las 06:00). */
export function turno(t: number) {
  const h = (Math.floor(t / 3600) + 6) % 24;
  return h >= 6 && h < 14 ? "mañana" : h >= 14 && h < 22 ? "tarde" : "noche";
}

const dia = (t: number) => Math.floor((t + 6 * 3600) / 86400) + 1;

/**
 * Barra de tiempo (4.2, 4.3 y 8.1): hora de planta, turno, velocidad, «Hasta el próximo evento», pausa automática,
 * alarmas sin reconocer y la acción de campo en curso. En móvil queda fija arriba.
 */
export function BarraTiempo({
  s, vel, hastaEvento, pausaAuto, setPausaAuto, pausa, cerrarPausa, cambiarVel, correrHastaEvento, irAlarmas,
}: {
  s: State;
  vel: number;
  hastaEvento: boolean;
  pausaAuto: boolean;
  setPausaAuto: (v: boolean) => void;
  pausa: EventoPausa[] | null;
  cerrarPausa: () => void;
  cambiarVel: (v: number) => void;
  correrHastaEvento: () => void;
  irAlarmas: () => void;
}) {
  const sinReconocer = s.alarms.filter((a) => !a.acked).length;
  const altas = s.alarms.filter((a) => !a.acked && a.prio === "alta").length;
  const campo = s.campo[0];
  const parado = vel === 0 && !hastaEvento;
  return (
    <>
    <div className="sticky top-[3.875rem] z-20 -mx-1 rounded-[var(--radius-lg)] border border-line bg-surface/95 px-3 py-2 shadow-[var(--shadow)] backdrop-blur sm:static sm:mx-0 sm:rounded-b-none sm:border-b-0 sm:px-4 sm:pt-3 sm:shadow-none">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="flex items-baseline gap-2">
          <span className="sr-only">Hora de planta</span>
          <span className="font-mono text-2xl font-medium tabular-nums text-ink">{fmtHora(s.t)}</span>
          <span className="text-sm text-muted">
            <span className="hidden sm:inline">día {dia(s.t)}, </span>turno de {turno(s.t)}
          </span>
        </p>
        <div role="group" aria-label="Velocidad del tiempo" className="order-last flex w-full items-center gap-1 sm:order-none sm:w-auto sm:flex-wrap">
          {VELOCIDADES.map((v) => {
            const on = !hastaEvento && vel === v;
            return (
              <button
                key={v}
                type="button"
                aria-pressed={on}
                onClick={() => cambiarVel(v)}
                className={`min-h-9 rounded-[9px] border px-2 text-sm sm:min-w-11 sm:px-2.5 font-medium tabular-nums ${
                  on ? "border-accent bg-accent-soft text-accent" : "border-line-strong bg-surface text-ink hover:border-accent hover:text-accent"
                }`}
              >
                {v === 0 ? "Pausa" : `×${v}`}
              </button>
            );
          })}
          <button
            type="button"
            aria-pressed={hastaEvento}
            onClick={correrHastaEvento}
            className={`min-h-9 whitespace-nowrap rounded-[9px] border px-2 text-sm font-medium sm:px-2.5 ${
              hastaEvento ? "border-accent bg-accent-soft text-accent" : "border-line-strong bg-surface text-ink hover:border-accent hover:text-accent"
            }`}
          >
            <span className="sm:hidden">Al evento</span>
            <span className="hidden sm:inline">Hasta el próximo evento</span>
          </button>
        </div>
        <button
          type="button"
          onClick={irAlarmas}
          className={`ml-auto inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-medium ${
            altas > 0 ? "border-bad bg-bad-soft text-bad" : sinReconocer > 0 ? "border-[var(--color-signal)] bg-signal-soft text-ink" : "border-line bg-soft text-muted"
          }`}
        >
          {sinReconocer === 0 ? <>Sin alarmas<span className="hidden sm:inline"> nuevas</span></> : `${sinReconocer} ${sinReconocer === 1 ? "alarma" : "alarmas"}`}
          <span className="hidden sm:inline">{sinReconocer > 0 ? " sin reconocer" : ""}</span>
        </button>
      </div>
    </div>
    <div className="-mt-4 rounded-[var(--radius-lg)] px-3 pb-2 pt-3 sm:mt-[-1rem] sm:rounded-t-none sm:border sm:border-t-0 sm:border-line sm:bg-surface sm:px-4 sm:pb-3 sm:pt-1 sm:shadow-[var(--shadow)]">
      <label className="flex items-center gap-2 text-sm text-ink">
        <input type="checkbox" checked={pausaAuto} onChange={(e) => setPausaAuto(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
        Pausar en eventos (alarmas, avisos de carga, laboratorio, tiempos de la hoja, turno)
      </label>
      <div className="mt-1 space-y-1 text-sm" aria-live="polite">
        <p className="text-muted">
          {hastaEvento
            ? "Dejando pasar el tiempo hasta el próximo evento (×1200)…"
            : parado
              ? "Tiempo parado."
              : `El tiempo corre a ×${vel}: 1 s de pantalla son ${vel >= 60 ? `${vel / 60} min` : `${vel} s`} de planta.`}
          {campo && (
            <span className="ml-2 text-ink">
              {campo.texto} (hasta las {fmtHora(campo.hasta)}){s.campo.length > 1 ? `; ${s.campo.length - 1} más en cola` : ""}
            </span>
          )}
        </p>
        {pausa && pausa.length > 0 && (
          <div className="flex flex-wrap items-start gap-2 rounded-[var(--radius)] border border-[var(--color-signal)] bg-signal-soft px-3 py-2 text-ink">
            <ul className="min-w-0 flex-1 space-y-0.5">
              {pausa.slice(0, 4).map((p, i) => (
                <li key={i}>
                  <span className="font-medium">Pausa · {TIPO_PAUSA[p.tipo]}</span> <span className="font-mono text-xs">{fmtHora(p.t)}</span>: {p.texto}
                </li>
              ))}
            </ul>
            <button type="button" onClick={cerrarPausa} className="rounded-[8px] border border-current px-2 py-0.5 text-xs font-medium">
              Entendido
            </button>
          </div>
        )}
      </div>
    </div>
    </>
  );
}
