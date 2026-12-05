"use client";

import { useState, type ReactNode } from "react";
import {
  DESTINOS, EQUIPOS, HTS, INSTRUMENTOS, INSTRUMENTOS_LISTA, LAZOS, LINEAS, MOTORES, RECIPIENTES, TOTALIZADORES, VALVULAS,
  VALVULAS_LAZO,
} from "@/sim/reactor/v2/planta";
import { bloqueoMotor, bloqueoValvula, fmt, fmtHora, kgTotal, litros, spEfectiva } from "@/sim/reactor/v2/model";
import type { Comando, Etiqueta, HtId, LazoId, Lazo, LoopMode, Mirilla, MotorId, MuestraSecado, RecipienteId, TotalizadorId, ValvulaId } from "@/sim/reactor/v2/tipos";
import { type Sel, useSim } from "./contexto";
import { capas, estadoMotor, valorTxt } from "./Simbolos";
import { VistaMirilla } from "./Mirilla";

/*
 * Faceplates (paneles de mando) del R-204 v2 (8.3). Cada uno lee el estado y SOLO lo cambia con `mandar`. Si el motor
 * rechaza el mando, el motivo sale en el propio panel. Los mandos tienen texto (Abrir, Cerrar, Arrancar…) y el estado
 * va siempre en palabras.
 */

/* ───────────────────────────── Piezas ───────────────────────────── */

const boton = (on?: boolean, peligro?: boolean) =>
  `inline-flex min-h-9 items-center justify-center rounded-[9px] border px-3 py-1.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-45 ${
    peligro
      ? "border-bad bg-surface text-bad hover:bg-bad-soft"
      : on
        ? "border-accent bg-accent-soft text-accent"
        : "border-line-strong bg-surface text-ink hover:border-accent hover:text-accent"
  }`;

function Fila({ k, children }: { k: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line py-1.5 last:border-b-0">
      <dt className="min-w-0 flex-1 text-sm text-muted">{k}</dt>
      <dd className="max-w-[60%] text-right font-mono text-sm tabular-nums text-ink">{children}</dd>
    </div>
  );
}

function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h4 className="text-sm font-semibold text-ink">{titulo}</h4>
      {children}
    </section>
  );
}

/** Lecturas de un equipo, con su estado en texto si está fuera de límite. */
function Lecturas({ tags }: { tags: string[] }) {
  const { lec, elegir } = useSim();
  const filas = tags.filter((t) => lec[t] && INSTRUMENTOS[t]);
  if (!filas.length) return null;
  return (
    <dl>
      {filas.map((t) => {
        const l = lec[t];
        const def = INSTRUMENTOS[t];
        const malo = l.estado !== "normal";
        return (
          <Fila
            key={t}
            k={
              <button type="button" className="text-left hover:text-accent hover:underline" onClick={() => elegir({ k: "lectura", tag: t })}>
                <span className="font-mono">{t.split(".")[0]}</span>
                <span className="block text-xs">{def.descripcion}</span>
              </button>
            }
          >
            <span className={malo ? "text-bad" : undefined}>
              {valorTxt(l.valor, def.decimales)} {l.unidad}
              {malo && <span className="block font-sans text-xs">{l.estado === "fallo" ? "sin señal" : l.estado === "fuera" ? "fuera de límite" : "en alarma"}</span>}
            </span>
          </Fila>
        );
      })}
    </dl>
  );
}

const tagsDe = (equipo: string) => INSTRUMENTOS_LISTA.filter((i) => i.equipo === equipo && !i.tag.startsWith("SG-")).map((i) => i.tag);

/** Botón que abre el faceplate de otro elemento relacionado. */
function Ir({ sel, children }: { sel: Sel; children: ReactNode }) {
  const { elegir } = useSim();
  return (
    <button type="button" className="rounded-[8px] px-1.5 py-1 text-sm font-medium text-accent hover:bg-accent-soft" onClick={() => elegir(sel)}>
      {children}
    </button>
  );
}

/** Resultado del último mando: «hecho» o el motivo del rechazo. */
function useMando() {
  const { mandar } = useSim();
  const [msg, setMsg] = useState<{ ok: boolean; texto: string } | null>(null);
  const enviar = (c: Comando, ok = "Hecho.") => {
    const r = mandar(c);
    setMsg(r ? { ok: false, texto: r } : { ok: true, texto: ok });
    return r === null;
  };
  const Mensaje = () => (
    <p role="status" className={`min-h-5 text-sm ${msg ? (msg.ok ? "text-muted" : "rounded-[var(--radius)] border border-bad bg-bad-soft px-2 py-1 text-bad") : ""}`}>
      {msg ? (msg.ok ? msg.texto : `No se ha hecho: ${msg.texto}`) : ""}
    </p>
  );
  return { enviar, Mensaje };
}

function Numero({ id, label, value, onChange, unidad, min, max }: {
  id: string; label: string; value: string; onChange: (v: string) => void; unidad?: string; min?: number; max?: number; step?: number | "any";
}) {
  return (
    <label htmlFor={id} className="flex flex-wrap items-center gap-2 text-sm">
      <span className="min-w-24 text-muted">{label}</span>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={value}
        aria-describedby={min !== undefined || max !== undefined ? `${id}-rango` : undefined}
        onChange={(e) => onChange(e.target.value)}
        className="w-28 rounded-[var(--radius)] border border-line-strong bg-surface px-2 py-1.5 font-mono text-sm tabular-nums text-ink"
      />
      {unidad && <span className="text-muted">{unidad}</span>}
      {(min !== undefined || max !== undefined) && (
        <span id={`${id}-rango`} className="sr-only">
          {`de ${min ?? "—"} a ${max ?? "—"}`}
        </span>
      )}
    </label>
  );
}

const num = (v: string) => Number(String(v).replace(",", "."));

/** Últimas acciones del registro que nombran el elemento. */
function Ultimas({ id }: { id: string }) {
  const { s } = useSim();
  const ev = s.eventos.filter((e) => e.texto.includes(id)).slice(-3).reverse();
  if (!ev.length) return null;
  return (
    <Seccion titulo="Últimas acciones">
      <ul className="space-y-0.5 text-sm text-muted">
        {ev.map((e, i) => (
          <li key={i}>
            <span className="font-mono text-xs">{fmtHora(e.t)}</span> {e.texto}
          </li>
        ))}
      </ul>
    </Seccion>
  );
}

/* ───────────────────────────── Válvulas ───────────────────────────── */

