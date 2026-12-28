"use client";

import Link from "next/link";
import { useMemo, useRef, useState, useEffect } from "react";
import type { CasoPlanta } from "@/content/casos-planta";
import { seededOrder } from "@/lib/num";
import { Icon } from "@/components/icons";
import { Card, btn } from "@/components/ui";
import { useProgresoCasos } from "./progresoCasos";

/**
 * Un caso «¿Qué harías si…?»: las decisiones van de una en una. Al elegir una opción se explica por qué es buena o
 * mala; si no es la buena, se puede probar otra. Cuenta como acierto la decisión resuelta a la primera.
 * Las opciones salen barajadas, con un orden distinto en cada intento.
 */
export function CasoRunner({ caso, lecciones }: { caso: CasoPlanta; lecciones: { slug: string; title: string }[] }) {
  const { progreso, guardar } = useProgresoCasos();
  const [intento, setIntento] = useState(0);
  const [paso, setPaso] = useState(0);
  /** Opciones elegidas en la decisión actual, en orden */
  const [elegidas, setElegidas] = useState<number[]>([]);
  const [aciertos, setAciertos] = useState(0);
  const [fin, setFin] = useState(false);
  const titulo = useRef<HTMLHeadingElement>(null);

  const d = caso.decisiones[paso];
  const orden = useMemo(() => seededOrder(d.opciones.length, d.pregunta, intento), [d, intento]);
  const resuelta = elegidas.includes(d.buena);
  const ultima = elegidas[elegidas.length - 1];

  useEffect(() => {
    if (paso > 0 || fin) titulo.current?.focus();
  }, [paso, fin]);

  function elegir(i: number) {
    if (resuelta || elegidas.includes(i)) return;
    if (elegidas.length === 0 && i === d.buena) setAciertos((a) => a + 1);
    setElegidas((e) => [...e, i]);
  }

  function siguiente() {
    if (paso + 1 < caso.decisiones.length) {
      setPaso(paso + 1);
      setElegidas([]);
    } else {
      setFin(true);
      guardar(caso.id, aciertos, caso.decisiones.length);
    }
  }

  function repetir() {
    setIntento((n) => n + 1);
    setPaso(0);
    setElegidas([]);
    setAciertos(0);
    setFin(false);
  }

  const previo = progreso[caso.id];
  const total = caso.decisiones.length;

  return (
    <div className="space-y-5">
      <Card as="section" className="p-5 sm:p-6">
        <h2 className="t-h3">La situación</h2>
        <div className="mt-2 max-w-[68ch] space-y-2 leading-relaxed">
          {caso.planteamiento.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">Caso ficticio con fines didácticos. En planta manda siempre el procedimiento vigente (SOP).</p>
        {previo && !fin && (
          <p className="mt-2 text-sm text-muted">
            Ya lo has hecho {previo.veces === 1 ? "una vez" : `${previo.veces} veces`}. Tu mejor resultado: {previo.mejor} de {previo.total} a la primera.
          </p>
        )}
      </Card>

      {!fin && (
        <Card as="section" className="p-5 sm:p-6">
          <p className="text-sm text-muted">
            Decisión {paso + 1} de {total}
          </p>
          {d.situacion && <p className="mt-2 max-w-[68ch] leading-relaxed">{d.situacion}</p>}
          <fieldset className="mt-3">
            <legend>
              <h2 ref={titulo} tabIndex={-1} className="t-h3 outline-none">
                {d.pregunta}
              </h2>
            </legend>
            <ul className="mt-3 space-y-2.5">
              {orden.map((i) => {
                const o = d.opciones[i];
                const vista = elegidas.includes(i);
                const buena = i === d.buena;
                return (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => elegir(i)}
                      disabled={resuelta && !vista}
                      aria-pressed={vista}
                      className={`flex w-full items-start gap-3 rounded-[var(--radius)] border px-4 py-3 text-left transition-colors disabled:opacity-60 ${
                        vista ? (buena ? "border-ok bg-ok-soft" : "border-bad bg-bad-soft") : "border-line bg-surface hover:border-line-strong hover:bg-soft"
                      }`}
                    >
                      <span aria-hidden className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center">
                        {vista ? (
                          buena ? (
                            <Icon name="check" className="h-5 w-5 text-ok" />
                          ) : (
                            <Icon name="close" className="h-4 w-4 text-bad" />
                          )
                        ) : (
                          <span className="h-3 w-3 rounded-full border border-line-strong" />
                        )}
                      </span>
                      <span className="min-w-0">
                        {vista && <span className={`mr-1 font-medium ${buena ? "text-ok" : "text-bad"}`}>{buena ? "Bien." : "No."}</span>}
                        {o.texto}
                        {vista && <span className="mt-1 block text-sm text-muted">{o.porque}</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </fieldset>
          <p role="status" aria-live="polite" className="sr-only">
            {ultima !== undefined ? `${ultima === d.buena ? "Bien" : "No"}. ${d.opciones[ultima].porque}` : ""}
          </p>
          {ultima !== undefined && !resuelta && <p className="mt-3 text-sm text-muted">Piensa otra vez y elige otra opción.</p>}
          {resuelta && (
            <button type="button" onClick={siguiente} className={`${btn.primary} mt-4`}>
              {paso + 1 < total ? "Siguiente decisión" : "Ver el resumen"}
            </button>
          )}
        </Card>
      )}

      {fin && (
        <Card as="section" className="p-5 sm:p-6">
          <h2 ref={titulo} tabIndex={-1} className="t-h3 outline-none">
            {aciertos === total ? "Todas las decisiones bien a la primera" : `${aciertos} de ${total} decisiones bien a la primera`}
          </h2>
          <h3 className="mt-4 font-medium">Lo que tienes que llevarte</h3>
          <ul className="mt-2 max-w-[68ch] list-disc space-y-1 pl-5">
            {caso.recuerda.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          {lecciones.length > 0 && (
            <>
              <h3 className="mt-4 font-medium">Dónde se explica</h3>
              <ul className="mt-2 space-y-1">
                {lecciones.map((l) => (
                  <li key={l.slug}>
                    <Link href={`/leccion/${l.slug}`} className="text-accent underline underline-offset-2">
                      {l.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={repetir} className={btn.secondary}>
              Repetir el caso
            </button>
            <Link href="/casos" className={btn.primary}>
              Elegir otro caso
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
}
