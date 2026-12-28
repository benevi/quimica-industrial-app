"use client";

import { fmtHora } from "@/sim/reactor/v2/model";
import type { Mirilla } from "@/sim/reactor/v2/tipos";
import { useSim } from "./contexto";

/*
 * Lo que se vio en una mirilla (8.3 y cambio n.º 4 de tipos.ts): la mirilla está en campo, así que la pantalla enseña
 * lo que se vio la última vez que se fue a mirarla, con la hora, y no la mirilla en directo.
 */
export function VistaMirilla({ id }: { id: Mirilla }) {
  const { s } = useSim();
  const o = s.observaciones?.[id] ?? null;
  const enCurso = s.campo.find((a) => a.comando.tipo === "campo" && a.comando.accion === "mirar" && a.comando.que === id);
  return (
    <div className="rounded-[var(--radius)] border border-line bg-soft px-3 py-2 text-sm" aria-live="polite">
      {o ? (
        <>
          <p className="text-muted">Lo que viste a las {fmtHora(o.t)}{s.t - o.t >= 60 ? ` (hace ${Math.round((s.t - o.t) / 60)} min)` : ""}:</p>
          <p className="mt-0.5 font-medium text-ink">{o.texto}</p>
        </>
      ) : (
        <p className="text-ink">Aún no has ido a mirarla en este lote.</p>
      )}
      {enCurso && <p className="mt-1 text-ink">Vas de camino: estarás mirando a las {fmtHora(enCurso.hasta)}.</p>}
    </div>
  );
}
