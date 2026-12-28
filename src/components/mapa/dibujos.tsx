import type { ReactNode } from "react";
import type { EquipoId } from "@/content/equipos-planta";

// Dibujos en corte de los equipos del mapa de planta, todos en un lienzo de 360 × 280 con el suelo en y = 262.
// Colores en globals.css (--dib-*), así valen en claro y en oscuro. Las posiciones de las piezas numeradas están en
// src/content/equipos-planta.ts: si se mueve una pieza aquí, hay que mover su punto allí.

const trazo = { stroke: "var(--dib-trazo)", strokeWidth: 2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const acero = { ...trazo, fill: "var(--dib-acero)" };
const claro = { ...trazo, fill: "var(--dib-claro)" };
const hueco = { ...trazo, fill: "var(--dib-interior)" };
const linea = { ...trazo, fill: "none" };
const camisa = { ...trazo, fill: "var(--dib-camisa)" };
const solido = { ...trazo, strokeWidth: 1.5, fill: "var(--dib-solido)" };
const LIQ = "var(--dib-liquido)";
const LIQ2 = "var(--dib-liquido-claro)";

/** Tubería: borde oscuro y alma clara (o del color de lo que lleva). */
function Tubo({ d, w = 8, lleva = "var(--dib-interior)" }: { d: string; w?: number; lleva?: string }) {
  return (
    <>
      <path d={d} fill="none" stroke="var(--dib-trazo)" strokeWidth={w} strokeLinejoin="round" />
      <path d={d} fill="none" stroke={lleva} strokeWidth={w - 3.5} strokeLinejoin="round" />
    </>
  );
}

/** Válvula: dos triángulos enfrentados. */
function Valvula({ x, y, v = false, s = 8 }: { x: number; y: number; v?: boolean; s?: number }) {
  return <path d={`M${-s} ${-s * 0.75}L${s} ${s * 0.75}V${-s * 0.75}L${-s} ${s * 0.75}Z`} transform={`translate(${x} ${y})${v ? " rotate(90)" : ""}`} {...claro} />;
}

/** Punta de flecha con cola corta, para el sentido de un caudal. */
function Flecha({ x, y, giro = 0, largo = 16 }: { x: number; y: number; giro?: number; largo?: number }) {
  return (
    <path d={`M${-largo} 0H0M-5 -4.5L0 0L-5 4.5`} transform={`translate(${x} ${y}) rotate(${giro})`} fill="none" stroke="var(--accent)" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
  );
}

/** Puntos de sólido: posiciones fijas para que el dibujo sea siempre igual. */
function Granos({ pts, r = 2.4 }: { pts: [number, number][]; r?: number }) {
  return (
    <>
      {pts.map(([x, y]) => (
        <rect key={`${x},${y}`} x={x - r} y={y - r} width={2 * r} height={2 * r} transform={`rotate(${(x * 7 + y * 3) % 90} ${x} ${y})`} fill="var(--dib-solido)" stroke="var(--dib-trazo)" strokeWidth={1} />
      ))}
    </>
  );
}

const Suelo = () => <path d="M8 262H352" stroke="var(--dib-trazo)" strokeWidth={2} strokeLinecap="round" opacity={0.55} />;

/** Bidón con aros. */
function Bidon({ x, y, w = 34, h = 46 }: { x: number; y: number; w?: number; h?: number }) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx={3} {...acero} />
      <path d={`M${x} ${y + h / 3}H${x + w}M${x} ${y + (2 * h) / 3}H${x + w}`} {...linea} strokeWidth={1.2} />
    </>
  );
}

function Palet({ x, w }: { x: number; w: number }) {
  return (
    <>
      <rect x={x} y={248} width={w} height={4} {...claro} strokeWidth={1.5} />
      {[0, 0.5, 1].map((k) => (
        <rect key={k} x={x + k * (w - 10)} y={252} width={10} height={9} {...claro} strokeWidth={1.5} />
      ))}
    </>
  );
}

/** Esfera graduada de vidrio. */
function Esfera({ x, y, r = 24 }: { x: number; y: number; r?: number }) {
  const dx = r * 0.98;
  return (
    <>
      <circle cx={x} cy={y} r={r} fill="var(--dib-interior)" />
      <path d={`M${x - dx} ${y + 4}A${r} ${r} 0 0 0 ${x + dx} ${y + 4}Z`} fill={LIQ} />
      <circle cx={x} cy={y} r={r} {...linea} />
      <path d={`M${x + 8} ${y - 12}h7M${x + 8} ${y - 4}h10M${x + 8} ${y + 4}h7M${x + 8} ${y + 12}h7`} {...linea} strokeWidth={1.2} />
      <rect x={x - 5} y={y - r - 8} width={10} height={8} {...claro} />
    </>
  );
}

