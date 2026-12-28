"use client";

// Vista por la mirilla del R-501: lo que vería el operador al pegar la cara al visor de la tapa, mirando hacia abajo. El
// reactor es de acero vitrificado y por dentro está oscuro: sin la luz de mirilla no se ve nada (es justo lo que se
// aprende aquí). Con la luz se ve el esmalte azul, el eje del agitador, el líquido (claro, turbio o lechoso), el
// vórtice, el sólido sin disolver, el reflujo que cae de la cabeza, la ebullición y, si lo hay, el daño del vidrio.
// Todo sale del estado del motor (`niveles`, `flujos`, averías); no cambia nada del lote salvo la inspección del vidrio.

import { useEffect, useRef } from "react";
import { Icon } from "@/components/icons";
import { claves, flujos, niveles, pasoActual, type Accion, type Resultado, type State } from "@/sim/vidrio";
import { num } from "./formato";

type Hacer = (a: Accion) => Resultado;

/** Lo que hay que pintar (y contar en texto) según el estado del lote. */
export function vistaInterior(s: State) {
  const nv = niveles(s)["R-501"];
  const fl = flujos(s);
  const paso = pasoActual(s);
  const rpm = s.agitador.rpm;
  const litros = nv.litros;
  const vacio = nv.aspecto === "vacío";
  const reflujo = fl["SG522-R501"]?.aspecto ?? "nada";
  const hierve = !!fl["R501-E521"]?.activo && !vacio;
  const entrada: "nada" | "gotas" | "chorro" = fl["IBC-R501"]?.activo
    ? "chorro"
    : (["HV511-R501", "HV512-R501"] as const).reduce<"nada" | "gotas" | "chorro">((m, l) => {
        const a = fl[l]?.aspecto;
        return a === "chorro" ? "chorro" : a === "gotas" && m === "nada" ? "gotas" : m;
      }, "nada");
  const poroAv = s.averias.find((a) => a.id === "poroVidrio");
  // El poro está ahí aunque nadie lo haya visto: aparece en la limpieza (paso 18), que es cuando el motor lo pone.
  const poro = !!poroAv && (poroAv.estado !== "pendiente" || paso === "limpieza" || paso === null);
  const marca = s.vidrioPendiente;
  return { nv, rpm, litros, vacio, reflujo, hierve, entrada, poro, marca, cristal: s.rec["R-501"].m[claves(s).prS] };
}

/** Descripción en palabras de lo que se ve (el estado nunca va solo por el dibujo). */
export function describirInterior(v: ReturnType<typeof vistaInterior>, luz: boolean): string[] {
  if (!luz) return ["Todo negro. El reactor no tiene ventanas a los lados y la tapa no deja pasar la luz: sin la luz de mirilla no se ve nada."];
  const out: string[] = [];
  if (v.vacio) out.push("Reactor vacío: se ve el fondo esmaltado de azul y la turbina del agitador.");
  else {
    const asp = v.nv.aspecto;
    out.push(
      asp === "transparente"
        ? `Líquido transparente (unos ${num(v.litros, 0)} L): a través se ve el azul del esmalte.`
        : asp === "sólido sin disolver"
          ? `Líquido con sólido sin disolver: grumos claros que giran y se depositan en el fondo (quedan unos ${num(v.nv.solidoKg, 0)} kg).`
          : asp === "turbidez incipiente"
            ? "Primera turbidez: el líquido pierde brillo y se ve como velado. Empieza a salir cristal."
            : `Suspensión lechosa: el cristal (unos ${num(v.cristal, 0)} kg) no deja ver el esmalte.`,
    );
    if (v.rpm > 5) out.push(v.litros > 600 ? `El agitador gira a ${num(v.rpm, 0)} rpm y hace un vórtice en el centro.` : `El agitador gira a ${num(v.rpm, 0)} rpm; con tan poco líquido apenas mueve la superficie.`);
    else out.push("El agitador está parado: la superficie queda quieta.");
    if (v.hierve) out.push("Hierve: burbujas que revientan en la superficie y vapor que sube.");
  }
  if (v.reflujo !== "nada") out.push(v.reflujo === "chorro" ? "Cae un chorro de condensado desde la boca de retorno (reflujo)." : "Caen gotas de condensado desde la boca de retorno (reflujo).");
  if (v.entrada !== "nada") out.push(v.entrada === "chorro" ? "Entra líquido en chorro por una boca de la tapa." : "Entra líquido gota a gota por una boca de la tapa.");
  if (v.poro) out.push("En el esmalte de la pared hay un punto oscuro con una aureola clara alrededor: es un poro en el vitrificado.");
  if (v.marca) out.push("Tras el choque térmico, el vidrio tiene que revisarse: busca grietas finas o desconchones.");
  if (!v.poro && !v.marca) out.push("El esmalte que se ve está liso y brillante, sin manchas.");
  return out;
}

