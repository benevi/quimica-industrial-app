"use client";

import { Fragment } from "react";
import { DESTINOS, TOTALIZADORES } from "@/sim/reactor/v2/planta";
import { fmt, kgTotal, litros, nivelPct } from "@/sim/reactor/v2/model";
import type { AreaId, HtId, LineaId, TotalizadorId, ValvulaId } from "@/sim/reactor/v2/tipos";
import { useSim } from "./contexto";
import { Bomba, Caja, Conector, Lect, LectLinea, LazoCaja, Linea, MirillaSim, Patrones, Pulsable, Recipiente, T, Tubo, VReg, Valv, estadoMotor } from "./Simbolos";
import css from "./sinoptico.module.css";

/*
 * Sinóptico del R-204 v2 (docs/plan/reactor-v2.md, 8.1–8.3). Un único dibujo de planta en coordenadas fijas, partido
 * en regiones. La vista general dibuja todas; cada área dibuja solo las suyas (así no quedan elementos ocultos a los
 * que se llegue con el tabulador) y recorta el viewBox. En móvil, el área de fondo se parte en dos dibujos.
 */

type Region = "ht" | "reactor" | "cabeza" | "servicios" | "decantacion" | "descarga";
/** En móvil cada región se parte en dos dibujos (a y b) para que se lea a 360 px. */
type Parte = "a" | "b" | undefined;
const ver = (parte: Parte, p: "a" | "b") => !parte || parte === p;

/** Recortes de cada mitad en móvil. */
const CAJA_MOVIL: Record<Region, { a: [number, number, number, number]; b: [number, number, number, number] | null }> = {
  ht: { a: [0, 0, 286, 340], b: [250, 46, 220, 294] },
  reactor: { a: [184, 330, 286, 410], b: [0, 330, 200, 410] },
  cabeza: { a: [470, 0, 286, 420], b: [694, 30, 226, 440] },
  servicios: { a: [470, 476, 450, 230], b: null },
  decantacion: { a: [176, 740, 294, 420], b: [0, 850, 200, 190] },
  descarga: { a: [470, 750, 214, 400], b: [680, 750, 240, 400] },
};

const CAJA: Record<Region, [number, number, number, number]> = {
  ht: [0, 0, 470, 340],
  reactor: [0, 326, 470, 414],
  cabeza: [470, 0, 450, 470],
  servicios: [470, 470, 450, 270],
  decantacion: [0, 740, 470, 420],
  descarga: [470, 740, 450, 420],
};

const TITULO: Record<Region, string> = {
  ht: "Tanques de cabeza",
  reactor: "Reactor y camisa",
  cabeza: "Cabeza: condensador, S-204 y D-204",
  servicios: "Servicios",
  decantacion: "Fondo: decantación y bola S-206",
  descarga: "Descarga a centrífuga o filtro",
};


export const REGIONES_AREA: Record<AreaId, Region[]> = {
  general: ["ht", "reactor", "cabeza", "servicios", "decantacion", "descarga"],
  ht: ["ht"],
  reactor: ["reactor"],
  cabeza: ["cabeza"],
  fondo: ["decantacion", "descarga"],
  servicios: ["servicios"],
};

/* ───────────────────────────── Tanques de cabeza ───────────────────────────── */

const HT_COL: { id: HtId; cx: number; linea: LineaId; hv: ValvulaId; xv: ValvulaId; fi: string; wi: string; wq: TotalizadorId }[] = [
  { id: "HT-211", cx: 40, linea: "HT211-R204", hv: "HV-211", xv: "XV-211", fi: "FI-211", wi: "WI-211", wq: "WQ-211" },
  { id: "HT-212", cx: 122, linea: "HT212-R204", hv: "HV-212", xv: "XV-212", fi: "FI-212", wi: "WI-212", wq: "WQ-212" },
  { id: "HT-213", cx: 204, linea: "HT213-R204", hv: "HV-213", xv: "XV-213", fi: "FI-213", wi: "WI-213", wq: "WQ-213" },
  { id: "HT-214", cx: 286, linea: "HT214-R204", hv: "HV-214", xv: "XV-214", fi: "FI-214", wi: "WI-214", wq: "WQ-214" },
];

