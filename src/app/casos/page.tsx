import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { casosPlanta } from "@/content/casos-planta";
import { ListaCasos } from "@/components/casos/ListaCasos";

export const metadata: Metadata = { title: "¿Qué harías si…? · Aula de Química" };

export default function CasosPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ href: "/", label: "Hoy" }, { label: "¿Qué harías si…?" }]}
        title="¿Qué harías si…?"
        en="What would you do if…?"
        icon="shield"
        lead={
          <>
            Situaciones de turno en la planta de vidrio del simulador: una centrífuga que vibra, un filtrado turbio, un vidrio
            dañado, un dato del relevo que no cuadra. Decides paso a paso y cada opción te dice por qué es buena o mala. Son
            casos ficticios para entrenar el criterio; en planta manda siempre el procedimiento vigente (SOP).
          </>
        }
      />
      <ListaCasos casos={casosPlanta.map((c) => ({ id: c.id, titulo: c.titulo, equipo: c.equipo, decisiones: c.decisiones.length }))} />
    </>
  );
}