function FaceValvula({ id }: { id: ValvulaId }) {
  const { s } = useSim();
  const def = VALVULAS[id];
  const v = s.valvulas[id];
  const { enviar, Mensaje } = useMando();
  const [apertura, setApertura] = useState(String(Math.round(v.cmd)));
  const pendientes = s.campo.filter((a) => a.comando.tipo === "valvula" && a.comando.id === id);
  if (def.tipo === "HV") {
    const opciones = def.reguladora ? [0, 25, 50, 75, 100] : [0, 100];
    return (
      <div className="space-y-4">
        <dl>
          <Fila k="Estado">{def.reguladora ? (v.pos <= 5 ? "cerrada" : `abierta al ${fmt(v.pos, 0)} %`) : v.estado}</Fila>
          <Fila k="Tipo">{def.reguladora ? "manual reguladora" : "manual de bola (0 o 100 %)"}</Fila>
          <Fila k="De / a">{`${def.de} / ${def.a}`}</Fila>
        </dl>
        <Seccion titulo="Ir a campo y dejar en">
          <p className="text-sm text-muted">
            El DCS no la mueve: vas tú a campo. {s.modo === "realista" ? "Tarda 1 min de planta en el modo realista." : "En el modo aprendizaje es al momento."}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {opciones.map((o) => (
              <button key={o} type="button" className={boton(Math.round(v.cmd) === o)} aria-pressed={Math.round(v.cmd) === o} onClick={() => enviar({ tipo: "valvula", id, valor: o }, `Vas a campo a dejar ${id} al ${o} %.`)}>
                {o === 0 ? "Cerrar (0 %)" : o === 100 ? "Abrir (100 %)" : `${o} %`}
              </button>
            ))}
          </div>
          {def.reguladora && (
            <form
              className="flex flex-wrap items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                enviar({ tipo: "valvula", id, valor: num(apertura) }, `Vas a campo a dejar ${id} al ${apertura} %.`);
              }}
            >
              <Numero id={`ap-${id}`} label="Otra apertura" value={apertura} onChange={setApertura} unidad="%" min={0} max={100} step={1} />
              <button type="submit" className={boton()}>
                Ir a campo
              </button>
            </form>
          )}
          {pendientes.length > 0 && (
            <p className="text-sm text-ink">
              En campo: {pendientes.map((p) => `${p.texto.replace("En campo: ", "")} (hasta las ${fmtHora(p.hasta)})`).join("; ")}
            </p>
          )}
          <Mensaje />
        </Seccion>
        {def.notas && <p className="text-sm text-muted">{def.notas}</p>}
        <Ultimas id={id} />
      </div>
    );
  }
  const prevision = v.cmd < 50 ? bloqueoValvula(s, id, 100) : null;
  return (
    <div className="space-y-4">
      <dl>
        <Fila k="Estado">
          <span className={v.estado === "discrepancia" ? "text-bad" : undefined}>{v.estado}</span>
        </Fila>
        <Fila k="Mando del DCS">{v.cmd >= 50 ? "abrir" : "cerrar"}</Fila>
        <Fila k="Posición">{`${fmt(v.pos, 0)} %`}</Fila>
        <Fila k="Final de carrera abierta (ZSO)">{v.pos >= 95 ? "sí" : "no"}</Fila>
        <Fila k="Final de carrera cerrada (ZSC)">{v.pos <= 5 ? "sí" : "no"}</Fila>
        <Fila k="Sin aire de instrumentos">{def.fallo === "FO" ? "abre (FO)" : "cierra (FC)"}</Fila>
        <Fila k="De / a">{`${def.de} / ${def.a}`}</Fila>
      </dl>
      {v.bloqueo && <p className="rounded-[var(--radius)] border border-bad bg-bad-soft px-2 py-1 text-sm text-bad">Forzada: {v.bloqueo}</p>}
      {prevision && <p className="rounded-[var(--radius)] border border-[var(--color-signal)] bg-signal-soft px-2 py-1 text-sm text-ink">Ahora no se puede abrir: {prevision}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={boton(v.cmd >= 50)} aria-pressed={v.cmd >= 50} onClick={() => enviar({ tipo: "valvula", id, valor: 100 }, `Mandado abrir ${id}.`)}>
          Abrir
        </button>
        <button type="button" className={boton(v.cmd < 50)} aria-pressed={v.cmd < 50} onClick={() => enviar({ tipo: "valvula", id, valor: 0 }, `Mandado cerrar ${id}.`)}>
          Cerrar
        </button>
      </div>
      <Mensaje />
      {def.notas && <p className="text-sm text-muted">{def.notas}</p>}
      <Ultimas id={id} />
    </div>
  );
}

/* ───────────────────────────── Motores ───────────────────────────── */

function FaceMotor({ id }: { id: MotorId }) {
  const { s } = useSim();
  const m = s.motores[id];
  const def = MOTORES[id];
  const { enviar, Mensaje } = useMando();
  const [rpm, setRpm] = useState(String(s.inputs.agitSp));
  const prevision = !m.marcha ? bloqueoMotor(s, id) : null;
  const linea = def.linea ? LINEAS[def.linea] : null;
  return (
    <div className="space-y-4">
      <dl>
        <Fila k="Estado">
          <span className={m.disparado || (m.marcha && !m.funciona) ? "text-bad" : undefined}>{estadoMotor(m)}</span>
        </Fila>
        <Fila k="Datos">{def.datos}</Fila>
        {linea && <Fila k="Ruta">{`${linea.de} a ${linea.a}`}</Fila>}
      </dl>
      {prevision && <p className="rounded-[var(--radius)] border border-[var(--color-signal)] bg-signal-soft px-2 py-1 text-sm text-ink">Ahora no arranca: {prevision}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={boton(m.marcha)} aria-pressed={m.marcha} onClick={() => enviar({ tipo: "motor", id, marcha: true }, `Mandado arrancar ${id}.`)}>
          Arrancar
        </button>
        <button type="button" className={boton(!m.marcha)} aria-pressed={!m.marcha} onClick={() => enviar({ tipo: "motor", id, marcha: false }, `Mandado parar ${id}.`)}>
          Parar
        </button>
        {m.disparado && (
          <button type="button" className={boton()} onClick={() => enviar({ tipo: "rearme", id }, `${id} rearmado. Vuelve a arrancarlo si toca.`)}>
            Rearmar
          </button>
        )}
      </div>
      {id === "M-204" && (
        <Seccion titulo="Velocidad del agitador">
          <form
            className="flex flex-wrap items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              enviar({ tipo: "agitador", sp: num(rpm) }, `Consigna del agitador: ${rpm} rpm.`);
            }}
          >
            <Numero id="rpm-m204" label="Consigna" value={rpm} onChange={setRpm} unidad="rpm" min={0} max={120} step={1} />
            <button type="submit" className={boton()}>
              Poner consigna
            </button>
          </form>
          <Lecturas tags={["SI-204", "JI-204", "LI-204S"]} />
          <button type="button" className={boton()} onClick={() => enviar({ tipo: "campo", accion: "rellenarBarrera" }, "Vas a campo a rellenar el líquido de barrera.")}>
            Rellenar el líquido de barrera (campo)
          </button>
        </Seccion>
      )}
      {id === "P-205" && (
        <p className="flex flex-wrap gap-1 text-sm">
          <Ir sel={{ k: "lazo", id: "FIC-205" }}>Caudal FIC-205</Ir>
          <Ir sel={{ k: "totalizador", id: "FQ-205" }}>Totalizador FQ-205</Ir>
        </p>
      )}
      {(id === "P-204J" || id === "P-204JB") && <Ir sel={{ k: "tcu" }}>Unidad de la camisa (TCU)</Ir>}
      {id === "M-210" && (
        <>
          <MandoPalas />
          <Lecturas tags={["SI-210", "II-210", "ZI-210"]} />
          <Ir sel={{ k: "recipiente", id: "FN-210" }}>Filtro-secador FN-210</Ir>
        </>
      )}
      {id === "M-215" && (
        <>
          <MandoCentrifuga />
          <Ir sel={{ k: "recipiente", id: "C-215" }}>Centrífuga C-215</Ir>
        </>
      )}
      {id === "P-211" && (
        <p className="flex flex-wrap gap-1 text-sm">
          <Ir sel={{ k: "valvula", id: "XV-210P" }}>XV-210P (vacío)</Ir>
          <Ir sel={{ k: "equipo", id: "E-210" }}>Condensador E-210</Ir>
          <Ir sel={{ k: "recipiente", id: "D-210" }}>Receptor D-210</Ir>
        </p>
      )}
      <Mensaje />
      <Ultimas id={id} />
    </div>
  );
}

