"use client";

// Mandos de la planta de vidrio: válvulas manuales, reguladoras y acciones de campo. Se usan en la ficha flotante y en
// la lista de equipos (sin 3D). Estado de las válvulas siempre con forma y texto, no solo color: abierta = círculo hueco
// con borde azul y «abierta»; cerrada = círculo rojo relleno y «cerrada».

import { useEffect, useState } from "react";
import { lecturas, producto, type Accion, type Lectura, type Resultado, type State } from "@/sim/vidrio";
import type { ReguladoraId, ValvulaId } from "@/sim/vidrio";
import { infoValvula, type AccionCampo } from "./fichas";
import { num } from "./formato";

type Hacer = (a: Accion) => Resultado;

const REGULADORAS = new Set(["PCV-501", "TV-501", "FV-511"]);
export const esReguladora = (id: string): id is ReguladoraId => REGULADORAS.has(id);

const b = "rounded-[8px] border px-2.5 py-1.5 text-sm font-medium transition-colors disabled:opacity-40";
const bOff = `${b} border-line bg-surface text-ink hover:border-line-strong hover:bg-soft`;
const bOn = `${b} border-accent bg-accent text-[var(--on-accent)]`;

/** Indicador de estado de una válvula (forma + texto). */
export function EstadoValvula({ pos, obj }: { pos: number; obj: number }) {
  const moviendo = Math.abs(pos - obj) > 1;
  const abierta = pos > 1;
  const texto = moviendo ? (obj > pos ? "abriendo…" : "cerrando…") : !abierta ? "cerrada" : pos >= 99 ? "abierta" : `abierta ${Math.round(pos)} %`;
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium">
      {abierta ? (
        <span aria-hidden className="inline-block h-3 w-3 rounded-full border-[2.5px] border-accent bg-transparent" />
      ) : (
        <span aria-hidden className="inline-block h-3 w-3 rounded-full bg-bad" />
      )}
      <span className={abierta ? "text-accent" : "text-bad"}>{texto}</span>
    </span>
  );
}

export function ValvulaCtl({ id, s, hacer, destacado = false }: { id: ValvulaId; s: State; hacer: Hacer; destacado?: boolean }) {
  const v = s.valvulas[id];
  const info = infoValvula(id);
  const set = (abrir: number) => hacer({ tipo: "valvula", id, abrir });
  return (
    <div className={`rounded-[10px] border p-2.5 ${destacado ? "border-accent bg-accent-soft ring-2 ring-accent/40" : "border-line bg-surface"}`}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-[0.95rem] font-semibold text-ink">{id}</span>
        <EstadoValvula pos={v.pos} obj={v.obj} />
      </div>
      {info && <p className="mt-0.5 text-[0.84rem] leading-snug text-muted">{info.nombre}</p>}
      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={`Abrir o cerrar ${id}`}>
        <button type="button" className={v.obj === 0 ? bOn : bOff} onClick={() => set(0)} aria-pressed={v.obj === 0}>
          Cerrar
        </button>
        {[10, 25, 50].map((p) => (
          <button key={p} type="button" className={v.obj === p ? bOn : bOff} onClick={() => set(p)} aria-pressed={v.obj === p}>
            {p} %
          </button>
        ))}
        <button type="button" className={v.obj === 100 ? bOn : bOff} onClick={() => set(100)} aria-pressed={v.obj === 100}>
          Abrir
        </button>
      </div>
    </div>
  );
}

const UNIDAD_REG: Record<ReguladoraId, { u: string; paso: number; min: number; max: number; d: number; que: string }> = {
  "PCV-501": { u: "bar g", paso: 0.5, min: 0, max: 5, d: 1, que: "presión de vapor" },
  "TV-501": { u: "°C", paso: 1, min: 20, max: 90, d: 0, que: "temperatura de la masa" },
  "FV-511": { u: "L/h", paso: 10, min: 0, max: 400, d: 0, que: "caudal de anhídrido acético" },
};

