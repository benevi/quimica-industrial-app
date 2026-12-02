import type { Metadata } from "next";
import { ProgressOverview } from "@/components/course/ProgressOverview";

export const metadata: Metadata = { title: "Mi progreso · Aula de Química" };

export default function ProgressPage() {
  return <ProgressOverview />;
}
