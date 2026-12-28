"use client";

// Pantalla de inicio del simulador de planta: seguir el lote guardado o empezar uno nuevo (destino de la suspensión,
// averías y guía). Debajo, la hoja del lote entera para leerla en cualquier pantalla.

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card, Disclosure, PageHeader, btn } from "@/components/ui";
import { leerPartida as leerPartidaR204 } from "@/sim/reactor/v2/guardado";
import { averiasDe, cuandoAveria, infoPaso, pasoActual, pasosDe, type AveriaId, type Destino, type ProductoId, type State } from "@/sim/vidrio";
import { PRACTICAS, pasosPractica } from "@/sim/vidrio/practicas";
import { dia, hora } from "./formato";

/** Cómo se practica: con la guía, solo con la hoja (la guía se puede encender) o examen (sin guía ni pistas). */
export type Nivel = "guiado" | "hoja" | "examen";
export type OpcionesInicio = { producto: ProductoId; destino: Destino; averias: AveriaId[]; nivel: Nivel };

const NIVELES: readonly [Nivel, string, string][] = [
  ["guiado", "Con guía", "La planta te señala qué mando toca ahora y por qué, y te avisa si un dato de la hoja no cuadra con lo que marca. Para aprender el lote."],
  ["hoja", "Solo la hoja", "Sigues la hoja de producción como en planta, sin que te señalen los mandos. Si te atascas, puedes encender la guía arriba."],
  ["examen", "Examen", "Sin guía ni pistas, y no se puede encender a mitad del lote. Al final, calidad revisa el lote y te dice si se puede liberar."],
];

const PRODUCTOS_INICIO = [
  ["aas", "Ácido acetilsalicílico (AAS)", "El principio activo de la aspirina: ácido salicílico y anhídrido acético en ácido acético. 18 pasos, con destilación y cristalización con antidisolvente y siembra."],
  ["paracetamol", "Paracetamol", "4-Aminofenol y anhídrido acético en agua. 16 pasos: el paracetamol cristaliza solo en el agua al formarse, sin destilar ni antidisolvente."],
] as const;

type ModoAverias = "ninguna" | "azar" | "elegir";