function NumeroCommit({ valor, d, min, max, paso, onCommit, label, unidad }: { valor: number; d: number; min: number; max: number; paso: number; onCommit: (n: number) => void; label: string; unidad: string }) {
  const [txt, setTxt] = useState(num(valor, d));
  useEffect(() => setTxt(num(valor, d)), [valor, d]);
  const commit = (n: number) => onCommit(Math.max(min, Math.min(max, Math.round(n * 100) / 100)));
  const parse = () => {
    const n = Number(txt.replace(/\./g, "").replace(",", "."));
    if (Number.isFinite(n)) commit(n);
    else setTxt(num(valor, d));
  };
  return (
    <div className="flex items-center gap-1.5">
      <button type="button" className={bOff} onClick={() => commit(valor - paso)} aria-label={`Bajar ${label}`}>
        −
      </button>
      <label className="flex items-center gap-1">
        <span className="sr-only">{label}</span>
        <input
          className="w-20 rounded-[8px] border border-line-strong bg-surface px-2 py-1.5 text-right font-mono text-sm tabular-nums"
          inputMode="decimal"
          value={txt}
          onChange={(e) => setTxt(e.target.value)}
          onBlur={parse}
          onKeyDown={(e) => {
            if (e.key === "Enter") parse();
          }}
        />
        <span className="text-sm text-muted">{unidad}</span>
      </label>
      <button type="button" className={bOff} onClick={() => commit(valor + paso)} aria-label={`Subir ${label}`}>
        +
      </button>
    </div>
  );
}