const Y_COLECTOR = 334;
const X_ENTRADA = 322; // tubuladura de carga del R-204

/** Lazo en dos líneas (columnas estrechas): etiqueta y modo, consigna y medida. Abre su faceplate. */
function LazoLinea({ id, x, y }: { id: "FIC-205"; x: number; y: number }) {
  const { s, lec } = useSim();
  const lz = s.inputs.lazos[id];
  const pv = lec["FI-205"];
  const modo = lz.on ? lz.modo : "fuera";
  return (
    <Pulsable sel={{ k: "lazo", id }} label={`${id}, ${lz.on ? lz.modo : "fuera de servicio"}, consigna ${fmt(lz.sp, 0)} kg/h, medida ${pv ? pv.valor : "—"} kg/h`} caja={[x - 3, y - 11, 70, 28]}>
      <T x={x} y={y} size={9.5} mono suave>
        {`${id} ${modo}`}
      </T>
      <T x={x} y={y + 12} size={10.5} mono>
        {`${pv ? fmt(Number(pv.valor), 0) : "—"}/${fmt(lz.sp, 0)} kg/h`}
      </T>
    </Pulsable>
  );
}

/** Totalizador en tres líneas: etiqueta, total y objetivo. Abre su faceplate. */
function TotLinea({ id, x, y }: { id: TotalizadorId; x: number; y: number }) {
  const { s } = useSim();
  const def = TOTALIZADORES[id];
  const tot = id === "FQ-205" ? s.bIndicado : s.totales[id];
  const p = s.inputs.presel[id];
  const obj = p.kg > 0 ? `${def.corta ? "pres." : "obj."} ${fmt(p.kg, 0)}` : "sin objetivo";
  return (
    <Pulsable sel={{ k: "totalizador", id }} label={`${id}, ${fmt(tot, id === "FQ-205" ? 1 : 0)} kg; ${p.kg > 0 ? `${def.corta ? "preselección" : "cantidad objetivo"} ${fmt(p.kg, 0)} kg` : "sin cantidad objetivo"}. ${def.descripcion}`} caja={[x - 3, y - 11, 72, 40]}>
      <T x={x} y={y} size={9.5} mono suave>
        {id}
      </T>
      <T x={x} y={y + 12} size={11} mono>
        {`${fmt(tot, id === "FQ-205" ? 1 : 0)} kg`}
      </T>
      <T x={x} y={y + 24} size={9.5} suave>
        {obj}
      </T>
    </Pulsable>
  );
}

