"use client";

import { Fragment } from "react";
import { DESTINOS, TOTALIZADORES } from "@/sim/reactor/v2/planta";
import { fmt, kgTotal, litros, nivelPct } from "@/sim/reactor/v2/model";
import type { AreaId, HtId, LineaId, TotalizadorId, ValvulaId } from "@/sim/reactor/v2/tipos";
import { useSim } from "./contexto";
import { BidonDibujo, Bomba, CentrifugaDibujo, Caja, Conector, FiltroSecadorDibujo, MotorCaja, Lect, LectLinea, LazoCaja, Linea, MirillaSim, Patrones, Pulsable, Recipiente, T, Tubo, VReg, Valv, estadoMotor } from "./Simbolos";
import css from "./sinoptico.module.css";
import { ultimoLod } from "./Faceplates";

/*
 * Sinóptico del R-204 v2 (docs/plan/reactor-v2.md, 8.1–8.3). Un único dibujo de planta en coordenadas fijas, partido
 * en regiones. La vista general dibuja todas; cada área dibuja solo las suyas (así no quedan elementos ocultos a los
 * que se llegue con el tabulador) y recorta el viewBox. En móvil, el área de fondo se parte en dos dibujos.
 */

type Region = "ht" | "reactor" | "cabeza" | "servicios" | "decantacion" | "descarga" | "centrifuga" | "secado";
/** En móvil cada región se parte en dibujos (a, b, c…) para que se lea a 360 px. */
type ParteId = "a" | "b" | "c" | "d" | "e";
type Parte = ParteId | undefined;
const ver = (parte: Parte, ...p: ParteId[]) => !parte || p.includes(parte);

type Vb = [number, number, number, number];
/** Recortes de cada parte en móvil (en orden). */
const CAJA_MOVIL: Record<Region, Partial<Record<ParteId, Vb | null>>> = {
  ht: { a: [0, 0, 286, 340], b: [250, 0, 228, 340] },
  reactor: { a: [184, 330, 286, 410], b: [0, 330, 200, 410] },
  cabeza: { a: [470, 0, 286, 420], b: [694, 30, 226, 440] },
  servicios: { a: [470, 476, 450, 230], b: null },
  decantacion: { a: [176, 740, 294, 420], b: [0, 856, 200, 224] },
  descarga: { a: [470, 738, 214, 422], b: [680, 956, 240, 204] },
  centrifuga: { a: [0, 1160, 372, 274], b: [150, 1350, 250, 290] },
  secado: { a: [530, 1160, 270, 370], b: [778, 1226, 164, 300], c: [400, 1270, 160, 270], d: [540, 1520, 200, 180], e: [740, 1520, 190, 180] },
};

const CAJA: Record<Region, [number, number, number, number]> = {
  ht: [0, 0, 470, 340],
  reactor: [0, 326, 470, 414],
  cabeza: [470, 0, 450, 470],
  servicios: [470, 470, 450, 270],
  decantacion: [0, 740, 470, 420],
  descarga: [470, 740, 450, 420],
  centrifuga: [0, 1160, 400, 540],
  secado: [400, 1160, 542, 540],
};

const TITULO: Record<Region, string> = {
  ht: "Tanques de cabeza",
  reactor: "Reactor y camisa",
  cabeza: "Cabeza: condensador, S-204 y D-204",
  servicios: "Servicios",
  decantacion: "Fondo: decantación y bola S-206",
  descarga: "Descarga a centrífuga o filtro",
  centrifuga: "Centrífuga C-215 y aguas madres",
  secado: "Filtro-secador FN-210 y envasado",
};