export function ReguladoraCtl({ id, s, hacer, destacado = false }: { id: ReguladoraId; s: State; hacer: Hacer; destacado?: boolean }) {
  const r = s.reguladoras[id];
  const u = UNIDAD_REG[id];
  const info = infoValvula(id);
  // Un enclavamiento disparado o un corte de corriente mandan sobre lo que se le pida (camisa.ts): se dice, para que no
  // parezca que el mando no hace nada.
  const corte = s.alarmas.CORTE.activa;
  const forzada =
    id === "FV-511"
      ? s.disparo.reaccion
        ? "Cerrada por el enclavamiento de temperatura de reacción: rearma en la ficha del R-501 cuando la masa baje."
        : corte
          ? "Cerrada: sin corriente falla cerrada."
          : null
      : s.disparo.choque
        ? "Cerrada por el enclavamiento de choque térmico: inspecciona el vidrio y rearma en la ficha del R-501."
        : corte
          ? id === "TV-501"
            ? "Abierta del todo: sin corriente falla abierta."
            : "Cerrada: sin corriente falla cerrada."
          : null;
  return (
    <div className={`rounded-[10px] border p-2.5 ${destacado ? "border-accent bg-accent-soft ring-2 ring-accent/40" : "border-line bg-surface"}`}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-[0.95rem] font-semibold text-ink">{id}</span>
        <span className="text-sm text-muted">
          abertura <span className="font-mono tabular-nums text-ink">{num(r.pos, 0)} %</span>
        </span>
      </div>
      {info && <p className="mt-0.5 text-[0.84rem] leading-snug text-muted">{info.nombre}</p>}
      {forzada && (
        <p data-forzada className="mt-1.5 rounded-[8px] border border-bad/40 bg-bad-soft px-2 py-1 text-[0.84rem] leading-snug text-ink">
          {forzada}
        </p>
      )}
      <div className="mt-2 flex gap-1.5" role="radiogroup" aria-label={`Modo de ${id}`}>
        {(["MAN", "AUTO"] as const).map((m) => (
          <button key={m} type="button" role="radio" aria-checked={r.modo === m} className={r.modo === m ? bOn : bOff} onClick={() => hacer({ tipo: "reguladora", id, modo: m })}>
            {m === "MAN" ? "Manual" : "Automático"}
          </button>
        ))}
      </div>
      {r.modo === "MAN" ? (
        <div className="mt-2 space-y-1.5">
          <p className="text-[0.84rem] text-muted">En manual tú fijas la abertura.</p>
          <NumeroCommit label={`salida de ${id}`} unidad="%" valor={r.salida} d={0} min={0} max={100} paso={5} onCommit={(n) => hacer({ tipo: "reguladora", id, salida: n })} />
        </div>
      ) : (
        <div className="mt-2 space-y-1.5">
          <p className="text-[0.84rem] text-muted">En automático sigue la consigna de {u.que}.</p>
          <NumeroCommit label={`consigna de ${id}`} unidad={u.u} valor={r.consigna} d={u.d} min={u.min} max={u.max} paso={u.paso} onCommit={(n) => hacer({ tipo: "reguladora", id, consigna: n })} />
          {id === "TV-501" && (
            <div>
              <p className="text-[0.84rem] text-muted">Rampa (0 = sin rampa)</p>
              <NumeroCommit label="rampa de TV-501" unidad="°C/h" valor={r.rampa} d={0} min={0} max={30} paso={1} onCommit={(n) => hacer({ tipo: "reguladora", id, rampa: n })} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function MandoValvula({ id, s, hacer, destacado }: { id: ValvulaId | ReguladoraId; s: State; hacer: Hacer; destacado?: boolean }) {
  return esReguladora(id) ? <ReguladoraCtl id={id} s={s} hacer={hacer} destacado={destacado} /> : <ValvulaCtl id={id as ValvulaId} s={s} hacer={hacer} destacado={destacado} />;
}

function Fila({ titulo, children, destacado = false }: { titulo: string; children: React.ReactNode; destacado?: boolean }) {
  return (
    <div className={`rounded-[10px] border p-2.5 ${destacado ? "border-accent bg-accent-soft ring-2 ring-accent/40" : "border-line bg-surface"}`}>
      <p className="text-sm font-medium text-ink">{titulo}</p>
      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">{children}</div>
    </div>
  );
}

const Btn = ({ on = false, onClick, children, disabled = false }: { on?: boolean; onClick: () => void; children: React.ReactNode; disabled?: boolean }) => (
  <button type="button" className={on ? bOn : bOff} aria-pressed={on} onClick={onClick} disabled={disabled}>
    {children}
  </button>
);

export function AccionCtl({ que, s, hacer, destacado = false }: { que: AccionCampo; s: State; hacer: Hacer; destacado?: boolean }) {
  const tarea = (t: string) => s.tareas.some((x) => x.tipo === t);
  switch (que) {
    case "agitador":
      return (
        <Fila titulo={`Agitador M-501: ${s.agitador.marcha ? `en marcha, consigna ${s.agitador.consigna} rpm` : "parado"}`} destacado={destacado}>
          <Btn on={!s.agitador.marcha} onClick={() => hacer({ tipo: "agitador", marcha: false })}>Parar</Btn>
          {[25, 30, 40, 60].map((r) => (
            <Btn key={r} on={s.agitador.marcha && s.agitador.consigna === r} onClick={() => hacer({ tipo: "agitador", marcha: true, rpm: r })}>
              {r} rpm
            </Btn>
          ))}
        </Fila>
      );
    case "bomba":
      return (
        <Fila titulo={`Bomba de vacío P-531: ${s.bombaVacio ? "en marcha" : "parada"}`} destacado={destacado}>
          <Btn on={s.bombaVacio} onClick={() => hacer({ tipo: "bombaVacio", marcha: true })}>Arrancar</Btn>
          <Btn on={!s.bombaVacio} onClick={() => hacer({ tipo: "bombaVacio", marcha: false })}>Parar</Btn>
        </Fila>
      );
    case "boca":
      return (
        <Fila titulo={`Boca de carga: ${s.boca ? "abierta" : "cerrada"}`} destacado={destacado}>
          <Btn on={s.boca} onClick={() => hacer({ tipo: "boca", abrir: true })}>Abrir la boca</Btn>
          <Btn on={!s.boca} onClick={() => hacer({ tipo: "boca", abrir: false })}>Cerrar la boca</Btn>
        </Fila>
      );
    case "saco":
      return (
        <Fila titulo={`Sacos de ${producto(s).mp.nombre} cargados: ${s.registros.sacos} de ${producto(s).mp.sacos}${tarea("saco") ? " (cargando uno…)" : ""}`} destacado={destacado}>
          <Btn onClick={() => hacer({ tipo: "cargarSaco" })} disabled={tarea("saco")}>Cargar un saco de {producto(s).mp.saco} kg</Btn>
        </Fila>
      );
    case "sembrar":
      // El lote de paracetamol no se siembra: cristaliza solo en el agua al formarse.
      if (producto(s).id !== "aas") return null;
      return (
        <Fila titulo={s.registros.siembra ? `Sembrado: ${num(s.registros.siembra.kg, 1)} kg` : `Semilla de ${producto(s).corto} (1,5 kg)`} destacado={destacado}>
          <Btn onClick={() => hacer({ tipo: "sembrar", kg: 1.5 })} disabled={!!s.registros.siembra}>Echar la semilla</Btn>
        </Fila>
      );
    case "muestraIPC":
    case "muestraLOD": {
      const q = que === "muestraIPC" ? "ipc" : "lod";
      const ms = s.muestras.filter((m) => m.que === q);
      const ult = ms[ms.length - 1];
      const txt = !ult ? "sin muestra" : ult.listo > s.t ? "en el laboratorio…" : `resultado ${num(ult.valor, 2)} %`;
      const ipc = producto(s).ipc;
      return (
        <Fila titulo={`${q === "ipc" ? `Muestra de IPC (${ipc.nombre.toLowerCase()} ≤ ${num(ipc.max, 1)} %)` : "Muestra de LOD (≤ 0,5 %)"}: ${txt}`} destacado={destacado}>
          <Btn onClick={() => hacer({ tipo: "muestra", que: q })}>Tomar la muestra</Btn>
        </Fila>
      );
    }
    case "inspeccion": {
      const r = s.registros.inspeccionVidrio;
      return (
        <Fila titulo={`Inspección del vidrio por la mirilla${r ? `: ${r === "ok" ? "sin daños" : "punto oscuro con aureola"}` : ""}`} destacado={destacado}>
          <Btn onClick={() => hacer({ tipo: "inspeccionarVidrio" })}>Inspeccionar con la luz</Btn>
        </Fila>
      );
    }
    case "etiqueta":
      return (
        <Fila titulo={`Etiqueta del reactor: ${s.etiqueta}`} destacado={destacado}>
          {(["Limpio", "En uso", "Sucio", "Fuera de servicio"] as const).map((e) => (
            <Btn key={e} on={s.etiqueta === e} onClick={() => hacer({ tipo: "etiqueta", valor: e })}>
              {e}
            </Btn>
          ))}
        </Fila>
      );
    case "sonda":
      return (
        <Fila titulo={`Sonda que manda en TI-501: ${s.sonda}`} destacado={destacado}>
          <Btn on={s.sonda === "A"} onClick={() => hacer({ tipo: "sonda", usar: "A" })}>Sonda A</Btn>
          <Btn on={s.sonda === "B"} onClick={() => hacer({ tipo: "sonda", usar: "B" })}>Sonda B</Btn>
        </Fila>
      );
    case "rearmar":
      return (
        <Fila titulo={s.disparo.choque || s.disparo.reaccion ? "Hay un enclavamiento disparado" : "Enclavamientos sin disparar"} destacado={destacado}>
          <Btn onClick={() => hacer({ tipo: "rearmar" })} disabled={!s.disparo.choque && !s.disparo.reaccion}>Rearmar</Btn>
        </Fila>
      );
    case "pinzaIBC":
    case "pinzaAnhidrido": {
      const id = que === "pinzaIBC" ? "ibc" : "anhidrido";
      // Sin PPV (agua purificada de la red) no hay pinza que poner
      if (id === "ibc" && producto(s).liquido.recipiente === null) return null;
      const on = s.pinzas[id];
      return (
        <Fila titulo={`Pinza de tierra ${id === "ibc" ? "del PPV" : "del bidón de anhídrido acético"}: ${on ? "conectada" : "sin conectar"}`} destacado={destacado}>
          <Btn on={on} onClick={() => hacer({ tipo: "pinza", id, conectada: true })}>Conectar</Btn>
          <Btn on={!on} onClick={() => hacer({ tipo: "pinza", id, conectada: false })}>Quitar</Btn>
        </Fila>
      );
    }
    case "cambiarIBC":
      if (producto(s).liquido.recipiente === null) return null;
      return (
        <Fila titulo={`PPV n.º ${s.ibcUsados}: quedan ${num(s.ibcLitros, 0)} L${tarea("ibc") ? " (cambiando…)" : ""}`} destacado={destacado}>
          <Btn onClick={() => hacer({ tipo: "cambiarIBC" })} disabled={tarea("ibc")}>Cambiar por uno lleno</Btn>
        </Fila>
      );
    case "ceroFQ":
      return (
        <Fila titulo={`Contador FQ-503: ${num(s.fq503, 0)} L`} destacado={destacado}>
          <Btn onClick={() => hacer({ tipo: "ponerACeroFQ503" })}>Poner a cero</Btn>
        </Fila>
      );
    case "centrifuga":
      return (
        <Fila titulo={`Centrífuga C-552: ${num(s.cf.rpm, 0)} rpm (consigna ${s.cf.consigna})`} destacado={destacado}>
          {[0, 100, 800, 1000].map((r) => (
            <Btn key={r} on={s.cf.consigna === r} onClick={() => hacer({ tipo: "centrifuga", rpm: r })}>
              {r === 0 ? "Parar" : `${r} rpm`}
            </Btn>
          ))}
        </Fila>
      );
    case "rasquetear":
      return (
        <Fila titulo={`Rasqueta de C-552${s.cf.rasqueteoFin !== null ? ": rasqueteando…" : ""} (cargas al FN-551: ${s.cf.cargas})`} destacado={destacado}>
          <Btn onClick={() => hacer({ tipo: "rasquetear" })} disabled={s.cf.rasqueteoFin !== null}>Rasquetear a 100 rpm</Btn>
        </Fila>
      );
    case "palas":
      return (
        <Fila titulo={`Palas del FN-551: ${s.fn.palas ? "girando" : "paradas"}, ${s.fn.palasAbajo ? "abajo" : "arriba"}`} destacado={destacado}>
          <Btn on={!s.fn.palas} onClick={() => hacer({ tipo: "palasFN", giro: false, abajo: s.fn.palasAbajo })}>Parar</Btn>
          <Btn on={s.fn.palas && !s.fn.palasAbajo} onClick={() => hacer({ tipo: "palasFN", giro: true, abajo: false })}>Girar arriba</Btn>
          <Btn on={s.fn.palas && s.fn.palasAbajo} onClick={() => hacer({ tipo: "palasFN", giro: true, abajo: true })}>Girar abajo</Btn>
        </Fila>
      );
    case "camisaFN":
      return (
        <Fila titulo={`Camisa del FN-551: ${s.fn.camisaOn ? `agua caliente a ${num(s.fn.consignaCamisa, 0)} °C` : "apagada"}`} destacado={destacado}>
          <Btn on={!s.fn.camisaOn} onClick={() => hacer({ tipo: "camisaFN", encendida: false })}>Apagar</Btn>
          {[52, 60].map((c) => (
            <Btn key={c} on={s.fn.camisaOn && s.fn.consignaCamisa === c} onClick={() => hacer({ tipo: "camisaFN", encendida: true, consigna: c })}>
              {c} °C
            </Btn>
          ))}
        </Fila>
      );
    case "envasar":
      return (
        <Fila titulo={`Envasado: ${s.envasado.bidones.length} bidones, ${num(s.envasado.kg, 1)} kg${tarea("bidon") ? " (llenando…)" : ""}`} destacado={destacado}>
          <Btn onClick={() => hacer({ tipo: "envasarBidon" })} disabled={tarea("bidon")}>Llenar un bidón de 50 kg</Btn>
        </Fila>
      );
  }
}

export function valorLectura(l: Lectura | undefined): string {
  if (!l) return "—";
  return typeof l.valor === "number" ? num(l.valor, l.decimales) : l.valor;
}

export function TablaLecturas({ tags, s }: { tags: string[]; s: State }) {
  if (!tags.length) return null;
  const L = lecturas(s);
  return (
    <dl className="divide-y divide-line rounded-[10px] border border-line bg-surface">
      {tags.map((t) => {
        const l = L[t];
        if (!l) return null;
        return (
          <div key={t} className="flex items-baseline justify-between gap-3 px-2.5 py-1.5">
            <dt className="min-w-0 text-[0.84rem] text-muted">
              <span className="font-mono text-ink">{t}</span> {l.nombre}
            </dt>
            <dd className="shrink-0 font-mono text-sm tabular-nums text-ink">
              {valorLectura(l)} {l.unidad}
              {l.alarma && <span className="ml-1 text-bad">(alarma)</span>}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
