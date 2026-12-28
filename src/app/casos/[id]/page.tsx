import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui";
import { casosPlanta, getCasoPlanta } from "@/content/casos-planta";
import { getLesson } from "@/content/catalog";
import { CasoRunner } from "@/components/casos/CasoRunner";

export function generateStaticParams() {
  return casosPlanta.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = getCasoPlanta(id);
  return { title: c ? `${c.titulo} · ¿Qué harías si…? · Aula de Química` : "¿Qué harías si…?" };
}

export default async function CasoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const caso = getCasoPlanta(id);
  if (!caso) notFound();
  const lecciones = caso.lecciones.flatMap((s) => {
    const l = getLesson(s);
    return l ? [{ slug: l.slug, title: l.title }] : [];
  });
  return (
    <>
      <PageHeader
        crumbs={[{ href: "/", label: "Hoy" }, { href: "/casos", label: "¿Qué harías si…?" }, { label: caso.titulo }]}
        title={caso.titulo}
        en="What would you do?"
        icon="shield"
        lead={<>{caso.equipo}. {caso.decisiones.length} decisiones seguidas.</>}
      />
      <CasoRunner caso={caso} lecciones={lecciones} />
    </>
  );
}