/* ───────────────────────────── Lazos ───────────────────────────── */

const MODO_TXT: Record<LoopMode, string> = { MAN: "Manual", AUTO: "Automático", CAS: "Cascada" };

function FaceLazo({ id }: { id: LazoId }) {
  const { s, lec } = useSim();
  const lz = s.inputs.lazos[id];
  const def = LAZOS[id];
  const { enviar, Mensaje } = useMando();
  const vacio = id === "PIC-204" && lz.pModo === "vacio";
  const unidad = id === "PIC-204" ? (vacio ? "mbar abs" : "bar g") : def.unidad;
  const dec = id === "PIC-204" ? (vacio ? 0 : 2) : id === "FIC-205" ? 0 : 1;
  const [sp, setSp] = useState(String(lz.sp));
  const [out, setOut] = useState(String(lz.out));
  const [rDest, setRDest] = useState(String(lz.rampa?.destino ?? lz.sp));
  const [rVel, setRVel] = useState(String(lz.rampa?.porHora ?? 16));
  const [lim, setLim] = useState(String(lz.limiteDT ?? 50));
  const cambiar = (c: Partial<Lazo>, ok: string) => enviar({ tipo: "lazo", id, cambios: c }, ok);
  const pv = vacio ? lec["PI-204.abs"] : lec[def.pv];
  const llegada = lz.rampa ? s.t + (Math.abs(lz.rampa.destino - lz.sp) / lz.rampa.porHora) * 3600 : null;
  const salidas = (Object.keys(VALVULAS_LAZO) as (keyof typeof VALVULAS_LAZO)[]).filter((v) => VALVULAS_LAZO[v].lazo === id);
  return (
    <div className="space-y-4">
      <dl>
        <Fila k="Estado">{lz.on ? "en servicio" : "fuera de servicio"}</Fila>
        <Fila k="Modo">{MODO_TXT[lz.modo]}</Fila>
        <Fila k={`Medida (${def.pv}${vacio ? ".abs" : ""})`}>{pv ? `${valorTxt(pv.valor, dec)} ${pv.unidad}` : "—"}</Fila>
        <Fila k="Consigna">{`${fmt(lz.sp, dec)} ${unidad}`}</Fila>
        {id === "TIC-204J" && lz.modo === "CAS" && <Fila k="Consigna que le da TIC-204">{`${fmt(spEfectiva(s, id), 1)} °C`}</Fila>}
        <Fila k="Salida">{`${fmt(lz.out, 0)} %`}</Fila>
        {salidas.map((v) => (
          <Fila key={v} k={`${v} (${VALVULAS_LAZO[v].descripcion.toLowerCase()})`}>{`${fmt(s.valvulasLazo[v], 0)} %`}</Fila>
        ))}
        {lz.rampa && llegada !== null && <Fila k="Rampa">{`a ${fmt(lz.rampa.destino, dec)} ${unidad}, ${fmt(lz.rampa.porHora, 1)} por hora; llega a las ${fmtHora(llegada)}`}</Fila>}
      </dl>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Modo del lazo">
        {def.modos.map((m) => (
          <button key={m} type="button" className={boton(lz.modo === m)} aria-pressed={lz.modo === m} onClick={() => cambiar({ modo: m }, `${id} en ${MODO_TXT[m].toLowerCase()}.`)}>
            {MODO_TXT[m]}
          </button>
        ))}
        {id !== "TIC-204J" && (
          <button type="button" className={boton()} onClick={() => cambiar({ on: !lz.on }, lz.on ? `${id} fuera de servicio.` : `${id} en servicio.`)}>
            {lz.on ? "Sacar de servicio" : "Poner en servicio"}
          </button>
        )}
      </div>
      {id === "PIC-204" && (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Modo de presión">
          <button type="button" className={boton(!vacio)} aria-pressed={!vacio} onClick={() => cambiar({ pModo: "presion", sp: 0.05 }, "PIC-204 en presión con consigna 0,05 bar g; cámbiala si la hoja dice otra.")}>
            Presión (N₂ y venteo)
          </button>
          <button type="button" className={boton(vacio)} aria-pressed={vacio} onClick={() => cambiar({ pModo: "vacio", sp: 400 }, "PIC-204 en vacío con consigna 400 mbar abs; cámbiala si la hoja dice otra.")}>
            Vacío (PV-204P)
          </button>
        </div>
      )}
      {!(id === "TIC-204J" && lz.modo === "CAS") && (
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            cambiar({ sp: num(sp) }, `Consigna de ${id}: ${sp} ${unidad}.`);
          }}
        >
          <Numero id={`sp-${id}`} label="Consigna" value={sp} onChange={setSp} unidad={unidad} />
          <button type="submit" className={boton()}>
            Poner consigna
          </button>
        </form>
      )}
      {lz.modo === "MAN" && (
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            cambiar({ out: num(out) }, `Salida de ${id}: ${out} %.`);
          }}
        >
          <Numero id={`out-${id}`} label="Salida" value={out} onChange={setOut} unidad="%" min={def.outRango[0]} max={def.outRango[1]} />
          <button type="submit" className={boton()}>
            Poner salida
          </button>
        </form>
      )}
      {id === "TIC-204" && (
        <>
          <Seccion titulo="Rampa de consigna">
            <form
              className="space-y-2"
              onSubmit={(e) => {
                e.preventDefault();
                cambiar({ rampa: { destino: num(rDest), porHora: num(rVel) } }, `Rampa a ${rDest} °C a ${rVel} °C/h.`);
              }}
            >
              <Numero id="rampa-dest" label="Hasta" value={rDest} onChange={setRDest} unidad="°C" />
              <Numero id="rampa-vel" label="Velocidad" value={rVel} onChange={setRVel} unidad="°C/h" min={0.1} />
              <div className="flex flex-wrap gap-2">
                <button type="submit" className={boton()}>
                  Empezar la rampa
                </button>
                {lz.rampa && (
                  <button type="button" className={boton()} onClick={() => cambiar({ rampa: null }, "Rampa quitada.")}>
                    Quitar la rampa
                  </button>
                )}
              </div>
            </form>
          </Seccion>
          <Seccion titulo="Límite camisa-masa y sonda">
            <form
              className="flex flex-wrap items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                cambiar({ limiteDT: num(lim) }, `Límite camisa-masa: ${lim} °C.`);
              }}
            >
              <Numero id="lim-dt" label="Límite ΔT" value={lim} onChange={setLim} unidad="°C" min={5} max={50} />
              <button type="submit" className={boton()}>
                Poner límite
              </button>
            </form>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Sonda que usa el control">
              {(["A", "B"] as const).map((x) => (
                <button key={x} type="button" className={boton(s.inputs.sondaControl === x)} aria-pressed={s.inputs.sondaControl === x} onClick={() => enviar({ tipo: "sonda", valor: x }, `TIC-204 usa la sonda TI-204${x}.`)}>
                  Sonda TI-204{x}
                </button>
              ))}
            </div>
            <Lecturas tags={["TI-204A", "TI-204B", "TDI-204"]} />
          </Seccion>
        </>
      )}
      {id === "PIC-204" && s.registros.ciclos.length > 0 && (
        <Seccion titulo="Ciclos de inertización">
          <ol className="list-decimal space-y-0.5 pl-5 text-sm">
            {s.registros.ciclos.map((c, i) => (
              <li key={i} className="font-mono tabular-nums">{`${fmt(c.pMin, 0)} a ${fmt(c.pMax, 0)} mbar abs`}</li>
            ))}
          </ol>
        </Seccion>
      )}
      {id === "TIC-204J" && <Ir sel={{ k: "tcu" }}>Unidad de la camisa (TCU)</Ir>}
      {id === "FIC-205" && <Ir sel={{ k: "totalizador", id: "FQ-205" }}>Totalizador FQ-205</Ir>}
      <Mensaje />
      <p className="text-sm text-muted">{def.descripcion}</p>
    </div>
  );
}