function RegionHT({ parte }: { parte?: Parte }) {
  const cols = HT_COL.filter((c) => ver(parte, c.cx < 250 ? "a" : "b"));
  return (
    <g>
      {ver(parte, "a") && (
        <>
      {/* Llenados de cabeza: relleno de HT-211 desde T-210 y agua purificada a HT-212 */}
      <T x={40} y={11} size={10} anchor="middle" suave>
        De T-210
      </T>
      <Linea id="T210-HT211" d="M40 16 V70" />
      <Valv id="XV-210A" x={40} y={38} vertical />
      <T x={122} y={11} size={10} anchor="middle" suave>
        Red de agua
      </T>
      <Linea id="AP-HT212" d="M122 16 V70" />
      <Valv id="XV-212A" x={122} y={38} vertical />
        </>
      )}

      {/* Carga por gravedad: tanque, báscula, HV de campo, XV del DCS, caudal y totalizador; colector al R-204 */}
      {cols.map((c) => (
        <Fragment key={c.id}>
          <Linea id={c.linea} d={`M${c.cx} 144 V${Y_COLECTOR} H${X_ENTRADA} V510`} texto={[c.cx + 14, 258]} />
          <Recipiente id={c.id} x={c.cx - 30} y={70} w={60} h={74} />
          <LectLinea tag={c.wi} x={c.cx + 14} y={160} />
          <Valv id={c.hv} x={c.cx} y={194} vertical />
          <Valv id={c.xv} x={c.cx} y={230} vertical />
          <TotLinea id={c.wq} x={c.cx + 14} y={282} />
        </Fragment>
      ))}
      {ver(parte, "b") && (
        <>
      {/* HT-205 y la dosificación de B */}
      <Linea id="HT205-R204" d={`M390 144 V${Y_COLECTOR} H${X_ENTRADA} V510`} />
      <LazoLinea id="FIC-205" x={404} y={266} />
      <Recipiente id="HT-205" x={360} y={70} w={60} h={74} />
      <LectLinea tag="WI-205" x={404} y={160} />
      <Valv id="HV-205" x={390} y={190} vertical />
      <Bomba id="P-205" x={390} y={218} />
      <Valv id="XV-205" x={390} y={242} vertical />
      <TotLinea id="FQ-205" x={404} y={298} />
        </>
      )}
    </g>
  );
}

/* ───────────────────────────── Reactor y camisa ───────────────────────────── */