export const REGIONES_AREA: Record<AreaId, Region[]> = {
  general: ["ht", "reactor", "cabeza", "servicios", "decantacion", "descarga", "centrifuga", "secado"],
  ht: ["ht"],
  reactor: ["reactor"],
  cabeza: ["cabeza"],
  fondo: ["decantacion", "descarga"],
  servicios: ["servicios"],
  aislamiento: ["centrifuga", "secado"],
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
      {/* Relleno de HT-214 desde T-210 para los lavados de la torta (14.1) */}
      <T x={286} y={11} size={10} anchor="middle" suave>
        De T-210
      </T>
      <Linea id="T210-HT214" d="M286 16 V70" />
      <Valv id="XV-210B" x={286} y={38} vertical />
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
      <Linea id="T210-HT214" d="M548 668 H700" />
      <Valv id="HV-210" x={586} y={668} lado="t" />
      <Bomba id="P-210" x={640} y={668} lado="t" />
      <Conector x={700} y={668} texto="A HT-211 (XV-210A)" />
      <T x={713} y={686} size={10.5} suave>
        y a HT-214 (XV-210B)
      </T>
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
  const { s } = useSim();
  const destino = DESTINOS[s.destinoHoja];
  return (
    <g transform="translate(0 40)">
      {ver(parte, "a") && (
        <>
      <T x={490} y={712} size={11}>
        Destino de la hoja:
      </T>
      <T x={490} y={726} size={11}>
        {destino.nombre}
      </T>
      <Linea id="FONDO-P207" d={`M470 ${Y_COLECTOR_FONDO} H520 V940`} />
      <Valv id="XV-210" x={520} y={862} vertical />
      <Bomba id="P-207" x={520} y={906} />
      <Linea id="P207-C215" d="M520 940 H570 V1120" texto={[580, 1030]} />
      <Valv id="XV-210C" x={570} y={988} vertical />
      <Conector x={570} y={1100} dir="d" texto="" />
      <T x={582} y={1112} size={10.5} suave>
        A C-215
      </T>
        </>
      )}
      {ver(parte, "b") && (
        <>
      <Linea id="P207-FN210" d="M520 940 H760 V1120" texto={[770, 1030]} />
      <Valv id="XV-210F" x={760} y={988} vertical />
      <Conector x={760} y={1100} dir="d" texto="" />
      <T x={772} y={1112} size={10.5} suave>
        Al FN-210
      </T>
        </>
      )}
    </g>
  );
}

/* ───────────────────────────── Aislamiento: centrífuga C-215 ───────────────────────────── */

/** Texto de una lectura del motor (o «—» si aún no existe). */
function useTxt() {
  const { lec } = useSim();
  return (tag: string, dec = 0) => {
    const l = lec[tag];
    return l ? String(typeof l.valor === "number" ? fmt(l.valor, dec) : l.valor) : "—";
  };
}

function RegionCentrifuga({ parte }: { parte?: Parte }) {
  const { s } = useSim();
  const txt = useTxt();
  const c = s.receptores["C-215"];
  const gira = s.cf.rpm > 5;
  const rasqueta = s.cf.rasqueteoHasta !== null && s.cf.rasqueteoHasta > s.t;
  const estado = c.listo ? DESTINOS["C-215"].listo : DESTINOS["C-215"].noListo;
  return (
    <g>
      {ver(parte, "a") && (
        <>
      {/* Suspensión desde P-207 (área de fondo) y tolueno frío de HT-214 para lavar la torta en la cesta */}
      <Linea id="P207-C215" d="M570 1160 V1180 H240 V1250" texto={[250, 1216]} />
      <T x={250} y={1198} size={10.5} suave>
        De P-207 (XV-210C)
      </T>
      <T x={180} y={1174} size={10.5} anchor="middle" suave>
        De HT-214
      </T>
      <Linea id="HT214-C215" d="M180 1180 V1250" />
      <Valv id="XV-214C" x={180} y={1212} vertical lado="l" />
      <Pulsable
        sel={{ k: "recipiente", id: "C-215" }}
        label={`C-215, centrífuga de cesta, ${estado}; ${gira ? `gira a ${fmt(s.cf.rpm, 0)} rpm` : "parada"}${rasqueta ? ", rasqueta cortando la torta" : ""}; líquido en la cesta ${txt("LI-215")} L; torta ${txt("WI-215")} kg`}
        caja={[144, 1230, 182, 142]}
      >
        <CentrifugaDibujo x={150} y={1236} w={170} h={124} liquido={c.liquido / 300} torta={c.mTorta / 250} gira={gira} humeda />
        <T x={158} y={1250} size={11.5} mono bold>
          C-215
        </T>
        {rasqueta && (
          <T x={312} y={1250} size={10.5} anchor="end" bold>
            rasqueta
          </T>
        )}
      </Pulsable>
      <MotorCaja id="M-215" x={235} y={1394} extra={`${fmt(s.cf.rpm, 0)} rpm`} lado="l" />
      <LectLinea tag="XI-215" x={8} y={1250} rotulo="XI-215 estado" />
      <LectLinea tag="SI-215" x={8} y={1282} rotulo="SI-215 giro" />
      <LectLinea tag="LI-215" x={8} y={1314} rotulo="LI-215 líquido" />
      <LectLinea tag="WI-215" x={8} y={1346} rotulo="WI-215 torta" />
      <LectLinea tag="XI-215R" x={8} y={1378} rotulo="XI-215R rasqueta" />
      <LectLinea tag="SG-215" x={8} y={1410} rotulo="SG-215 filtrado" />
        </>
      )}
      {ver(parte, "b") && (
        <>
      {/* Aguas madres y lavados de la cesta a T-208 */}
      <Linea id="C215-T208" d="M166 1360 V1480 H318 V1520" texto={[174, 1474]} />
      <T x={174} y={1448} size={10.5} suave>
        Aguas madres
      </T>
      {/* Torta húmeda: la rasqueta la corta y cae por la tolva y XV-215D al FN-210 (13.2) */}
      <Linea id="C215-FN210" d="M290 1360 V1440 H400" texto={[300, 1472]} />
      <Valv id="XV-215D" x={290} y={1398} vertical />
      <T x={300} y={1458} size={10.5} suave>
        Torta al FN-210
      </T>
      <Recipiente id="T-208" x={286} y={1520} w={64} h={96} rotulo="dentro" />
      <LectLinea tag="LI-208" x={278} y={1560} anchor="end" rotulo="LI-208" />
        </>
      )}
    </g>
  );
}