export function Inicio({
  guardada,
  guiadoInicial,
  onSeguir,
  onEmpezar,
  onPractica,
  preparando,
  errorPractica,
}: {
  guardada: State | null;
  guiadoInicial: boolean;
  onSeguir: () => void;
  onEmpezar: (o: OpcionesInicio) => void;
  onPractica: (id: string, nivel: Nivel) => void;
  /** Práctica que se está preparando (el turno anterior hace los pasos de antes). */
  preparando: { titulo: string; hechos: number; faltan: number } | null;
  errorPractica: string | null;
}) {
  const [producto, setProducto] = useState<ProductoId>("aas");
  const [destino, setDestino] = useState<Destino>("FN-551");
  const [modo, setModo] = useState<ModoAverias>("ninguna");
  const [elegidas, setElegidas] = useState<AveriaId[]>([]);
  const [nivel, setNivel] = useState<Nivel>(guiadoInicial ? "guiado" : "hoja");
  const [r204, setR204] = useState(false);
  useEffect(() => setR204(leerPartidaR204() !== null), []);

  const empezar = () => {
    let averias: AveriaId[] = [];
    if (modo === "azar") {
      const ids = averiasDe(producto, destino).map((a) => a.id);
      const a = ids.splice(Math.floor(Math.random() * ids.length), 1)[0];
      const b = ids[Math.floor(Math.random() * ids.length)];
      averias = [a, b];
    } else if (modo === "elegir") averias = elegidas.filter((id) => averiasDe(producto, destino).some((a) => a.id === id));
    onEmpezar({ producto, destino, averias, nivel });
  };

  const pasoG = guardada ? pasoActual(guardada) : null;

  return (
    <div>
      <PageHeader
        crumbs={[{ href: "/", label: "Hoy" }, { label: "Simulador de planta" }]}
        icon="reactor"
        title="Fabrica un lote en la planta"
        en="Plant simulator · glass-lined reactor"
        lead={
          <>
            Una planta de vidrio en 3D: el reactor vitrificado <span className="font-mono">R-501</span> con sus esferas de vidrio, el condensador, las
            mirillas y el receptor, y abajo el filtro-secador <span className="font-mono">FN-551</span> y la centrífuga <span className="font-mono">C-552</span>.
            Fabricas un lote de principio a fin, de ácido acetilsalicílico (AAS, el principio activo de la aspirina) o de paracetamol, con la hoja de
            producción (<span lang="en">batch record</span>) siempre a la vista, y al final calidad la revisa.
          </>
        }
      >
        <p className="pt-2 text-sm text-muted">
          Proceso didáctico inspirado en la síntesis publicada del ácido acetilsalicílico y en la del paracetamol. No es un procedimiento de
          fabricación: las cantidades, los límites, los tiempos y los equipos son inventados para el simulador.
        </p>
        <p className="pt-2 text-sm text-muted">
          Para entrenar el ojo de calidad sin fabricar:{" "}
          <Link className="text-accent underline underline-offset-2" href="/simulador/auditoria">
            auditoría de hojas de lote
          </Link>
          .
          {r204 && (
            <>
              {" "}
              <Link className="text-accent underline underline-offset-2" href="/simulador/r204">
                Partida antigua del R-204
              </Link>
              .
            </>
          )}
        </p>
      </PageHeader>

      <div className="space-y-6">
        <p className="rounded-[var(--radius-lg)] border border-line bg-surface px-4 py-3 text-sm text-ink xl:hidden">
          <span className="font-semibold">La planta en 3D es para el ordenador</span> (pantallas de 1280 px de ancho o más). En esta pantalla puedes preparar el
          lote y leer la hoja entera, más abajo.
        </p>

        {guardada && (
          <Card className="p-5">
            <h2 className="t-h3 text-ink">{guardada.practica ? "Tienes una práctica a medias" : "Tienes un lote a medias"}</h2>
            <p className="mt-1 text-sm text-muted">
              Lote <span className="font-mono text-ink">{guardada.lote}</span> · {guardada.producto === "paracetamol" ? "paracetamol" : "AAS"} · {pasoG ? `paso ${infoPaso(pasoG, guardada).n} de ${pasosDe(guardada).length}: ${infoPaso(pasoG, guardada).titulo}` : "hoja completa"} · día {dia(guardada.t)},{" "}
              <span className="font-mono">{hora(guardada.t)}</span> de planta
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className={btn.primary} onClick={onSeguir}>
                Seguir el lote
              </button>
            </div>
          </Card>
        )}

        <Card className="p-5">
          <h2 className="t-h3 text-ink">{guardada ? "O empieza un lote nuevo" : "Empieza un lote"}</h2>
          {guardada && <p className="mt-1 text-sm text-muted">Al empezar otro se borra el lote guardado.</p>}
          <form
            className="mt-4 space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              empezar();
            }}
          >
            <fieldset>
              <legend className="text-sm font-semibold text-ink">Qué fabricas</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {PRODUCTOS_INICIO.map(([v, t, d]) => (
                  <label key={v} className={`flex cursor-pointer gap-3 rounded-[12px] border px-3.5 py-3 ${producto === v ? "border-accent bg-accent-soft" : "border-line hover:bg-soft"}`}>
                    <input type="radio" name="producto" value={v} checked={producto === v} onChange={() => setProducto(v)} className="mt-1 h-4 w-4 accent-[var(--accent)]" />
                    <span>
                      <span className="block font-medium text-ink">{t}</span>
                      <span className="block text-sm text-muted">{d}</span>
                    </span>
                  </label>
                ))}
              </div>
              <p className="mt-2 text-sm text-muted">
                {producto === "aas"
                  ? "Proceso didáctico inspirado en la síntesis publicada del ácido acetilsalicílico. No es un procedimiento de fabricación."
                  : "Proceso didáctico inspirado en la síntesis publicada del paracetamol. No es un procedimiento de fabricación."}
              </p>
            </fieldset>

            <fieldset>
              <legend className="text-sm font-semibold text-ink">Adónde va la suspensión al final (lo dice la hoja del lote)</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {(
                  [
                    ["FN-551", "Filtro-secador FN-551", "Filtra, lava y seca la torta en el mismo equipo."],
                    ["C-552", "Centrífuga C-552", "Separa en la cesta y pasa la torta al FN-551 para secarla."],
                  ] as const
                ).map(([v, t, d]) => (
                  <label key={v} className={`flex cursor-pointer gap-3 rounded-[12px] border px-3.5 py-3 ${destino === v ? "border-accent bg-accent-soft" : "border-line hover:bg-soft"}`}>
                    <input type="radio" name="destino" value={v} checked={destino === v} onChange={() => setDestino(v)} className="mt-1 h-4 w-4 accent-[var(--accent)]" />
                    <span>
                      <span className="block font-medium text-ink">{t}</span>
                      <span className="block text-sm text-muted">{d}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-sm font-semibold text-ink">Averías</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {(
                  [
                    ["ninguna", "Sin averías"],
                    ["azar", "Dos al azar (no sabrás cuáles)"],
                    ["elegir", "Elegirlas"],
                  ] as const
                ).map(([v, t]) => (
                  <label key={v} className={`inline-flex cursor-pointer items-center gap-2 rounded-[10px] border px-3 py-2 text-sm ${modo === v ? "border-accent bg-accent-soft" : "border-line hover:bg-soft"}`}>
                    <input type="radio" name="averias" checked={modo === v} onChange={() => setModo(v)} className="h-4 w-4 accent-[var(--accent)]" />
                    {t}
                  </label>
                ))}
              </div>
              {modo === "elegir" && (
                <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
                  {averiasDe(producto, destino).map((a) => (
                    <li key={a.id}>
                      <label className="flex cursor-pointer gap-2.5 rounded-[10px] border border-line px-3 py-2 text-sm hover:bg-soft">
                        <input
                          type="checkbox"
                          className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
                          checked={elegidas.includes(a.id)}
                          onChange={(e) => setElegidas((x) => (e.target.checked ? [...x, a.id] : x.filter((y) => y !== a.id)))}
                        />
                        <span>
                          <span className="font-medium text-ink">{a.titulo}</span>
                          <span className="block text-muted">{cuandoAveria(a.id, producto)}</span>
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}
            </fieldset>

            <fieldset>
              <legend className="text-sm font-semibold text-ink">Cómo quieres practicar</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {NIVELES.map(([v, titulo, texto]) => (
                  <label key={v} className={`flex cursor-pointer gap-3 rounded-[12px] border px-3.5 py-3 ${nivel === v ? "border-accent bg-accent-soft" : "border-line hover:bg-soft"}`}>
                    <input type="radio" name="nivel" value={v} checked={nivel === v} onChange={() => setNivel(v)} className="mt-1 h-4 w-4 accent-[var(--accent)]" />
                    <span>
                      <span className="block font-medium text-ink">{titulo}</span>
                      <span className="block text-sm text-muted">{texto}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <button type="submit" className={btn.primary} disabled={modo === "elegir" && !elegidas.some((id) => averiasDe(producto, destino).some((a) => a.id === id))}>
              Empezar el lote
            </button>
          </form>
        </Card>

        <Card className="p-5">
          <h2 className="t-h3 text-ink">Prácticas cortas</h2>
          <p className="mt-1 text-sm text-muted">
            Un solo paso, o dos, del lote. El turno anterior ha hecho todo lo de antes y te pasa el relevo; la práctica termina al firmar el paso y calidad
            te pone nota. A velocidad ×60 duran entre 5 y 15 minutos.{guardada ? " Al empezar una práctica se borra el lote guardado." : ""}
          </p>
          <fieldset className="mt-3">
            <legend className="text-sm font-medium text-ink">Cómo la quieres hacer</legend>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {NIVELES.map(([v, titulo]) => (
                <label key={v} className={`inline-flex cursor-pointer items-center gap-2 rounded-[10px] border px-3 py-1.5 text-sm ${nivel === v ? "border-accent bg-accent-soft" : "border-line hover:bg-soft"}`}>
                  <input type="radio" name="nivelPractica" value={v} checked={nivel === v} onChange={() => setNivel(v)} className="h-4 w-4 accent-[var(--accent)]" />
                  {titulo}
                </label>
              ))}
            </div>
          </fieldset>
          {preparando ? (
            <p role="status" className="mt-4 rounded-[10px] border border-accent bg-accent-soft px-4 py-3 text-sm text-ink">
              Preparando «{preparando.titulo}»: el turno anterior va por el paso {Math.min(preparando.hechos + 1, preparando.faltan)} de {preparando.faltan}…
            </p>
          ) : (
            <ul className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {PRACTICAS.map((p) => {
                const n = pasosPractica(p);
                return (
                  <li key={p.id} className="flex flex-col rounded-[12px] border border-line bg-surface px-4 py-3">
                    <p className="text-[0.82rem] text-muted">
                      {p.producto === "paracetamol" ? "Paracetamol" : "AAS"} · {n.de === n.a ? `paso ${n.de}` : `pasos ${n.de} a ${n.a}`} de {n.total}
                      {p.averias?.length ? " · con avería" : ""}
                    </p>
                    <h3 className="mt-0.5 font-medium text-ink">{p.titulo}</h3>
                    <p className="mt-1 flex-1 text-sm text-muted">{p.objetivo}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <button type="button" className={btn.secondary} onClick={() => onPractica(p.id, nivel)}>
                        Practicar
                      </button>
                      <Link href={`/leccion/${p.leccion}`} className="text-sm text-accent underline underline-offset-2">
                        Lección
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          {errorPractica && (
            <p role="alert" className="mt-3 text-sm text-bad">
              No se pudo preparar la práctica: {errorPractica}
            </p>
          )}
        </Card>

        <Disclosure summary={<span className="font-medium">Cómo funciona</span>}>
          <ul className="max-w-[68ch] list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted">
            <li>La hoja de producción está siempre a la derecha: el paso en el que vas, qué hacer y por qué, los datos que hay que anotar y el botón de firmar.</li>
            <li>Pulsa un equipo o una válvula en la planta para abrir su ficha con los mandos y las lecturas. Todo se maneja también con el teclado desde «Lista de equipos».</li>
            <li>Válvula cerrada: volante rojo y «cerrada». Abierta: azul y «abierta». Por las tuberías que llevan algo corren rayas del color del fluido.</li>
            <li>El tiempo es el de planta (un lote dura muchas horas). Empieza a correr solo al firmar el primer paso; córrelo a ×10, ×60 o ×300, páusalo o ve «hasta el próximo evento». Se para solo cuando hay algo que mirar.</li>
            <li>El lote se guarda en este navegador: puedes dejarlo a medias y seguir otro día.</li>
          </ul>
          <p className="mt-3 text-xs text-muted">Modelo didáctico. Proceso, producto, equipos y límites son ficticios; en planta manda el procedimiento vigente (SOP) y la hoja de cada lote.</p>
        </Disclosure>

        <Disclosure summary={<span className="font-medium">La hoja del lote entera ({producto === "aas" ? "AAS, 18 pasos" : "paracetamol, 16 pasos"})</span>}>
          <ol className="max-w-[72ch] space-y-4">
            {pasosDe(producto).map((p) => (
              <li key={p.id}>
                <p className="font-semibold text-ink">
                  {p.n}. {p.titulo}
                </p>
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-muted">
                  {p.queHacer.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
                <p className="mt-1 text-sm text-muted">
                  <span className="font-medium text-ink">Por qué: </span>
                  {p.porQue}
                </p>
              </li>
            ))}
          </ol>
        </Disclosure>
      </div>
    </div>
  );
}