function RegionReactor({ parte }: { parte?: Parte }) {
  const { s, flu } = useSim();
  const m = s.motores["M-204"];
  const est = estadoMotor(m);
  const tcu = s.r.tcu;
  const circula = flu["TCU-CAMISA"]?.activo;
  const medio = tcu.medio === "agua" ? "agua de torre" : "glicol";
  const cambiando = tcu.cambiandoHasta !== null && tcu.cambiandoHasta > s.t;
  return (
    <g>
      {ver(parte, "a") && (
        <>
      {/* Vapor y gases de cabeza al condensador */}
      <Linea id="R204-E204" d="M352 510 V352 H486 V118 H530" texto={[362, 366]} />
      <Linea id="N2-R204" d="M190 388 H226 V510" />
      <Linea id="R204-VENT" d="M248 510 V468 H200" />
      {/* Llegada de las cargas desde los tanques de cabeza (el colector está en el área de los HT) */}
      {(["HT211-R204", "HT212-R204", "HT213-R204", "HT214-R204", "HT205-R204"] as const).map((l) => (
        <Linea key={l} id={l} d={`M${X_ENTRADA} ${Y_COLECTOR} V510`} />
      ))}
        </>
      )}
      {ver(parte, "b") && (
        <>
      {/* Nitrógeno y venteo, por la izquierda. La XV manual y la reguladora del PIC-204 van en paralelo. */}
      <Linea id="N2-R204" d="M60 388 V372 H190 V388" si={s.valvulas["XV-204N"].pos > 5} />
      <Linea id="N2-R204" d="M60 388 V404 H190 V388" si={s.valvulasLazo["PV-204N"] > 1} />
      <Linea id="N2-R204" d="M60 388 H8 M190 388 H226 V510" />
      <Valv id="XV-204N" x={100} y={372} lado="t" />
      <VReg id="PV-204N" x={150} y={404} lado="b" />
      <Linea id="R204-VENT" d="M200 468 V452 H60 V468" si={s.valvulas["XV-204V"].pos > 5} />
      <Linea id="R204-VENT" d="M200 468 V484 H60 V468" si={s.valvulasLazo["PV-204V"] > 1} />
      <Linea id="R204-VENT" d="M248 510 V468 H200 M60 468 H8" texto={[8, 446]} />
      <Valv id="XV-204V" x={100} y={452} lado="t" />
      <VReg id="PV-204V" x={150} y={484} lado="b" />
      <T x={8} y={382} size={10} suave>
        Red de N₂
      </T>
      <T x={8} y={480} size={10} suave>
        Al lavador
      </T>
        </>
      )}

      <g transform="translate(0 40)">
      {ver(parte, "a") && (
        <>
      {/* Camisa: se resalta cuando circula el fluido térmico */}
      <rect x={192} y={498} width={176} height={190} rx={34} fill="none" stroke={circula ? "var(--f-aceite)" : "var(--pipe)"} strokeWidth={6} />
      <Recipiente id="R-204" x={200} y={470} w={160} h={210} forma="reactor" rotulo="no" detalle={`${fmt(litros(s.recipientes["R-204"].m), 0)} L · ${fmt(nivelPct(s, "R-204"), 0)} %`} />
      <T x={210} y={490} size={12} mono bold>
        R-204
      </T>
      {(() => {
        const ySup = 472 + 206 * (1 - Math.min(1, nivelPct(s, "R-204") / 100));
        const marca = s.r.espuma ? "espuma" : s.r.hirviendo ? "hierve" : null;
        if (!marca || nivelPct(s, "R-204") < 2) return null;
        return (
          <g pointerEvents="none">
            {s.r.espuma ? (
              <path d={`M204 ${ySup} q9 -9 18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0`} fill="none" stroke="var(--equipo)" strokeWidth={2} />
            ) : (
              [222, 250, 300, 330].map((x) => <circle key={x} cx={x} cy={ySup + 8} r={2.5} fill="none" stroke="var(--equipo)" strokeWidth={1.2} />)
            )}
            <T x={210} y={Math.max(504, ySup - 6)} size={10.5} bold>
              {marca}
            </T>
          </g>
        );
      })()}
      <MirillaSim id="SG-204" x={340} y={512} lado="l" />

      {/* Agitador */}
      <line x1={280} y1={420} x2={280} y2={650} stroke="var(--equipo)" strokeWidth={3} pointerEvents="none" />
      <rect x={262} y={646} width={36} height={6} rx={2} fill="var(--equipo)" pointerEvents="none" />
      <Pulsable sel={{ k: "motor", id: "M-204" }} label={`M-204, agitador, ${est}, ${fmt(s.r.rpm, 0)} rpm`} caja={[250, 396, 60, 66]}>
        <rect x={268} y={436} width={24} height={20} rx={4} fill={m.funciona ? "var(--accent-soft)" : "var(--surface)"} stroke={m.disparado ? "var(--bad)" : m.funciona ? "var(--accent)" : "var(--equipo)"} strokeWidth={m.funciona ? 2.2 : 1.4} />
        <T x={280} y={450} size={10} anchor="middle" mono bold>
          M
        </T>
        <T x={280} y={410} size={10.5} anchor="middle" mono bold>
          M-204
        </T>
        <T x={280} y={422} size={10} anchor="middle" fill={m.disparado ? "var(--bad)" : undefined} suave={!m.disparado}>
          {m.funciona ? `${fmt(s.r.rpm, 0)} rpm` : est}
        </T>
      </Pulsable>

      {/* Lecturas del reactor */}
      <LazoCaja id="PIC-204" x={378} y={482} w={92} />
      <Lect tag="PI-204" x={378} y={540} w={92} />
      <Lect tag="PI-204.abs" x={378} y={576} w={92} />
      <Lect tag="AI-204" x={378} y={612} w={92} rotulo="AI-204 O₂" />
      <Lect tag="TI-204A" x={378} y={648} w={92} />

      {/* Salida de fondo */}
      <Tubo d="M280 680 V700" />
        </>
      )}
      {ver(parte, "b") && (
        <>
      {/* Unidad de termorregulación y lazos */}
      <Linea id="TCU-CAMISA" d="M170 640 H192" />
      <Linea id="CAMISA-TCU" d="M192 540 H170" />
      <Pulsable
        sel={{ k: "tcu" }}
        caja={[5, 483, 168, 104]}
        label={`TCU, unidad de termorregulación de la camisa; frío con ${medio}${cambiando ? ", cambiando de medio" : ""}; vapor ${fmt(s.valvulasLazo["TV-204H"], 0)} %, agua ${fmt(s.valvulasLazo["TV-204W"], 0)} %, glicol ${fmt(s.valvulasLazo["TV-204G"], 0)} %; P-204J ${estadoMotor(s.motores["P-204J"])}`}
      >
        <rect x={8} y={486} width={162} height={98} rx={7} fill="var(--equipo-fondo)" stroke="var(--equipo)" strokeWidth={1.6} />
        <T x={16} y={501} size={11.5} mono bold>
          TCU · camisa
        </T>
        {(
          [
            ["VAPOR-E204H", "Vapor", "TV-204H"],
            ["CW-E204W", "Agua", "TV-204W"],
            ["GL-E204G", "Glicol", "TV-204G"],
          ] as const
        ).map(([l, n, v], i) => (
          <g key={l}>
            <Linea id={l} d={`M16 ${512 + i * 13} H34`} />
            <T x={40} y={516 + i * 13} size={10.5} suave>
              {`${n} ${v} ${fmt(s.valvulasLazo[v], 0)} %`}
            </T>
          </g>
        ))}
        <T x={16} y={559} size={10.5} suave>
          {`Frío: ${medio}${cambiando ? " (cambiando)" : ""}`}
        </T>
        <T x={16} y={573} size={10.5} suave>
          {`P-204J ${estadoMotor(s.motores["P-204J"])}`}
        </T>
      </Pulsable>
      <LectLinea tag="TI-204JE" x={12} y={600} rotulo="TI-204JE ida" />
      <LectLinea tag="TI-204JS" x={96} y={600} rotulo="TI-204JS vuelta" />
      <LazoCaja id="TIC-204" x={8} y={622} w={162} />
      <LazoCaja id="TIC-204J" x={8} y={660} w={162} />
        </>
      )}
      </g>
    </g>
  );
}

