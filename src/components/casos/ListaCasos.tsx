"use client";

import Link from "next/link";
import { Status } from "@/components/ui";
import { useProgresoCasos } from "./progresoCasos";

export type CasoResumen = { id: string; titulo: string; equipo: string; decisiones: number };

/** Lista de casos con lo que ya se ha hecho de cada uno. */
export function ListaCasos({ casos }: { casos: CasoResumen[] }) {
  const { progreso } = useProgresoCasos();
  const hechos = casos.filter((c) => progreso[c.id]).length;
  return (
    <>
      <p className="mb-4 text-sm text-muted">
        Has hecho {hechos} de {casos.length} casos.
      </p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {casos.map((c) => {
          const p = progreso[c.id];
          return (
            <li key={c.id}>
              <Link href={`/casos/${c.id}`} className="card-link block h-full rounded-[var(--radius-lg)] border border-line bg-surface p-4 shadow-[var(--shadow)]">
                <span className="block text-sm text-muted">{c.equipo}</span>
                <span className="mt-0.5 block font-medium text-ink">{c.titulo}</span>
                <span className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
                  {c.decisiones} decisiones
                  {p ? (
                    <Status kind={p.mejor === p.total ? "done" : "doing"}>
                      {p.mejor === p.total ? "Todo bien a la primera" : `Mejor: ${p.mejor} de ${p.total}`}
                    </Status>
                  ) : (
                    <Status kind="todo">Sin hacer</Status>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