/* ───────────────────────────── TCU ───────────────────────────── */

function FaceTcu() {
  const { s } = useSim();
  const { enviar, Mensaje } = useMando();
  const tcu = s.r.tcu;
  const cambiando = tcu.cambiandoHasta !== null && tcu.cambiandoHasta > s.t;
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">Unidad monofluido: una bomba mueve el fluido térmico por la camisa y tres intercambiadores lo calientan o enfrían según la salida de TIC-204J (rango partido).</p>
      <dl>
        <Fila k="Salida del rango partido">{`${fmt(tcu.u, 0)} %`}</Fila>
        <Fila k="E-204H vapor, TV-204H">{`${fmt(s.valvulasLazo["TV-204H"], 0)} %`}</Fila>
        <Fila k="E-204W agua de torre, TV-204W">{`${fmt(s.valvulasLazo["TV-204W"], 0)} %`}</Fila>
        <Fila k="E-204G glicol, TV-204G">{`${fmt(s.valvulasLazo["TV-204G"], 0)} %`}</Fila>
        <Fila k="Medio de frío">{tcu.medio === "agua" ? "agua de torre" : "glicol"}</Fila>
        {cambiando && <Fila k="Cambio de medio">{`hasta las ${fmtHora(tcu.cambiandoHasta!)}`}</Fila>}
        <Fila k="P-204J">{estadoMotor(s.motores["P-204J"])}</Fila>
        <Fila k="P-204JB (reserva)">{estadoMotor(s.motores["P-204JB"])}</Fila>
      </dl>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Medio de frío">
        <button type="button" className={boton(s.inputs.frio === "agua")} aria-pressed={s.inputs.frio === "agua"} onClick={() => enviar({ tipo: "frio", valor: "agua" }, "Frío con agua de torre.")}>
          Frío con agua de torre
        </button>
        <button type="button" className={boton(s.inputs.frio === "glicol")} aria-pressed={s.inputs.frio === "glicol"} onClick={() => enviar({ tipo: "frio", valor: "glicol" }, "Frío con glicol (el cambio tarda 3 min).")}>
          Frío con glicol
        </button>
      </div>
      <Lecturas tags={["FI-204J", "TI-204JE", "TI-204JS", "TI-204J", "LI-204J", "QI-204"]} />
      <p className="flex flex-wrap gap-1 text-sm">
        <Ir sel={{ k: "lazo", id: "TIC-204J" }}>Lazo TIC-204J</Ir>
        <Ir sel={{ k: "lazo", id: "TIC-204" }}>Lazo TIC-204</Ir>
        <Ir sel={{ k: "motor", id: "P-204J" }}>Bomba P-204J</Ir>
        <Ir sel={{ k: "motor", id: "P-204JB" }}>Bomba P-204JB</Ir>
      </p>
      <Mensaje />
    </div>
  );
}

/* ───────────────────────────── Totalizadores ───────────────────────────── */

function PanelTotalizador({ id }: { id: TotalizadorId }) {
  const { s } = useSim();
  const def = TOTALIZADORES[id];
  const p = s.inputs.presel[id];
  const tot = id === "FQ-205" ? s.bIndicado : s.totales[id];
  const { enviar, Mensaje } = useMando();
  const [kg, setKg] = useState(String(p.kg || def.objetivoHoja));
  const [extra, setExtra] = useState(String(def.corta ? p.anticipo : p.preaviso));
  const avisos = s.alarms.filter((a) => def.aviso && (a.id === `WAP-${def.aviso}` || a.id === `WAH-${def.aviso}`) && a.active);
  const faltan = p.kg > 0 ? p.kg - tot : null;
  return (
    <div className="space-y-3">
      <dl>
        <Fila k={`Total ${id}`}>{`${fmt(tot, id === "FQ-205" ? 1 : 0)} kg`}</Fila>
        <Fila k={def.corta ? "Preselección" : "Cantidad objetivo"}>{p.kg > 0 ? `${fmt(p.kg, 0)} kg` : "sin poner"}</Fila>
        {faltan !== null && <Fila k="Faltan">{`${fmt(Math.max(0, faltan), 0)} kg${faltan < 0 ? ` (te has pasado ${fmt(-faltan, 0)} kg)` : ""}`}</Fila>}
        <Fila k={def.corta ? "Anticipo de corte" : "Preaviso"}>{`${fmt(def.corta ? p.anticipo : p.preaviso, 1)} kg`}</Fila>
        <Fila k="La hoja pide">{`${fmt(def.objetivoHoja, 0)} kg`}</Fila>
      </dl>
      <p className={`rounded-[var(--radius)] px-2 py-1 text-sm ${def.corta ? "bg-soft text-ink" : "border border-[var(--color-signal)] bg-signal-soft text-ink"}`}>
        {def.corta
          ? `Al llegar a la preselección (menos el anticipo) el DCS para P-205 y cierra ${def.valvula}.`
          : `Solo avisa: WAP a falta del preaviso y WAH al llegar. ${def.valvula} la cierras tú; si no, la carga sigue.`}
      </p>
      {avisos.map((a) => (
        <p key={a.id} className="text-sm font-medium text-ink">
          Aviso activo: {a.text}
        </p>
      ))}
      <form
        className="space-y-2"
        onSubmit={(e) => {
          e.preventDefault();
          enviar(
            def.corta ? { tipo: "preseleccion", id, kg: num(kg), anticipo: num(extra) } : { tipo: "preseleccion", id, kg: num(kg), preaviso: num(extra) },
            `${id}: ${def.corta ? "preselección" : "cantidad objetivo"} ${kg} kg.`,
          );
        }}
      >
        <Numero id={`kg-${id}`} label={def.corta ? "Preselección" : "Objetivo"} value={kg} onChange={setKg} unidad="kg" min={0} />
        <Numero id={`ex-${id}`} label={def.corta ? "Anticipo" : "Preaviso"} value={extra} onChange={setExtra} unidad="kg" min={0} />
        <div className="flex flex-wrap gap-2">
          <button type="submit" className={boton()}>
            {def.corta ? "Poner preselección" : "Poner objetivo"}
          </button>
          <button type="button" className={boton()} onClick={() => enviar({ tipo: "totalizadorACero", id }, `${id} a cero.`)}>
            Poner a cero
          </button>
        </div>
      </form>
      <Mensaje />
      <p className="flex flex-wrap gap-1 text-sm">
        <Ir sel={{ k: "valvula", id: def.valvula }}>Válvula {def.valvula}</Ir>
        <Ir sel={{ k: "recipiente", id: def.recipiente }}>Tanque {def.recipiente}</Ir>
      </p>
    </div>
  );
}