/* ───────────────────────────── Cabeza ───────────────────────────── */

function RegionCabeza({ parte }: { parte?: Parte }) {
  return (
    <g>
      {ver(parte, "a") && (
        <>
      <LectLinea tag="TI-204V" x={494} y={320} />
      <Linea id="R204-E204" d="M486 352 V118 H530" />
      <T x={494} y={364} size={10} suave>
        Vapor del R-204
      </T>
      {/* Agua de torre al condensador */}
      <T x={640} y={20} size={10} anchor="middle" suave>
        Agua de torre
      </T>
      <Linea id="CW-E204" d="M640 25 V96" texto={[654, 90]} />
      <Valv id="XV-CC" x={640} y={56} vertical />
      <Caja sel={{ k: "equipo", id: "E-204" }} x={530} y={96} w={150} h={44} titulo="E-204" lineas={["condensador"]} label="E-204, condensador principal con agua de torre" />

      {/* Condensado: reflujo, bola de cabeza S-204 y receptor D-204 */}
      <Tubo d="M600 140 V176 H800" />
      <Tubo d="M540 176 H600" />
      <Linea id="E204-R204" d="M600 140 V176 H540 V226" />
      <Valv id="XV-204RF" x={540} y={202} vertical />
      <Conector x={540} y={228} dir="d" texto="Reflujo al R-204" />
      <Linea id="E204-S204" d="M600 140 V176 H640 V250" />
      <Valv id="XV-204SP" x={640} y={210} vertical />
      <Recipiente id="S-204" x={612} y={256} w={56} h={74} forma="bola" />
      <Linea id="S204-R204" d="M612 280 H596" />
      <Conector x={596} y={280} dir="l" texto="Rebose al R-204" />
      <MirillaSim id="SG-204S" x={684} y={262} rotulo="S-204" />
      <LectLinea tag="LI-204I" x={680} y={296} rotulo="LI-204I agua" />
      <Linea id="S204-T207" d="M640 330 V384" />
      <Valv id="XV-204S" x={640} y={356} vertical />
      <Conector x={640} y={384} dir="d" texto="A T-207" />
        </>
      )}
      {ver(parte, "b") && (
        <>
      <LectLinea tag="TI-CC" x={720} y={44} />
      <LectLinea tag="FI-CC" x={720} y={74} />
      {/* Incondensables y vacío */}
      <Linea id="E204-E204V" d="M680 118 H712" />
      <Caja sel={{ k: "equipo", id: "E-204V" }} x={712} y={104} w={72} h={30} titulo="E-204V" label="E-204V, condensador de venteo con glicol antes de la bomba de vacío" />
      <Linea id="E204V-VACIO" d="M784 118 H900" texto={[800, 168]} />
      <VReg id="PV-204P" x={818} y={118} lado="b" />
      <Bomba id="P-206" x={872} y={118} lado="b" />

      <Linea id="E204-D204" d="M600 140 V176 H800 V250" texto={[700, 170]} anchor="middle" />
      <Valv id="XV-204D" x={800} y={208} vertical />
      <Recipiente id="D-204" x={762} y={256} w={76} h={110} detalle={undefined} />
      <Linea id="D204-T209" d="M800 366 V448" />
      <Valv id="XV-204R" x={800} y={388} vertical lado="l" />
      <Bomba id="P-209" x={800} y={424} lado="l" />
      <Conector x={800} y={448} dir="d" texto="A T-209" />
      <LectLinea tag="LI-204R" x={846} y={290} />
        </>
      )}
    </g>
  );
}

