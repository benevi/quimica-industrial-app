"use client";

import { RECIPIENTES } from "@/sim/reactor/v2/planta";
import { fmt, litros } from "@/sim/reactor/v2/model";
import type { Mirilla, RecipienteId } from "@/sim/reactor/v2/tipos";
import { useSim } from "./contexto";
import { COLOR_FLUIDO, NOMBRE_FLUIDO, capas } from "./Simbolos";
import css from "./sinoptico.module.css";

/*
 * Vista de campo de una mirilla (8.3): un dibujo pequeño, no una foto, de lo que se ve, con la frase que da el motor
 * (`lecturas`, etiqueta SG-…). Cada capa lleva su nombre escrito: no se lee solo por el color.
 */

const DE: Record<Mirilla, RecipienteId | null> = { "SG-204": "R-204", "SG-206": "S-206", "SG-204S": "S-204", "SG-204F": null };

const RELLENO = {
  organica: "var(--liq-organica)",
  acuosa: "url(#mir-rayado)",
  banda: "url(#mir-turbio)",
  intermedia: "var(--liq-intermedia)",
  suspension: "url(#mir-cristales)",
} as const;

const NOMBRE = { organica: "orgánica", acuosa: "acuosa", banda: "mezcla turbia", intermedia: "capa intermedia (nata)", suspension: "suspensión" } as const;

export function VistaMirilla({ id }: { id: Mirilla }) {
  const { s, lec, flu } = useSim();
  const frase = lec[id] ? String(lec[id].valor) : "";
  const rec = DE[id];
  return (
    <figure className={`${css.lienzo} rounded-[var(--radius)] border border-line p-2`}>
      <svg viewBox="0 0 240 150" role="img" aria-label={`Lo que se ve en ${id}: ${frase}`}>
        <defs>
          <pattern id="mir-rayado" width="8" height="5" patternUnits="userSpaceOnUse">
            <rect width="8" height="5" fill="var(--liq-acuosa)" />
            <line x1="0" y1="4.5" x2="8" y2="4.5" stroke="var(--f-acuosa)" strokeWidth="0.8" opacity="0.6" />
          </pattern>
          <pattern id="mir-turbio" width="7" height="7" patternUnits="userSpaceOnUse">
            <rect width="7" height="7" fill="var(--liq-banda)" />
            <circle cx="2" cy="2" r="1" fill="var(--liq-puntos)" />
            <circle cx="5.5" cy="5" r="1" fill="var(--liq-puntos)" />
          </pattern>
          <pattern id="mir-cristales" width="4" height="4" patternUnits="userSpaceOnUse">
            <rect width="4" height="4" fill="var(--liq-suspension)" />
            <circle cx="1" cy="1" r="0.9" fill="var(--liq-puntos)" />
            <circle cx="3" cy="3" r="0.9" fill="var(--liq-puntos)" />
          </pattern>
          <clipPath id="mir-vidrio">
            <rect x={12} y={10} width={90} height={130} rx={40} />
          </clipPath>
        </defs>
        {rec ? columna(rec) : lineaFondo()}
      </svg>
      <figcaption className="mt-1 text-sm text-ink">{frase || "Sin lectura"}</figcaption>
    </figure>
  );

  function columna(r: RecipienteId) {
    const lista = capas(s, r);
    const cap = RECIPIENTES[r].capacidadL;
    const total = litros(s.recipientes[r].m);
    // Se ve la parte con líquido: la escala va de 0 a algo más del nivel (mínimo un 20 % de la capacidad)
    const escala = Math.max(cap * 0.2, total * 1.15);
    let acum = 0;
    const filas = lista.map((c) => {
      const h = (c.L / escala) * 130;
      const y = 140 - acum - h;
      acum += h;
      return { ...c, h, y };
    });
    return (
      <g>
        <rect x={12} y={10} width={90} height={130} rx={40} fill="var(--vidrio)" stroke="var(--equipo)" strokeWidth={2} />
        <g clipPath="url(#mir-vidrio)">
          {filas.map((c, i) => (
            <rect key={i} x={12} y={c.y} width={90} height={Math.max(0, c.h)} fill={RELLENO[c.tipo]} />
          ))}
          {r === "R-204" && s.r.espuma && (
            <path d={`M12 ${140 - acum} q8 -8 15 0 t15 0 t15 0 t15 0 t15 0 t15 0`} fill="none" stroke="var(--equipo)" strokeWidth={2} />
          )}
        </g>
        {filas.length === 0 && (
          <text x={57} y={80} fontSize={11} textAnchor="middle" className={css.suave}>
            vacía
          </text>
        )}
        {filas.map((c, i) => (
          <text key={i} x={112} y={Math.min(138, Math.max(20, c.y + c.h / 2 + 4))} fontSize={11} className={css.texto}>
            {`${NOMBRE[c.tipo]}, ${fmt(c.L, 0)} L`}
          </text>
        ))}
      </g>
    );
  }

  function lineaFondo() {
    const f = flu["R204-FONDO"];
    const activo = f?.activo;
    return (
      <g>
        <rect x={20} y={55} width={200} height={40} rx={20} fill="var(--vidrio)" stroke="var(--equipo)" strokeWidth={2} />
        {activo && <rect x={24} y={59} width={192} height={32} rx={16} fill={COLOR_FLUIDO[f.fluido]} opacity={0.35} />}
        <text x={120} y={80} fontSize={12} textAnchor="middle" className={css.texto}>
          {activo ? `pasa ${NOMBRE_FLUIDO[f.fluido]}` : "línea parada"}
        </text>
        <text x={120} y={120} fontSize={11} textAnchor="middle" className={css.suave}>
          Salida de fondo del R-204
        </text>
      </g>
    );
  }
}
