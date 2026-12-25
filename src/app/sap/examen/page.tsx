import { Redirige } from "@/components/sim/Redirige";

// El simulador ERP tipo SAP se retiró el 6/12/2026 (no se parecía al SAP real): la preparación de C_TS422 queda en
// Certificaciones, con la teoría y las rutas oficiales de SAP Learning.
export const metadata = { title: "Certificaciones · Aula de Química", robots: { index: false } };

export default function SapExamenPage() {
  return <Redirige href="/certificaciones/sap-pp" texto="El simulador ERP se ha retirado. La preparación de SAP C_TS422 está en Certificaciones." />;
}