const C = 160; // centro del dibujo (px)
const RB = 150; // radio del borde del visor

export function VistaMirilla({ s, luz, onLuz, hacer, onCerrar, animar, destacado }: { s: State; luz: boolean; onLuz: (v: boolean) => void; hacer: Hacer; onCerrar: () => void; animar: boolean; destacado: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  const v = vistaInterior(s);
  const textos = describirInterior(v, luz);
  const paso = pasoActual(s);
  const enLimpieza = paso === "limpieza" || paso === null;
  const resultado = enLimpieza ? s.registros.inspeccionVidrio : s.interno.inspeccionInicial !== undefined ? (s.vidrioPendiente ? "pendiente" : "ok") : null;

  // Altura del líquido vista desde arriba: cuanto más lleno, más cerca y más grande la superficie.
  const f = Math.max(0, Math.min(1, v.litros / 6300));
  const rLiq = v.vacio ? 46 : 70 + 66 * f;
  const asp = v.nv.aspecto;
  // Suspensión: cuanto más cristal, más lechosa y menos se ve el esmalte (con 220 kg ya no se ve nada, como en el 3D).
  const fCristal = Math.min(1, v.cristal / 220);
  const colorLiq =
    asp === "suspensión" ? "#aab2bb" : asp === "turbidez incipiente" ? "#6f8eaf" : asp === "sólido sin disolver" ? "#3e6aa6" : "#2f5da0";
  const opLiq = asp === "suspensión" ? 0.72 + 0.24 * fCristal : asp === "turbidez incipiente" ? 0.7 : 0.45;
  const giro = v.rpm > 5 ? `${Math.max(1.2, 150 / v.rpm).toFixed(2)}s` : "0s";
  const vortice = !v.vacio && v.rpm > 5 && v.litros > 600;
  const anim = animar && luz;

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="dialog"
      aria-label="Vista por la mirilla del R-501"
      data-obstaculo
      onKeyDown={(e) => {
        if (e.key === "Escape") onCerrar();
      }}
      className={`flex max-h-full w-[392px] flex-col overflow-hidden rounded-[var(--radius-lg)] border bg-surface shadow-[var(--shadow-lift)] outline-none ${destacado ? "border-accent ring-2 ring-accent/40" : "border-line"}`}
    >
      <style>{`
        @keyframes mir-giro { to { transform: rotate(360deg); } }
        @keyframes mir-gota { 0% { transform: translateY(0); opacity: 0; } 10% { opacity: 1; } 85% { opacity: 1; } 100% { transform: translateY(var(--caida)); opacity: 0; } }
        @keyframes mir-onda { 0% { transform: scale(0.2); opacity: 0.8; } 100% { transform: scale(1.6); opacity: 0; } }
        @keyframes mir-burbuja { 0%, 100% { opacity: 0; transform: scale(0.4); } 50% { opacity: 0.9; transform: scale(1); } }
        .mir-giro { transform-origin: ${C}px ${C}px; animation: mir-giro var(--dur) linear infinite; }
        .mir-gota { animation: mir-gota 0.9s ease-in infinite; transform-box: fill-box; }
        .mir-onda { transform-box: fill-box; transform-origin: center; animation: mir-onda 0.9s ease-out infinite; }
        .mir-burbuja { transform-box: fill-box; transform-origin: center; animation: mir-burbuja 1.3s ease-in-out infinite; }
      `}</style>
      <div className="flex items-start gap-3 border-b border-line px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="text-[1.02rem] font-semibold leading-tight text-ink">Mirilla del R-501</p>
          <p className="text-sm text-muted">Mirando hacia abajo por el visor de la tapa</p>
        </div>
        <button type="button" onClick={onCerrar} className="rounded-[8px] p-1.5 text-muted hover:bg-soft hover:text-ink" aria-label="Cerrar la vista de la mirilla">
          <Icon name="close" className="h-5 w-5" />
        </button>
      </div>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3">
        <div className="flex justify-center">
          <svg viewBox="0 0 320 320" width="300" height="300" role="img" aria-label={textos.join(" ")} style={{ ["--dur" as string]: giro }}>
            <defs>
              <clipPath id="mir-visor">
                <circle cx={C} cy={C} r={RB} />
              </clipPath>
              <radialGradient id="mir-pared" cx="50%" cy="50%" r="50%">
                <stop offset="55%" stopColor="#173a7c" />
                <stop offset="100%" stopColor="#0d2253" />
              </radialGradient>
              <radialGradient id="mir-luz" cx="42%" cy="38%" r="65%">
                <stop offset="0%" stopColor="#fff6e6" stopOpacity="0.4" />
                <stop offset="45%" stopColor="#fff6e6" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#000" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="mir-hoyo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#000" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#000" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="mir-aureola" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#111" />
                <stop offset="35%" stopColor="#1d1d22" />
                <stop offset="45%" stopColor="#c9d6ea" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#c9d6ea" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g clipPath="url(#mir-visor)">
              {/* Pared esmaltada: de la boca de la tapa hacia abajo, hasta el líquido */}
              <rect x="0" y="0" width="320" height="320" fill="url(#mir-pared)" />
              {[0.92, 0.78, 0.64].map((k) => (
                <circle key={k} cx={C} cy={C} r={RB * k} fill="none" stroke="#2a4f97" strokeOpacity="0.35" strokeWidth="1" />
              ))}
              {/* Rompeolas y vaina de la sonda, pegados a la pared */}
              <rect x={C + 92} y={C - 10} width="40" height="16" rx="7" fill="#21478f" transform={`rotate(-30 ${C} ${C})`} />
              <rect x={C - 128} y={C + 30} width="34" height="8" rx="4" fill="#21478f" />
              {/* Poro en el vitrificado: punto oscuro con aureola, en la pared */}
              {v.poro && <circle cx={C - 66} cy={C - 96} r="24" fill="url(#mir-aureola)" />}
              {v.marca && <path d={`M ${C + 60} ${C - 110} l 12 10 l -6 9 l 14 12 M ${C + 72} ${C - 100} l 10 -6`} stroke="#d5e0f0" strokeWidth="1.4" fill="none" strokeOpacity="0.9" />}

              {/* Fondo vacío: turbina del agitador a la vista */}
              {v.vacio && (
                <g>
                  <circle cx={C} cy={C} r={rLiq} fill="#12306a" />
                  <g className={anim && v.rpm > 5 ? "mir-giro" : undefined}>
                    {[0, 120, 240].map((a) => (
                      <rect key={a} x={C} y={C - 6} width="40" height="12" rx="3" fill="#2a56a8" transform={`rotate(${a} ${C} ${C})`} />
                    ))}
                  </g>
                </g>
              )}

              {/* Líquido */}
              {!v.vacio && (
                <g>
                  <circle cx={C} cy={C} r={rLiq} fill="#12306a" />
                  {asp === "sólido sin disolver" &&
                    [
                      [-30, 28, 14],
                      [22, 40, 11],
                      [40, -10, 9],
                      [-44, -18, 12],
                      [6, 58, 10],
                      [-12, -46, 8],
                    ].map(([x, y, r], i) => <ellipse key={i} cx={C + x * (rLiq / 120)} cy={C + y * (rLiq / 120)} rx={r} ry={r * 0.7} fill="#d8ccb2" opacity="0.75" />)}
                  <circle cx={C} cy={C} r={rLiq} fill={colorLiq} opacity={opLiq} />
                  {/* Vórtice: espirales que giran y un hoyo en el centro */}
                  {vortice && (
                    <g className={anim ? "mir-giro" : undefined}>
                      {[0, 90, 180, 270].map((a) => (
                        <path
                          key={a}
                          d={`M ${C + 18} ${C} C ${C + 40} ${C - 30}, ${C + rLiq * 0.7} ${C - 20}, ${C + rLiq * 0.92} ${C + 18}`}
                          stroke={asp === "suspensión" ? "#9ea7b1" : "#9cc0ea"}
                          strokeOpacity="0.55"
                          strokeWidth="2"
                          fill="none"
                          transform={`rotate(${a} ${C} ${C})`}
                        />
                      ))}
                    </g>
                  )}
                  {vortice && <circle cx={C} cy={C} r={Math.min(40, 10 + v.rpm * 0.22)} fill="url(#mir-hoyo)" />}
                  {/* Cristales o grumos en suspensión */}
                  {(asp === "suspensión" || asp === "turbidez incipiente" || asp === "sólido sin disolver") && (
                    <g className={anim && v.rpm > 5 ? "mir-giro" : undefined}>
                      {Array.from({ length: asp === "turbidez incipiente" ? 18 : 46 }, (_, i) => {
                        const a = i * 2.399;
                        const r = rLiq * Math.sqrt((i + 0.5) / 46) * 0.95;
                        return <circle key={i} cx={C + r * Math.cos(a)} cy={C + r * Math.sin(a)} r={asp === "sólido sin disolver" ? 2.4 : 1.4} fill={asp === "suspensión" ? "#e4e2dc" : "#e0d9c6"} opacity="0.8" />;
                      })}
                    </g>
                  )}
                  {/* Ebullición */}
                  {v.hierve &&
                    [
                      [-50, 20],
                      [30, -40],
                      [55, 35],
                      [-20, -60],
                      [10, 60],
                      [-65, -10],
                    ].map(([x, y], i) => (
                      <circle
                        key={i}
                        cx={C + x * (rLiq / 120)}
                        cy={C + y * (rLiq / 120)}
                        r="4"
                        fill="none"
                        stroke="#e8eef7"
                        strokeWidth="1.3"
                        className={anim ? "mir-burbuja" : undefined}
                        style={anim ? { animationDelay: `${i * 0.21}s` } : { opacity: 0.7 }}
                      />
                    ))}
                </g>
              )}
              {/* Eje del agitador (vitrificado), en el centro */}
              <circle cx={C} cy={C} r="11" fill="#2c5bb0" stroke="#173a7c" strokeWidth="2" />

              {/* Reflujo: gotas o chorro desde la boca de retorno, arriba a la derecha */}
              {v.reflujo !== "nada" && <Caida x={C + 96} y0={C - 104} y1={C - 40} chorro={v.reflujo === "chorro"} anim={anim} color="#b8d4f2" />}
              {v.entrada !== "nada" && <Caida x={C - 100} y0={C - 96} y1={C - 30} chorro={v.entrada === "chorro"} anim={anim} color="#c9daf0" />}

              {/* La luz de la mirilla: mancha clara hacia el lado de la lámpara */}
              {luz && <rect x="0" y="0" width="320" height="320" fill="url(#mir-luz)" />}
              {/* Sin luz: casi negro */}
              {!luz && <rect x="0" y="0" width="320" height="320" fill="#05070a" opacity="0.96" />}
            </g>
            {/* Brida y vidrio del visor */}
            <circle cx={C} cy={C} r={RB} fill="none" stroke="#4a5361" strokeWidth="9" />
            <circle cx={C} cy={C} r={RB + 6} fill="none" stroke="#2b313b" strokeWidth="4" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <circle key={a} cx={C + (RB + 1) * Math.cos((a * Math.PI) / 180)} cy={C + (RB + 1) * Math.sin((a * Math.PI) / 180)} r="3.2" fill="#8a929e" />
            ))}
            <path d={`M ${C - 90} ${C - 100} A 135 135 0 0 1 ${C + 40} ${C - 128}`} stroke="#ffffff" strokeOpacity={luz ? 0.18 : 0.06} strokeWidth="5" fill="none" strokeLinecap="round" />
            {!luz && (
              <text x={C} y={C + 5} textAnchor="middle" fontSize="14" fill="#c4cad4">
                Sin luz no se ve nada
              </text>
            )}
          </svg>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Luz de la mirilla">
          <button
            type="button"
            aria-pressed={luz}
            onClick={() => onLuz(!luz)}
            className={`rounded-[8px] border px-3 py-1.5 text-sm font-medium transition-colors ${luz ? "border-line bg-surface text-ink hover:bg-soft" : "border-accent bg-accent text-[var(--on-accent)] hover:bg-accent-ink"}`}
          >
            {luz ? "Apagar la luz" : "Encender la luz"}
          </button>
          <span className="inline-flex items-center gap-1.5 text-sm text-muted">
            <span aria-hidden className={`inline-block h-2.5 w-2.5 rounded-full ${luz ? "bg-[#f3e2b0] ring-2 ring-[#f3e2b0]/40" : "border-2 border-muted"}`} />
            Luz de mirilla {luz ? "encendida" : "apagada"}
          </span>
        </div>

        <div aria-live="polite" className="space-y-1 rounded-[10px] border border-line bg-soft px-3 py-2 text-[0.88rem] leading-snug text-ink">
          <p className="font-semibold">Lo que ves</p>
          {textos.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </div>

        <div className={`rounded-[10px] border p-2.5 ${destacado ? "border-accent bg-accent-soft" : "border-line"}`}>
          <p className="text-[0.92rem] font-medium text-ink">
            Inspección del vidrio
            {resultado && <span className="font-normal text-muted">: {resultado === "ok" ? "sin daños visibles" : resultado === "pendiente" ? "pendiente de revisión tras un choque térmico" : "punto oscuro con aureola"}</span>}
          </p>
          <p className="mt-0.5 text-[0.84rem] leading-snug text-muted">Recorre con la vista toda la pared que alcanza la luz: el esmalte tiene que estar liso, sin puntos oscuros, grietas ni desconchones.</p>
          <button
            type="button"
            disabled={!luz}
            onClick={() => hacer({ tipo: "inspeccionarVidrio" })}
            className="mt-2 rounded-[8px] border border-accent bg-accent px-3 py-1.5 text-sm font-medium text-[var(--on-accent)] hover:bg-accent-ink disabled:cursor-not-allowed disabled:border-line disabled:bg-soft disabled:text-muted"
          >
            Inspeccionar el vidrio
          </button>
          {!luz && <p className="mt-1 text-[0.82rem] text-muted">Primero enciende la luz: a oscuras no se puede inspeccionar.</p>}
        </div>
      </div>
    </div>
  );
}

