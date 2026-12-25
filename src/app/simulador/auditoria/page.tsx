import Link from "next/link";
import { AuditMode } from "@/components/sim/AuditMode";
import { SimShell } from "@/components/sim/SimModes";

export const metadata = { title: "Auditoría de hojas de lote · Aula de Química" };

export default function AuditoriaPage() {
  return (
    <SimShell
      wide
      crumb="Auditoría de hojas"
      icon="doc"
      title="Revisa hojas de lote como QA"
      en="Batch record review"
      lead={
        <>
          Estas hojas del <span className="font-mono">FX-101</span> ya están rellenas y esconden errores: datos fuera de rango sin desviación, correcciones mal hechas, firmas que faltan, cuentas que no salen. Encontrarlos te enseña a no cometerlos.
        </>
      }
      aside={
        <>
          Es un ejercicio aparte: aquí no se fabrica. Para llevar un lote entero, ve al{" "}
          <Link className="text-accent underline underline-offset-2" href="/simulador">
            simulador de planta
          </Link>
          .
        </>
      }
    >
      <div className="max-w-5xl">
        <AuditMode />
      </div>
    </SimShell>
  );
}