/* ───────────────────────────── Servicios ───────────────────────────── */

function RegionServicios() {
  const { lec } = useSim();
  const fiv = lec["FI-V"];
  return (
    <g>
      <Lect tag="PI-N2" x={480} y={488} w={136} rotulo="PI-N2 nitrógeno" />
      <Lect tag="PI-AI" x={626} y={488} w={136} rotulo="PI-AI aire instr." />
      <Lect tag="PI-VAP" x={772} y={488} w={136} rotulo="PI-VAP vapor" />
      <Lect tag="TI-CW" x={480} y={528} w={136} rotulo="TI-CW agua torre" />
      <Lect tag="FI-CW" x={626} y={528} w={136} rotulo="FI-CW agua a TCU" />
      <Lect tag="TI-GL" x={772} y={528} w={136} rotulo="TI-GL glicol" />
      {/* Almacén de tolueno para la limpieza */}
      <Recipiente id="T-210" x={484} y={598} w={64} h={84} />
      <Linea id="T210-HT211" d="M548 668 H700" />
      <Valv id="HV-210" x={586} y={668} lado="t" />
      <Bomba id="P-210" x={640} y={668} lado="t" />
      <Conector x={700} y={668} texto="A HT-211 (XV-210A)" />
      <Caja
        sel={{ k: "equipo", id: "SC-201" }}
        x={772}
        y={590}
        w={136}
        h={46}
        titulo="SC-201 lavador"
        lineas={[`FI-V ${fiv ? String(fiv.valor).replace(".", ",") : "—"} kg/h`]}
        label={`SC-201, lavador de gases; vapor de tolueno por el venteo ${fiv ? fiv.valor : "—"} kg/h`}
      />
    </g>
  );
}

/* ───────────────────────────── Fondo: decantación ───────────────────────────── */

const Y_COLECTOR_FONDO = 830;