/** Gotas o chorro que caen desde una boca de la tapa, con su onda al llegar al líquido. */
function Caida({ x, y0, y1, chorro, anim, color }: { x: number; y0: number; y1: number; chorro: boolean; anim: boolean; color: string }) {
  return (
    <g>
      <ellipse cx={x} cy={y0 - 4} rx="9" ry="5" fill="#0b1a3d" stroke="#2a4f97" />
      {chorro ? (
        <line x1={x} y1={y0} x2={x} y2={y1} stroke={color} strokeWidth="4" strokeOpacity="0.8" strokeLinecap="round" />
      ) : (
        [0, 0.3, 0.6].map((d) => (
          <ellipse
            key={d}
            cx={x}
            cy={y0 + (anim ? 0 : (y1 - y0) * (0.2 + d))}
            rx="2.2"
            ry="3.4"
            fill={color}
            className={anim ? "mir-gota" : undefined}
            style={anim ? { animationDelay: `${d}s`, ["--caida" as string]: `${y1 - y0}px` } : undefined}
          />
        ))
      )}
      <ellipse cx={x} cy={y1} rx="10" ry="4" fill="none" stroke={color} strokeWidth="1.2" className={anim ? "mir-onda" : undefined} opacity={anim ? undefined : 0.6} />
    </g>
  );
}
