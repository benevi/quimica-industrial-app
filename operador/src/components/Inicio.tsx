"use client";

import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { Bar, btn } from "@/components/ui";
import { useProgress } from "@/lib/progress";
import { NOMBRE, NOMBRE_EN } from "@op/edicion";
import type { EtapaBreve } from "@op/datos";
import { horas } from "@op/formato";

/** Portada: la siguiente lección, cómo vas y las etapas del proceso con su foto y lo hecho en cada una. */
export function Inicio({ etapas }: { etapas: EtapaBreve[] }) {
  const { progress, loaded } = useProgress();
  const hecha = (slug: string) => loaded && !!progress[slug]?.done;
  const todas = etapas.flatMap((e) => e.lecciones);
  const hechas = todas.filter((l) => hecha(l.slug)).length;
  const pct = Math.round((hechas / todas.length) * 100);
  const minutos = todas.reduce((m, l) => m + l.minutes, 0);
  const terminadas = etapas.filter((e) => e.lecciones.every((l) => hecha(l.slug))).length;
  const actual = etapas.findIndex((e) => !e.lecciones.every((l) => hecha(l.slug)));
  const siguiente = actual >= 0 ? etapas[actual].lecciones.find((l) => !hecha(l.slug)) : undefined;

  return (
    <div>
      <header className="mb-8">
        <h1 className="t-h1">{NOMBRE}</h1>
        <p lang="en" className="mt-1 text-[0.95rem] text-muted">
          {NOMBRE_EN}
        </p>
        <p className="mt-3 max-w-[68ch] leading-relaxed text-muted">
          Lo imprescindible para trabajar como operador en una planta de principios activos, con la química justa para entenderlo, en el orden del
          proceso. Todos los procesos, productos y equipos son ficticios.
        </p>
      </header>

      <div className="mb-12 grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section aria-labelledby="siguiente-h" className="next-step grid overflow-hidden sm:grid-cols-[minmax(0,15rem)_1fr]">
          {loaded && actual >= 0 && (
            <div aria-hidden className="relative hidden min-h-48 bg-soft sm:block">
              <Image src={`/media/${etapas[actual].foto}`} alt="" fill sizes="240px" className="object-cover" priority />
            </div>
          )}
          <div className="p-6 sm:p-7">
            {!loaded ? (
              <div className="h-36" />
            ) : siguiente ? (
              <>
                <p className="inline-flex rounded-full bg-accent-soft px-2.5 py-0.5 text-[0.8rem] font-medium text-accent">
                  {hechas === 0 ? "Empieza por aquí" : "Tu siguiente lección"}
                </p>
                <h2 id="siguiente-h" className="t-h2 mt-3 text-[1.4rem]">
                  {siguiente.title}
                </h2>
                <p className="mt-2 max-w-[60ch] text-[0.94rem] leading-relaxed text-muted">{siguiente.summary}</p>
                <p className="mt-2 text-sm text-muted">
                  Etapa {actual + 1}, {etapas[actual].corto.toLowerCase()}. {siguiente.minutes} minutos.
                </p>
                <Link href={`/leccion/${siguiente.slug}`} className={`${btn.primary} mt-5`}>
                  {hechas === 0 ? "Empezar" : "Continuar"}
                  <Icon name="arrow" className="h-4 w-4" />
                </Link>
              </>
            ) : (
              <>
                <h2 id="siguiente-h" className="t-h2">
                  Has terminado las {todas.length} lecciones
                </h2>
                <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-muted">
                  Repasa con las tarjetas antes del turno y, si quieres entender mejor los equipos, haz las lecciones de ampliación de cada etapa.
                </p>
                <Link href="/tarjetas" className={`${btn.primary} mt-5`}>
                  Repasar con tarjetas
                </Link>
              </>
            )}
          </div>
        </section>

        <section aria-labelledby="avance-h" className="rounded-[var(--radius-lg)] border border-line bg-surface p-6 shadow-[var(--shadow)]">
          <h2 id="avance-h" className="text-sm font-medium text-muted">
            Tu avance
          </h2>
          <p className="mt-2 flex items-baseline gap-2">
            <span className="text-[2.5rem] font-semibold leading-none tracking-[-0.03em] tabular-nums">{loaded ? hechas : 0}</span>
            <span className="text-muted">de {todas.length} lecciones</span>
          </p>
          <Bar pct={pct} className="mt-4" label={`Formación: ${pct} %`} />
          <dl className="mt-5 divide-y divide-line text-sm">
            <div className="flex justify-between py-2.5">
              <dt className="text-muted">Etapas terminadas</dt>
              <dd className="font-medium tabular-nums">
                {loaded ? terminadas : 0} de {etapas.length}
              </dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-muted">Duración de la formación</dt>
              <dd className="font-medium tabular-nums">unas {horas(minutos)} h</dd>
            </div>
          </dl>
        </section>
      </div>

      <section aria-labelledby="etapas-h">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="etapas-h" className="t-h2">
            Etapas del proceso
          </h2>
          <p className="text-sm text-muted">Cada etapa se apoya en las anteriores.</p>
        </div>
        <ol className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {etapas.map((e, i) => {
            const d = e.lecciones.filter((l) => hecha(l.slug)).length;
            const completa = loaded && d === e.lecciones.length;
            const esActual = loaded && i === actual;
            const min = e.lecciones.reduce((m, l) => m + l.minutes, 0);
            return (
              <li key={e.id}>
                <Link
                  href={`/etapa/${e.id}`}
                  className={`card-link group flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border bg-surface shadow-[var(--shadow)] ${
                    esActual ? "border-accent ring-1 ring-accent" : "border-line"
                  }`}
                >
                  <span aria-hidden className="relative block aspect-[16/9] bg-soft">
                    <Image src={`/media/${e.foto}`} alt="" fill sizes="(min-width: 1536px) 300px, (min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                  </span>
                  <span className="flex flex-1 flex-col p-4">
                    <span className="text-[0.8rem] text-muted">Etapa {i + 1}</span>
                    <span className="t-card mt-0.5 group-hover:text-accent">{e.title}</span>
                    <span className="mt-1 line-clamp-2 text-sm leading-snug text-muted">{e.resumen}</span>
                    <span className="mt-auto pt-4">
                      <span className="flex items-center justify-between text-[0.8rem] text-muted">
                        <span>
                          {e.lecciones.length} {e.lecciones.length === 1 ? "lección" : "lecciones"} · {min} min
                        </span>
                        <span className={`inline-flex items-center gap-1 tabular-nums ${completa || esActual ? "font-medium text-accent" : ""}`}>
                          {completa ? (
                            <>
                              <Icon name="check" className="h-3.5 w-3.5" /> Hecha
                            </>
                          ) : esActual ? (
                            <>Siguiente · {d} de {e.lecciones.length}</>
                          ) : (
                            `${loaded ? d : 0} de ${e.lecciones.length}`
                          )}
                        </span>
                      </span>
                      <Bar pct={Math.round((100 * (loaded ? d : 0)) / e.lecciones.length)} className="mt-2" label={`${e.corto}: ${d} de ${e.lecciones.length}`} />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