/* ───────────────────────────── Recipientes ───────────────────────────── */

const TOT_DE_HT: Record<HtId | "HT-205", TotalizadorId[]> = {
  "HT-211": ["WQ-211"],
  "HT-212": ["WQ-212A", "WQ-212"],
  "HT-213": ["WQ-213"],
  "HT-214": ["WQ-214"],
  "HT-205": ["FQ-205"],
};

const NOMBRE_CAPA = { organica: "orgánica", acuosa: "acuosa", banda: "mezcla turbia", intermedia: "capa intermedia", suspension: "suspensión" } as const;

function FaceRecipiente({ id }: { id: RecipienteId }) {
  const { s, flu } = useSim();
  const def = RECIPIENTES[id];
  const r = s.recipientes[id];
  const { enviar, Mensaje } = useMando();
  const vol = litros(r.m);
  const esHT = (HTS as string[]).includes(id) || id === "HT-205";
  const lista = capas(s, id);
  const receptor = id === "C-215" || id === "FN-210" ? s.receptores[id] : null;
  const fases = id === "R-204" || id === "S-206" ? s.fases[id] : null;
  const n2Linea = esHT && id !== "HT-205" ? flu[`N2-${id.replace("-", "")}` as "N2-HT211"] : null;
  const [paro, setParo] = useState(false);
  const [semilla, setSemilla] = useState("3");
  return (
    <div className="space-y-4">
      <dl>
        {!receptor && (
          <>
            <Fila k="Contenido">{`${fmt(kgTotal(r.m), 0)} kg · ${fmt(vol, 0)} L`}</Fila>
            <Fila k="Nivel">{`${fmt(Math.min(100, (vol / def.capacidadL) * 100), 1)} % de ${fmt(def.capacidadL, 0)} L`}</Fila>
            <Fila k="Temperatura">{`${fmt(r.T, 1)} °C`}</Fila>
          </>
        )}
        {lista.length > 1 && <Fila k="Fases (de abajo arriba)">{lista.map((c) => `${NOMBRE_CAPA[c.tipo]} ${fmt(c.L, 0)} L`).join(" · ")}</Fila>}
        {fases && lista.length > 1 && (
          <Fila k="Reposo">{fases.reposoDesde !== null ? `desde las ${fmtHora(fases.reposoDesde)} (${fmt((s.t - fases.reposoDesde) / 60, 0)} min)` : "mezclado"}</Fila>
        )}
        {receptor && (
          <>
            <Fila k="Estado">{receptor.listo ? DESTINOS[id as "C-215"].listo : DESTINOS[id as "C-215"].noListo}</Fila>
            <Fila k="Torta estimada">{`${fmt(receptor.mTorta, 0)} kg`}</Fila>
            <Fila k="Líquido">{`${fmt(receptor.liquido, 0)} L`}</Fila>
            <Fila k="Destino de la hoja">{s.destinoHoja === id ? "este" : DESTINOS[s.destinoHoja].nombre}</Fila>
          </>
        )}
        <Fila k="Material">{def.material}</Fila>
      </dl>
      {def.contenido && (
        <p className="rounded-[var(--radius)] border border-line bg-soft px-2 py-1 text-sm text-ink">
          <span className="font-medium">Etiqueta del contenido: </span>
          {def.contenido}
        </p>
      )}
      {n2Linea !== null && (
        <p className="text-sm text-ink">
          Manta de N₂ ({def.mantaN2 !== undefined ? `${fmt(def.mantaN2, 2)} bar g` : "—"}): {n2Linea.activo ? `entra nitrógeno por el regulador (${n2Linea.texto})` : "estable, sin caudal"}.
        </p>
      )}
      <Lecturas tags={tagsDe(id)} />
      {esHT &&
        TOT_DE_HT[id as HtId].map((t) => (
          <Seccion key={t} titulo={`Totalizador ${t}`}>
            <PanelTotalizador id={t} />
          </Seccion>
        ))}
      {id === "R-204" && (
        <>
          <Seccion titulo="Etiqueta de estado del equipo">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Etiqueta del R-204">
              {(["Limpio", "En uso", "Sucio"] as Etiqueta[]).map((e) => (
                <button
                  key={e}
                  type="button"
                  className={boton(s.inputs.etiqueta === e)}
                  aria-pressed={s.inputs.etiqueta === e}
                  onClick={() => enviar({ tipo: "etiqueta", valor: e }, `Etiqueta: ${e}.`)}
                >
                  {e}
                </button>
              ))}
            </div>
          </Seccion>
          <p className="flex flex-wrap gap-1 text-sm">
            <Ir sel={{ k: "motor", id: "M-204" }}>Agitador M-204</Ir>
            <Ir sel={{ k: "lazo", id: "TIC-204" }}>TIC-204</Ir>
            <Ir sel={{ k: "lazo", id: "PIC-204" }}>PIC-204</Ir>
            <Ir sel={{ k: "tcu" }}>Camisa (TCU)</Ir>
            <Ir sel={{ k: "mirilla", id: "SG-204" }}>Mirilla SG-204</Ir>
          </p>
          <Seccion titulo="Siembra por la tolva SH-204 (campo)">
            <form
              className="flex flex-wrap items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                enviar({ tipo: "campo", accion: "sembrar", kg: num(semilla) }, s.modo === "realista" ? `Vas a campo a sembrar ${semilla} kg (1 min de planta).` : `Sembrados ${semilla} kg.`);
              }}
            >
              <Numero id="kg-semilla" label="Semilla" value={semilla} onChange={setSemilla} unidad="kg" min={0} max={5} step={0.1} />
              <button type="submit" className={boton()}>
                Sembrar
              </button>
            </form>
            <p className="text-sm text-muted">Lote de semilla AX22-SM-0101 (ficticio), en la etiqueta del saco. Hasta 5 kg por la esclusa con barrido de N₂.</p>
          </Seccion>
          <Seccion titulo="Paro de emergencia (I-10)">
            {s.r.paroEmergencia ? (
              <button type="button" className={boton()} onClick={() => enviar({ tipo: "rearme", id: "I-10" }, "Paro de emergencia rearmado.")}>
                Rearmar el paro de emergencia
              </button>
            ) : paro ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-ink">Para B, cierra las entradas, calor a 0 y frío al máximo. ¿Seguro?</span>
                <button type="button" className={boton(false, true)} onClick={() => (setParo(false), enviar({ tipo: "paroEmergencia" }, "Paro de emergencia activado."))}>
                  Sí, parar
                </button>
                <button type="button" className={boton()} onClick={() => setParo(false)}>
                  No
                </button>
              </div>
            ) : (
              <button type="button" className={boton(false, true)} onClick={() => setParo(true)}>
                Paro de emergencia
              </button>
            )}
          </Seccion>
        </>
      )}
      {id === "FN-210" && <PanelFN />}
      {id === "C-215" && <PanelC215 />}
      {id === "S-206" && (
        <p className="flex flex-wrap gap-1 text-sm">
          <Ir sel={{ k: "mirilla", id: "SG-206" }}>Mirar la bola (SG-206)</Ir>
          <Ir sel={{ k: "valvula", id: "XV-206F" }}>XV-206F</Ir>
          <Ir sel={{ k: "motor", id: "P-208" }}>P-208</Ir>
        </p>
      )}
      {id === "S-204" && (
        <dl>
          <Fila k="Agua purgada en el lote">{`${fmt((s.registros as { kgAguaPurgada?: number }).kgAguaPurgada ?? 0, 1)} kg`}</Fila>
          <Fila k="Agua llegó al rebose">{s.registros.reboseS204 ? "sí (volvió al reactor)" : "no"}</Fila>
        </dl>
      )}
      {id === "S-204" && (
        <p className="flex flex-wrap gap-1 text-sm">
          <Ir sel={{ k: "valvula", id: "XV-204SP" }}>XV-204SP (entrada)</Ir>
          <Ir sel={{ k: "valvula", id: "XV-204S" }}>XV-204S (purga)</Ir>
          <Ir sel={{ k: "mirilla", id: "SG-204S" }}>Mirar la bola</Ir>
        </p>
      )}
      {id === "D-204" && (
        <>
          <dl>
            <Fila k="Destilado recogido en el lote">{`${fmt((s.registros as { volDestilado?: number }).volDestilado ?? 0, 0)} L`}</Fila>
            <Fila k="Arrastre de producto por espuma">{`${fmt(s.registros.arrastreEspuma, 1)} kg AX-22`}</Fila>
          </dl>
          <p className="text-sm text-muted">Por encima del 85 % no deja abrir XV-204D (P-4); al 95 % el condensado pasa solo a reflujo (I-07).</p>
          <p className="flex flex-wrap gap-1 text-sm">
            <Ir sel={{ k: "valvula", id: "XV-204D" }}>XV-204D (entrada)</Ir>
            <Ir sel={{ k: "valvula", id: "XV-204R" }}>XV-204R (vaciado)</Ir>
            <Ir sel={{ k: "motor", id: "P-209" }}>P-209</Ir>
          </p>
        </>
      )}
      {id === "R-204" && (
        <dl>
          <Fila k="Ebullición">{s.r.hirviendo ? "hierve" : "no hierve"}</Fila>
          <Fila k="Espuma">{s.r.espuma ? "sí, sobre la superficie" : "no"}</Fila>
          <Fila k="Cristales">
            {s.r.cristal.nucleacion === "no"
              ? "sin cristales"
              : `${s.r.cristal.nucleacion === "siembra" ? "nacidos de la siembra" : "nucleación espontánea"}${s.r.cristal.sembrado !== null ? `, sembrado a las ${fmtHora(s.r.cristal.sembrado)}` : ""}`}
          </Fila>
          {s.r.cristal.nucleacion !== "no" && <Fila k="Finos (índice 0 a 1)">{fmt(s.r.cristal.finos, 2)}</Fila>}
          {s.r.cristal.costra > 0.05 && <Fila k="Costra en la pared">{`${fmt(s.r.cristal.costra, 1)} kg`}</Fila>}
        </dl>
      )}
      {id === "S-204" && (
        <Seccion titulo="Purga del agua (XV-204S)">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Modo de la purga de S-204">
            {(["MAN", "AUTO"] as const).map((m) => (
              <button key={m} type="button" className={boton(s.inputs.purgaS204 === m)} aria-pressed={s.inputs.purgaS204 === m} onClick={() => enviar({ tipo: "purgaS204", valor: m }, `Purga de S-204 en ${m === "MAN" ? "manual" : "automático"}.`)}>
                {m === "MAN" ? "Manual" : "Automática (40 L / 5 L)"}
              </button>
            ))}
          </div>
          {s.registros.purgasS204.length > 0 && (
            <ul className="text-sm text-muted">
              {s.registros.purgasS204.map((p, i) => (
                <li key={i}>
                  <span className="font-mono">{fmtHora(p.t)}</span> {fmt(p.kg, 1)} kg
                </li>
              ))}
            </ul>
          )}
        </Seccion>
      )}
      <Mensaje />
    </div>
  );
}