/** El R-501 en corte. `cristal`: en cristalización, con sólido y agua en la camisa. */
function Reactor({ cristal = false }: { cristal?: boolean }) {
  return (
    <>
      <Suelo />
      <path d="M122 196V262M258 196V262" {...linea} strokeWidth={5} />
      {/* Esfera y su bajante */}
      <Tubo d="M66 66V74H136V94" lleva={LIQ} w={7} />
      <Esfera x={66} y={44} />
      <Valvula x={104} y={74} s={7} />
      {/* Camisa y vaso */}
      <path d="M118 112V180Q118 230 190 230Q262 230 262 180V112Z" {...camisa} />
      <path d="M130 100Q130 72 190 72Q250 72 250 100V178Q250 218 190 218Q130 218 130 178Z" {...hueco} strokeWidth={3} />
      <path d="M131.5 126H248.5V178Q248.5 216.5 190 216.5Q131.5 216.5 131.5 178Z" fill={cristal ? LIQ2 : LIQ} />
      <path d="M131.5 126H248.5" stroke="var(--dib-trazo)" strokeWidth={1.2} />
      <path d="M124 100H256" {...linea} strokeWidth={4} />
      {/* Deflector o sonda, según el dibujo */}
      {cristal ? (
        <>
          <path d="M228 74V176" {...linea} strokeWidth={4} />
          <circle cx={228} cy={66} r={8} {...claro} />
        </>
      ) : (
        <>
          <rect x={230} y={92} width={8} height={92} rx={2} {...acero} />
          <path d="M152 86V178" {...linea} strokeWidth={4} />
        </>
      )}
      {/* Agitador */}
      <path d="M190 48V194" {...linea} strokeWidth={5} />
      <path d="M160 200Q176 184 190 194Q204 184 220 200Q204 206 190 200Q176 206 160 200Z" {...acero} />
      <rect x={176} y={14} width={28} height={30} rx={3} {...acero} />
      <path d="M176 22H204M176 29H204M176 36H204" {...linea} strokeWidth={1.2} />
      <rect x={181} y={44} width={18} height={26} {...claro} />
      {/* Boca de carga y seguridad */}
      <rect x={152} y={66} width={22} height={12} rx={2} {...claro} />
      <path d="M149 66H177" {...linea} strokeWidth={4} />
      {!cristal && (
        <>
          <Tubo d="M238 82V60" w={7} />
          <Valvula x={238} y={56} v s={8} />
          <path d="M238 48V36M233 45l10 -3M233 41l10 -3" {...linea} strokeWidth={1.5} />
        </>
      )}
      {/* Fondo */}
      <Tubo d="M190 228V262" w={9} />
      <Valvula x={190} y={242} v />
      {/* Entrada y salida de la camisa */}
      <Tubo d="M262 122H292" w={8} lleva="var(--dib-camisa)" />
      <Tubo d="M250 208H292" w={8} lleva="var(--dib-camisa)" />
      <Flecha x={312} y={122} />
      <Flecha x={298} y={208} giro={180} largo={14} />
      {cristal && (
        <Granos pts={[[144, 146], [160, 138], [154, 162], [172, 152], [142, 180], [154, 194], [170, 176], [178, 210], [204, 146], [216, 158], [206, 174], [240, 150], [238, 172], [228, 190], [204, 211], [238, 194], [166, 209]]} />
      )}
    </>
  );
}