function RegionDecantacion({ parte }: { parte?: Parte }) {
  const { s } = useSim();
  const kg = (id: "T-207" | "T-209") => `${fmt(kgTotal(s.recipientes[id].m), 0)} kg`;
  return (
    <g transform="translate(0 40)">
      {ver(parte, "b") && (
        <>
      <Tubo d={`M40 ${Y_COLECTOR_FONDO} H200`} />
      {/* T-209 */}
      <Linea id="FONDO-T209" d={`M280 ${Y_COLECTOR_FONDO} H40 V900`} />
      <Valv id="XV-209" x={40} y={858} vertical />
      <Recipiente id="T-209" x={10} y={900} w={60} h={90} />
      {/* T-207 */}
      <Linea id="FONDO-T207" d={`M280 ${Y_COLECTOR_FONDO} H140 V900`} />
      <Valv id="XV-207" x={140} y={858} vertical />
      <Recipiente id="T-207" x={104} y={900} w={72} h={90} detalle={kg("T-207")} />
      <Linea id="S206-T207" d="M200 1074 H150 V990" />
        </>
      )}
      {ver(parte, "a") && (
        <>
      <Linea id="R204-FONDO" d={`M280 700 V${Y_COLECTOR_FONDO}`} texto={[294, 818]} />
      <Valv id="XV-204F" x={280} y={722} vertical />
      <Valv id="HV-204F" x={280} y={760} vertical />
      <MirillaSim id="SG-204F" x={280} y={794} lado="l" />
      <LectLinea tag="AI-204C" x={294} y={790} />
      <Tubo d={`M200 ${Y_COLECTOR_FONDO} H470`} />
      {/* Bola de fondo S-206 */}
      <Linea id="FONDO-S206" d={`M280 ${Y_COLECTOR_FONDO} H260 V896`} texto={[304, 884]} />
      <Valv id="XV-206" x={260} y={858} vertical lado="l" />
      <Recipiente id="S-206" x={226} y={896} w={68} h={90} forma="bola" />
      <MirillaSim id="SG-206" x={310} y={910} rotulo="SG-206" />
      <LectLinea tag="LI-206" x={304} y={940} />
      <LectLinea tag="LI-206I" x={304} y={968} rotulo="LI-206I inferior" />
      <Linea id="S206-FONDO" d="M260 986 V1074" texto={[304, 1046]} />
      <Valv id="XV-206F" x={260} y={1010} vertical lado="l" />
      <Valv id="HV-206F" x={260} y={1044} vertical lado="l" />
      <LectLinea tag="AI-206C" x={304} y={1006} />
      <Linea id="S206-T207" d="M260 1074 H150 V990" />
      <Valv id="XV-206W" x={204} y={1074} lado="b" />
      <Linea id="S206-R204" d="M260 1074 H410" />
      <Valv id="XV-206R" x={318} y={1074} lado="b" />
      <Bomba id="P-208" x={376} y={1074} lado="b" />
      <Conector x={410} y={1074} texto="Al R-204" />
        </>
      )}
    </g>
  );
}

/* ───────────────────────────── Fondo: descarga ───────────────────────────── */

function RegionDescarga({ parte }: { parte?: Parte }) {
  const { s, lec } = useSim();
  const c = s.receptores["C-215"];
  const f = s.receptores["FN-210"];
  const destino = DESTINOS[s.destinoHoja];
  const txt = (tag: string) => {
    const l = lec[tag];
    return l ? String(typeof l.valor === "number" ? fmt(l.valor, 0) : l.valor) : "—";
  };
  return (
    <g transform="translate(0 40)">
      {ver(parte, "a") && (
        <>
      <T x={490} y={724} size={11}>
        {`Destino de la hoja: ${destino.nombre}`}
      </T>
      <Linea id="FONDO-P207" d={`M470 ${Y_COLECTOR_FONDO} H520 V940`} />
      <Valv id="XV-210" x={520} y={862} vertical />
      <Bomba id="P-207" x={520} y={906} />
      <Linea id="P207-C215" d="M520 940 H570 V1000" />
      <Valv id="XV-210C" x={570} y={968} vertical />
      <Caja
        sel={{ k: "recipiente", id: "C-215" }}
        x={512}
        y={1000}
        w={124}
        h={60}
        titulo="C-215 centrífuga"
        lineas={[c.listo ? DESTINOS["C-215"].listo : DESTINOS["C-215"].noListo, `cesta ${txt("LI-215")} L`]}
        label={`C-215, centrífuga, ${c.listo ? DESTINOS["C-215"].listo : DESTINOS["C-215"].noListo}; líquido en la cesta ${txt("LI-215")} L`}
      />
      <Linea id="C215-T208" d="M574 1060 V1096 H684" />
        </>
      )}
      {ver(parte, "b") && (
        <>
      <Linea id="P207-FN210" d="M520 940 H760 V1000" />
      <Valv id="XV-210F" x={760} y={968} vertical />
      <Caja
        sel={{ k: "recipiente", id: "FN-210" }}
        x={700}
        y={1000}
        w={124}
        h={60}
        titulo="FN-210 filtro"
        lineas={[f.listo ? DESTINOS["FN-210"].listo : DESTINOS["FN-210"].noListo, `líquido ${txt("LI-210F")} L`]}
        label={`FN-210, filtro Nutsche, ${f.listo ? DESTINOS["FN-210"].listo : DESTINOS["FN-210"].noListo}; líquido sobre la torta ${txt("LI-210F")} L`}
      />
      <Linea id="C215-T208" d="M574 1060 V1096 H880 V1060" />
      <Linea id="FN210-T208" d="M762 1060 V1096 H880 V1060" />
      <Recipiente id="T-208" x={850} y={960} w={60} h={100} />
        </>
      )}
    </g>
  );
}