/* ───────────────────────────── Otros ───────────────────────────── */

function FaceLectura({ tag }: { tag: string }) {
  const { lec } = useSim();
  const def = INSTRUMENTOS[tag];
  const l = lec[tag];
  if (!def || !l) return <p className="text-sm text-muted">Sin datos.</p>;
  return (
    <div className="space-y-3">
      <p className="font-mono text-3xl tabular-nums text-ink">
        {valorTxt(l.valor, def.decimales)} <span className="text-base text-muted">{l.unidad}</span>
      </p>
      {l.estado !== "normal" && <p className="text-sm font-medium text-bad">{l.estado === "fallo" ? "Sin señal o fuera del rango del transmisor" : l.estado === "fuera" ? "Fuera de límite" : "En alarma"}</p>}
      <dl>
        <Fila k="Equipo">{def.equipo}</Fila>
        {def.rango && <Fila k="Rango del transmisor">{`${fmt(def.rango[0], 0)} a ${fmt(def.rango[1], 0)} ${def.unidad}`}</Fila>}
        {def.limites?.bajo !== undefined && <Fila k="Límite bajo">{`${fmt(def.limites.bajo, def.decimales)} ${def.unidad}`}</Fila>}
        {def.limites?.alto !== undefined && <Fila k="Límite alto">{`${fmt(def.limites.alto, def.decimales)} ${def.unidad}`}</Fila>}
      </dl>
    </div>
  );
}

function FaceEquipo({ id }: { id: string }) {
  const def = EQUIPOS.find((e) => e.id === id);
  return (
    <div className="space-y-3">
      {def && <p className="text-sm text-muted">{def.datos}</p>}
      <Lecturas tags={tagsDe(id)} />
      {id === "TCU-210" && <MandoCamisaFN />}
      {id === "WI-210E" && <PanelBascula />}
      {id === "E-210" && (
        <p className="flex flex-wrap gap-1 text-sm">
          <Ir sel={{ k: "recipiente", id: "D-210" }}>Receptor D-210</Ir>
          <Ir sel={{ k: "motor", id: "P-211" }}>Bomba de vacío P-211</Ir>
        </p>
      )}
    </div>
  );
}

/* ───────────────────────────── Aislamiento y secado (apartado 14) ───────────────────────────── */

/** Consigna de la camisa del FN-210 (TIC-210, de 5 a 90 °C). */
function MandoCamisaFN() {
  const { s } = useSim();
  const { enviar, Mensaje } = useMando();
  const [sp, setSp] = useState(String(Math.round(s.fn.spCamisa)));
  return (
    <Seccion titulo="Camisa del FN-210 (TIC-210)">
      <dl>
        <Fila k="Consigna">{`${fmt(s.fn.spCamisa, 1)} °C`}</Fila>
        <Fila k="Camisa TI-210J">{`${fmt(s.fn.tj, 1)} °C`}</Fila>
      </dl>
      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          enviar({ tipo: "camisaFN", sp: num(sp) }, `Consigna de la camisa del FN-210: ${sp} °C.`);
        }}
      >
        <Numero id="sp-tic210" label="Consigna" value={sp} onChange={setSp} unidad="°C" min={5} max={90} step={1} />
        <button type="submit" className={boton()}>
          Poner consigna
        </button>
      </form>
      <p className="text-sm text-muted">La camisa sigue la consigna poco a poco (constante de unos 10 min).</p>
      <Mensaje />
    </Seccion>
  );
}