/* ───────────────────────────── Secado: filtro-secador FN-210 ───────────────────────────── */

/** Geometría del FN-210 en el dibujo (coordenadas absolutas). */
const FN = { x: 560, y: 1300, w: 180, h: 210 };
const Y_PLACA = FN.y + FN.h * 0.8;

/** Envase dibujado: capacidad de referencia para el nivel del dibujo (bidón 50 kg, big-bag 500 kg). */
const CAP_ENVASE = { bidon: 60, bigbag: 550 } as const;

function RegionSecado({ parte }: { parte?: Parte }) {
  const { s, lec } = useSim();
  const txt = useTxt();
  const f = s.receptores["FN-210"];
  const fn = s.fn;
  const estado = f.listo ? DESTINOS["FN-210"].listo : DESTINOS["FN-210"].noListo;
  const m210 = s.motores["M-210"];
  const lod = ultimoLod(s);
  // El dibujo enseña lo que se vería: líquido sobre la torta, torta (unos 560 kg el lote entero) y si aún moja
  const retenido = kgTotal(fn.retenido);
  const humeda = f.mTorta > 1 && retenido / (retenido + f.mTorta) > 0.02;
  const camisa = fn.tj >= 35 ? "caliente" : fn.tj <= 18 ? "fria" : "parada";
  const camisaTxt = camisa === "caliente" ? "camisa caliente" : camisa === "fria" ? "camisa fría" : "camisa templada";
  const env = s.envasado;
  const cerrados = env.cerrados.slice(-3);
  return (
    <g>
      {ver(parte, "c") && (
        <>
      {/* Torta húmeda de C-215 por la boca de carga */}
      <Linea id="C215-FN210" d="M400 1440 H424 V1282 H576 V1330" />
      {/* Nitrógeno (PCV-210, 1,0 bar g) y venteo al lavador, por el lado izquierdo */}
      <Linea id="N2-FN210" d="M440 1340 H562" texto={[440, 1356]} />
      <T x={440} y={1334} size={10.5} suave>
        N₂
      </T>
      <Valv id="XV-210N" x={520} y={1340} lado="t" />
      <Linea id="FN210-VENT" d="M562 1368 H440" />
      <T x={440} y={1386} size={10.5} suave>
        Lavador
      </T>
      <Valv id="XV-210V" x={520} y={1368} lado="b" />
      {/* Unidad de la camisa */}
      <Tubo d="M546 1436 H554" />
      <Caja
        sel={{ k: "equipo", id: "TCU-210" }}
        x={420}
        y={1410}
        w={126}
        h={52}
        titulo="TCU-210"
        lineas={[`consigna ${fmt(fn.spCamisa, 0)} °C`, `camisa ${fmt(fn.tj, 1)} °C`]}
        label={`TCU-210, camisa del FN-210: consigna ${fmt(fn.spCamisa, 0)} °C, camisa ${fmt(fn.tj, 1)} °C`}
      />
      <LectLinea tag="ZI-210" x={420} y={1484} rotulo="ZI-210 palas" />
      <LectLinea tag="II-210" x={496} y={1484} rotulo="II-210" />
      <LectLinea tag="SI-210" x={420} y={1516} rotulo="SI-210 giro" />
        </>
      )}
      {ver(parte, "a") && (
        <>
      {/* Entradas por arriba: tolueno frío de HT-214, suspensión de P-207; salida de vacío al E-210 */}
      <T x={604} y={1174} size={10.5} anchor="middle" suave>
        De HT-214
      </T>
      <Linea id="HT214-FN210" d="M604 1180 V1330" />
      <Valv id="XV-214F" x={604} y={1222} vertical lado="l" />
      <Linea id="P207-FN210" d="M760 1160 V1170 H716 V1330" texto={[724, 1212]} />
      <T x={724} y={1188} size={10.5} suave>
        De P-207
      </T>
      <Linea id="FN210-E210" d="M736 1330 V1250 H790" />
      <Valv id="XV-210P" x={764} y={1250} lado="t" />
      {/* Eje del agitador desde el motorreductor */}
      <line x1={650} y1={1210} x2={650} y2={1290} stroke="var(--equipo)" strokeWidth={3} pointerEvents="none" />
      <MotorCaja id="M-210" x={650} y={1200} extra={`${fmt(Number(lec["SI-210"]?.valor ?? 0), 0)} rpm`} />
      <Pulsable
        sel={{ k: "recipiente", id: "FN-210" }}
        label={`FN-210, filtro-secador agitado, ${estado}; líquido sobre la torta ${txt("LI-210F")} L; torta ${txt("WI-210F")} kg${humeda ? ", húmeda" : ""}; palas al ${fmt(fn.altura, 0)} %${m210.funciona ? " girando" : " paradas"}; ${camisaTxt}; producto ${txt("TI-210", 1)} °C${lod ? `; último LOD ${fmt(lod.lod, 2)} %` : ""}`}
        caja={[548, 1290, 206, 232]}
      >
        <FiltroSecadorDibujo x={FN.x} y={FN.y} w={FN.w} h={FN.h} liquido={f.liquido / 1600} torta={f.mTorta / 600} altura={fn.altura / 100} gira={m210.funciona} humeda={humeda} camisa={camisa} />
        <T x={572} y={1414} size={12} mono bold>
          FN-210
        </T>
        <T x={572} y={1428} size={10} suave>
          {camisaTxt}
        </T>
        <T x={572} y={Y_PLACA + 24} size={10} suave>
          placa filtrante
        </T>
        <T x={728} y={Y_PLACA + 24} size={10.5} anchor="end" mono>
          {lod ? `LOD ${fmt(lod.lod, 2)} %` : f.mTorta > 1 ? (humeda ? "torta húmeda" : "torta") : ""}
        </T>
      </Pulsable>
        </>
      )}
      {ver(parte, "b") && (
        <>
      <Caja sel={{ k: "equipo", id: "E-210" }} x={790} y={1236} w={80} h={28} titulo="E-210" label="E-210, condensador del secado del FN-210, con glicol" />
      <Linea id="FN210-E210" d="M870 1250 H922" />
      <Bomba id="P-211" x={900} y={1250} lado="b" />
      <Linea id="E210-D210" d="M830 1264 V1296" />
      <Recipiente id="D-210" x={804} y={1296} w={52} h={70} rotulo="dentro" />
      <LectLinea tag="LI-210C" x={862} y={1322} rotulo="LI-210C" />
      <LectLinea tag="PI-210" x={784} y={1392} rotulo="PI-210" />
      <LectLinea tag="PI-210.abs" x={852} y={1424} rotulo="PI-210.abs" />
      <LectLinea tag="AI-210" x={784} y={1424} rotulo="AI-210 O₂" />
      <LectLinea tag="TI-210" x={784} y={1456} rotulo="TI-210" />
      <LectLinea tag="TI-210B" x={852} y={1456} rotulo="TI-210B" />
      <LectLinea tag="TI-210J" x={784} y={1488} rotulo="TI-210J" />
        </>
      )}
      {ver(parte, "d") && (
        <>
      {/* Filtrado y lavados por debajo de la placa a T-208 */}
      <Linea id="FN210-T208" d={`M650 ${FN.y + FN.h} V1650 H318 V1616`} texto={[660, 1644]} />
      <Valv id="XV-210S" x={650} y={1540} vertical />
      <LectLinea tag="FI-210S" x={664} y={1580} rotulo="FI-210S" />
      <LectLinea tag="XI-210" x={556} y={1550} rotulo="XI-210" />
      <LectLinea tag="LI-210F" x={556} y={1582} rotulo="LI-210F líq." />
      <LectLinea tag="WI-210F" x={556} y={1614} rotulo="WI-210F torta" />
        </>
      )}
      {ver(parte, "e") && (
        <>
      {/* Descarga lateral al envase sobre la báscula WI-210E */}
      <Linea id="FN210-ENV" d={`M754 ${Y_PLACA - 9} H770 V1596`} texto={[778, 1572]} />
      <Valv id="XV-210D" x={770} y={1548} vertical />
      <Pulsable
        sel={{ k: "equipo", id: "WI-210E" }}
        label={`WI-210E, báscula de envasado: ${env.enBascula ? `${env.enBascula.envase === "bidon" ? "bidón" : "big-bag"} con ${txt("WI-210E", 1)} kg` : "sin envase"}; ${env.cerrados.length} envases cerrados`}
        caja={[746, 1594, 50, 100]}
      >
        {env.enBascula ? (
          <BidonDibujo x={754} y={1600} w={env.enBascula.envase === "bidon" ? 32 : 36} h={44} lleno={env.enBascula.kg / CAP_ENVASE[env.enBascula.envase]} texto="" actual />
        ) : (
          <T x={770} y={1630} size={10} anchor="middle" suave>
            vacía
          </T>
        )}
        <rect x={748} y={1650} width={44} height={6} rx={2} fill="var(--equipo)" />
        <T x={770} y={1670} size={10.5} anchor="middle" mono bold>
          WI-210E
        </T>
        <T x={770} y={1684} size={10.5} anchor="middle" mono>
          {`${txt("WI-210E", 1)} kg`}
        </T>
      </Pulsable>
      {cerrados.map((c, i) => (
        <BidonDibujo key={c.n} x={806 + i * 40} y={1606} w={30} h={44} lleno={c.neto / CAP_ENVASE[c.envase]} texto={`${fmt(c.indicado, 0)} kg`} />
      ))}
      <T x={846} y={1592} size={10.5} suave>
        {`Cerrados: ${env.cerrados.length}`}
      </T>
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
  centrifuga: RegionCentrifuga,
  secado: RegionSecado,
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

/** En móvil: cada región del área en uno o varios dibujos estrechos, uno debajo de otro. */
export function DibujoMovil({ area }: { area: AreaId }) {
  return (
    <div className="space-y-3">
      {REGIONES_AREA[area].flatMap((r) => {
        const D = DIBUJO[r];
        const partes = (Object.entries(CAJA_MOVIL[r]) as [ParteId, Vb | null][]).filter((x): x is [ParteId, Vb] => !!x[1]);
        const n = partes.length;
        return partes.map(([p, vb], i) => (
          // Las partes estrechas no se estiran a todo el ancho: como mucho 1,35 px por unidad del dibujo
          <Lienzo key={`${r}-${p}`} vb={vb} titulo={`${TITULO[r]}${n > 1 ? `, parte ${i + 1} de ${n}` : ""}`} maxW={vb[2] < 200 ? Math.round(vb[2] * 1.35) : undefined}>
            <D parte={n > 1 ? p : undefined} />
          </Lienzo>
        ));
      })}
    </div>
  );
}