const DIBUJOS: Record<EquipoId, () => ReactNode> = {
  almacen: () => (
    <>
      <Suelo />
      {/* Dos zonas separadas */}
      <rect x={34} y={48} width={132} height={214} fill="var(--dib-interior)" stroke="var(--dib-trazo)" strokeWidth={2} strokeDasharray="7 5" />
      <rect x={194} y={48} width={132} height={214} {...hueco} />
      {/* Estanterías */}
      {[42, 202].map((x) => (
        <g key={x}>
          <path d={`M${x} 60V262M${x + 116} 60V262`} {...linea} strokeWidth={5} />
          <path d={`M${x} 142H${x + 116}`} {...linea} strokeWidth={5} />
        </g>
      ))}
      <Bidon x={54} y={94} />
      <Bidon x={92} y={94} />
      <Bidon x={214} y={94} />
      <Bidon x={252} y={94} />
      <Palet x={48} w={104} />
      <Bidon x={52} y={200} w={30} h={48} />
      <Bidon x={85} y={200} w={30} h={48} />
      <Bidon x={118} y={200} w={30} h={48} />
      <Bidon x={52} y={152} w={30} h={48} />
      <Bidon x={85} y={152} w={30} h={48} />
      {/* Contenedor de líquidos con jaula */}
      <Palet x={210} w={100} />
      <rect x={214} y={164} width={92} height={84} rx={6} {...hueco} />
      <path d="M215 184H305V242Q305 247 300 247H220Q215 247 215 242Z" fill={LIQ} />
      <path d="M237 164V248M260 164V248M283 164V248M214 192H306M214 220H306" {...linea} strokeWidth={1.4} />
      <rect x={250} y={157} width={20} height={7} {...acero} />
      {/* Etiquetas: interrogación (pendiente) y marca de visto (aprobado); nunca solo el color */}
      <rect x={100} y={80} width={24} height={22} rx={3} {...claro} />
      <path d="M108.5 88.500q0-4 3.5-4t3.5 3.500q0 2-3.5 4M112 95.500v.6" {...linea} strokeWidth={2} />
      <rect x={260} y={80} width={24} height={22} rx={3} fill="var(--accent)" stroke="var(--dib-trazo)" strokeWidth={2} />
      <path d="M266 91l4.5 4.500l8-9" fill="none" stroke="var(--on-accent)" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),

  pesada: () => (
    <>
      <Suelo />
      <path d="M60 262V28H300V262" {...hueco} />
      <rect x={60} y={28} width={240} height={24} {...acero} />
      <path d="M84 28V52M108 28V52M132 28V52M156 28V52M180 28V52M204 28V52M228 28V52M252 28V52M276 28V52" {...linea} strokeWidth={1.2} />
      {[100, 140, 220, 260].map((x) => (
        <Flecha key={x} x={x} y={x === 260 ? 92 : 112} giro={90} largo={34} />
      ))}
      {/* Rejilla de extracción al fondo */}
      <rect x={64} y={186} width={44} height={62} {...claro} />
      <path d="M68 196H104M68 206H104M68 216H104M68 226H104M68 236H104" {...linea} strokeWidth={1.5} />
      {/* Báscula y bidón en corte */}
      <rect x={126} y={240} width={112} height={12} rx={2} {...acero} />
      <path d="M136 252V262M228 252V262" {...linea} strokeWidth={5} />
      <path d="M150 156V240H214V156" {...hueco} />
      <path d="M154 190Q168 178 182 184Q198 176 210 188V237H154Z" {...solido} />
      <path d="M154 237V152Q148 142 144 150M210 237V152Q216 142 220 150" fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinecap="round" />
      {/* Cucharón */}
      <path d="M176 172l22 -18l8 10l-22 18q-8 0 -8 -10Z" {...acero} />
      <path d="M203 158L222 140" {...linea} strokeWidth={5} />
      {/* Indicador */}
      <path d="M238 246H274V146" {...linea} strokeWidth={4} />
      <rect x={252} y={108} width={42} height={38} rx={4} {...acero} />
      <rect x={257} y={114} width={32} height={14} rx={2} fill="var(--dib-interior)" stroke="var(--dib-trazo)" strokeWidth={1.2} />
      <path d="M262 121H283" stroke="var(--accent)" strokeWidth={4} strokeDasharray="4 3" />
      <path d="M262 146V166l4 -3l4 3l4 -3l4 3l4 -3V146" {...claro} strokeWidth={1.4} />
    </>
  ),

  reactor: () => <Reactor />,
  cristalizador: () => <Reactor cristal />,

  decantacion: () => (
    <>
      <Suelo />
      <path d="M124 130V262M236 130V262" {...linea} strokeWidth={5} />
      <path d="M124 72Q124 50 180 50Q236 50 236 72V134Q236 146 188 170H172Q124 146 124 134Z" {...hueco} strokeWidth={3} />
      <path d="M125.5 76H234.500V112H125.500Z" fill={LIQ2} />
      <path d="M125.5 112H234.500V134Q234.5 145 187.5 168.500H172.500Q125.5 145 125.5 134Z" fill={LIQ} />
      <path d="M125.5 76H234.5" stroke="var(--dib-trazo)" strokeWidth={1.2} />
      <path d="M125.5 112H234.5" stroke="var(--dib-trazo)" strokeWidth={2.4} />
      <path d="M118 72H242" {...linea} strokeWidth={4} />
      <path d="M180 42V146" {...linea} strokeWidth={5} />
      <path d="M160 146H200" {...linea} strokeWidth={7} />
      <rect x={166} y={12} width={28} height={30} rx={3} {...acero} />
      <path d="M166 20H194M166 27H194M166 34H194" {...linea} strokeWidth={1.2} />
      {/* Visor y reparto */}
      <Tubo d="M180 170V212" w={12} lleva={LIQ} />
      <rect x={171} y={176} width={18} height={18} rx={2} fill={LIQ} stroke="var(--dib-trazo)" strokeWidth={2.4} />
      <path d="M168 176H192M168 194H192" {...linea} strokeWidth={4} />
      <Tubo d="M180 212H84V226" lleva={LIQ} />
      <Tubo d="M180 212H276V226" lleva={LIQ2} />
      <Valvula x={146} y={212} />
      <Valvula x={214} y={212} />
      <rect x={52} y={226} width={64} height={35} rx={5} {...hueco} />
      <path d="M53.5 238H114.500V255Q114.5 259.5 110 259.500H58Q53.5 259.5 53.5 255Z" fill={LIQ} />
      <rect x={244} y={226} width={64} height={35} rx={5} {...hueco} />
      <path d="M245.5 244H306.500V255Q306.5 259.5 302 259.500H250Q245.5 259.5 245.5 255Z" fill={LIQ2} />
    </>
  ),

  destilacion: () => (
    <>
      <Suelo />
      <Tubo d="M58 158V30H190V46" w={11} />
      <Flecha x={148} y={30} largo={18} />
      {/* Reactor */}
      <path d="M30 210V262M118 210V262" {...linea} strokeWidth={5} />
      <path d="M26 182V214Q26 246 74 246Q122 246 122 214V182Z" {...camisa} />
      <path d="M35 172Q35 154 74 154Q113 154 113 172V212Q113 237 74 237Q35 237 35 212Z" {...hueco} strokeWidth={3} />
      <path d="M36.5 192H111.500V212Q111.5 235.5 74 235.500Q36.5 235.5 36.5 212Z" fill={LIQ} />
      <path d="M30 172H118" {...linea} strokeWidth={4} />
      <path d="M78 146V222M60 224H96" {...linea} strokeWidth={4} />
      <rect x={69} y={130} width={18} height={18} rx={2} {...acero} />
      {[[48, 206], [60, 200], [92, 204], [102, 214], [54, 220], [100, 198]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={3} fill="var(--dib-interior)" stroke="var(--dib-trazo)" strokeWidth={1} />
      ))}
      {/* Condensador con serpentín */}
      <rect x={168} y={46} width={44} height={84} rx={6} {...hueco} />
      <path d="M212 114H204Q176 112 176 105T190 98T204 91T190 84T176 77T190 70T204 60H212" fill="none" stroke="var(--dib-trazo)" strokeWidth={6} />
      <path d="M212 114H204Q176 112 176 105T190 98T204 91T190 84T176 77T190 70T204 60H212" fill="none" stroke={LIQ} strokeWidth={3} />
      <Tubo d="M212 114H240" w={7} lleva={LIQ} />
      <Tubo d="M212 60H240" w={7} lleva={LIQ} />
      <Flecha x={219} y={125} giro={180} largo={20} />
      <Flecha x={238} y={49} largo={20} />
      {/* Retorno y paso al receptor */}
      <Tubo d="M190 130V146H102V158" lleva={LIQ} />
      <Tubo d="M190 146H226V176" lleva={LIQ} />
      <Valvula x={146} y={146} />
      <Valvula x={210} y={146} s={7} />
      {/* Receptor */}
      <path d="M204 238V262M262 238V262" {...linea} strokeWidth={5} />
      <rect x={200} y={174} width={66} height={70} rx={12} {...hueco} />
      <path d="M201.5 210H264.500V232Q264.5 242.5 254 242.500H212Q201.5 242.5 201.5 232Z" fill={LIQ} />
      <path d="M252 186h8M252 198h8M252 210h8M252 222h8" {...linea} strokeWidth={1.2} />
      {/* Vacío */}
      <Tubo d="M250 174V146H318V204" />
      <Flecha x={298} y={146} largo={18} />
      <circle cx={318} cy={222} r={20} {...acero} />
      <circle cx={318} cy={222} r={9} {...claro} />
      <path d="M318 213V231M309 222H327" {...linea} strokeWidth={1.5} />
      <path d="M298 250H338M306 238L302 250M330 238L334 250M302 250V262M334 250V262" {...linea} strokeWidth={3} />
    </>
  ),

  "filtro-secador": () => (
    <>
      <Suelo />
      <path d="M96 196V262M264 196V262" {...linea} strokeWidth={6} />
      <path d="M84 100H276V174H84Z" {...camisa} />
      <path d="M94 88Q94 62 180 62Q266 62 266 88V192Q266 208 180 214Q94 208 94 192Z" {...hueco} strokeWidth={3} />
      <path d="M86 88H274" {...linea} strokeWidth={5} />
      {/* Cámara del filtrado, placa con tela, torta y líquido */}
      <path d="M95.5 186H264.500V192Q264.5 206.5 180 212.500Q95.5 206.5 95.5 192Z" fill={LIQ} />
      <rect x={95.5} y={128} width={169} height={20} fill={LIQ2} />
      <rect x={95.5} y={148} width={169} height={30} {...solido} />
      <rect x={94} y={181} width={172} height={6} {...acero} strokeWidth={1.4} />
      <path d="M95 179.500H265" stroke="var(--accent)" strokeWidth={3} strokeDasharray="5 3" />
      <Granos pts={[[108, 156], [130, 168], [150, 157], [206, 158], [228, 168], [248, 156], [170, 170], [192, 168]]} r={2} />
      {/* Agitador */}
      <path d="M180 42V122" {...linea} strokeWidth={6} />
      <path d="M108 124Q144 112 180 122Q216 132 252 120" {...linea} strokeWidth={8} />
      <rect x={164} y={10} width={32} height={32} rx={3} {...acero} />
      <path d="M164 19H196M164 26H196M164 33H196" {...linea} strokeWidth={1.2} />
      <Flecha x={214} y={26} giro={-90} largo={12} />
      <Flecha x={214} y={46} giro={90} largo={12} />
      {/* N2 */}
      <Tubo d="M122 72V34H88" />
      <Valvula x={122} y={50} v />
      <Flecha x={86} y={34} largo={22} />
      {/* Filtrado */}
      <Tubo d="M180 212V240H132" lleva={LIQ} w={9} />
      <Valvula x={156} y={240} />
      <Flecha x={122} y={240} giro={180} largo={14} />
      {/* Descarga lateral */}
      <rect x={266} y={150} width={34} height={26} {...acero} />
      <path d="M284 146V180" {...linea} strokeWidth={4} />
      <path d="M300 176l10 14v16" {...linea} strokeWidth={4} />
      <Bidon x={296} y={212} w={36} h={48} />
    </>
  ),

  centrifuga: () => (
    <>
      <Suelo />
      {/* Bancada con amortiguadores */}
      <path d="M78 224H146M214 224H326" {...linea} strokeWidth={7} />
      <path d="M92 228l8 5l-8 5l8 5l-8 5l8 5v8M312 228l8 5l-8 5l8 5l-8 5l8 5v8" {...linea} strokeWidth={2.4} />
      {/* Carcasa */}
      <path d="M90 206V84Q90 74 100 74H260Q270 74 270 84V206H214L206 224H154L146 206Z" {...hueco} strokeWidth={3} />
      <path d="M91.5 192H112V204.500H91.500ZM248 192H268.500V204.500H248Z" fill={LIQ} />
      <path d="M92 74H268" {...linea} strokeWidth={6} />
      <rect x={262} y={64} width={18} height={20} rx={2} {...acero} />
      {/* Cesta: pared con agujeros, tela y torta */}
      <path d="M118 94V184H154M242 94V184H206" {...linea} strokeWidth={5} strokeDasharray="8 4" />
      <path d="M116 94H138M244 94H222" {...linea} strokeWidth={5} />
      <rect x={122} y={98} width={18} height={82} {...solido} />
      <rect x={220} y={98} width={18} height={82} {...solido} />
      <path d="M121 97V182M239 97V182" stroke="var(--accent)" strokeWidth={2.4} />
      <path d="M154 184L168 178H192L206 184" {...linea} strokeWidth={4} />
      <rect x={168} y={176} width={24} height={14} rx={2} {...acero} />
      {/* Alimentación y rascador */}
      <Tubo d="M112 34H154V128H148" lleva={LIQ2} />
      <Flecha x={134} y={34} largo={18} />
      <path d="M205 40V168" {...linea} strokeWidth={5} />
      <path d="M205 104H219V170H205Z" {...acero} />
      <rect x={196} y={28} width={18} height={20} rx={3} {...claro} />
      {/* Líquido, sólido y motor */}
      <Tubo d="M92 198H72V214" lleva={LIQ} />
      <Flecha x={72} y={234} giro={90} largo={14} />
      <Flecha x={180} y={246} giro={90} largo={30} />
      <path d="M192 183H302" {...linea} strokeWidth={2} strokeDasharray="6 3" />
      <rect x={286} y={184} width={32} height={38} rx={3} {...acero} />
      <path d="M286 194H318M286 203H318M286 212H318" {...linea} strokeWidth={1.2} />
      <rect x={278} y={178} width={48} height={8} rx={2} {...claro} />
    </>
  ),

  bandejas: () => (
    <>
      <Suelo />
      <path d="M104 236V262M240 236V262" {...linea} strokeWidth={6} />
      <Tubo d="M142 48V14" />
      <Tubo d="M214 48V20H262" />
      <Valvula x={142} y={28} v />
      <Valvula x={214} y={32} v />
      <Flecha x={280} y={20} largo={14} />
      <rect x={88} y={46} width={168} height={192} rx={8} {...acero} />
      <rect x={100} y={58} width={144} height={168} rx={4} {...hueco} />
      {[104, 142, 180, 216].map((y) => (
        <g key={y}>
          <rect x={100} y={y} width={144} height={7} fill={LIQ} stroke="var(--dib-trazo)" strokeWidth={1.6} />
          <path d={`M112 ${y - 14}V${y - 1}H232V${y - 14}`} {...linea} strokeWidth={2.4} />
          <path d={`M114 ${y - 2}V${y - 8}Q142 ${y - 13} 172 ${y - 9}T230 ${y - 9}V${y - 2}Z`} {...solido} strokeWidth={1.2} />
        </g>
      ))}
      {/* Sonda clavada en la segunda bandeja */}
      <path d="M244 118H214V136" {...linea} strokeWidth={2.6} />
      <circle cx={214} cy={136} r={3.5} fill="var(--accent)" />
      {/* Puerta abierta, vista de lado */}
      <path d="M256 60L292 74V246L256 226Z" {...claro} />
      <path d="M262 72L285 81V233L262 220Z" {...linea} strokeWidth={1.6} />
      <circle cx={279} cy={152} r={4} {...acero} />
    </>
  ),

  "doble-cono": () => (
    <>
      <Suelo />
      {/* Valla */}
      <path d="M40 196V262M320 196V262M28 206H52M28 230H52M308 206H332M308 230H332M28 196V262M52 196V262M308 196V262M332 196V262" {...linea} strokeWidth={2.4} />
      {/* Soportes y eje */}
      <path d="M66 136L58 262H92L84 136ZM276 136L268 262H302L294 136Z" {...acero} />
      <rect x={62} y={116} width={236} height={20} rx={4} {...claro} />
      <circle cx={75} cy={126} r={13} {...acero} />
      <circle cx={285} cy={126} r={13} {...acero} />
      {/* Recipiente con camisa */}
      <path d="M160 46H200L252 104V148L200 206H160L108 148V104Z" {...camisa} />
      <path d="M164 56H196L242 108V144L196 196H164L118 144V108Z" {...hueco} strokeWidth={3} />
      <path d="M119.5 134Q152 130 180 142T240.5 134V143.500L195.5 194.500H164.500L119.5 143.500Z" {...solido} strokeWidth={1.2} />
      <Granos pts={[[136, 146], [156, 152], [178, 160], [202, 150], [222, 148], [170, 178], [192, 178], [150, 166], [208, 166]]} r={2} />
      {/* Bocas */}
      <rect x={164} y={36} width={32} height={12} rx={2} {...acero} />
      <path d="M160 36H200" {...linea} strokeWidth={5} />
      <rect x={168} y={206} width={24} height={9} rx={2} {...acero} />
      {/* Vacío por el eje, con filtro */}
      <Tubo d="M84 126H164V112" w={7} />
      <rect x={156} y={92} width={24} height={20} rx={4} {...claro} />
      <path d="M161 97V108M166 97V108M170 97V108M175 97V108" {...linea} strokeWidth={1.2} />
      <Flecha x={52} y={126} giro={180} largo={12} />
      <Flecha x={314} y={126} giro={180} largo={14} />
      {/* Sentido de giro */}
      <path d="M96 62Q112 34 144 26" fill="none" stroke="var(--accent)" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M137 22L145 26L139 33" fill="none" stroke="var(--accent)" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),

  molino: () => (
    <>
      <Suelo />
      <path d="M118 160H94V262M226 160H262V262" {...linea} strokeWidth={6} />
      {/* Tolva */}
      <path d="M112 22H232L214 74H130Z" {...hueco} strokeWidth={3} />
      <path d="M121 44Q150 36 172 44T223 44L213 73H131Z" {...solido} />
      <Granos pts={[[138, 54], [156, 62], [176, 52], [196, 62], [208, 52], [150, 48]]} r={3.4} />
      {/* Cuerpo, criba y rotor */}
      <path d="M118 74H226V160L200 172H144L118 160Z" {...hueco} strokeWidth={3} />
      <path d="M132 80L160 152H184L212 80" fill="none" stroke="var(--accent)" strokeWidth={4} strokeDasharray="5 3" />
      <path d="M172 76V148" {...linea} strokeWidth={5} />
      <path d="M172 144L148 86M172 144L196 86" {...linea} strokeWidth={5} />
      <path d="M172 76V86H226" {...linea} strokeWidth={2} strokeDasharray="5 3" />
      <Granos pts={[[138, 130], [132, 146], [146, 156], [206, 130], [212, 146], [198, 156], [172, 162], [158, 163], [186, 163]]} r={1.5} />
      <rect x={226} y={86} width={62} height={34} rx={4} {...acero} />
      <path d="M244 86V120M254 86V120M264 86V120M274 86V120" {...linea} strokeWidth={1.2} />
      {/* Conexión y bidón */}
      <path d="M146 172H198V188H146Z" {...claro} />
      <path d="M142 172H202M142 188H202" {...linea} strokeWidth={4} />
      <path d="M122 192H222V260H122Z" {...hueco} />
      <path d="M123.5 232Q146 212 172 210T220.5 232V258.500H123.500Z" {...solido} strokeWidth={1.2} />
      <path d="M118 192H226" {...linea} strokeWidth={4} />
      {/* Tierra */}
      <path d="M222 214H244Q280 214 288 246" fill="none" stroke="var(--accent)" strokeWidth={2.6} />
      <path d="M216 208L230 211V217L216 220Z" {...acero} />
      <path d="M276 246H300M280 252H296M285 258H291" stroke="var(--accent)" strokeWidth={2.6} strokeLinecap="round" />
    </>
  ),

  tamiz: () => (
    <>
      <Suelo />
      <path d="M160 64V20H200V64" {...claro} />
      <Flecha x={180} y={54} giro={90} largo={26} />
      <path d="M96 88Q100 66 180 66Q260 66 264 88Z" {...acero} />
      {/* Cuerpo */}
      <path d="M96 88H264V148L96 162Z" {...hueco} strokeWidth={3} />
      <path d="M92 88H268" {...linea} strokeWidth={5} />
      <path d="M97.5 112H262.500V147L97.5 160Z" fill="var(--dib-interior)" />
      <path d="M97 108H263" stroke="var(--accent)" strokeWidth={4} strokeDasharray="5 3" />
      <Granos pts={[[128, 101], [150, 100], [206, 100], [228, 101], [250, 101]]} r={4.4} />
      <Granos pts={[[116, 124], [136, 134], [156, 122], [178, 138], [198, 126], [220, 136], [242, 124], [120, 146], [160, 148]]} r={1.7} />
      {/* Salidas */}
      <path d="M264 96L300 110V126L264 112Z" {...acero} />
      <path d="M96 144L62 154V170L96 160Z" {...acero} />
      <Bidon x={284} y={200} w={44} h={60} />
      <Bidon x={36} y={200} w={48} h={60} />
      <Flecha x={308} y={190} giro={90} largo={44} />
      <Flecha x={58} y={190} giro={90} largo={14} />
      {/* Motor y muelles */}
      <path d="M116 160H244V172H116Z" {...acero} />
      <rect x={158} y={172} width={44} height={38} rx={4} {...acero} />
      <path d="M158 182H202M158 191H202M158 200H202" {...linea} strokeWidth={1.2} />
      <path d="M124 174l10 6l-10 6l10 6l-10 6l10 6l-10 6M226 174l10 6l-10 6l10 6l-10 6l10 6l-10 6" {...linea} strokeWidth={2.6} />
      <path d="M112 214H248V262H112Z" {...claro} />
    </>
  ),

  envasado: () => (
    <>
      <Suelo />
      <path d="M124 10H196L172 40H148Z" {...hueco} strokeWidth={3} />
      <path d="M134 21H187L171.5 38.500H148.500Z" {...solido} strokeWidth={1.2} />
      <rect x={146} y={40} width={28} height={28} {...acero} />
      <path d="M142 62H178" {...linea} strokeWidth={5} />
      <Flecha x={160} y={96} giro={90} largo={24} />
      {/* Bidón en corte con dos bolsas */}
      <path d="M116 136V236H204V136" {...hueco} strokeWidth={3} />
      <path d="M125 176Q142 158 160 156T195 176V229H125Z" {...solido} />
      <path d="M120 233V136Q120 112 146 104L143 66M200 233V136Q200 112 174 104L177 66" fill="none" stroke="var(--accent)" strokeWidth={2.2} />
      <path d="M125 230V138Q125 118 149 108L147 68M195 230V138Q195 118 171 108L173 68" fill="none" stroke="var(--accent)" strokeWidth={1.8} strokeDasharray="4 3" />
      <rect x={176} y={186} width={40} height={30} rx={2} {...claro} />
      <path d="M182 193H210M182 199H204M184 205V212M188 205V212M191 205V212M196 205V212M199 205V212M204 205V212" {...linea} strokeWidth={1.4} />
      {/* Báscula */}
      <rect x={104} y={238} width={112} height={11} rx={2} {...acero} />
      <path d="M114 249V262M206 249V262" {...linea} strokeWidth={5} />
      {/* Bidón cerrado con precinto */}
      <Bidon x={246} y={190} w={62} h={70} />
      <rect x={242} y={184} width={70} height={10} rx={3} {...claro} />
      <circle cx={306} cy={198} r={6} fill="var(--accent)" stroke="var(--dib-trazo)" strokeWidth={1.6} />
      <rect x={256} y={216} width={34} height={20} rx={2} {...claro} strokeWidth={1.4} />
      <path d="M261 222H284M261 229H278" {...linea} strokeWidth={1.2} />
    </>
  ),

  hplc: () => (
    <>
      <Suelo />
      <path d="M30 244H330M44 244V262M316 244V262" {...linea} strokeWidth={5} />
      {/* Torre de módulos */}
      <rect x={60} y={62} width={104} height={180} rx={6} {...acero} />
      {[66, 110, 156, 200].map((y, i) => (
        <rect key={y} x={65} y={y} width={94} height={[40, 42, 40, 38][i]} rx={3} {...claro} strokeWidth={1.5} />
      ))}
      {/* Botellas de fase móvil */}
      {[76, 106].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 60V34L${x + 6} 28V20H${x + 14}V28L${x + 20} 34V60Z`} {...hueco} />
          <path d={`M${x + 1.5} 42H${x + 18.5}V58.500H${x + 1.5}Z`} fill={i ? LIQ2 : LIQ} />
        </g>
      ))}
      <path d="M86 50V12H172V219H146M116 50V16H168V215H146" fill="none" stroke="var(--dib-trazo)" strokeWidth={1.6} />
      {/* Detector: haz de luz */}
      <circle cx={86} cy={86} r={7} {...hueco} />
      <path d="M93 86H132" stroke="var(--accent)" strokeWidth={2.4} strokeDasharray="4 3" />
      <rect x={108} y={77} width={8} height={18} fill={LIQ} stroke="var(--dib-trazo)" strokeWidth={1.4} />
      <rect x={134} y={78} width={14} height={16} {...acero} />
      {/* Columna */}
      <rect x={78} y={125} width={68} height={12} rx={2} {...hueco} />
      <path d="M90 126V136M104 126V136M120 126V136" stroke="var(--accent)" strokeWidth={4} />
      <path d="M74 131H78M146 131H150" {...linea} strokeWidth={4} />
      {/* Viales */}
      {[74, 88, 102, 116].map((x) => (
        <g key={x}>
          <rect x={x} y={172} width={9} height={18} rx={1.5} {...hueco} strokeWidth={1.4} />
          <rect x={x + 1} y={180} width={7} height={9} fill={LIQ} />
          <rect x={x + 1} y={168} width={7} height={4} fill="var(--dib-trazo)" />
        </g>
      ))}
      <path d="M134 160V178M128 164H140" {...linea} strokeWidth={2.4} />
      {/* Bomba */}
      <circle cx={92} cy={219} r={12} {...hueco} />
      <path d="M87 212L101 219L87 226Z" {...acero} strokeWidth={1.5} />
      <path d="M116 212H146M116 219H146M116 226H136" {...linea} strokeWidth={1.4} />
      {/* Pantalla con el cromatograma */}
      <path d="M248 188V238M226 240H270" {...linea} strokeWidth={6} />
      <rect x={186} y={82} width={130} height={106} rx={6} {...acero} />
      <rect x={193} y={89} width={116} height={92} rx={3} {...hueco} strokeWidth={1.5} />
      <path d="M202 96V170H302" {...linea} strokeWidth={1.4} />
      <path d="M204 168H224Q228 168 230 158Q232 168 236 168H254Q260 168 264 102Q268 168 274 168H282Q285 168 287 150Q289 168 293 168H300" fill="none" stroke="var(--accent)" strokeWidth={2.4} strokeLinejoin="round" />
    </>
  ),
};

export function Dibujo({ id }: { id: EquipoId }) {
  return <>{DIBUJOS[id]()}</>;
}