/** Altura de las palas de M-210: 100 % arriba (fuera de la torta), 0 % sobre la placa. Suben y bajan a 1 %/s. */
function MandoPalas() {
  const { s } = useSim();
  const { enviar, Mensaje } = useMando();
  const [alt, setAlt] = useState(String(Math.round(s.fn.alturaSp)));
  const mover = (a: number) => enviar({ tipo: "palasFN", altura: a }, `Palas de M-210 hacia el ${fmt(a, 0)} %.`);
  const enMarcha = Math.abs(s.fn.altura - s.fn.alturaSp) > 0.5;
  return (
    <Seccion titulo="Altura de las palas (M-210)">
      <dl>
        <Fila k="Altura ZI-210">{`${fmt(s.fn.altura, 0)} %`}</Fila>
        <Fila k="Pedida">{`${fmt(s.fn.alturaSp, 0)} %${enMarcha ? (s.fn.alturaSp > s.fn.altura ? ", subiendo" : ", bajando") : ""}`}</Fila>
      </dl>
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            [100, "Arriba (100 %)"],
            [50, "A media altura (50 %)"],
            [0, "Abajo, sobre la placa (0 %)"],
          ] as const
        ).map(([a, t]) => (
          <button key={a} type="button" className={boton(Math.round(s.fn.alturaSp) === a)} aria-pressed={Math.round(s.fn.alturaSp) === a} onClick={() => mover(a)}>
            {t}
          </button>
        ))}
      </div>
      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          mover(num(alt));
        }}
      >
        <Numero id="alt-m210" label="Otra altura" value={alt} onChange={setAlt} unidad="%" min={0} max={100} step={1} />
        <button type="submit" className={boton()}>
          Mover las palas
        </button>
      </form>
      <p className="text-sm text-muted">Con la torta aún pastosa, las palas abajo hacen bolas y suben la intensidad (II-210): bájalas poco a poco.</p>
      <Mensaje />
    </Seccion>
  );
}

/** Velocidad de la cesta de C-215 (SIC-215) y rasqueta. */
function MandoCentrifuga() {
  const { s } = useSim();
  const { enviar, Mensaje } = useMando();
  const [sp, setSp] = useState(String(Math.round(s.cf.sp)));
  const rasqueteando = s.cf.rasqueteoHasta !== null && s.cf.rasqueteoHasta > s.t;
  const velocidad = (v: number, t: string) => enviar({ tipo: "centrifuga", sp: v }, `Consigna de C-215: ${v} rpm (${t}).`);
  return (
    <Seccion titulo="Velocidad de la cesta (SIC-215)">
      <dl>
        <Fila k="Giro SI-215">{`${fmt(s.cf.rpm, 0)} rpm`}</Fila>
        <Fila k="Consigna">{`${fmt(s.cf.sp, 0)} rpm`}</Fila>
        <Fila k="Rasqueta">{rasqueteando ? `cortando la torta hasta las ${fmtHora(s.cf.rasqueteoHasta!)}` : "parada"}</Fila>
      </dl>
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            [800, "Cargar (800 rpm)"],
            [1000, "Escurrir (1000 rpm)"],
            [60, "Rasquetear (60 rpm)"],
            [0, "Parar (0 rpm)"],
          ] as const
        ).map(([v, t]) => (
          <button key={v} type="button" className={boton(Math.round(s.cf.sp) === v)} aria-pressed={Math.round(s.cf.sp) === v} onClick={() => velocidad(v, t)}>
            {t}
          </button>
        ))}
      </div>
      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          velocidad(num(sp), "a mano");
        }}
      >
        <Numero id="sp-sic215" label="Otra consigna" value={sp} onChange={setSp} unidad="rpm" min={0} max={1200} step={10} />
        <button type="submit" className={boton()}>
          Poner consigna
        </button>
      </form>
      <button type="button" className={boton()} disabled={rasqueteando} onClick={() => enviar({ tipo: "rasquetear" }, "Ciclo de rasqueta en marcha (2 min): la torta cae por XV-215D al FN-210.")}>
        Rasquetear la cesta
      </button>
      <p className="text-sm text-muted">La rasqueta solo corta con la cesta a 100 rpm o menos y XV-215D abierta (P-10).</p>
      <Mensaje />
    </Seccion>
  );
}

type Lod = Extract<MuestraSecado, { que: "lod" }>;