/* ───────────────────────────── Dibujo ───────────────────────────── */

const DIBUJO: Record<Region, (p: { parte?: Parte }) => React.JSX.Element> = {
  ht: RegionHT,
  reactor: RegionReactor,
  cabeza: RegionCabeza,
  servicios: RegionServicios,
  decantacion: RegionDecantacion,
  descarga: RegionDescarga,
};

function unir(regiones: Region[]): [number, number, number, number] {
  const cs = regiones.map((r) => CAJA[r]);
  const x0 = Math.min(...cs.map((c) => c[0]));
  const y0 = Math.min(...cs.map((c) => c[1]));
  const x1 = Math.max(...cs.map((c) => c[0] + c[2]));
  const y1 = Math.max(...cs.map((c) => c[1] + c[3]));
  return [x0, y0, x1 - x0, y1 - y0];
}

function Lienzo({ vb, titulo, maxW, children }: { vb: [number, number, number, number]; titulo: string; maxW?: number; children: React.ReactNode }) {
  return (
    <div className={`${css.lienzo} rounded-[var(--radius-lg)] border border-line p-2 sm:p-3`}>
      <svg viewBox={vb.join(" ")} role="group" aria-label={titulo} style={maxW ? { maxWidth: maxW, marginInline: "auto" } : undefined}>
        <Patrones />
        {children}
      </svg>
    </div>
  );
}

/** Un dibujo del sinóptico con las regiones que se piden (escritorio y vista general). */
export function Dibujo({ regiones, titulo, maxW }: { regiones: Region[]; titulo: string; maxW?: number }) {
  return (
    <Lienzo vb={unir(regiones)} titulo={titulo} maxW={maxW}>
      {regiones.map((r) => {
        const D = DIBUJO[r];
        return <D key={r} />;
      })}
    </Lienzo>
  );
}

/** En móvil: cada región del área en uno o dos dibujos estrechos, uno debajo de otro. */
export function DibujoMovil({ area }: { area: AreaId }) {
  return (
    <div className="space-y-3">
      {REGIONES_AREA[area].flatMap((r) => {
        const D = DIBUJO[r];
        const c = CAJA_MOVIL[r];
        const partes: ["a" | "b", [number, number, number, number]][] = c.b ? [["a", c.a], ["b", c.b]] : [["a", c.a]];
        return partes.map(([p, vb], i) => (
          <Lienzo key={`${r}-${p}`} vb={vb} titulo={`${TITULO[r]}${c.b ? `, parte ${i + 1} de 2` : ""}`}>
            <D parte={c.b ? p : undefined} />
          </Lienzo>
        ));
      })}
    </div>
  );
}