/** Muestras del secado: LOD (resultado a los 20 min) y la del producto envasado para Calidad. */
function MuestrasSecado() {
  const { s } = useSim();
  const { enviar, Mensaje } = useMando();
  const lista = s.muestrasSecado;
  return (
    <Seccion titulo="Muestras del secado">
      <div className="flex flex-wrap gap-1.5">
        <button type="button" className={boton()} onClick={() => enviar({ tipo: "campo", accion: "muestraSecado", que: "lod" }, s.modo === "realista" ? "Vas a campo a sacar la muestra de LOD (1 min de planta)." : "Muestra de LOD al laboratorio.")}>
          Sacar muestra de LOD (campo)
        </button>
        <button type="button" className={boton()} onClick={() => enviar({ tipo: "campo", accion: "muestraSecado", que: "qc" }, "Muestra del producto envasado para Calidad.")}>
          Muestra para Calidad (campo)
        </button>
      </div>
      {lista.length > 0 ? (
        <ul className="space-y-0.5 text-sm text-ink">
          {lista.map((m, i) => (
            <li key={i}>
              <span className="font-mono">{fmtHora(m.t)}</span>{" "}
              {m.que === "lod"
                ? m.ready <= s.t
                  ? `LOD: ${fmt(m.lod, 2)} %`
                  : `LOD: en el laboratorio, resultado a las ${fmtHora(m.ready)}`
                : `Muestra para Calidad del envase ${m.envase} (sin resultado en el lote)`}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">Aún no has sacado muestras del secado.</p>
      )}
      <Mensaje />
    </Seccion>
  );
}

/** Último LOD con resultado, si lo hay. */
export function ultimoLod(s: ReturnType<typeof useSim>["s"]): Lod | null {
  const l = s.muestrasSecado.filter((m): m is Lod => m.que === "lod" && m.ready <= s.t);
  return l.length ? l[l.length - 1] : null;
}

function PanelFN() {
  const { s } = useSim();
  const lod = ultimoLod(s);
  return (
    <>
      <Lecturas tags={["PI-210", "PI-210.abs", "AI-210", "TI-210", "TI-210B", "TI-210J", "TIC-210", "FI-210S", "ZI-210", "SI-210", "II-210", "LI-210C"]} />
      {lod && (
        <p className="text-sm text-ink">
          Último LOD: <span className="font-mono">{fmt(lod.lod, 2)} %</span> (muestra de las {fmtHora(lod.t)}).
        </p>
      )}
      <MandoCamisaFN />
      <MandoPalas />
      <MuestrasSecado />
      <p className="flex flex-wrap gap-1 text-sm">
        <Ir sel={{ k: "motor", id: "M-210" }}>Agitador M-210</Ir>
        <Ir sel={{ k: "valvula", id: "XV-210N" }}>XV-210N (N₂)</Ir>
        <Ir sel={{ k: "valvula", id: "XV-210V" }}>XV-210V (venteo)</Ir>
        <Ir sel={{ k: "valvula", id: "XV-210P" }}>XV-210P (vacío)</Ir>
        <Ir sel={{ k: "valvula", id: "XV-210S" }}>XV-210S (filtrado)</Ir>
        <Ir sel={{ k: "valvula", id: "XV-210D" }}>XV-210D (descarga)</Ir>
        <Ir sel={{ k: "motor", id: "P-211" }}>P-211 (bomba de vacío)</Ir>
        <Ir sel={{ k: "equipo", id: "WI-210E" }}>Báscula WI-210E</Ir>
      </p>
    </>
  );
}

function PanelC215() {
  const { s } = useSim();
  const cargas = s.registros.cargasC215;
  return (
    <>
      <MandoCentrifuga />
      {cargas.length > 0 && (
        <Seccion titulo="Cargas de la cesta">
          <ul className="space-y-0.5 text-sm text-ink">
            {cargas.map((c, i) => (
              <li key={i}>
                <span className="font-mono">{fmtHora(c.t)}</span> carga {i + 1}: {fmt(c.kg, 0)} kg de torta al FN-210, líquido máximo en la cesta {fmt(c.maxLiquido, 0)} L
              </li>
            ))}
          </ul>
        </Seccion>
      )}
      <p className="flex flex-wrap gap-1 text-sm">
        <Ir sel={{ k: "motor", id: "M-215" }}>Motor M-215</Ir>
        <Ir sel={{ k: "valvula", id: "XV-210C" }}>XV-210C (suspensión)</Ir>
        <Ir sel={{ k: "valvula", id: "XV-214C" }}>XV-214C (lavado)</Ir>
        <Ir sel={{ k: "valvula", id: "XV-215D" }}>XV-215D (torta al FN-210)</Ir>
      </p>
    </>
  );
}

/** Báscula de envasado WI-210E: poner envase, cerrar y etiquetar, verificar con la pesa patrón. */
function PanelBascula() {
  const { s } = useSim();
  const { enviar, Mensaje } = useMando();
  const e = s.envasado;
  const v = s.registros.verificacionBascula;
  return (
    <>
      <Seccion titulo="Envase en la báscula">
        <p className="text-sm text-ink">
          {e.enBascula ? `${e.enBascula.envase === "bidon" ? "Bidón" : "Big-bag"} desde las ${fmtHora(e.enBascula.desde)}.` : "No hay envase en la báscula: XV-210D no abre (P-9)."}
        </p>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" className={boton()} disabled={!!e.enBascula} onClick={() => enviar({ tipo: "envase", accion: "poner", envase: "bidon" }, "Bidón vacío en la báscula; tara a cero.")}>
            Poner un bidón vacío
          </button>
          <button type="button" className={boton()} disabled={!!e.enBascula} onClick={() => enviar({ tipo: "envase", accion: "poner", envase: "bigbag" }, "Big-bag vacío en la báscula; tara a cero.")}>
            Poner un big-bag vacío
          </button>
          <button type="button" className={boton()} disabled={!e.enBascula} onClick={() => enviar({ tipo: "envase", accion: "cerrar" }, "Envase cerrado, pesado y etiquetado.")}>
            Cerrar, pesar y etiquetar
          </button>
        </div>
      </Seccion>
      <Seccion titulo="Verificación con la pesa patrón de 20 kg">
        <p className="text-sm text-ink">{v ? `Hecha a las ${fmtHora(v.t)}: marcó ${fmt(v.leido, 1)} kg.` : "Sin hacer en este lote."}</p>
        <button type="button" className={boton()} onClick={() => enviar({ tipo: "campo", accion: "verificarBascula" }, s.modo === "realista" ? "Vas a campo a verificar la báscula (1 min de planta)." : "Báscula verificada.")}>
          Verificar la báscula (campo)
        </button>
      </Seccion>
      {e.cerrados.length > 0 && (
        <Seccion titulo="Envases cerrados">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted">
                <th className="py-1 font-medium">N.º</th>
                <th className="py-1 font-medium">Envase</th>
                <th className="py-1 text-right font-medium">Neto (kg)</th>
                <th className="py-1 font-medium">Etiqueta</th>
              </tr>
            </thead>
            <tbody className="font-mono tabular-nums text-ink">
              {e.cerrados.map((c) => (
                <tr key={c.n} className="border-t border-line">
                  <td className="py-1">{c.n}</td>
                  <td className="py-1 font-sans">{c.envase === "bidon" ? "bidón" : "big-bag"}</td>
                  <td className="py-1 text-right">{fmt(c.indicado, 1)}</td>
                  <td className="py-1">{c.etiqueta}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Seccion>
      )}
      <Mensaje />
    </>
  );
}

function FaceMirilla({ id }: { id: Mirilla }) {
  const { s } = useSim();
  const { enviar, Mensaje } = useMando();
  return (
    <div className="space-y-3">
      <VistaMirilla id={id} />
      <button type="button" className={boton()} onClick={() => enviar({ tipo: "campo", accion: "mirar", que: id }, s.modo === "realista" ? "Vas a campo a mirar (1 min de planta)." : "Mirado.")}>
        Ir a mirarla en campo
      </button>
      <p className="text-sm text-muted">Ningún sensor sustituye a mirar: ir a la mirilla queda anotado en el registro de acciones.</p>
      <Mensaje />
    </div>
  );
}

/* ───────────────────────────── Faceplate ───────────────────────────── */

export function tituloSel(sel: Sel): { tag: string; que: string } {
  switch (sel.k) {
    case "valvula":
      return { tag: sel.id, que: VALVULAS[sel.id].descripcion };
    case "reguladora":
      return { tag: sel.id, que: VALVULAS_LAZO[sel.id].descripcion };
    case "recipiente":
      return { tag: sel.id, que: RECIPIENTES[sel.id].descripcion };
    case "motor":
      return { tag: sel.id, que: MOTORES[sel.id].descripcion };
    case "lazo":
      return { tag: sel.id, que: LAZOS[sel.id].descripcion };
    case "tcu":
      return { tag: "TCU", que: "Unidad de termorregulación de la camisa" };
    case "totalizador":
      return { tag: sel.id, que: TOTALIZADORES[sel.id].descripcion };
    case "mirilla":
      return { tag: sel.id, que: INSTRUMENTOS[sel.id]?.descripcion ?? "Mirilla" };
    case "lectura":
      return { tag: sel.tag.split(".")[0], que: INSTRUMENTOS[sel.tag]?.descripcion ?? "" };
    case "equipo":
      return { tag: sel.id, que: EQUIPOS.find((e) => e.id === sel.id)?.descripcion ?? "" };
  }
}

/** Cuerpo del faceplate del elemento elegido. */
export function Faceplate({ sel }: { sel: Sel }) {
  switch (sel.k) {
    case "valvula":
      return <FaceValvula id={sel.id} />;
    case "reguladora":
      return <FaceLazo id={VALVULAS_LAZO[sel.id].lazo} />;
    case "recipiente":
      return <FaceRecipiente id={sel.id} />;
    case "motor":
      return <FaceMotor id={sel.id} />;
    case "lazo":
      return <FaceLazo id={sel.id} />;
    case "tcu":
      return <FaceTcu />;
    case "totalizador":
      return <PanelTotalizador id={sel.id} />;
    case "mirilla":
      return <FaceMirilla id={sel.id} />;
    case "lectura":
      return <FaceLectura tag={sel.tag} />;
    case "equipo":
      return <FaceEquipo id={sel.id} />;
  }
}
